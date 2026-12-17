// An optional example for the story editor. The rig has just two markers
// and no reference to this illustration. Authors supply their own scene.
import './help.mjs';

export const carryTemplate=`<!-- Keep both sections in normal flow. Mark up to twelve separate
  rectangles that must stay clear, including the text and all controls.
  Give the two slots the same aspect ratio and a size at each breakpoint.
  Wrap the first picture once. Keep clipping and transforms INSIDE the
  wrapper. Both slots must show a complete still with JS off. Use one
  text equivalent for the picture. Keep buttons outside both slots. -->
<div data-taste-carry>
  <section>
    <div data-carry-from>
      <div><!-- The original picture, SVG or figure --></div>
    </div>
    <div data-carry-keep><!-- Local copy or action --></div>
  </section>
  <section>
    <div data-carry-keep><!-- Keep this label clear too --></div>
    <div data-carry-to aria-hidden="true">
      <div><!-- The same picture as a still. Do not duplicate SVG IDs. --></div>
    </div>
  </section>
</div>
<!-- Load carry.css and defer carry.js once. Check data-carry-state.
  moving = active. blocked = widen the gap. slots = check dimensions.
  layout = remove outer transforms, clips or sticky positioning.
  controls = move controls outside both slots. still = reduced motion. Dispatch taste:measure after a layout change,
  taste:detach to unmount. For a fixed layer use the transition files instead. -->
`;

export const carryCSS=`[data-taste-carry] {
  isolation: isolate;
  overflow: clip;
}
[data-carry-from] > :first-child {
  position: relative;
  z-index: 1;
  pointer-events: none;
  transform-origin: 0 0;
  transform: var(--ts-carry, none);
}
[data-carry-state="moving"] [data-carry-to] > * {
  visibility: hidden;
}
@media print, (prefers-reduced-motion: reduce) {
  [data-carry-from] > :first-child { transform: none; }
  [data-carry-state="moving"] [data-carry-to] > * { visibility: visible; }
}
`;

const submarine=`<svg width="0" height="0" aria-hidden="true" style="position:absolute;width:0;height:0">
<symbol id="sub" viewBox="0 0 800 520">
<g stroke="#101c33" stroke-width="8" fill="#ff6825" stroke-linejoin="round" stroke-linecap="round">
 <path fill="#f3f5de" d="M288 172V47h87v37h-48v88z"/>
 <path d="M280 66h56M352 46v38M301 145v-30"/>
 <path fill="#101c33" d="M380 37h30v57h-30zM432 155V38M466 172V76"/>
 <path d="M230 153l29-48q6-10 14-10h210q13 0 24 11l62 61"/>
 <path fill="#101c33" d="M246 126h185l52 32H226z"/>
 <path fill="#f7c442" d="M401 130h118l25 24H392z"/>
 <path fill="#101c33" d="M239 367h64v102h-64zM557 367h64v102h-64z"/>
 <path d="M175 457h485l52-24-9 30-42 20H175z" fill="#f7c442"/>
 <g style="transform-origin:70px 280px;transform:rotateX(calc(var(--ts-travel,0) * 6turn))">
  <path fill="#f7c442" d="M70 282q-79-92-36-135 52-7 36 135 77 92 32 132-47 8-32-132z"/>
 </g>
 <path fill="#f3f5de" d="M76 257h145v46H76c-41 0-41-46 0-46z"/>
 <path d="M117 197l61-1 67 67-96 46zM117 362h72l60-65-111-21z"/>
 <path d="M118 281Q200 104 486 115C680 121 746 179 746 276q0 145-238 145Q229 421 118 281Z"/>
 <path fill="#c63719" stroke="none" d="M165 321q215 80 546 30-67 77-284 63Q258 402 165 321Z"/>
 <path fill="#ffe770" stroke="none" d="M231 191C316 131 450 114 591 137L559 156Q389 136 231 191Z"/>
 <path d="M120 275h381M144 306h305M282 168q-79 111-5 188M378 183v-19M349 193v-15M320 202v-14M293 217v-16"/>
 <g fill="#f4efdc">
  <circle cx="337" cy="248" r="13"/><circle cx="377" cy="248" r="13"/><circle cx="418" cy="248" r="13"/>
  <circle cx="580" cy="264" r="153"/>
 </g>
 <circle cx="580" cy="264" r="135" fill="#f7c442"/>
 <circle cx="580" cy="264" r="108" fill="#1e6688"/>
 <path d="M482 263a100 100 0 0 1 190-35q-110-29-190 85" fill="#6cced8" stroke="none"/>
 <path d="M499 223q16-31 50-42M569 176l15-1" stroke="#fff9dc" stroke-width="16"/>
 <path fill="#101c33" d="M530 270q42-55 104-17l15 33q-11 38-42 47h-43z"/>
 <circle fill="#fffbed" cx="576" cy="275" r="29"/><circle fill="#fffbed" cx="625" cy="273" r="25"/>
 <circle fill="#101c33" cx="586" cy="281" r="8"/><circle fill="#101c33" cx="632" cy="279" r="7"/>
 <path fill="#ffc545" d="M579 315l26-19 42 13-27 21z"/>
 <path fill="#f3f5de" d="M483 309q72 15 177 1-30 52-81 52-66 0-96-53z"/>
 <path fill="#ffc545" d="M705 331l43-17 13 40-47 9z"/><path fill="#fffbd8" d="M743 304l24-6 15 60-20 6z"/>
</g></symbol></svg>`;

const pic='<svg aria-hidden="true" viewBox="0 0 800 520"><use href="#sub"/></svg>';

export const carryPage=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Take the sub down · Scroll study</title>
<link rel="stylesheet" href="carry.css">
<script src="carry.js" defer></script>
<style>
*{box-sizing:border-box}
body,h1,h2,p{margin:0}
body{background:#122345;color:#10243e;font:500 clamp(17px,1.52vw,25px)/1.34 system-ui,sans-serif}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:24px 5%;font-size:clamp(16px,1.32vw,23px)}
header{background:#a2e3e3;flex-wrap:wrap}
footer,.below{color:#eaf7ed}
footer{padding-block:3rem}
a{color:inherit;text-underline-offset:.2em}
label{cursor:pointer;min-height:44px;display:inline-flex;align-items:center;gap:.45em}
input{width:1.08rem;height:1.08rem;accent-color:#10243e}
main{background:linear-gradient(#a2e3e3 12%,#5bbcce 39%,#215d85 56%,#122345 90%);padding:4vh 5% 10vh}
h1,h2{line-height:.98;font-weight:720;text-wrap:balance}
h1{font-size:clamp(48px,8.2vw,174px);text-align:center}
h2{font-size:clamp(26px,4.2vw,92px);margin-bottom:.4em}
section{position:relative}
[data-carry-from]{width:min(70%,49vw,76svh);margin:7vh auto 0}
[data-carry-to]{width:min(64%,37vw,65svh);margin:15svh auto 2svh}
svg{display:block;width:100%;height:auto}
[data-carry-keep]{width:40%}
[data-carry-keep] p{max-width:31ch}
.first{margin:12svh 0 0 auto}
.next{margin:clamp(220px,32vw,660px) 0 0}
.last{text-align:center;width:92%;margin:1em auto 0}
.last p{margin:auto}
body:has(#wall:checked) .first{width:100%}
body:has(#show:checked) :is([data-carry-keep],[data-carry-from]>:first-child,[data-carry-to]){outline:2px dashed currentColor;outline-offset:3px}
.notice{visibility:hidden}
[data-carry-state]:not([data-carry-state=moving]) .notice{visibility:visible}
@media(max-width:680px){
  header,footer{flex-wrap:wrap;gap:6px 12px}
  header{padding-block:12px}
  header strong{width:100%}
  h1{font-size:clamp(48px,13.4vw,86px)}
  [data-carry-from]{width:76%}
  [data-carry-to]{width:58%}
  .first,.next{width:46%}
  .first{margin-top:7svh}
  .next{margin-top:35svh}
  main{padding-block:4svh}
}
</style>
</head>
<body id="top">
<header><strong>Move a picture as you scroll</strong>
<label><input type="checkbox" id="show"> Show edges</label>
<label><input type="checkbox" id="wall"> Close the gap</label></header>
${submarine}
<main data-taste-carry>
  <section>
    <h1>Take the sub down.</h1>
    <div data-carry-from role="img" aria-label="Orange submarine with a small pilot behind a round window"><div>${pic}</div></div>
    <div data-carry-keep class="first">
      <h2>Leave room for words.</h2>
      <p>Mark each bit of text or control the picture needs to pass.</p>
    </div>
  </section>
  <section class="below">
    <div data-carry-keep class="next">
      <h2>Try a narrower view.</h2>
      <p>Resize the window. The route can change as the words wrap.</p>
    </div>
    <div data-carry-to aria-hidden="true">${pic}</div>
    <div class="last" data-carry-keep>
      <h2>Two places for one picture.</h2>
      <p>Both views stay still when the gap is too small or you prefer reduced motion.</p>
      <p class="notice">The still views are on.</p>
    </div>
  </section>
</main>
<footer><span>Use the slots in carry-template.html with your own picture.</span><a href="#top">Back to the surface</a></footer>
</body></html>
`;

export const sample={
  'carry-template.html':carryTemplate,'carry.css':carryCSS,'carry.html':carryPage
};
