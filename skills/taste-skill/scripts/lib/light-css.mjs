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
  if(id!=='spectrum'||!['low-left','high-right'].includes(position))return base;
  return base+`@media (width <= 760px) {
  .ts-spectrum > .work { grid-row: ${position==='low-left'?2:3}; }
}
`;
}
