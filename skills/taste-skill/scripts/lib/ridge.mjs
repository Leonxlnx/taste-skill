// An illustrated landscape for a change of scene. Draw once in Node. No location data.
import './help.mjs';
import { indexedAlpha } from './surface-water.mjs';

export const ridgeMatch=/\b(?:mountains?|summits?|alps|alpine|hiking|trekking|hikes?|hillwalking|highlands?|trail running|skiing|berg(?:e|hütte|tour|wandern)?|alpen|gebirge|gipfel|wanderungen?)\b/i;
export const ridgeNote='Move from sky to forest below a choice. Drop the illustration if the terrain is wrong.';

const inks=[
  ['fff5db','e8c396','90997c','305f55','15372e','fbefda','ff6035','ffc684'],
  ['ffeed6','e5b4ac','8e81a0','454267','161b36','f7e6df','eb472e','f4aa82'],
  ['f2f6f7','bccada','869bb0','3e6380','102641','e8f4fc','ffe5a7','e1eaf2']
];

function ridges(seed,palette){
  const W=2240,H=710,S=W+1;
  const view=seed%7;
  const pixels=Buffer.alloc(S*3*H);
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const unit=t=>t<0?0:t>1?1:t;
  const smooth=t=>{t=unit(t);return t*t*(3-2*t)};
  const mix=(a,b,t)=>a+(b-a)*t;
  function profile(span,amount,fall=.57){
    const row=new Float32Array(W);
    while(span>=2){
      let left=r()-.5;
      for(let x=0;x<W;x+=span){
        const right=r()-.5;
        for(let i=0;i<span&&x+i<W;i++)
          row[x+i]+=amount*mix(left,right,i/span);
        left=right;
      }
      amount*=fall;
      span>>=1;
    }
    return row;
  }
  const ridge=.202+.18*r(),rim=.5+.3*r();
  // Print with a small repeating screen in the shadow gradients.
  const plate=Uint8Array.from({length:64},(_,i)=>(i*31+((i>>3)*5)^((i>>2)*13))&63);
  const noise=(x,y)=>(plate[(x&7)+(y&7)*8]-31.5)/64;
  function face(place,height,range,base,air,snow,lean){
    const peak=profile(190,range,.59),rib=profile(120,1,.55),line=profile(190,55,.62);
    for(let i=0;i<W;i++){
      const u=i/W;
      peak[i]+=height+base*Math.min(1,Math.abs((u-place)/.168))**.81+
        32*Math.sin((u+place)*14);
      if(peak[i]<58)peak[i]=22+36*Math.exp((peak[i]-58)/36);
    }
    // Follow the grain down from the high points. Each octave distorts
    // the cut of the next. Use a long slope and a shorter one to light the rock.
    const rib2=profile(360,80,.51);
    const grain=profile(45,28,.54);
    const grit=profile(23,5,.75);
    for(let k=0;k<510;k++){
      let row=0;
      const cut=snow+.52*grit[k]+5*grain[k>>2];
      const darken=1-.7*smooth((k-208)/220);
      for(let x=0;x<W;x++){
        if(k<peak[x])continue;
        const t=k-peak[x],u=unit(t/168);
        const j=x+k*2;
        const bent=rib2[j%W]*.67+grain[(x-k+W)%W]+grit[(x+(k>>>1))%W];
        const at=Math.round(x+(t*(lean*(1-t/890)+rib[x]*.48)+bent)*(.24+.76*u));
        const i=Math.max(0,Math.min(W-1,at));
        const z=peak[i]+rib2[x]*.34+grain[i]*.41+grit[j%W];
        const a=z-row;
        row=z;
        const slope=(peak[Math.min(i+13,W-1)]-peak[Math.max(0,i-13)])/26;
        const large=peak[Math.min(x+30,W-1)]-peak[Math.max(0,x-30)];
        const norm=.16*a+.37*slope+.008*large+.06*grit[(i+k*2)%W]+.14*rib[j%W];
        const light=unit(.53+norm);
        const white=snow>0&&k<cut+.8*line[x]+.13*(peak[x]-height)+46*norm&&norm>-.24;
        const high=white ? .07+.19*(1-light) : .32+.67*(1-light);
        const tint=air*high*darken+.96*noise(x,k);
        pixels[k*S+x+1]=Math.min(31,Math.max(1,Math.round(tint)));
      }
    }
  }
  face(rim,192,109,103,10,236,.26);
  face(ridge,[47,86,49,94,152,146,69][view],143,299,18,156,-.31);
  face(.75+.16*r(),178,150,184,15,211,.31);
  function hill(layer,y,fn,range,weight,height){
    const jungle=profile(330,range,.52),wind=profile(160,1);
    const off=layer*S*H;
    const set=(x,y,n)=>{
      const p=off+y*S+x+1;
      if(x>=0&&x<W&&y>=0&&y<H&&pixels[p]<n)pixels[p]=n;
    };
    for(let x=0;x<W;x++){
      const top=Math.min(H-12,Math.max(0,Math.round(y+fn(x/W)+jungle[x])));
      const hue=u=>Math.round(weight*(1-(layer<2 ? .4 : 0)*smooth((u-top+30*wind[x]+.35*jungle[x])/155))+
        (layer<2 ? .92*noise(x,u) : 0));
      for(let k=top;k<H;k++)pixels[off+k*S+x+1]=hue(k);
      const h=height*(.45+.55*Math.abs(wind[x]))*(.45+r());
      if(r()*h>4)continue;
      const branch=Math.max(3,Math.round(h));
      const lean=(r()-.47)*.067;
      const ink=hue(top);
      const width=.094+r()*.15;
      const peak=top-branch;
      const thick=branch>85?1:0;
      const octave=2+Math.round(.019*branch);
      for(let i=0;i<branch;i++){
        const s=Math.floor(x+(branch-i)*lean),k=peak+i;
        for(let l=-thick;l<=thick;l++)set(s+l,k,ink);
        if(i<2||i%octave!==0)continue;
        const g=i/branch,w=width*(.02+.98*g**.89)*branch;
        for(const dx of [-1,1]){
          const size=w*(.62+r()*.4);
          const slope=.29+r()*.5;
          for(let j=1;j<=size;j++){
            const by=k+Math.round(j*slope+.22*Math.sin(j/3));
            const width=1+Math.round((1-j/size)*(.57+r()*.73)*octave);
            for(let l=-width;l<=width;l++){
              if(Math.abs(l)===width&&r()<.32)continue;
              set(s+dx*j,by+l,ink);
            }
          }
        }
      }
    }
  }
  hill(0,359,u=>49*Math.sin(10*u+4),60,11,5);
  hill(1,370,u=>142*u+42*Math.sin(9*u+5),65,15,13);
  hill(1,491,u=>-97*u+50*Math.cos(8*u-1.6),65,18,22);
  hill(1,430,u=>110*u+38*Math.cos(6*u+2),78,22,31);
  hill(2,551,u=>35*Math.sin(7*u+4)-77*u,54,24,49);
  const pass=.16*r()-.08;
  const horizon=[
    u=>168*Math.sin(3*(u+pass)),u=>232*u-32,u=>163*(1-u),u=>117*Math.sin(4*(u-pass))+21,
    u=>185-102*u,u=>11+157*u,u=>66+57*Math.sin(10*(u-pass))
  ][view];
  hill(2,449,horizon,85,31,[141,194,88,149,92,190,152][view]);
  const tones=palette.slice(0,5).map(hex=>hex.match(/../g).map(d=>parseInt(d,16)));
  const ramp=Array.from({length:32},(_,i)=>{
    const t=i/31*4,j=Math.min(3,Math.floor(t));
    return tones[j].map((c,k)=>Math.round(mix(c,tones[j+1][k],t-j)));
  });
  return indexedAlpha(W,H*3,pixels,ramp);
}

const css=`[data-taste-surface=ridge]{
 --ts-sky:SKY;--ts-ink:INK;--ts-sun:SUN;
 position:relative;isolation:isolate;color:var(--ts-ink);background:var(--ts-sky);
}
.ts-hills{display:block;position:relative;isolation:isolate;overflow:hidden;overflow:clip;pointer-events:none;transform:MIRROR;
 height:clamp(22rem,38vw,63rem);margin-block-start:1rem;
 background:linear-gradient(180deg,var(--ts-sky),transparent 55%,var(--ts-sky) 96%),
 radial-gradient(ellipse at 63% 62%,GLOW 0%,transparent 62%),DUSK}
.ts-hills .ts-sun{
 position:absolute;display:block;width:clamp(5rem,SIZE%,18rem);aspect-ratio:1;left:63%;top:30%;translate:-50% -50%;border-radius:100%;
 background:var(--ts-sun);
}
.ts-hills span:not(.ts-sun){
 display:block;position:absolute;inset:auto -12% -5% -12%;height:100%;
 background:url(surface.png) no-repeat center 0 / 100% 300%;
}
.ts-hills .ts-far{background-position:center top}
.ts-hills span.ts-mid{background-position:center 50%}
.ts-hills span.ts-near{background-position:center bottom}
.ts-hills::after{content:'';position:absolute;inset:auto 0 0;height:5%;background:var(--ts-ink)}
@media(max-aspect-ratio:4/5){
 .ts-hills span:not(.ts-sun){width:153%;left:-25%;}
 .ts-hills{height:clamp(18rem,65vw,24rem)}
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .ts-hills { view-timeline-name:--ts-ridge; }
    .ts-hills span {
      animation: ts-summit auto linear both;
      animation-timeline:--ts-ridge;
      animation-range: entry 0% entry 100%;
    }
    .ts-hills span.ts-sun{ --ts-x:-31%; --ts-y:132%; }
    .ts-hills span.ts-far{ --ts-x:1%; --ts-y:13%; }
    .ts-hills span.ts-mid{ --ts-x:4%; --ts-y:5%; }
    .ts-hills span.ts-near{ --ts-x:8%; --ts-y:-4%; }
  }
}
@keyframes ts-summit {
  from{ transform:translate(var(--ts-x),var(--ts-y)); }
  to{ transform:translate(0,0); }
}
@media print, (forced-colors: active){.ts-hills{display:none}}
.ts-birds{position:absolute;inset:0}
.ts-birds i{
 position:absolute;display:block;left:var(--ts-u);top:var(--ts-v);width:max(var(--ts-wing),.78rem);aspect-ratio:2
}
.ts-birds i::before,.ts-birds i::after{
 content:"";position:absolute;inset:0;background:var(--ts-ink)
}
.ts-birds i::before{
 clip-path:polygon(0 11%,23% 23%,46% 48%,54% 60%,67% 53%,81% 38%,91% 36%,100% 47%,81% 51%,58% 85%,51% 76%,32% 61%,22% 43%);
 transform-origin:50% 73%
}
.ts-birds i::after{clip-path:polygon(32% 84%,50% 67%,60% 65%,67% 72%,57% 77%,48% 76%)}
.ts-birds i:first-child{--ts-u:35%;--ts-v:26%;--ts-wing:2.1%}
.ts-birds i:nth-child(2){--ts-u:39%;--ts-v:19%;--ts-wing:1.55%}
.ts-birds i:nth-child(3){--ts-u:42%;--ts-v:23%;--ts-wing:1.35%}
.ts-birds i:nth-child(4){--ts-u:40%;--ts-v:31%;--ts-wing:2.5%}
.ts-birds i:nth-child(5){--ts-u:32%;--ts-v:33%;--ts-wing:1.28%}
.ts-birds i:nth-child(6){--ts-u:49%;--ts-v:22%;--ts-wing:1.52%}
@supports (animation-timeline: view()) {
 @media (prefers-reduced-motion: no-preference){
 .ts-birds i,.ts-birds i::before{
   animation:ts-flight auto linear both;
   animation-timeline:--ts-ridge;
   animation-range: entry 0% exit 100%;
 }
 .ts-birds i::before{animation-name:ts-beat}
 .ts-birds i:nth-child(even)::before{animation-range:entry 4% exit 89%}
 .ts-birds i:nth-child(3n)::before{animation-range:entry 36% exit 100%}
 }
}
@keyframes ts-flight {
 from {transform:translateX(-22vw) translateY(320%) scale(.67)}
 70% {transform:translateX(6vw) translateY(-68%) scale(.92)}
 to {transform:translateX(28vw) translateY(-130%)}
}
@keyframes ts-beat {
 0%,32%,60%,94% { transform:scaleY(.9) }
 18%,47%,82% { transform:scaleY(-.74) }
}
`;
const view=`<div class="ts-hills" aria-hidden="true">
    <span class="ts-sun"></span>
    <div class="ts-birds"><i></i><i></i><i></i><i></i><i></i><i></i></div>
    <span class="ts-far"></span><span class="ts-mid"></span><span class="ts-near"></span>
  </div>`;

export function landscape(seed){
  const palette=inks[seed%inks.length];
  const [ink,sky,sun,dusk]=palette.slice(4).map(hex=>'#'+hex);
  const mirror=seed%5<2?'scaleX(-1)':'none';
  const size=10+seed%9;
  const zone='<div data-taste-surface="ridge">\n  <!-- Content -->\n  '+view+'\n</div>\n';
  const study='<main><h1>Breakfast on the ridge</h1><p>We start in the dark with head torches. By the time the sun comes up over the pass, we’ll be pouring the coffee.</p></main>';
  return {
    'surface.png':ridges(seed,palette),
    'surface.css':css.replace('MIRROR',mirror).replace('SIZE',size).replace('SKY',sky).replace('INK',ink).replace('SUN',sun).replace('GLOW','#'+palette[0]).replace('DUSK',dusk),
    'surface-template.html':'<!-- '+ridgeNote+' Keep surface.css beside surface.png.\n'+
      '  Leave .ts-hills last. Match --ts-sky to the page. Continue '+ink+' below it. -->\n'+zone,
    'surface.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
      '<title>Ridges</title><link rel="stylesheet" href="surface.css">\n'+
      '<style>body{margin:0;color:'+sky+';background:'+ink+';font:100%/1.45 system-ui}body>p{margin:0;padding:16svh 6vw}'+
      'main{padding:10svh 6vw 0}main p{font-size:clamp(1.1rem,1.8vw,2rem);max-width:38ch}'+
      'h1{font-size:clamp(2.5rem,8vw,9rem);line-height:1;letter-spacing:-.05em;max-width:10ch;margin:0}</style>\n'+
      '<body><p>Scroll to see the sun rise.</p>'+zone.replace('<!-- Content -->',study)+
      '<p>An illustration of an imaginary valley. Match the sky and carry the last color into your next section.</p></body></html>\n'
  };
}
