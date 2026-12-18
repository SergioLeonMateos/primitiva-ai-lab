// Hook SessionStart: imprime la rama y el estado de cada spec. Lo que sale por stdout entra en el contexto de Claude.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const raiz = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const dirSpecs = join(raiz, 'specs');

function leerEstado(ruta) {
  if (!existsSync(ruta)) return null;
  const m = /^Estado:\s*(\w+)/im.exec(readFileSync(ruta, 'utf8'));
  return m?.[1]?.toLowerCase() ?? 'sin estado';
}

function contarTareas(ruta) {
  if (!existsSync(ruta)) return null;
  const texto = readFileSync(ruta, 'utf8');
  const hechas = (texto.match(/^\s*- \[x\]/gim) ?? []).length;
  const pendientes = (texto.match(/^\s*- \[ \]/gm) ?? []).length;
  return { hechas, total: hechas + pendientes };
}

function ramaActual() {
  const r = spawnSync('git', ['branch', '--show-current'], { cwd: raiz, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

if (!existsSync(dirSpecs)) {
  console.log('Estado de las specs: no existe la carpeta specs/.');
  process.exit(0);
}

const specs = readdirSync(dirSpecs, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

const rama = ramaActual();
const lineas = [];
if (rama) lineas.push(`Rama actual: ${rama}`);
if (rama === 'main' || rama === 'master') {
  lineas.push(
    'AVISO: estás en la rama principal. Las specs nuevas se trabajan en un worktree propio: ' +
      'node harness/worktree-spec.mjs crear NNN-nombre (ver docs/arquitectura.md).',
  );
}
lineas.push('Estado de las specs (specs/):');
for (const nombre of specs) {
  const base = join(dirSpecs, nombre);
  const req = leerEstado(join(base, 'requisitos.md')) ?? 'sin requisitos';
  const dis = leerEstado(join(base, 'diseno.md'));
  const tar = contarTareas(join(base, 'tareas.md'));
  const inf = leerEstado(join(base, 'informe.md'));
  const partes = [`requisitos ${req}`];
  partes.push(dis ? `diseño ${dis}` : 'sin diseño');
  partes.push(tar ? `${tar.hechas}/${tar.total} tareas hechas` : 'sin tareas');
  partes.push(inf ? `informe ${inf}` : 'sin informe');
  lineas.push(`- ${nombre}: ${partes.join(', ')}`);
}
if (specs.length === 0) lineas.push('- (no hay specs todavía)');
lineas.push('Recuerda: no hay código sin spec aprobada.');
console.log(lineas.join('\n'));
