// Hook PreToolUse (Edit|Write): protege los documentos de spec cuyo estado decide el humano.
//   1. requisitos.md e informe.md con "Estado: aprobado" no se editan (exit 2).
//   2. Claude nunca escribe "Estado: aprobado" en un informe.md: el informe nace y se queda en borrador
//      hasta que el humano lo cambie a mano (exit 2).
// Entrada: JSON por stdin con tool_name, cwd y tool_input. El stderr con exit 2 se devuelve a Claude.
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

const m = /(^|[\\/])specs[\\/][^\\/]+[\\/](requisitos|informe)\.md$/i.exec(ruta);
if (!m) process.exit(0);
const documento = m[2].toLowerCase();

const ES_APROBADO = /^Estado:\s*aprobado\s*$/im;

// Regla 2: Claude no aprueba informes. Se mira el texto que se va a escribir.
if (documento === 'informe') {
  const ti = entrada.tool_input;
  const textos = [ti.content, ti.new_string, ...(Array.isArray(ti.edits) ? ti.edits.map((e) => e?.new_string) : [])];
  if (textos.some((t) => typeof t === 'string' && ES_APROBADO.test(t))) {
    console.error(
      `BLOQUEADO: no puedes escribir "Estado: aprobado" en ${ruta}. ` +
        'El informe de implementación siempre es borrador hasta que el humano lo apruebe él mismo. ' +
        'Déjalo en "Estado: borrador" y pídele al usuario que lo revise.',
    );
    process.exit(2);
  }
}

// Regla 1: un documento ya aprobado no se edita.
const abs = resolve(entrada.cwd ?? process.cwd(), ruta);
if (!existsSync(abs)) process.exit(0); // archivo nuevo: se permite

if (ES_APROBADO.test(readFileSync(abs, 'utf8'))) {
  console.error(
    `BLOQUEADO: ${ruta} tiene "Estado: aprobado" y los documentos aprobados no se editan.\n` +
      'Si hay que cambiarlo, el humano debe volver a poner "Estado: borrador" él mismo. ' +
      'Mientras tanto, reporta el problema al usuario en vez de editar.',
  );
  process.exit(2);
}
process.exit(0);
