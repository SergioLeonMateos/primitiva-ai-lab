// Hook SessionStart: imprime el estado de cada spec. Lo que sale por stdout entra en el contexto de Claude.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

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

if (!existsSync(dirSpecs)) {
  console.log('Estado de las specs: no existe la carpeta specs/.');
  process.exit(0);
}

const specs = readdirSync(dirSpecs, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .sort();

const lineas = ['Estado de las specs (specs/):'];
for (const nombre of specs) {
  const base = join(dirSpecs, nombre);
  const req = leerEstado(join(base, 'requisitos.md')) ?? 'sin requisitos';
  const dis = leerEstado(join(base, 'diseno.md'));
  const tar = contarTareas(join(base, 'tareas.md'));
  const partes = [`requisitos ${req}`];
  partes.push(dis ? `diseño ${dis}` : 'sin diseño');
  partes.push(tar ? `${tar.hechas}/${tar.total} tareas hechas` : 'sin tareas');
  lineas.push(`- ${nombre}: ${partes.join(', ')}`);
}
if (specs.length === 0) lineas.push('- (no hay specs todavía)');
lineas.push('Recuerda: no hay código sin spec aprobada.');
console.log(lineas.join('\n'));
