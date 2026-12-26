// Build the no-script list first. Each link points at an exported local image.
// All copy is escaped here. The player reads the same elements with textContent.
import './help.mjs';
import { heroicons } from '../glyph.mjs';
import { fontFiles } from './lettering-files.mjs';
import { withDisplay } from './lettering.mjs';
import { through, throughCss } from './gallery-through.mjs';
import { exchange, printCSS, printSwap } from './exchange.mjs';
import { play } from './gallery-play.mjs';

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const {icon,notice}=heroicons(['chevron-left','chevron-right','bars-3','x-mark','arrows-pointing-out']);
const arrows='<button type="button" aria-label="Previous photo" data-step="-1">'+icon('chevron-left')+
  '</button><button type="button" aria-label="Next photo" data-step="1">'+icon('chevron-right')+'</button>';

export function gallery(copy,layout,serif){
  const dive=layout==='through',tray=layout==='exchange';
  const {colors}=copy.images[0];
  const title=escape(copy.title);
  const type={family:'Instrument Sans',folder:'assets/fonts/instrument-sans',tracking:-.03,title:layout==='corners'?440:dive?700:680,menu:530};
  const face=withDisplay(type,serif?'serif':layout==='slash'?'wide':null);
  const links=copy.images.map(({name,alt,credit,focus=[50,50],colors:{paper,ink}},i)=>{
    const file='work-'+(i+1)+'.webp';
    return `<a href="${file}" data-paper="${paper}" data-ink="${ink}"><img src="${file}" alt="${escape(alt)}" style="object-position:${focus.join('% ')}%" ${i>1?'loading="lazy"':''}>
      <span><b>${escape(name)}</b>${credit?'<small>'+escape(credit)+'</small>':''}</span></a>`;
  });
  const letters='<span class="ts-letter ts-title">'+title+'</span>';
  const pane='<div class="ts-pane"><img alt="">'+letters+'</div>';
  const fragment=tray?exchange(title,links,icon):`<section class="ts-album" data-layout="${layout}" style="--sheet:${colors.paper};--type:${colors.ink}">
  <div class="ts-heading">
    <h1 class="ts-title">${title}</h1>
    <button type="button" class="ts-toggle" hidden>${icon('bars-3')}<span>All photos</span></button>
  </div>
  <div class="ts-cover" hidden>
    <div class="ts-canvas" aria-hidden="true">
      ${letters}${pane}${layout==='corners'?pane:dive?'<div class="ts-crop"><div class="ts-pane"><img alt=""></div></div>':''}
    </div>
    <div class="ts-actions">
      <button type="button" class="ts-open">${icon('arrows-pointing-out')}<span aria-live="polite"></span></button>
      <div>${arrows}</div>
    </div>
  </div>
  <div class="ts-works">
    <div class="ts-print" aria-hidden="true" hidden><div><img alt=""></div></div>
    <div class="ts-list">${links.join('\n      ')}</div>
  </div>
  <dialog aria-label="Photo viewer">
    <button type="button" class="ts-close">Close ${icon('x-mark')}</button>
    <img alt="">
    <div class="ts-actions"><div aria-live="polite"><b></b><small></small></div><div>${arrows}</div></div>
  </dialog>
</section>`;
  const page=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src data:; img-src 'self'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="font.css"><link rel="stylesheet" href="gallery.css">
<style>${dive?'html{scrollbar-gutter:stable}':''}body{margin:0;background:${colors.paper};color:${colors.ink}}</style>
<script defer src="gallery.js"></script>
</head><body><main>
${fragment}
</main></body></html>\n`;
  const fonts=fontFiles(face);
  const host=tray?'.ts-tray':'.ts-album';
  fonts['font.css']=fonts['font.css'].replace(':root',host).replace('.ts-title',host+' .ts-title');
  return {...fonts,'index.html':page,'gallery.html':fragment+'\n','gallery.css':tray?'/*!\n'+notice+'\n*/\n'+printCSS:css+(dive?throughCss:''),
    'gallery.js':tray?'('+printSwap.toString()+')();\n':'('+play.toString()+')('+(dive?through.toString():'')+');\n'};
}

const css=`/*!
${notice}
*/
.ts-album {
  --pad: clamp(1rem, 3.2vw, 4rem);
  position: relative; isolation: isolate; container-type: inline-size;
  background: var(--sheet); color: var(--type); color-scheme: only light;
  overflow-wrap: anywhere; font: 530 1.075rem/1.26 "Instrument Sans", sans-serif;
}
.ts-album *, .ts-album { box-sizing: border-box }
.ts-album [hidden] { display: none !important }
.ts-album button, .ts-album a {
  font: inherit; color: inherit; text-decoration: none; background: none;
  border: none; padding: 0; min-height: 48px; display: flex;
  gap: .6em; align-items: center; cursor: pointer; text-align: left;
}
.ts-album svg { flex: none; width: 1.25em; height: 1.25em }
.ts-album :focus-visible { outline: 3px solid currentColor; outline-offset: 3px }
.ts-album :is(button,a):hover :is(span,b) { text-decoration: underline; text-underline-offset: .15em }
.ts-album small { display: block; font-size: 1rem; margin-top: .2em }
.ts-album img { object-fit: cover; display: block; width: 100%; height: 100% }
.ts-album .ts-heading {
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: .5em; padding: var(--pad);
}
.ts-album h1 { margin: 0; font-size: clamp(2.1rem, 5cqw, 6rem); line-height: 1.12 }
.ts-album .ts-toggle { background: var(--sheet) }
.ts-album[data-show="cover"] h1 {
  position: absolute; clip-path: inset(50%); clip: rect(0,0,0,0);
  width: 1px; height: 1px; overflow: hidden; white-space: nowrap;
}
.ts-album[data-show="cover"] .ts-heading {
  position: absolute; z-index: 2; top: var(--pad); left: var(--pad);
  padding: 0; max-width: calc(100% - var(--pad) * 2);
}
.ts-album .ts-cover {
  min-height: max(100svh,32rem); display: grid; grid-template-rows: 1fr auto;
}
.ts-album .ts-canvas {
  position: relative; isolation: isolate; overflow: hidden;
  min-height: max(28rem, min(70svh, 90cqw)); touch-action: pan-y pinch-zoom;
  user-select: none; cursor: zoom-in;
}
.ts-album .ts-pane, .ts-album .ts-letter {
  display: grid; position: absolute; inset: 0; place-items: center;
}
.ts-album .ts-letter {
  pointer-events: none; text-align: center; padding-inline: var(--pad);
  font-size: var(--size, 10cqw); line-height: 1; text-wrap: balance;
}
.ts-album .ts-pane {
  --fold: polygon(65% 0,65% 0,35% 100%,35% 100%);
  --cut: polygon(43% 0,87% 0,57% 100%,13% 100%);
  clip-path: var(--cut); color: #fff; background: #111;
}
.ts-album .ts-pane img {
  position: absolute; width: 74%; left: 13%; top: 0;
  transform: translate(var(--dx,0),var(--dy,0)) scale(1.05);
}
.ts-album .ts-pane .ts-letter {
  background: linear-gradient(transparent, #0009 var(--shade,38%), #0009 calc(100% - var(--shade,38%)), transparent);
}
.ts-album[data-layout="corners"] .ts-pane {
  --fold: polygon(0 26%,0 26%,0 100%,0 100%);
  --cut: polygon(0 26%,51% 26%,51% 100%,0 100%);
}
.ts-album[data-layout="corners"] .ts-pane img { left: 0; top: 26%; width: 51%; height: 74% }
.ts-album[data-layout="corners"] .ts-pane + .ts-pane {
  --fold: polygon(100% 0,100% 0,100% 56%,100% 56%);
  --cut: polygon(66% 0,100% 0,100% 56%,66% 56%);
  cursor: pointer;
}
.ts-album[data-layout="corners"] .ts-pane + .ts-pane img { left: 66%; top: 0; width: 34%; height: 56% }
.ts-album .ts-actions {
  display: flex; align-items: center; justify-content: space-between; gap: .5em;
  padding: calc(var(--pad)*.7) var(--pad); flex-wrap: wrap;
}
.ts-album .ts-actions > :last-child { display: flex; margin-left: auto }
.ts-album .ts-actions [data-step] { justify-content: center; width: max(52px,2.65em); height: max(52px,2.65em) }
.ts-album [data-step] svg { width: 1.6em; height: 1.6em }
.ts-album [data-step]:hover { color: var(--sheet); background: var(--type) }
.ts-album .ts-works { padding: 0 var(--pad) var(--pad) }
.ts-album .ts-list { display: grid; gap: 1em }
.ts-album .ts-list a { gap: clamp(.85rem,2cqw,3rem) }
.ts-album .ts-list img { width: 22%; height: auto; aspect-ratio: 1 }
.ts-album .ts-list b { font-size: clamp(1.4rem,4cqw,4rem); line-height: 1.03; font-weight: 570; letter-spacing: -.03em }
.ts-album .ts-list span { min-width: 0 }
.ts-album .ts-print { display: none }
.ts-album .ts-print > div { position: relative; overflow: hidden; height: 100% }
.ts-album .ts-print img { position: absolute; inset: 0 }
.ts-album dialog {
  --sheet: #141414; --type: #fff; color: var(--type); background: var(--sheet);
  width: 100%; height: 100dvh; max-width: none; max-height: none;
  padding: 0; border: 0; margin: 0; overscroll-behavior: contain;
}
.ts-album dialog::backdrop { background: #141414 }
.ts-album dialog[open] { display: grid; grid-template-rows: auto minmax(12rem,1fr) auto }
.ts-album .ts-close { justify-self: end; margin: .55em var(--pad) }
.ts-album dialog > img { min-height: 0; object-fit: contain; touch-action: pan-y pinch-zoom }
@media (prefers-reduced-motion:no-preference) {
  .ts-album .ts-pane img { transition: transform 450ms ease-out }
  .ts-album, .ts-album .ts-toggle { transition: color 420ms ease, background-color 420ms ease }
}
@container (min-width: 52rem) {
  .ts-album[data-show="index"] .ts-works { display: grid; grid-template-columns: 49% 1fr; gap: var(--pad) }
  .ts-album .ts-print {
    position: sticky; top: var(--pad); align-self: start;
    height: min(62cqw,78svh); display: block; overflow: hidden;
  }
  .ts-album[data-show="index"] .ts-list { padding-block: .5em; align-content: center; gap: 1.6em }
  .ts-album[data-show="index"] .ts-list img { position: absolute; width: 1px; clip-path: inset(50%) }
  .ts-album .ts-list a { position: relative; padding-left: 1.6em }
  .ts-album .ts-list a[aria-current]::before { content: ''; position: absolute; left: 0; width: 1em; height: 1em; background: currentColor; border-radius: 50% }
  .ts-album[data-layout="index"][data-show="index"] .ts-works { display: contents }
  .ts-album[data-layout="index"][data-show="index"] :is(.ts-heading,.ts-list) { margin-left: 48% }
  .ts-album[data-layout="index"] .ts-print { position: absolute; width: 48%; left: 0; top: 0; height: 100%; overflow: visible }
  .ts-album[data-layout="index"] .ts-print > div { position: sticky; top: 0; height: 100svh }
  .ts-album[data-layout="index"] .ts-list { padding: var(--pad); min-height: 80svh }
}
@container (max-width: 51.999rem) {
  .ts-album[data-layout="index"] .ts-list a { display: block }
  .ts-album[data-layout="index"] .ts-list img { width: 100%; aspect-ratio: 1.55; margin-bottom: .6em }
  .ts-album[data-layout="index"] .ts-list span { display: flex; flex-wrap: wrap; align-items: baseline; gap: .3em 1em; justify-content: space-between }
  .ts-album[data-layout="index"] .ts-list { gap: calc(1em + var(--pad)) }
}
@container (max-width: 42rem) {
  .ts-album .ts-pane {
    --fold: polygon(0 77%,100% 30%,100% 30%,0 77%);
    --cut: polygon(0 60%,100% 10%,100% 49%,0 99%);
  }
  .ts-album .ts-pane img { width: 100%; left: 0; top: 10%; height: 89% }
  .ts-album[data-layout="corners"] .ts-pane {
    --fold: polygon(0 100%,74% 100%,74% 100%,0 100%);
    --cut: polygon(0 36%,74% 36%,74% 100%,0 100%);
  }
  .ts-album[data-layout="corners"] .ts-pane img { width: 74%; top: 36%; height: 64% }
  .ts-album[data-layout="corners"] .ts-pane + .ts-pane {
    --fold: polygon(60% 0,100% 0,100% 0,60% 0);
    --cut: polygon(60% 0,100% 0,100% 31%,60% 31%);
  }
  .ts-album[data-layout="corners"] .ts-pane + .ts-pane img { width: 40%; left: 60%; height: 31% }
}
@container (max-width: 23rem) {
  .ts-album .ts-heading .ts-toggle { padding-inline: .4em }
  .ts-album .ts-actions { padding-block: .6em }
  .ts-album .ts-actions [data-step] { min-width: 48px; width: 1.6em }
}
`;
