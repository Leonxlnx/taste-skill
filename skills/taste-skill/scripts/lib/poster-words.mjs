// Check editable copy and colors before typesetting or exporting a file.
import './help.mjs';

export function wording(title,weight) {
  const clean=title.normalize('NFC').trim().replace(/\s+/g,' ');
  if(/[^\x20-\x7e\xa1-\xac\xae-\xffŒœŸ–—‘’‚“”„•…‹›€]/u.test(clean))
    throw Error('Use the Latin subset of Anybody. Keep other scripts in the original site font.');
  if(!clean||clean.length>64||clean.split(' ').length>9||!/[\p{L}0-9]/u.test(clean))
    throw Error('Use a title of one to nine words, up to 64 characters.');
  if(!/^\d{3}$/.test(String(weight))||+weight<280||+weight>840)
    throw Error('Use a whole weight from 280 to 840.');
  return {words:clean.split(' '),weight:+weight};
}

export function printContrast(ink,paper,contrast) {
  const ratio=contrast(ink,paper);
  if(ratio<4.5)throw Error('Use more contrast between the letters and paper.');
  return Math.floor(ratio*100)/100;
}
