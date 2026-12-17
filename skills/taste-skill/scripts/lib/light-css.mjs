// The art is ornamental. A regular image reserves the same space without script.
import './help.mjs';

export function artCSS(id,paper,ink,mark,position) {
  const base=`.ts-${id} {
  --paper: #${paper};
  --ink: ${ink};
  --mark: ${mark};
  background: var(--paper);
  color: var(--ink);
}
:where(.ts-${id} a) { color: inherit; }
.ts-${id} > .work { position: relative; }
.ts-${id} > .work picture { display: contents; }
`;
  const rules = {
   instrument:`
.ts-instrument > .work { align-content: center; }
.ts-instrument > .menu { justify-content: start; }
@media (width <= 760px) and (aspect-ratio <= 3/2) {
  .ts-instrument { min-block-size: min(94svh,200vw); }
  .ts-instrument > .work { min-block-size: 15rem; }
}
`,
   window:`
.ts-window > .action { justify-self: start; }
.ts-window > .work img { max-block-size: min(80svh, 54vw); }
@media (width <= 760px) and (aspect-ratio < 3/2) {
  .ts-window > .work img { max-block-size: 53svh; }
  .ts-window { min-block-size: min(92svh,192vw); }
}
`,
   viewport:`
.ts-viewport > .work { align-self: center; }
@media (width <= 760px) {
  .ts-viewport { min-block-size: min(92svh,192vw); }
}
`,
   showcase:'',
   spectrum:position==='low-left'||position==='high-right'?`
@media (width <= 760px) {
  .ts-spectrum > .work { grid-row: ${position==='low-left'?2:3}; }
}
`:'',
   afterimage:`
.ts-afterimage > :is(.work, .other) img { object-fit: contain; object-position: center; }
.ts-afterimage > .menu { align-self: start; }
@media (width <= 760px) {
  .ts-afterimage > .work, .ts-afterimage > .other { min-block-size: 25svh; }
}
`,
   track:`
.ts-track > .other { overflow: clip; place-items: center; }
.ts-track > .other img { inline-size: 100%; }
@media (width <= 760px) {
  .ts-track > .other img { inline-size: max(100%, 680px); max-inline-size: none; justify-self: center; }
}
`
 };
  return base+rules[id];
}
