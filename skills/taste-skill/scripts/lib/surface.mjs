// Cast editable optical layers on real page surfaces. Original geometry.
// No image input, DOM sampling, dependencies or browser script.
import './help.mjs';
import { hash } from './style-random.mjs';
import { water } from './surface-water.mjs';
import { ridgeMatch, ridgeNote, landscape } from './ridge.mjs';
import { sea, offshore, approach, crossing } from './crossing.mjs';

const cast={
  ...sea,
  ridge:ridgeMatch,
  canopy:/\b(olives?|olive oils?|olive trees?|groves?|vineyards?|orchards?|gardens?|nursery|plants?|trees?|woods?|forest|botanical|tea|oliven\w*|wald|garten|pflanzen\w*|weinberg|blumen\w*)\b/i,
  window:/\b(hotel|rooms?|interiors?|villa|apartments?|lodg(?:e|ing)|guesthouse|furniture|inn|cottages?|cabins?|fenster|hotelzimmer|zimmer|ferienwohnung|pension|unterkunft|innenarchitektur)\b/i,
  beam:/\b(theatre|theater|cinema|films?|screenings?|concerts?|stage|projection|lighting|kino|konzert\w*|bühne|licht|filmfest\w*|filmvorführung\w*)\b/i,
  pool:/\b(swim\w*|tide|water|pool|ocean|lake|coast|aquatic|lakefront|seaside|surfing|sailing|beach|dive|gardasee|bodensee|küste|wasser|meer|strand|schwimm\w*)\b/i
};
const notes={
  ridge:ridgeNote,
  canopy:'Cast leaf shadows on a light ground.',
  window:'Let window light fall across a pale surface.',
  beam:'Project light across a dark surface.',
  pool:'Reflect moving water onto a dark ground.'
};

// Match only the public summary. No words, photos or paths enter the files.
export function lightPlan({kind,seed,scene},{surface,drawn,summary='',notes:custom,scene:request}={}){
  if(surface==='off')return;
  const auto=surface===undefined||surface==='auto';
  if(!auto&&(typeof surface!=='string'||!Object.hasOwn(cast,surface)))throw Error('Choose a surface from --help.');
  if(kind==='dashboard'){
    if(!auto)throw Error('Use a surface on a public page.');
    return;
  }
  if(auto){
    if(custom||request==='off')return;
    const roll=hash('light/'+kind+'/'+seed);
    const fits=Object.keys(cast).filter(k=>!(scene==='ripple'&&k==='pool')&&
      (!sea[k]||offshore(kind,scene,roll,surface,summary))&&
      (k!=='ridge'||!['arch','mapfold'].includes(scene)&&['place','site'].includes(kind))&&
      !drawn?.has('light/'+k)&&cast[k].test(summary));
    if(!fits.length||surface===undefined&&(roll&3)<(fits.length>1?1:2))return;
    surface=fits[(roll>>>2)%fits.length];
  }
  drawn?.add('light/'+surface);
  if(sea[surface])return approach(surface);
  return {surface,light:notes[surface]+' Use surface-template.html once near the decision. Check ink in motion.'};
}

const pointText=(x,y)=>Math.round(x)+' '+Math.round(y);
const rad=angle=>angle*Math.PI/180;
const offset=([x,y],a,l)=>[x+l*Math.cos(rad(a)),y+l*Math.sin(rad(a))];
const point=p=>pointText(...p);
const surfacePath=(d,attrs='')=>'<path d="'+d+'"'+attrs+'/>';
const rnd=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

function branches(r,soft){
  const bits=[];
  function leaf(p,a,h){
    const w=h*(.12+r()*.21);
    const m=offset(p,a,h*(.35+.3*r()));
    const bend=(r()-.5)*w*1.6;
    const c1=offset(m,a+90,w+bend),c2=offset(m,a-90,w-bend);
    bits.push(surfacePath('M'+point(p)+'Q'+point(c1)+' '+point(offset(p,a,h))+'Q'+point(c2)+' '+point(p)+'Z'));
  }
  function twig(p,angle,len,weight,n){
    const end=offset(p,angle,len);
    const mid=offset(p,angle+(r()-.5)*50,len*.48);
    const at=t=>p.map((c,i)=>c*(1-t)*(1-t)+2*mid[i]*(1-t)*t+end[i]*t*t);
    const side=angle+90;
    const thick=(q,f)=>point(offset(q,side,weight*f));
    bits.push(surfacePath('M'+thick(p,1)+'Q'+thick(mid,.49)+' '+point(end)+'Q'+thick(mid,-.65)+' '+thick(p,-1)+'Z'));
    const count=n>0?5:7;
    for(let i=0;i<count;i++){
      const sign=i%2?1:-1;
      const t=.12+(.83*(i+r()*.63)/count);
      const turn=angle+sign*(25+34*r())*.85;
      if(n&&r()>.09)twig(at(t),turn,len*(.51-.22*t)*(.9+.56*r()),Math.max(1.7,weight*.4),n-1);
      else{
        const h=(soft?175:132)*(.43+.74*r())*(1-t*.26);
        leaf(at(t),turn+(r()-.4)*56,h);
        if(r()>.63)leaf(at(t),turn+sign*(36+r()*22),h*.94);
      }
    }
    leaf(at(.89),angle,80+62*r());
  }
  if(soft){
    twig([1780,120],156,1010,21,2);
    twig([545,-120],120,430,10,1);
    twig([1720,680],143,710,12,1);
  }else{
    twig([1684,-65],143,872,17,2);
    twig([1675,562],112,486,12,1);
  }
  return bits.join('');
}

function panes(r){
  // The rays converge towards a single vanishing point beyond the wall.
  const a=132+r()*208,b=400+r()*180;
  const pt=(s,t)=>point([a+1500*s+(t-.5)*b,-60-540*s+t*(1380+270*s)]);
  let d='M-200 -200H1800V1200H-200Z';
  const panes=r()>.45?3:4;
  for(let i=0;i<panes;i++){
    const a=i/panes+.012,b=(i+1)/panes-.015;
    for(const [u,v] of [[0,.54],[.563,1]])d+=' M'+pt(a,u)+'L'+pt(b,u)+' '+pt(b,v)+' '+pt(a,v)+'Z';
  }
  return surfacePath(d,' fill-rule="evenodd"');
}

function projector(r,soft){
  const pivot=[1700,135+r()*560];
  let d='';
  if(soft){
    for(let i=0;i<5;i++){
      const angle=150+r()*50;
      d+=surfacePath('M'+point(pivot)+' L'+point(offset(pivot,angle,2480))+' '+point(offset(pivot,angle+8+r()*14,2480))+'Z',' opacity="'+(.15+r()*.36).toFixed(2)+'"');
    }
    return d;
  }
  for(let i=0;i<83;i++){
    const [x,y]=offset(pivot,150+44*r(),300+1700*r());
    d+='<circle cx="'+Math.round(x)+'" cy="'+Math.round(y)+'" r="'+(r()*r()*8+1).toFixed(1)+'" opacity="'+(.2+.7*r()).toFixed(1)+'"/>';
  }
  return d;
}

function layer(mode,seed,soft){
  const r=rnd(seed^(soft?0x5ced6be:0x1af13a));
  const content=mode==='beam'?projector(r,soft):mode==='window'&&!soft?panes(r):branches(r,soft);
  const blur=mode==='beam'?(soft?16:1.75):soft?23:mode==='window'?8:4.7;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">'+
    '<defs><filter id="f" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">'+
    '<feGaussianBlur stdDeviation="'+blur+'"/></filter></defs>'+
    '<g fill="'+(mode==='beam'?'#fffbef':'#10170e')+'" filter="url(#f)">'+content+'</g></svg>\n';
}
export function surfaceFiles(mode,seed){
  if(typeof mode!=='string'||!Object.hasOwn(cast,mode)||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('Check the surface and seed.');
  if(sea[mode])return crossing(seed,mode);
  if(mode==='ridge')return landscape(seed);
  const selector='[data-taste-surface="'+mode+'"]',pool=mode==='pool',dark=mode==='beam'||pool;
  const css=`
& {
  position: relative; isolation: isolate;
  --ts-power: ${dark ? .24 : .18};
}
& > .ts-light {
  position: absolute; inset: 0;
  pointer-events: none; user-select: none;
  overflow: hidden; overflow: clip; z-index: -1;
  opacity: var(--ts-power);
  transform: scaleX(var(--ts-side,1));${pool?'\n  mask-image: linear-gradient(110deg, #0003, #000 75%);':''}
}
& > .ts-light::before, & > .ts-light::after {
  content: "";
  position: absolute; inset: -10%;
  background: url(${pool?'surface.png':'surface-far.svg'}) 64% 38% / cover no-repeat;
  transform-origin: ${mode==='beam'?'100% 42%':'88% 16%'};
}
${pool?'& > .ts-light::before { filter: blur(7px); opacity: .8; background-position: 12% 65%; scale: 1.15; }':''}
& > .ts-light::after {
  ${pool?'filter: blur(.75px);':'background-image: url(surface-near.svg);'}
  background-position: ${dark?'60%':'82%'} 45%;
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    & > .ts-light { view-timeline-name: --ts-surface; }
    & > .ts-light::before, & > .ts-light::after {
      animation: ts-${mode}-light auto linear both;
      animation-timeline: --ts-surface;
    }
    & > .ts-light::after { animation-name: ts-${mode}-near; }
  }
}
@keyframes ts-${mode}-light {
  from { transform: scale(1.05) translate(-3%, 1%) rotate(-2deg); }
  to   { transform: scale(1.09) translate(4%, -4%) rotate(2deg); }
}
@keyframes ts-${mode}-near {
  from { transform: translate(4%, -2%) rotate(2deg); }
  to   { transform: translate(-4%, 3%) rotate(-2deg); }
}
@media print, (forced-colors: active) {
  & > .ts-light { display: none; }
}
`;
  const zone='<div data-taste-surface="'+mode+'">\n  <div class="ts-light" aria-hidden="true"></div>\n  <!-- Content -->\n</div>\n';
  const study={canopy:'In the grove',window:'Afternoon sun',beam:'Before the film',pool:'By the water'}[mode];
  const base=pool?'#11454a':dark?'#13131a':'#f8f6f0',ink=dark?'#fff':'#201e18';
  return {
    ...(pool?{'surface.png':water(seed)}:{'surface-far.svg':layer(mode,seed,true),'surface-near.svg':layer(mode,seed,false)}),
    'surface.css':css.trim().replaceAll('&',selector)+'\n',
    'surface-template.html':'<!-- '+notes[mode]+' Keep surface.css beside its artwork.\n'+
      '  Place your own sections inside. Set color and background. Set --ts-side to -1 to mirror.\n'+
      '  Check contrast throughout the scroll. Lower --ts-power if necessary. -->\n'+zone,
    'surface.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<title>Light study · '+mode+'</title><link rel="stylesheet" href="surface.css">\n'+
      '<style>body{margin:0;color:'+ink+';background:'+base+';font:100%/1.5 system-ui}body>p{margin:0;padding:16svh 6vw}'+
      'main{display:grid;align-content:center;min-height:110svh;padding:0 6vw}h1{font-size:clamp(2.4rem,8vw,9rem);line-height:1;letter-spacing:-.04em;max-width:9ch}</style>\n'+
      '<body><p>Scroll to preview the light.</p>'+zone.replace('<!-- Content -->','<main><h1>'+study+'</h1></main>')+
      '<p>Use your own colors. Check the brightest and darkest parts behind the words.</p></body></html>\n'
  };
}
