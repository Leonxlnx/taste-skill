// Fit a single public action in its assigned column. The wrapper supplies
// space for a long word before the container query can see its final width.
import './help.mjs';

export function actionCSS(slot,shape,family){
  const button=slot+' > .ts-button';
  const w=family==='Instrument Sans'?550:family==='Familjen Grotesk'?510:590;
  const line=shape==='underline';
  const size=line?'clamp(1rem, min(.9rem + .55vw, 7.8cqi), 1.65rem)':'clamp(1rem, min(.95rem + .27vw, 7.15cqi), 1.375rem)';
  const flat=['ticket','sound','letter','bag','stack','door','date'].includes(shape);
  // When the job is clear from the words, lose the icon before splitting
  // a word. Keep the same native element, press feedback and focus ring.
  const pad=line?'':' padding-inline: var(--ts-side);';
  const seat=flat?' background: var(--ts-fill); border-radius: .36em;':
    ['oval','cushion','cuff'].includes(shape)?' border-radius: .5em;':'';
  return `
${slot}:has(> .ts-button:only-child) {
  container: ts-action / inline-size;
  contain-intrinsic-inline-size: min(11rem, 244px);
  justify-self: stretch;
  box-sizing: border-box;
}
${button} {
  font-size: ${size};
  font-weight: ${w};
  text-wrap: balance;
}
@container ts-action (width < 14rem) {
  ${button} {
    --ts-side: clamp(.29em, 12cqi - .8rem, .72em);
    font-size: 1rem;${pad}${seat}
  }${flat?`
  ${button}::before, ${button}::after { display: none; }
  ${button}:not(:disabled, [aria-disabled="true"]):active {
    box-shadow: inset 0 .22em .1em rgb(0 0 0 / .2);
  }`:''}
}
`;
}
