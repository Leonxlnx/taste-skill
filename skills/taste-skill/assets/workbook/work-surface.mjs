// Only fixed behavior names enter the sketch. All actual content stays in
// the private plan and the user's own record and copy sources.
export function workSurface(name){
  const instruction={
    queue:'Mount the working list. Keep selection, filters and reversible actions together.',
    cohort:'Mount a measured comparison with the matching rows. Preserve the active period.',
    proofing:'Mount the registered artwork and its discussion. Preserve the revision ID.'
  }[name]
  if(!instruction)throw Error('Unknown work surface.')
  return [
    '<div class="wb-page wb-workspace">',
    '  <header class="wb-task">',
    '    <div class="wb-heading"><h1 class="wb-title"><!-- task name --></h1></div>',
    '    <!-- Keep only actions that affect the whole current view here. -->',
    '  </header>',
    '  <main class="wb-work" data-workspace="'+name+'">',
    '    <!-- '+instruction+' See '+name+'/README.md. -->',
    '  </main>',
    '  <!-- Open secondary tasks beside or in place of their source. Restore focus on return. -->',
    '</div>',''
  ].join('\n')
}

export const workingCSS=`
.wb-workspace {max-inline-size:100%; min-inline-size:0; box-sizing:border-box; padding:clamp(1rem,3vw,2.4rem)}
.wb-task {display:flex; align-items:center; flex-wrap:wrap; gap:.625rem 1rem; margin-block-end:1rem}
.wb-task .wb-heading {flex:1 1 17rem}
.wb-work {min-inline-size:0; font-variant-numeric:tabular-nums}
.wb-workspace .wb-subhead {font-size:1.125rem; line-height:1.32}
.wb-workspace .wb-control {font-size:.875rem; line-height:1.38}
@media (forced-colors:none) {
  .wb-work .wq-root {--wq-paper:var(--wb-paper,Canvas); --wq-ink:var(--wb-ink,CanvasText); --wq-accent:var(--wb-action,CanvasText); --wq-on:var(--wb-label,Canvas)}
  .wb-work .wp-root {--wp-paper:var(--wb-paper,Canvas); --wp-ink:var(--wb-ink,CanvasText); --wp-accent:var(--wb-action,CanvasText); --wp-on:var(--wb-label,Canvas)}
  .wb-work .wc-root {--wc-paper:var(--wb-paper,Canvas); --wc-ink:var(--wb-ink,CanvasText); --wc-1:var(--wb-link,CanvasText); --wc-2:var(--wb-ink,CanvasText)}
}
`
