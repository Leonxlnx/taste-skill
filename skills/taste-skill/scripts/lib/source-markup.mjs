// Read local source for static checks only. The output is still untrusted text.
// A gap keeps two unrelated words or tag fragments from becoming one token.
export const withoutComments = source => String(source ?? '').replace(/<!--[\s\S]*?--!?>/g, ' ');
export const withoutTemplates = source => withoutComments(source)
  .replace(/<template(?=[\t\n\f\r />])[^>]*>[\s\S]*?<\/template\s*>/gi, ' ');
export const withoutCode = source => withoutComments(source)
  .replace(/<(script|style)(?=[\t\n\f\r />])[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');
export const visibleMarkup = source => withoutCode(withoutTemplates(source));
export const textOnly = source => source.replace(/<[^>]*>/g, ' ');

// Keep the match offset, attributes and exact body bytes for line numbers and CSP hashes.
// Only scan complete elements. Quoted attribute values may contain an angle bracket.
export function scriptBlocks(source) {
  return source.matchAll(/<script(?=[\t\n\f\r />])((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script(?=[\t\n\f\r />])(?:[^>"']|"[^"]*"|'[^']*')*>/gi);
}
