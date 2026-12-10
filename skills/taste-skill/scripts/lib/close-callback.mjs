// The close's callback to the big piece (scene-deal.mjs backHalf: plan.json big.callback, the plan's close back line),
// held to what a close is (clean-6c item 3): the words and the one action, or one picture in the grid. Never a small
// chip, card or window floating beside the headline (r23 Tracewell: "the screen's last state, small beside the button"
// became a trace chip beside the close's headline, both critics' floating card; the dealt close-type had no picture).
//   callback: { row, how }   o.big: the big piece's id   o.picture: the dealt close has a picture slot
const SMALL = /,?\s*small beside the (?:button|last line|headline)(?: or as the ground under it)?|\s*beside the last line|\s*or its poster beside the last line/gi;
const WORDS = {
  screen: 'the result the screen showed, said in the close\'s headline (the figure or the state the page promised), with no screen, chip or card beside it',
  'product-turn': 'the object\'s one quality the page earned, said in the close\'s headline, with no picture of it beside the words',
  'exploded-assembly': 'the whole object, said in the close\'s headline (what the parts make), with no picture of it beside the words',
  'thrown-piece': 'the piece in its last glaze, named in the close\'s headline, on that glaze\'s colour as the close\'s ground',
};
const PICTURE = {
  screen: 'the screen\'s last state as the close\'s one picture, in the grid (six or seven of the twelve columns, at its own width), never a small chip or card beside the headline',
  'product-turn': 'the object at rest, front on, as the close\'s one picture in the grid, never a small card beside the headline',
  'exploded-assembly': 'the object whole again as the close\'s one picture in the grid, never a small card beside the headline',
  'thrown-piece': 'the piece in its last glaze as the close\'s one picture in the grid, on that glaze\'s colour',
};
export function closeCallback(callback, o = {}) {
  if (!callback || typeof callback.how !== 'string') return callback;
  const id = String(o.big || '');
  const table = o.picture ? PICTURE : WORDS;
  if (table[id]) return { ...callback, how: 'calls back to ' + id + ': ' + table[id] + '; never a generic band' };
  // another piece keeps its own line, less anything small floating beside the headline
  return { ...callback, how: callback.how.replace(SMALL, '') };
}
// a close back line that asks for something small beside the words (the gate's own words for the check: tests)
// (a phrase that begins with never is the rule itself, not a request)
export const floatsInClose = (how) => /\b(?:small|chip|card|window)\b[^;,.]*\bbeside the (?:button|headline|last line)\b|\bsmall beside\b/i.test(String(how || '').replace(/\bnever\b[^;.]*/gi, ''));
