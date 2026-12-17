export function skipString(src, i) { const q = src[i]; let j = i + 1; while (j < src.length && src[j] !== q && src[j] !== '\n') { if (src[j] === '\\') j++; j++; } return j + 1; }
export function readTemplate(src, i, interpolation = 'ZZINTERPZZ') {
  let out = '', j = i + 1;
  while (j < src.length) {
    const c = src[j];
    if (c === '\\') { const d = src[j + 1]; out += d === 'n' ? '\n' : d === 't' ? '\t' : d === 'r' ? '' : d; j += 2; continue; }
    if (c === '`') return { text: out, end: j + 1, closed: true };
    if (c === '$' && src[j + 1] === '{') { j = skipExpr(src, j + 2); out += interpolation; continue; }
    out += c; j++;
  }
  return { text: out, end: j };
}
function skipExpr(src, i) {
  let depth = 1, j = i;
  while (j < src.length && depth) {
    const c = src[j];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '"' || c === "'") { j = skipString(src, j); continue; }
    else if (c === '`') { j = readTemplate(src, j).end; continue; }
    j++;
  }
  return j;
}

export function* shaderTemplates(src) {
  let start = src.indexOf('`');
  while (start !== -1) {
    const { text, end, closed } = readTemplate(src, start, ' ');
    if (!closed) return;
    yield { text, start };
    start = src.indexOf('`', end);
  }
}
