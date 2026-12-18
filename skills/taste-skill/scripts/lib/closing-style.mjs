// Only the selected treatment is shipped to the generated page.
import './help.mjs';

const common=`
& {
  --te-layout: 1;
  position: relative; isolation: isolate;
  overflow-wrap: anywhere;
}
&, & :where(.te-walk,.te-stage,.te-lead,.te-screen,.te-choices,.te-next) { box-sizing: border-box; }
& .te-stage { position: relative; isolation: isolate; overflow: clip; }
& .te-lead { margin: 0; min-width: 0; }
& .te-lead > :is(h2,p) { margin: 0; text-wrap: pretty; }
& .te-lead h2 {
  font: inherit; font-size: clamp(2.4rem, 7.4vw, 10.5rem); font-weight: 620;
  line-height: 1.01; letter-spacing: -.042em; text-wrap: balance;
}
& .te-lead p { max-inline-size: 32ch; margin-top: 1.1em; line-height: 1.45; }
& .te-screen { position: relative; overflow: hidden; overflow: clip; }
& .te-screen img {
  display: block; position: absolute; inset: 0;
  width: 100%; height: 100%; max-width: none; object-fit: cover;
}
& .te-next { position: relative; padding: clamp(2rem,7vw,7.5rem) 6vw; }
& [hidden] { display: none !important; }
`;

const moving=`
&[data-te-travel] .te-walk { height: 184svh; view-timeline-name: --te-view; }
&[data-te-travel] .te-stage {
  position: sticky; inset-block-start: 0; height: 100svh; padding: 0; display: block;
}
&[data-te-travel] .te-lead {
  position: absolute; top: 50%; transform: translateY(-50%);
  animation: te-away auto linear both; animation-timeline: --te-view; animation-range: contain 0% contain 59%;
}
@keyframes te-away { to { translate: 0 -107svh; } }
`;

function arch(right){
  const one=right?'right':'left',two=right?'left':'right';
  const sides=right?'7% 11% 53%':'53% 11% 7%';
  return common+`
& .te-stage {
  padding: 8svh 7%; display: grid; align-items: center; grid-template-columns: 40fr 39fr; gap: 8%;
}
& .te-lead { grid-area: 1/${right?1:2}; }
& .te-screen {
  grid-area: 1/${right?2:1}; height: 76svh;
  clip-path: inset(0 round 50% 50% 0 0 / 48% 48% 0 0);
}
@media (width <= 740px) {
  & .te-stage { display: flex; flex-direction: column; padding: 5svh 6%; gap: 5svh; }
  & .te-lead { width: 100%; }
  & .te-lead h2 { font-size: clamp(2.35rem,11.4vw,5.2rem); }
  & .te-screen { width: 83%; height: 53svh; }
}
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) {
${moving}
  &[data-te-travel] .te-lead { ${two}: 7%; width: 38%; }
  &[data-te-travel] .te-screen {
    width: 100%; height: 100%;
    animation: te-arch auto cubic-bezier(.49,0,.26,1) both;
    animation-timeline: --te-view; animation-range: contain 28% contain 98%;
  }
  &[data-te-travel] .te-screen img {
    animation: te-align auto cubic-bezier(.49,0,.26,1) both;
    animation-timeline: --te-view; animation-range: contain 28% contain 98%;
  }
}
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) and (width <= 740px) {
  &[data-te-travel] .te-lead {
    ${two}: 6%; width: 88%; top: 4svh; transform: none;
    animation-name: te-up; animation-range: contain 0% contain 55%;
  }
  &[data-te-travel] .te-screen {
    animation-name: te-door; animation-timing-function: cubic-bezier(.35,.08,.42,1);
    animation-range: contain 0% contain 98%;
  }
  &[data-te-travel] .te-screen img { animation: none; }
}
@keyframes te-arch {
  from { clip-path: inset(11% ${sides} round 20vw 20vw 0 0 / 21vw 21vw 0 0); }
  to { clip-path: inset(0 round 0); }
}
@keyframes te-align {
  from { transform: translateX(${one==='left'?'-':''}23%) scale(1.05); }
  to { transform: none; }
}
@keyframes te-door {
  from { clip-path: inset(46% 13% 6% 13% round 40vw 40vw 0 0 / 40vw 40vw 0 0); }
  to { clip-path: inset(0 round 0); }
}
@keyframes te-up { to { translate: 0 -53svh; } }
`;
}
// Dim the fabric between its ridges. Project the light onto the cloth.
function velvet(seed){
  let x=0;
  const stops=[];
  while(x<100){
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    const w=4+(seed%630)*.01;
    const half=seed>>>20;
    for(const [t,a] of [[0,'b'],[.12,'8'],[.31,'0'],[.52,'3'],[.87,'c'],[1,'b']])
      stops.push('#000'+(t===.31?(half%4).toString():a)+' '+(x+t*w).toFixed(2)+'%');
    x+=w;
  }
  return 'linear-gradient(90deg, '+stops.join(', ')+')';
}

function curtain(seed){
  return common+`
& .te-lead { text-align: center; padding: 2rem 6%; }
& .te-bill { padding-inline: 5%; }
& .te-bill figure { margin: 3rem auto; max-width: 46rem; }
& .te-bill img { display: block; width: 100%; height: auto; }
&[data-te-ready] .te-stage { padding-bottom: 4svh; }
&[data-te-ready] .te-screen {
  width: min(91%, 160svh); height: min(68svh, 58vw); margin: 0 auto;
}
& .te-choices { padding: .5em 5vw; display: flex; flex-wrap: wrap; gap: .45em 2.4vw; justify-content: center; }
& .te-choices :is(h3,button) {
  font: inherit; font-size: clamp(1.45rem,4vw,5rem); font-weight: 580;
  line-height: 1.1; letter-spacing: -.03em; margin: 0; color: inherit;
  border: none; background: none; padding: .18em .1em; max-width: 100%; min-height: 44px;
}
& .te-choices button { cursor: pointer; }
& .te-choices button[aria-pressed=true] {
  text-decoration: underline; text-underline-offset: .15em; text-decoration-thickness: .055em;
}
& .te-choices button:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
& .te-note { margin: .85em auto; max-width: min(40ch,87%); text-wrap: pretty; text-align: center; line-height: 1.45; }
@media (width <= 740px) {
  & .te-lead h2 { font-size: clamp(2.35rem,11vw,5.2rem); }
  &[data-te-ready] .te-screen { height: min(64svh,122vw); width: 88%; }
}
@media screen and (prefers-reduced-motion:no-preference) and (forced-colors:none) {
${moving}
  &[data-te-travel] .te-lead {
    width: 100%; z-index: 3; color: #fff7eb;
    animation-range: contain 0% contain 38%;
  }
  &[data-te-travel] .te-lead h2 { color: inherit; max-width: 14ch; margin-inline: auto; }
  &[data-te-travel] .te-screen {
    position: absolute; inset: 0; margin: auto;
    --te-align: max(0svh,calc((92svh - min(68svh,58vw)) / 2));
    animation: te-project auto ease-in-out both, te-settle auto ease-out both;
    animation-timeline: --te-view, --te-view;
    animation-range: contain 10% contain 97%, exit 0% exit 36%;
  }
  &[data-te-travel] .te-stage::before, &[data-te-travel] .te-stage::after {
    content: ""; pointer-events: none; position: absolute; z-index: 2;
    inset: -2px auto -2px 0; width: calc(50% + 1px); transform-origin: left center;
    background:
      radial-gradient(ellipse at 70% 48%, #10031411 8%, #0c01054d 54%, #120105cc 98%),
      ${velvet(seed)} var(--te-cloth,#9e1225);
    animation: te-part auto cubic-bezier(.44,.07,.29,1) both;
    animation-timeline: --te-view; animation-range: contain 15% contain 100%;
  }
  &[data-te-travel] .te-stage::after {
    left: auto; right: 0;
    transform-origin: right center;
    background:
      radial-gradient(ellipse at 30% 48%, #10031411 8%, #0c01054d 54%, #120105cc 98%),
      ${velvet(seed^958873)} var(--te-cloth,#9e1225);
  }
  @media (width <= 740px) {
    &[data-te-travel] .te-screen { --te-align: max(0svh,calc((90svh - min(64svh,122vw)) / 2)); }
  }
}
@keyframes te-project { from { transform: scale(.89); } to { transform: none; } }
@keyframes te-settle { from { translate: 0 0; } to { translate: 0 var(--te-align); } }
@keyframes te-part {
  0% { transform: scaleX(1); }
  86% { transform: scaleX(.058); }
  100% { transform: scaleX(.08); }
}
`;
}

export function endStyles(mode,seed){
  const root='[data-taste-scene="'+mode+'"]';
  return (mode==='arch'?arch((seed>>>3)&1):curtain(seed)).trim().replaceAll('&',root)+'\n';
}
