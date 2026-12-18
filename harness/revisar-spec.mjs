#!/usr/bin/env node
// Harness: revisa una spec ejecutando `claude -p` (modo no interactivo) con SOLO herramientas de lectura.
// Uso: node harness/revisar-spec.mjs <NNN | carpeta-de-la-spec>
//
// Garantías de seguridad:
//   --tools "Read,Glob,Grep"  -> el modelo solo dispone de esas herramientas (no hay Bash, Edit ni Write).
//   --allowedTools ...        -> las aprueba sin preguntar (no hay nadie para contestar en modo -p).
//   --no-session-persistence  -> no deja sesión guardada en disco.
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = process.argv[2];

if (!arg) {
  console.error('Uso: node harness/revisar-spec.mjs <NNN | carpeta-de-la-spec>');
  process.exit(1);
}

const dirSpecs = join(raiz, 'specs');
const carpeta = readdirSync(dirSpecs, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .find((n) => n === arg || n.startsWith(`${arg}-`) || n.startsWith(arg));

if (!carpeta || !existsSync(join(dirSpecs, carpeta, 'requisitos.md'))) {
  console.error(`No encuentro la spec "${arg}" en specs/ (¿tiene requisitos.md?).`);
  process.exit(1);
}

const prompt = `Actúa como el subagente revisor-specs definido en .claude/agents/revisor-specs.md.
Lee ese archivo para conocer los criterios y el formato de salida, y también .claude/rules/producto.md y .claude/rules/dominio.md.
Después revisa TODOS los documentos de specs/${carpeta}/ (requisitos.md y, si existen, diseno.md y tareas.md).
No modifiques nada; responde solo con el informe de revisión.`;

const r = spawnSync(
  'claude',
  [
    '-p',
    '--tools', 'Read,Glob,Grep',
    '--allowedTools', 'Read,Glob,Grep',
    '--no-session-persistence',
    '--output-format', 'text',
  ],
  { cwd: raiz, input: prompt, encoding: 'utf8', shell: process.platform === 'win32' },
);

if (r.error) {
  console.error(`No se pudo ejecutar claude: ${r.error.message}`);
  process.exit(1);
}
process.stdout.write(r.stdout ?? '');
if (r.stderr) process.stderr.write(r.stderr);
process.exit(r.status ?? 1);
