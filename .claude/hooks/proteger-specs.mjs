// Hook PreToolUse (Edit|Write): bloquea (exit 2) editar un requisitos.md cuyo estado actual es "aprobado".
// Entrada: JSON por stdin con tool_name y tool_input.file_path. El stderr con exit 2 se devuelve a Claude.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let entrada;
try {
  entrada = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0); // sin JSON válido no podemos decidir; no bloqueamos
}

const ruta = entrada?.tool_input?.file_path;
if (typeof ruta !== 'string') process.exit(0);

const esRequisitos = /(^|[\\/])specs[\\/][^\\/]+[\\/]requisitos\.md$/i.test(ruta);
if (!esRequisitos) process.exit(0);

const abs = resolve(entrada.cwd ?? process.cwd(), ruta);
if (!existsSync(abs)) process.exit(0); // archivo nuevo: se permite

const aprobado = /^Estado:\s*aprobado\s*$/im.test(readFileSync(abs, 'utf8'));
if (aprobado) {
  console.error(
    `BLOQUEADO: ${ruta} tiene "Estado: aprobado" y los requisitos aprobados no se editan.\n` +
      'Si hay que cambiarlos, el humano debe volver a poner "Estado: borrador" él mismo. ' +
      'Mientras tanto, reporta el problema al usuario en vez de editar.',
  );
  process.exit(2);
}
process.exit(0);
