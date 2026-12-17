// Export the same CSS in an independent study and a real start.
// Accept only known keys and values. The selector comes from the catalogue.
import './help.mjs';
export function colorCSS(colors,selector=':root',scene=false) {
  const names=['paper','ink','mark','next','other'];
  const labels={paper:'paper',ink:'ink',mark:'mark',next:'next-paper',other:'next-ink'};
  if(!/^(?:\.ts-[a-z-]+|:root)$/.test(selector)||
    !names.every(k=>typeof colors?.[k]==='string'&&/^#[a-f0-9]{6}$/i.test(colors[k])))
    throw Error('Use measured six-digit colors.');
  return [
    scene?'/* Apply this pair beside or after the scene. Check text over the actual picture. */':
      '/* Reserve mark for emphasis. Pair next-paper and next-ink on the following surface. */',
    selector+' {',
    ...names.map(k=>'  --'+labels[k]+': '+colors[k]+';'),
    ...(scene?[]:['  color: var(--ink);','  background-color: var(--paper);']),
    '}',
    ...(scene?[]:[':where('+selector+' a) { color: inherit; }']),
    ''
  ].join('\n');
}
