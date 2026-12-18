// Hook PostToolUse (Edit|Write): tras editar un .ts ejecuta tsc --noEmit y devuelve los errores (exit 2).
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}

const ruta = entrada?.tool_input?.file_path;
if (typeof ruta !== 'string' || !/\.ts$/i.test(ruta)) process.exit(0);

const raiz = process.env.CLAUDE_PROJECT_DIR ?? entrada.cwd ?? process.cwd();
const tsc = join(raiz, 'node_modules', 'typescript', 'bin', 'tsc');
if (!existsSync(tsc)) process.exit(0); // dependencias sin instalar: no hay nada que ejecutar

const r = spawnSync(process.execPath, [tsc, '--noEmit', '--pretty', 'false'], {
  cwd: raiz,
  encoding: 'utf8',
});

if (r.status === 0) process.exit(0);

const salida = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
console.error(`tsc encontró errores tras editar ${ruta}:\n${salida}\nCorrígelos antes de continuar.`);
process.exit(2);
