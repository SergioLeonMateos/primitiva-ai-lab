#!/usr/bin/env node
// Gestiona el worktree de una spec: una carpeta y una rama propias por spec.
//
// Uso:
//   node harness/worktree-spec.mjs crear  NNN-nombre [--sin-instalar]
//   node harness/worktree-spec.mjs quitar NNN-nombre
//   node harness/worktree-spec.mjs listar
//
// Convención:
//   rama      spec/NNN-nombre            (se crea desde main)
//   carpeta   ../<repo>.worktrees/NNN-nombre   (FUERA del repo: así Vitest y tsc no ven sus tests)
// `quitar` borra la carpeta pero NO la rama: fusionarla en main es decisión del humano.
import { existsSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [orden, nombre, ...flags] = process.argv.slice(2);
const NOMBRE_VALIDO = /^\d{3}-[a-z0-9]+(-[a-z0-9]+)*$/;

function uso(codigo) {
  console.error(
    'Uso:\n  node harness/worktree-spec.mjs crear  NNN-nombre [--sin-instalar]\n' +
      '  node harness/worktree-spec.mjs quitar NNN-nombre\n  node harness/worktree-spec.mjs listar',
  );
  process.exit(codigo);
}

function ejecutar(cmd, args, cwd = raiz) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', shell: process.platform === 'win32' && cmd === 'npm' });
  return { ok: r.status === 0, salida: `${r.stdout ?? ''}${r.stderr ?? ''}`.trim() };
}

if (orden === 'listar') {
  console.log(ejecutar('git', ['worktree', 'list']).salida);
  process.exit(0);
}

if ((orden !== 'crear' && orden !== 'quitar') || !nombre) uso(1);
if (!NOMBRE_VALIDO.test(nombre)) {
  console.error(`Nombre no válido: "${nombre}". Formato: NNN-nombre-en-minusculas (p. ej. 003-simulador).`);
  process.exit(1);
}

const rama = `spec/${nombre}`;
const carpeta = join(dirname(raiz), `${basename(raiz)}.worktrees`, nombre);

if (orden === 'quitar') {
  if (!existsSync(carpeta)) {
    console.error(`No existe el worktree ${carpeta}`);
    process.exit(1);
  }
  const r = ejecutar('git', ['worktree', 'remove', carpeta]); // falla si hay cambios sin commit: es lo deseado
  console.log(r.ok ? `Worktree quitado. La rama ${rama} se conserva (fusiónala tú en main).` : r.salida);
  process.exit(r.ok ? 0 : 1);
}

// crear
if (ejecutar('git', ['rev-parse', '--verify', 'main']).ok === false) {
  console.error('No existe la rama main: el worktree se crea a partir de ella.');
  process.exit(1);
}
if (existsSync(carpeta)) {
  console.error(`Ya existe ${carpeta}`);
  process.exit(1);
}
const rama_existe = ejecutar('git', ['rev-parse', '--verify', rama]).ok;
const args = rama_existe ? ['worktree', 'add', carpeta, rama] : ['worktree', 'add', '-b', rama, carpeta, 'main'];
const r = ejecutar('git', args);
if (!r.ok) {
  console.error(r.salida);
  process.exit(1);
}
console.log(`Worktree creado:\n  rama    ${rama}${rama_existe ? ' (ya existía)' : ' (nueva, desde main)'}\n  carpeta ${carpeta}`);

if (!flags.includes('--sin-instalar')) {
  console.log('Instalando dependencias (npm ci)...');
  const i = ejecutar('npm', ['ci', '--no-audit', '--no-fund'], carpeta);
  if (!i.ok) {
    console.error(i.salida);
    process.exit(1);
  }
}
console.log(`\nSiguiente paso: abre Claude Code en esa carpeta y ejecuta /spec-nueva (o la fase que toque).`);
