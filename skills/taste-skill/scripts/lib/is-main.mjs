import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// install.sh links the skill. argv[1] keeps the link, while Node resolves the module URL.
function realOf(file) {
  try { return fs.realpathSync(file); } catch { return path.resolve(file); }
}

export function isMain(url) {
  if (!process.argv[1]) return false;
  return path.relative(realOf(process.argv[1]), realOf(fileURLToPath(url))) === '';
}
