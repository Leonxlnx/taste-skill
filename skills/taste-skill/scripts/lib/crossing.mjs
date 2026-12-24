// A decorative cut between a visit and the way back. Original scenery.
// Generate the masks once, keep palette and motion editable without JS.
import './help.mjs';

const crossingNote='Follow a ferry across the lake.';
const shoreNote='Sail past two headlands.';
const crossingMatch=/\b(?:ferr(?:y|ies)|lake steamers?|paddle steamers?|fähr(?:e|en|fahrt|anleger|verbindung)|dampfer)\b/i;
const shoreMatch=/\b(?:shoreline|headlands?|coastal|seafront|seaside|yacht harbou?r|sailing|sailboats?|regatta\w*|sea cliffs?|segel\w*|küste\w*|seebad)\b/i;

export const sea={crossing:crossingMatch,shore:shoreMatch};
export function offshore(kind,scene,roll,request,summary){
  return ['place','site'].includes(kind)&&!['arch','mapfold','curtain','ripple'].includes(scene)&&
    (request==='auto'||roll%3===0)&&!/\b(?:api|data lake|software|saas|source code)\b/i.test(summary);
}
export function approach(surface){
  const scene=surface==='crossing'?crossingNote:shoreNote;
  return {surface,seam:true,light:scene+' Fit --wake-sky to the page and --wake-base to the footer. Skip a second landscape.'};
}

const round=Math.round;
const pt=(x,y)=>round(x)+' '+round(y);
const path=(d,attrs='')=>'<path d="'+d+'"'+attrs+'/>';
const shape=(s,w=1600,h=500)=>{
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none">'+s+'</svg>';
  return 'url(data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+')';
};
function headland(r,near){
  const reach=near?390+240*r():1600;
  let outline='M0 224',trees='',mirror='';
  const phase=r()*7,n=near?1:3;
  const height=x=>{
    const f=x/reach;
    return near?22+82*Math.pow(1-f,.78)+11*Math.cos(f*12+phase)-29*Math.pow(f,3):
      (1-Math.pow(Math.sin(Math.PI*f),1.4)*.69)*(104+31*Math.cos(f*13+phase)+
        20*Math.sin(f*30+phase)+8*Math.cos(f*71));
  };
  for(let x=0;x<=reach;x+=n){
    const y=225-height(x)-r()*6;
    outline+='L'+pt(x,y);
    if(near&&r()<.21){
      const size=(7+72*r()**3)*Math.min(1,1.12-x/reach);
      let t='M'+pt(x,y-size);
      const delta=[];
      for(let j=1;j<=7;j++){
        const w=size*j*(.018+r()*.018);
        const row=y-size+j*size/7;
        t+='L'+pt(x+w,row+2)+' '+pt(x+.45*w,row-1);
        delta.unshift(pt(x-.5*w,row-2),pt(x-w,row+1));
      }
      trees+=t+'L'+pt(x,y+5)+' '+delta.join(' ')+'Z';
    }
    if(r()<.15)mirror+='M'+pt(x-13,226+26*r())+'h'+round(4+33*r())+'l-5 2h-31Z';
  }
  outline+='L'+pt(reach,223)+'Z';
  return shape(path(outline)+path(trees)+path(mirror,' opacity=".46"'));
}

function ripples(r){
  let marks='';
  for(let i=0;i<542;i++){
    const u=r()**1.5,x=r()*1640-40,y=225+u*204;
    const w=3+r()*(34+101*u),h=1+u*5*r();
    marks+='M'+pt(x,y)+'l'+pt(w,h*.25)+' '+pt(-w*.7,h*.63)+'Z';
  }
  return shape(path(marks));
}

function glitter(r){
  let marks='';
  for(let j=0;j<52;j++){
    const q=j/52,w=10+r()*115*(1-q*.91);
    const y=222+j*3;
    marks+='M'+pt(800-w*.5+q*73*(r()-.5),y)+'l'+pt(.85*w,1)+' '+pt(-w*.64,1+r()*3)+'Z';
  }
  return shape(path(marks));
}

function reeds(r){
  let bank='M-10 530';
  for(let x=-10;x<=1610;x+=5){
    const y=464+6*Math.sin(x/110)-98*Math.pow(Math.abs(x-800)/800,5);
    bank+='L'+pt(x,y-5*r());
  }
  const reeds=path(bank+'V530Z');
  bank='';
  for(let j=0;j<184;j++){
    const right=j%2,a=right?-1:1;
    const x=right?1600-305*r():420*r();
    const h=(8+142*r()**2)*Math.pow(Math.abs(x-800)/800,2);
    const y=464-86*Math.pow(Math.abs(x-800)/800,5);
    const bend=(r()-.26)*.55*a*h;
    const m=pt(x+bend*.28,y-h*.67);
    const tip=pt(x+bend,y-h);
    bank+='M'+pt(x,y+23)+'Q'+m+' '+tip+'Q'+pt(x+bend*.38+4*a,y-h*.7)+' '+pt(x+6*a,y+12)+'Z';
    if(h>60&&r()<.28)bank+='M'+pt(x+bend,y-h)+'q'+pt(a*7,-17)+' '+pt(a*16,-21)+'q'+pt(-a*3,19)+' '+pt(-a*16,24)+'Z';
  }
  return shape(reeds+path(bank));
}

function trail(r){
  let marks='M54 83Q226 55 455 12L483 14Q267 48 54 83ZM59 7L451 12 484 14Q269 19 59 7Z';
  for(let i=0;i<75;i++){
    const t=r();
    const x=456*(1-t),y=14+54*t*(r()-.18);
    marks+='M'+pt(x,y)+'l'+pt(8+66*r(),r()*-6)+'-26 4Z';
  }
  return shape(path(marks),500,90);
}

// Broken rock on the open coast. The headlands leave a shipping lane.
function cliff(r,part){
  const front=part===2;
  const edge=(x,t)=>{
    if(front)return 458-117*Math.abs(t-.45)**2.4-42*Math.exp(-((t-.86)**2)*240)-10*Math.cos(t*42);
    const stage=part?x:1600-x;
    const floor=part?62:136;
    const rise=part?610:510;
    return floor+stage*.06+Math.floor(stage/165)*8+6*Math.cos(stage/33)+
      (188-floor)*Math.min(1.7,(stage/rise)**3)+38*Math.exp(-(((stage-281)/35)**2));
  };
  let s='M0 '+(front?535:225),rocks='';
  for(let x=0;x<=1600;x+=6){
    const y=round(Math.min(front?500:225,edge(x,x/1600)+r()*11));
    s+='L'+pt(x,y);
    if(!front&&y<220&&r()>.5){
      const size=r()*(224-y);
      rocks+='M'+pt(x+4,y-2)+'l'+pt(-size*.32,size)+' '+pt(9,-size*.53)+'Z';
    }
  }
  return shape(path(s+'V'+(front?535:225)+'Z')+path(rocks));
}

// The hull ends at the waterline. The cabin windows are holes in the cut.
function vessel(steam){
  const rig=d=>path(d,' fill="none" stroke="black" stroke-width="1.25"');
  if(!steam)return shape(
    path('M17 136Q83 141 189 132L170 147H47L34 142H17ZM84 8H86V137H84ZM81 11Q43 60 24 126Q54 123 82 128ZM90 15Q137 92 174 124Q147 115 94 128Q77 84 90 15Z')+
    path('M80 10L50 20 80 22ZM106 132H127L132 137H100Z')+rig('M13 138L86 8 190 135M22 135L22 126M83 135V131M169 135V122'),200,150);
  let glass='',rail='';
  for(let i=0;i<13;i++)glass+='M'+(27+i*13)+' 101h9v12h-9Z';
  for(let i=0;i<5;i++)glass+='M'+(120+i*12)+' 79h8v9h-8Z';
  for(let i=0;i<11;i++)rail+='M'+(17+i*17)+' 118v9';
  return shape(
    path('M4 123Q118 132 236 118L214 143Q149 154 33 147L17 137Z M38 134H96V136H38Z M202 130a3 3 0 1 1-6 0a3 3 0 1 1 6 0',' fill-rule="evenodd"')+
    path('M15 94H202V98H195V122H24V98H15Z M112 94V75H108V72H184L180 92Z '+glass,' fill-rule="evenodd"')+
    path('M74 90L68 62H86L92 91ZM65 59H88V64H65ZM127 70L130 19H132V71Z M131 20L105 23L115 27L105 31L131 30Z M119 41H143V43H119ZM144 64H165V70H144ZM48 82H60L67 92H39Z')+
    rig('M18 127L13 79M9 115Q116 119 229 111V120M140 47L225 120M32 94L130 38M27 89H107M37 89V94M102 89V94M95 89V94M23 120H189'+rail)+
    path('M1 141Q12 139 40 147H4L16 144H1ZM219 142Q235 130 236 138L226 141L239 142H214Z'),240,150);
}
function artwork(seed,ferry,day){
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const parts={
    back:ferry?headland(r,false):cliff(r,0),
    trees:ferry?headland(r,true):cliff(r,1),
    chop:ripples(r),
    bank:ferry?reeds(r):cliff(r,2),
    boat:vessel(ferry),
    spray:trail(r)
  };
  if(day)parts.glint=glitter(r);
  else{
    // Distant gulls in an overcast sky.
    let flock='';
    for(let i=0;i<5;i++){
      const n=8+12*r();
      flock+='M'+pt(630+i*55,30+96*r())+'q'+pt(.75*n,0)+' '+pt(n,.5*n)+
        'q'+pt(.2*n,-.44*n)+' '+pt(n,-.56*n)+'q'+pt(-.63*n,.25*n)+' '+pt(-n,.81*n)+'Z';
    }
    parts['sky-art']=shape(path(flock));
  }
  return '.ts-wake {\n  --tw-on: block;\n'+Object.entries(parts).map(([k,v])=>'  --tw-'+k+': '+v+';').join('\n')+'\n}\n';
}

const crossingCSS=`@import 'surface-art.css';
.ts-wake {
  display:var(--tw-on,none);
  --tw-ink: var(--wake-ink,#113936);
  --tw-sky: var(--wake-sky,#fff9ea);
  --tw-sun: var(--wake-sun,color-mix(in srgb,currentColor 65%,var(--tw-sky)));
  --tw-view: HORIZON%;
  container-type:inline-size;
  overflow: hidden;
  overflow: clip;
  isolation: isolate;
  pointer-events: none;
  position: relative;
  height: clamp(11.5rem,29.75vw,39rem);
  background: var(--tw-sky);
  color: var(--tw-ink);
  transform: scaleX(MIRROR);
}
.ts-wake > span,.ts-wake span::before,.ts-wake span::after {
  display:block;
  position:absolute;
  inset:0;
  background: currentColor;
  mask: var(--tw-mask,linear-gradient(black,black)) 50% / 100% 100% no-repeat;
}
.ts-wake .tw-sun {
  top:10%;bottom:auto;left:var(--tw-view);right:auto;
  height: 31%;
  aspect-ratio: 1;
  background: var(--tw-sun);
  border-radius: 50%;
  translate:-50%;
}
.ts-wake .tw-gulls { --tw-mask:var(--tw-sky-art);left:calc(var(--tw-view) - 48%);right:calc(48% - var(--tw-view)); }
.ts-wake .tw-distance {
  --tw-mask:var(--tw-back);left:-9%;right:-9%;
  background:color-mix(in srgb,currentColor 34%,var(--tw-sky));
}
.ts-wake .tw-trees { --tw-mask:var(--tw-trees);left:-7%;right:-7%;background:color-mix(in srgb,currentColor 76%,var(--tw-sky)); }
.ts-wake .tw-lake {
  inset:44% 0 0;
  background:linear-gradient(to bottom,color-mix(in srgb,currentColor 16%,var(--tw-sky)),currentColor 111%);
}
.ts-wake .tw-texture { --tw-mask:var(--tw-chop);color:var(--tw-sky);opacity:.82;left:-9%;right:-9% }
.ts-wake .tw-light { --tw-mask:var(--tw-glint);left:calc(var(--tw-view) - 50%);right:calc(50% - var(--tw-view));color:var(--tw-sky); }
.ts-wake .tw-reeds { --tw-mask:var(--tw-bank);left:-8%;right:-8%;background:var(--wake-base,var(--tw-sky)) }
.ts-wake .tw-ship {
  top:64%;
  left:50%;
  width:min(33%,clamp(6.5rem,14%,22rem));
  height:auto;
  aspect-ratio:VESSEL;
  bottom:auto;right:auto;
  background:transparent;
  mask:none;
  translate:-50% -100%;
  transform-origin:50% 98%;
}
.ts-wake .tw-ship::before {
  content:"";
  --tw-mask:var(--tw-boat);
}
.ts-wake .tw-ship::after {
  content:"";
  --tw-mask:var(--tw-boat);
  opacity:.45;
  top:100%;bottom:-54%;
  transform:scaleY(-1) skewX(8deg);
  background:repeating-linear-gradient(0deg,transparent 0 4%,currentColor 4% 12%);
}
.ts-wake .tw-ship i {
  position:absolute;
  right:78%;width:180%;top:92%;height:36%;
  mask:var(--tw-spray) center / 100% 100% no-repeat;
  background:var(--tw-sky);
}
@supports (animation-timeline: view()) {
  @media screen and (prefers-reduced-motion: no-preference) {
    .ts-wake { view-timeline-name:--ts-cross; }
    .ts-wake > span:where(:not(.tw-lake)) {
      animation:tw-blow linear both;
      animation-timeline:--ts-cross;
      animation-range:entry 12% cover 84%;
    }
    .ts-wake .tw-sun { animation-name:tw-rise }
    .ts-wake .tw-trees { --tw-drift:3%; }
    .ts-wake .tw-distance { --tw-drift:.8%; }
    .ts-wake .tw-reeds { --tw-drift:6%; }
    .ts-wake .tw-ship { animation-name:tw-cross;animation-range:entry 35% cover 77%; }
    .ts-wake .tw-light { --tw-drift:.3%; }
  }
}
@keyframes tw-blow {
  from{ transform:translateX(var(--tw-drift,5%)); }
  to{ transform:translateX(calc(-1 * var(--tw-drift,5%))); }
}
@keyframes tw-rise {
  from{ transform:translateY(44%); }
  to{ transform:translateY(-18%); }
}
@keyframes tw-cross {
  0% { transform:translateX(-22cqw) translateY(3%) rotate(1deg) }
  31% { transform:translateX(-9cqw) translateY(-2%) rotate(-1.5deg) }
  62% { transform:translateX(4cqw) translateY(1%) rotate(1.3deg) }
  86% { transform:translateX(14cqw) translateY(-1%) rotate(-1deg) }
  100% { transform:translateX(20cqw) }
}
@supports not ((mask-image:linear-gradient(black,black)) and (color:color-mix(in srgb,black,white))) {
  .ts-wake { display:none; }
}
@media print, (forced-colors: active){ .ts-wake{display:none} }
`;
export function crossing(seed,mode){
  const ferry=mode==='crossing',day=((seed^seed>>>8)>>>0)%7>2;
  const flip=seed%5<2?-1:1;
  const labels=[day?'sun':'gulls','distance','trees','lake',...(day?['light']:[]),'texture','ship','reeds'];
  const layer='<div class="ts-wake" aria-hidden="true">'+labels.map(s=>'<span class="tw-'+s+'">'+(s==='ship'?'<i></i>':'')+'</span>').join('')+'</div>';
  const content='<div data-taste-surface="'+(ferry?'crossing':'shore')+'">\n  <!-- Content -->\n  '+layer+'\n</div>\n';
  return {
    'surface-art.css':artwork(seed,ferry,day),
    'surface.css':crossingCSS.replace('MIRROR',flip).replace('HORIZON',49+(seed%23)).replace('VESSEL',ferry?'240/150':'200/150'),
    'surface-template.html':'<!-- '+(ferry?crossingNote:shoreNote)+' Keep surface-art.css beside surface.css.\n'+
      '  On body match --wake-sky to the page, --wake-ink to the text.'+(day?' Optionally set --wake-sun to a brand color.':'')+'\n'+
      '  If the footer has another background, set --wake-base to that color.\n'+
      '  Place .ts-wake before the footer. Remove it if the site blocks data: images. -->\n'+content,
    'surface.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<title>Crossing</title><link rel="stylesheet" href="surface.css">\n'+
      '<style>body{margin:0;--wake-ink:#113936;--wake-sky:#fff9ea;--wake-base:var(--wake-ink);color:var(--wake-ink);background:var(--wake-sky);font:100%/1.5 system-ui}'+
      'main,footer{box-sizing:border-box;padding:12vh 6vw;min-height:84svh}h1{font-size:clamp(2.4rem,8vw,9rem);line-height:1;letter-spacing:-.05em;max-width:10ch}'+
      'footer{background:var(--wake-ink);color:var(--wake-sky)}p{max-width:36em}</style>\n<body>'+
      content.replace('<!-- Content -->','<main><p>Scroll to follow the boat.</p><h1>Across the water</h1></main>')+
      '<footer><p>This shore is an illustration. Use a real map for directions. Carry the last color into the footer.</p></footer></body></html>\n'
  };
}
