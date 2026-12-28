// A strip of time marks bends into a dial around two actual times.
import './help.mjs';
export const dialCue='Roll one time strip into a dial. Put each time by its heading. Use two known times on one local day or leave the sections separate.';
export function dialPair({kind,steps},{media,summary,artSet},runs,explicit){
  const pair=runs.filter(r=>r.group.length===2);
  if(!explicit&&(!summary||artSet||media&&!['type','ui','data'].includes(media)||
    /\b(?:quiet|calm|restrained|static|ruhig\w*|barrierefrei)\b/i.test(summary)))return;
  const opening=steps[0].label;
  if(kind==='software'&&opening==='Watch')
    return pair.find(r=>r.group[0].label==='Window'&&r.group[1].label==='Silence');
  if(['Event','Bill'].includes(opening)&&media==='type'&&
    /\b(?:doors(?: open)?|einlass)\b/i.test(summary)&&
    (summary.match(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b/g)||[]).length>=2)
    return pair.find(r=>['Highlight','Bill'].includes(r.group[0].label));
  if(explicit)return pair[0];
}

const css=`&{
  position:relative;isolation:isolate;
  --tv-size:calc(100svh - var(--tc-top,0px));
  --tv-hand:#f15b28;
}
& > section{display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:1em;justify-items:center;text-align:center;padding:7vmin 4vw;margin:0;scroll-margin-top:var(--tc-top,0px)}
& .tc-art{font:inherit;font-weight:550;font-size:clamp(min(3rem,17vw),10vw,10rem);font-variant-numeric:tabular-nums;letter-spacing:-.065em;line-height:1}
& .tc-copy h2{color:inherit;text-wrap:balance;font-size:clamp(1.375rem,min(6vw,4svh),4.5rem);line-height:1.04;letter-spacing:-.032em;margin:0}
&[data-tc-run]{display:grid;grid-template:repeat(2,var(--tv-size))/minmax(0,1fr);overflow:clip}
&[data-tc-run] > canvas{
  position:sticky;pointer-events:none;top:var(--tc-top,0px);grid-area:1/1/-1;
  width:100%;height:var(--tv-size);display:block;align-self:start;z-index:-1
}
&[data-tc-run] > section{grid-area:1/1;align-items:center;padding:0;gap:0;pointer-events:none}
&[data-tc-run] > section:last-of-type{grid-row:2}
&[data-tc-run] > section > *{grid-area:1/1;min-width:0;margin:0;transform:translateY(var(--tv-y))}
&[data-tc-run] .tc-art{font-size:clamp(2rem,min(15vw,var(--tv-type),.126 * var(--tv-size)),10rem);white-space:nowrap;width:max-content;overflow:clip;line-height:1.12}
&[data-tc-run] time{display:block;transform:translateY(var(--tv-roll))}
&[data-tc-run] .tc-copy{width:min(88%,var(--tv-width));opacity:var(--tv-show)}
`.replaceAll('&','[data-taste-chapter=dial]');

export function moments(list){
  const values=[];
  for(const time of list){
    const digits=/^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
    if(!digits)return;
    values.push(+digits[1]*60 + +digits[2]);
  }
  const [a,b]=values;
  if(values.length!==2||a>=b)return;
  const close=b-a<=45;
  const first=close?Math.max(0,Math.min(1380,a-10)):0;
  const n=close?60:1440;
  const labels=[0,1,2,3].map(i=>{
    const v=first+i*n/4;
    return String(Math.floor(v/60)).padStart(2,'0')+(close?':'+String(v%60).padStart(2,'0'):'');
  });
  return {begin:(a-first)/n,end:(b-first)/n,labels,count:close?60:96};
}

export function vanes(w,h,p,begin,end,blade,face,hand,bars=96,roll=+(p>=.5)){
  const {sin,cos,min,max,PI,abs}=Math,tau=PI*2;
  const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t));
  const b=smooth((p-.04)/.77),m=smooth((p-.36)/.53);
  const sparse=w<h*.995;
  const diameter=min(w*.89,h*(sparse?.62:.93)),ring=diameter*.397;
  const wave=sin(p*PI);
  const clockCenter=sparse?h*.455:h*.5;
  const full=.837*w/tau;
  const bow=max(.00001,b);
  const angle=PI*b;
  const stretchX=b<.5?sin(angle)/bow:1/b;
  const stretchY=(1-cos(angle))/bow;
  const hi=min(.273*h,.284*w);
  const bladeY=(1-b)*hi*.56+b*ring*.207;
  const radius=min(full+(ring-full)*b,(w*.453-bladeY*sin(min(angle,PI/2)))/max(.01,stretchX),h*(.705+.052*b)/max(.01,stretchY));
  const y0=(1-b)*(sparse?h*.235:h*.25)+b*(clockCenter-ring)-h*.024*wave;
  const step=tau*radius/bars;
  const tilt=.23*wave,co=cos(tilt),si=sin(tilt);
  const aim=x=>tau*(x-.5);
  function stem(x,y=0,z=0,dx=0){
    const u=aim(x),a=u*b,s=sin(a),c=cos(a);
    const ax=(b?s/b:u)*radius+s*y+c*dx;
    const ay=y0+(1-c)*radius/bow-c*y+s*dx;
    const ty=(ay-clockCenter)*co-si*z;
    const tz=(ay-clockCenter)*si+co*z;
    const d=1/(1-tz/(1.32*max(w,h)));
    return [w/2+ax*d,clockCenter+ty*d,tz];
  }
  let pts=[];
  const now=begin+(end-begin)*m;
  for(let i=0;i<bars;i++){
    const x=(i+.5-.5*b)/bars;
    const yaw=1.41*sin(x*3.1*PI+2.7-5*p)*(1-b)+.6*wave*sin(x*8-14*p);
    const pulse=.5+.5*cos(x*14-13*p);
    const spin=(.12+.68*pulse)*(1-b)+wave*sin(9*x+7*p);
    const width=step*(.442-.076*b),depth=step*.14;
    const len=(1-b)*hi+(b*ring*(i%(bars===96?4:5)?.237:.337));
    const cs=cos(spin),ss=sin(spin),cy=cos(yaw),sy=sin(yaw);
    const active=i/bars>=begin&&i/bars<now;
    const unit=[];
    for(let n=0;n<8;n++){
      const y=n&2?len*.5:-len*.5,z=n&4?depth:-depth;
      const a=(n&1?width:-width)*(1+y*b/radius);
      const t=cy*z-sy*a;
      unit.push(stem(x,y*cs-t*ss,y*ss+t*cs,a*cy+z*sy));
    }
    const sheen=sin(aim(x)*b*.86-yaw*1.72+spin*.7+.4);
    for(const [a,q,c,d,v] of [[4,5,7,6,0],[1,0,2,3,-55],[0,4,6,2,-52],[5,1,3,7,-66],[6,7,3,2,26],[0,1,5,4,-72]]){
      const A=unit[a],B=unit[q],C=unit[c],D=unit[d];
      if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>=0)continue;
      pts.push([(A[2]+B[2]+C[2]+D[2])/4,[A,B,C,D],max(55,min(235,132+61*sheen+v+82*Math.pow(abs(sheen),19))),active]);
    }
  }
  pts.sort((a,b)=>a[0]-b[0]).forEach(([,q,v,k])=>blade(q,v,k));
  for(let i=0;i<4;i++)face(stem(i/4,-ring*.268),i,smooth((b-.945)/.054));
  const spread=bladeY*(1-.23*wave);
  for(const t of [begin,end]){
    const active=(t===end)===(roll>=.5);
    if(active||m)hand(stem(t,-spread),stem(t,spread),active,active?1:smooth(m*8));
  }
}

function mount(vanes,moments){
  if(!('ResizeObserver'in window&&'AbortController'in window&&'IntersectionObserver'in window&&CSS.supports('height:1svh')&&CSS.supports('overflow:clip')))return;
  const flat=matchMedia('(prefers-reduced-motion:reduce),(forced-colors:active),print');
  for(const root of document.querySelectorAll('[data-taste-chapter=dial]:not([data-tc-mounted])')){
    const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
    if(!g)continue;
    const controls=new AbortController(),signal=controls.signal;
    let w,h,r,tall,near=true,live=false,resize=true,frame,content,times,prior,stamp,mix,wide;
    const release=()=>{
      root.removeAttribute('data-tc-run');
      root.style.removeProperty('--tv-width');
      root.style.removeProperty('--tv-type');
      canvas.hidden=true;
      canvas.width=0;
      for(const row of content||[])for(const el of row)
        for(const key of ['--tv-y','--tv-roll','--tv-show'])el.style.removeProperty(key);
      live=false;
      prior=undefined;
    };
    canvas.hidden=true;
    canvas.setAttribute('aria-hidden','true');
    root.prepend(canvas);
    root.setAttribute('data-tc-mounted','');
    function measure(){
      release();
      if(flat.matches||root.querySelector('button,a,input,select,textarea,video,audio,iframe,summary,[tabindex],[contenteditable]'))return;
      const rows=Array.from(root.querySelectorAll(':scope > section'));
      content=rows.map(s=>[s.querySelector('.tc-art'),s.querySelector('.tc-copy')].filter(Boolean));
      if(content.length!==2||content.some(row=>row.length!==2))return;
      times=moments(content.map(([number])=>number.querySelector('time')?.dateTime));
      if(!times)return;
      root.setAttribute('data-tc-run','');
      canvas.hidden=false;
      w=canvas.clientWidth;h=canvas.clientHeight;wide=root.offsetWidth;
      if(w<280||h<400||h>innerHeight+1||Math.max(w,h)>6000||h>w*3.6)return release();
      tall=w<h*.995;
      r=Math.min(w*.89,h*(tall?.62:.93))*.397;
      root.style.setProperty('--tv-type',r*.42+'px');
      root.style.setProperty('--tv-width',(tall?w*.9:r*1.215)+'px');
      const [a,b]=[0,1].map(i=>Math.max(...content.map(row=>row[i].offsetHeight)));
      const width=Math.max(...content.map(([t])=>t.offsetWidth));
      const gap=Math.min(24,r*.062);
      if(width>r*1.23||content.some(row=>row.some(e=>e.scrollWidth>e.clientWidth+1))||
        (tall?b>h*.215:a+b+gap>r*.999))return release();
      const f=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3000000/(w*h)));
      canvas.width=Math.round(w*f);canvas.height=Math.round(h*f);
      g.scale(canvas.width/w,canvas.height/h);
      times.y0=[h*.642-(b+gap)/2,h*.642+(a+gap)/2];
      times.y1=tall?[h*.455,h*.455+r*1.24+gap*2+b/2]:[h/2-(b+gap)/2,h/2+(a+gap)/2];
      live=true;
    }
    function draw(now){
      frame=0;
      if(resize){resize=false;measure()}
      if(!live||!near)return;
      const box=root.getBoundingClientRect();
      const top=parseFloat(getComputedStyle(canvas).top)||0;
      const p=Math.max(0,Math.min(1,(top-box.top)/h));
      const target=Number(p>=.495);
      if(p===prior&&mix===target)return;
      if(prior===undefined||Math.abs(p-prior)>.28||p<=.04||p>=.96)mix=target;
      if(target!==mix){
        mix+=(target?1:-1)*Math.min(Math.abs(target-mix),Math.min(48,now-stamp)/240);
        if(mix!==target)request();
      }
      prior=p;stamp=now;
      const b=Math.min(1,p/(tall?.612:.632)),bend=b*b*(3-2*b);
      const lift=tall?Math.max(0,.098*h-w*.149)*Math.sin(p*Math.PI)**2:0;
      const style=getComputedStyle(root),ink=style.color,tone=style.getPropertyValue('--tv-hand').trim();
      g.clearRect(0,0,w,h);
      vanes(w,h,p,times.begin,times.end,
        (points,v,k)=>{
          g.fillStyle=k?tone:ink;
          g.globalAlpha=(k?.51:.18)+v*(k?.002:.00325);
          g.beginPath();
          for(const [x,y]of points)g.lineTo(x,y);
          g.closePath();g.fill();
        },
        ([x,y],i,f)=>{
          if(!f||times.count===60&&r<184)return;
          g.globalAlpha=f;g.fillStyle=ink;
          g.textAlign='center';g.textBaseline='middle';
          g.font='550 '+Math.min(20,Math.max(14,.05*r))+'px system-ui';
          g.fillText(times.labels[i],x,y);
        },
        ([x,y],[u,v],active,opacity)=>{
          g.globalAlpha=opacity;
          g.lineWidth=active?Math.max(3,r*.018):2;
          g.strokeStyle=active?tone:ink;
          g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
        },times.count,mix);
      const roll=mix*mix*(3-2*mix);
      for(const [i,row]of content.entries())for(const [k,el]of row.entries()){
        const delta=roll-i,dest=times.y0[k]+(times.y1[k]-times.y0[k])*bend;
        el.style.setProperty('--tv-y',((p-i-.5)*h+dest-(k?delta*9:lift))+'px');
        if(k)el.style.setProperty('--tv-show',Math.max(0,1-Math.abs(delta)*2));
        else el.style.setProperty('--tv-roll',(-100*delta)+'%');
      }
    }
    function request(){if(!frame&&!signal.aborted&&(near||resize))frame=requestAnimationFrame(draw)}
    function fit(){resize=true;request()}
    const io=new IntersectionObserver(([e])=>{near=e.isIntersecting;request()},{rootMargin:'300px'});
    const ro=new ResizeObserver(()=>{
      const size=root.offsetWidth;
      if(size!==wide||(live&&canvas.clientHeight!==h)){wide=size;fit()}
    });
    const mo=new MutationObserver(fit);
    io.observe(root);ro.observe(root);
    mo.observe(root,{childList:true,subtree:true,characterData:true,attributeFilter:['datetime','tabindex','contenteditable']});
    document.addEventListener('scroll',request,{passive:true,capture:true,signal});
    addEventListener('resize',fit,{signal});
    flat.addEventListener('change',fit,{signal});
    matchMedia('(prefers-color-scheme:dark)').addEventListener('change',fit,{signal});
    root.addEventListener('taste:change',fit,{signal});
    document.fonts?.addEventListener('loadingdone',fit,{signal});
    addEventListener('beforeprint',()=>{resize=false;release()},{signal});
    addEventListener('afterprint',fit,{signal});
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      controls.abort();io.disconnect();ro.disconnect();mo.disconnect();
      cancelAnimationFrame(frame);release();canvas.remove();
      root.removeAttribute('data-tc-mounted');
    },{signal});
    request();
  }
}

export function dialFiles(preview,monitor=false){
  const piece=(a='',b='')=>'  <section>\n'+
    '    <div class="tc-art"><time datetime="'+a+'">'+a+'</time></div>\n'+
    '    <div class="tc-copy"><h2>'+b+'</h2></div>\n'+
    '  </section>';
  const group=(a,b)=>'<div data-taste-chapter="dial">\n'+a+'\n'+b+'\n</div>\n';
  const study=monitor?group(piece('09:05','Backup due'),piece('09:12','Alert sent')):
    group(piece('17:00','Doors open'),piece('19:45','The first set'));
  return {
    'chapter.css':css,
    'chapter.js':("'use strict';\n("+mount+")("+vanes+",\n"+moments+");\n").replace(/\r\n?/g,'\n'),
    'chapter-template.html':'<!-- Two times on the same day and clock, in order. Set datetime to HH:MM and show the time.\n'+
      '  Link chapter.css and defer chapter.js once. Set --tv-hand and --tc-top (fixed header). Send taste:detach before removal. -->\n'+group(piece(),piece()),
    'chapter.html':preview('dial',{
      intro:monitor?'A missed backup':'Friday at the Exchange',close:monitor?'Seven minutes passed without a signal.':'All times are local.',
      style:'body{background:#13151a;color:#fffaf7}main>p{padding:10svh 6vw}main>p:last-child{padding-bottom:64svh}'
    },study)
  };
}
