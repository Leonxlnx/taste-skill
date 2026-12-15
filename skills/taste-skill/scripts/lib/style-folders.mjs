// One atomic folder per start or storyboard. Never reuse an edited file.
import './help.mjs';
import { ensureDir, lockDir } from './files.mjs';

export function reserve(base) {
  for (let n=1;n<=1000;n++) {
    const folder=n===1 ? base : base+'-'+n;
    try {
      lockDir(folder);
      return folder;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      ensureDir(folder);
    }
  }
  throw Error('Too many previous versions for this direction.');
}
