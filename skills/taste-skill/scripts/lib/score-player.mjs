// The shared renderer is serialized once. Source data stays in HTML.
import './help.mjs';

function sculpture(canvas,values,shape,color){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const {cos,sin,PI}=Math,tau=PI*2,n=values.length>>5;
  const wrap=i=>(i%n+n)%n;
  const level=(t,band)=>{
    const a=Math.floor(t),u=t-a,j=wrap(a)*32+band,k=wrap(a+1)*32+band;
    return (values[j]+u*(values[k]-values[j]))/255;
  };
  const spectrum=(t,b)=>.55*level(t,b)+.25*level(t-1,b)+.2*level(t+1,b);
  let power=0,center=0,attack=0;
  for(let i=0;i<values.length;i++){
    const p=values[i]*values[i];power+=p;center+=p*(i%32);
    if(i>95)attack+=Math.abs(values[i]-values[i-96]);
  }
  center/=power||1;
  const phase=center*.8,bends=1+Math.round(Math.min(3,attack/values.length*.09));
  const K=64,dots=Array.from({length:K+1},(_,i)=>[cos(tau*i/K),sin(tau*i/K),Math.round(31*Math.min(i,K-i)*2/K)]);
  const rgb=color.slice(1).match(/../g).map(c=>parseInt(c,16));
  const white=x=>'rgb('+rgb.map(c=>Math.round(c+(255-c)*x)).join(',')+')';
  const colors=Array.from({length:16},(_,i)=>white((i/15)**2));
  let relief,steps;
  function ridge(time,scroll,w,h){
    const depth=.30+scroll*.065+.025*sin(time*PI);
    const rows=85,count=Math.max(128,Math.min(394,w>>2));
    ctx.lineJoin='round';
    const edge=ctx.createLinearGradient(0,0,w,0);
    const spot=time*.84+.08;
    for(const [x,index] of [[0,0],[Math.max(0,spot-.16),2],[spot-.04,8],[spot,15],[spot+.043,8],[Math.min(1,spot+.2),0],[1,0]])edge.addColorStop(x,colors[index]);
    if(steps!==count){
      steps=count;
      const src=new Float32Array(32*(steps+1));
      for(let b=0;b<32;b++){
        for(let j=0;j<=steps;j++){
          let sum=0;
          for(let l=-4;l<=4;l++)sum+=(5-Math.abs(l))*level(Math.min(1,Math.max(0,(j+l*2)/steps))*(n-1),b);
          src[b*(steps+1)+j]=sum/25;
        }
      }
      relief=Array.from({length:rows},(_,i)=>{
        const v=i/rows,band=v*30,lo=band|0,q=band-lo;
        return Float32Array.from({length:steps+1},(_,j)=>{
          const l=lo*(steps+1)+j;
          const raw=(1-q)*src[l]+q*src[l+steps+1];
          return raw**2*(.49+.04*(1-v))*sin(PI*j/steps)**.44;
        });
      });
    }
    const lift=new Float32Array(steps+1),top=new Float32Array(steps+1).fill(2);
    for(let i=0;i<=steps;i++)lift[i]=1+.21*Math.exp(-((i/steps-time)**2)*170);
    ctx.lineWidth=Math.max(.84,w*.00125);
    ctx.strokeStyle=edge;
    const tilt=.1*cos(scroll+time*PI);
    // Draw the near edge first. A sample below an earlier ridge is occluded.
    for(let i=rows-1;i>=0;i--){
      const v=i/rows,base=.545+v*depth;
      ctx.beginPath();
      let linked=false;
      for(let j=0;j<=steps;j++){
        const u=j/steps;
        const raw=base-relief[i][j]*lift[j]+(u-.5)*tilt;
        const y=raw<.10?.02+.08/(1+(.1-raw)/.08):raw;
        if(y>top[j]+.008){linked=false;continue}
        top[j]=Math.min(y,top[j]);
        const x=w*(.095+u*.81+(u-.5)*.24*(v-.5)+.012*(.5-v)*scroll);
        if(linked)ctx.lineTo(x,y*h);
        else ctx.moveTo(x,y*h);
        linked=true;
      }
      ctx.globalAlpha=.54+.35*sin(PI*v);
      ctx.stroke();
    }
  }
  function paint(time,scroll=0){
    const w=canvas.width,h=canvas.height,size=Math.min(w,h),t=(n-1)*time;
    const voice=spectrum(t,7),air=spectrum(t,24);
    ctx.clearRect(0,0,w,h);
    ctx.save();
    if(shape==='ridge'){
      ctx.globalCompositeOperation='lighter';
      ridge(time,scroll,w,h);
      ctx.restore();
      return;
    }
    ctx.translate(w*.5,h*.5);
    ctx.globalCompositeOperation='lighter';
    const count=Math.max(210,Math.min(560,Math.round(size*.41)));
    ctx.lineJoin='round';
    const rx=.42+.31*cos(t*.008+phase)+scroll*.3,rz=.24*cos(t*.006)+scroll*.2+phase;
    const ca=cos(rx),sa=sin(rx),ct=cos(rz),st=sin(rz);
    for(let i=0;i<count;i++){
      const u=i/count,a=tau*(u-.25);
      const caa=cos(a),saa=sin(a);
      const d=(u-time+.5+1)%1-.5,glint=Math.exp(-d*d*520);
      const bpos=u*(n-1);
      const low=spectrum(bpos,5),mid=spectrum(bpos,13);
      const r=.285+.025*sin(3*a+time*5)+.018*low;
      const spin=a*bends*.5+phase+t*.009+.35*sin(2*a+t*.005)+.4*mid;
      const c=cos(spin),s=sin(spin);
      const pulse=.077+.10*low+.033*voice+.03*glint;
      const shimmer=cos(4*a+time*5);
      const power=Math.max(.2,.52+.2*saa+.12*low+.12*shimmer)+glint*.34;
      ctx.globalAlpha=Math.min(.95,power*.83);
      ctx.strokeStyle=colors[Math.floor(Math.min(15,glint*10+5*shimmer*shimmer+3*air))];
      ctx.lineWidth=Math.max(.88,size*(.00104+glint*.0006));
      ctx.beginPath();
      for(let j=0;j<=K;j++){
        const [px,py,band]=dots[j];
        const e=spectrum(bpos,band),f=.75+.2*e+.18*e*e;
        const dx=px*pulse*f,dy=py*(.025+.027*mid+.012*e);
        const radial=r+c*dx-s*dy;
        const x=radial*caa,y=radial*saa;
        const z=dx*s+dy*c+.11*sin(bends*a+phase+t*.004);
        const yy=y*ca-z*sa,zz=y*sa+z*ca;
        const k=size*.875*(1+.28*zz);
        ctx.lineTo((x*ct-yy*st)*k,(yy*ct+x*st)*k);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  return paint;
}

// Link once, after the sections. Only the user's audio session can run the
// clock. Stills, slow decodes or a missing canvas never block the native player.
function listen(draw){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const contrast=matchMedia('(forced-colors: active)');
  function mount(el){
    const find=s=>el.querySelector(s);
    const audio=find('audio'),canvas=find('canvas'),panel=find('.ts-score-panel');
    if(!audio||!canvas||!panel||el.hasAttribute('data-score-ready'))return;
    const play=find('button'),seek=find('input[type="range"]'),time=find('.ts-score-clock');
    const title=find('h2')?.textContent?.trim()||audio.getAttribute('aria-label');
    const de=el.lang==='de',msg=de?['Abspielen','Pause','Erneut abspielen']:['Play','Pause','Replay'];
    const color=el.dataset.tint;
    if(!play||!time||!seek||!title||!/^#[\da-f]{6}$/i.test(color)||!window.ResizeObserver)return;
    const b64=canvas.dataset.spectrum;
    if(!b64||b64.length>96000||!/^[a-z0-9+/]+=*$/i.test(b64))return;
    let values;
    try{values=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))}catch{return}
    if(!values.length||values.length%32)return;
    const paint=draw(canvas,values,el.dataset.tsScore,color);
    if(!paint)return;
    const events=new AbortController();
    const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:events.signal,passive:true});
    const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    let frame=0,stamp=-1000,visible=false,playing=false,geometry=true,dirty=true;
    const position=()=>Number.isFinite(audio.duration)&&audio.duration>0?Math.max(0,Math.min(1,audio.currentTime/audio.duration)):0;
    const quiet=()=>contrast.matches||reduced.matches;
    const stop=()=>{cancelAnimationFrame(frame);frame=0};
    function wake(){
      if(visible&&!document.hidden&&!frame&&!events.signal.aborted)frame=requestAnimationFrame(render);
    }
    function controls(){
      const duration=audio.duration;
      const valid=Number.isFinite(duration)&&duration>0;
      const t=audio.currentTime;
      const label=msg[audio.ended?2:audio.paused?0:1];
      if(play.title!==label){
        play.title=label;
        play.setAttribute('aria-label',label+' '+title);
      }
      const state=audio.paused?'play':'pause';
      if(play.dataset.state!==state)play.dataset.state=state;
      if(seek.disabled===valid)seek.disabled=!valid;
      if(valid){
        if(seek.max!==String(duration))seek.max=String(duration);
        seek.value=String(t);
        const end=Math.ceil(duration-.001);
        const value=clock(audio.ended?end:t)+' / '+clock(end);
        if(time.textContent!==value){time.textContent=value;seek.setAttribute('aria-valuetext',value)}
      }
    }
    function render(now){
      frame=0;
      if(!visible||document.hidden||events.signal.aborted)return;
      const move=playing&&!quiet();
      if(!quiet()&&(move||dirty)&&now-stamp<30){wake();return}
      if(!contrast.matches&&(dirty||move)){
        const rect=canvas.getBoundingClientRect();
        if(rect.width>0&&rect.height>0){
          if(geometry){
            const ratio=Math.min(1.7,devicePixelRatio||1,1280/Math.max(rect.width,rect.height));
            canvas.width=Math.max(1,Math.round(rect.width*ratio));
            canvas.height=Math.max(1,Math.round(rect.height*ratio));
            geometry=false;
          }
          const offset=quiet()?0:Math.min(1,Math.max(-1,(innerHeight/2-rect.top-rect.height/2)/innerHeight));
          paint(quiet()?0:position(),offset);
          stamp=now;dirty=false;
        }
      }
      if(move){controls();wake()}
    }
    function update(){
      controls();
      if(!quiet())dirty=true;
      wake();
    }
    function resize(){geometry=true;dirty=true;wake()}
    function reset(){
      stop();events.abort();box.disconnect();view?.disconnect();audio.controls=true;
      panel.hidden=true;el.removeAttribute('data-score-ready');
    }
    const box=new ResizeObserver(resize);
    const view=window.IntersectionObserver?new IntersectionObserver(entries=>{
      visible=entries.at(-1).isIntersecting;
      if(visible)resize();else stop();
    }):null;
    box.observe(canvas);
    if(view)view.observe(el);else visible=true;
    on(document,'visibilitychange',()=>document.hidden?stop():wake());
    on(window,'scroll',()=>{if(visible&&!quiet()){dirty=true;wake()}});
    on(reduced,'change',resize);on(contrast,'change',resize);
    on(el,'taste:detach',()=>{audio.pause();reset()});
    on(document,'taste:playing',e=>{if(e.detail!==audio&&!audio.paused)audio.pause()});
    // A queued play event can arrive after this player has already given
    // way to another one. Only the live source can take over.
    const announce=()=>document.dispatchEvent(new CustomEvent('taste:playing',{detail:audio}));
    on(audio,'play',()=>{if(!audio.paused)announce();controls()});
    on(audio,'playing',()=>{playing=!audio.paused;update()});
    for(const name of ['pause','waiting','ended','emptied'])on(audio,name,()=>{playing=false;update()});
    for(const name of ['seeked','seeking','timeupdate','durationchange','loadedmetadata'])on(audio,name,update);
    on(audio,'error',reset);
    on(seek,'input',()=>{if(!seek.disabled)audio.currentTime=+seek.value;update()});
    on(play,'click',()=>{
      if(audio.paused){
        announce();
        audio.play().catch(e=>{if(e.name!=='AbortError'&&!events.signal.aborted)reset()});
      }else audio.pause();
    });
    if(audio.error){reset();return}
    audio.controls=false;
    el.setAttribute('data-score-ready','');
    panel.hidden=false;
    playing=!audio.paused&&!audio.ended;
    update();
  }
  document.querySelectorAll('[data-ts-score]').forEach(mount);
}

const css=`/* Scope the section. The image is decoration. The real controls and text
   remain available even before the artwork starts. */
[data-ts-score]{position:relative;isolation:isolate;overflow:clip;display:grid;align-items:center;margin:0;min-width:0;background:#0a0909;color:#fff;color-scheme:dark;container-type:inline-size}
[data-ts-score] :where(canvas,img,button,input,audio,div,figcaption){box-sizing:border-box}
[data-ts-score] .ts-score-still{position:absolute;inset:0;z-index:-1;width:100%;height:100%;object-fit:cover;opacity:.44;mask-image:linear-gradient(to right,#0003 8%,#000 85%)}
[data-ts-score] canvas{display:none;pointer-events:none}
[data-ts-score] figcaption{min-width:0;padding:clamp(2rem,7cqw,10rem);overflow-wrap:anywhere;align-self:center;z-index:1}
[data-ts-score] h2{color:inherit;margin:0;max-width:16ch;font-size:clamp(2.75rem,8.2cqw,12rem);line-height:1;letter-spacing:-.05em;font-weight:550;text-wrap:balance}
[data-ts-score] p{max-width:34ch;font-size:clamp(1.125rem,1.56cqw,2rem);line-height:1.42;text-wrap:pretty;margin:1.2em 0 0;color:inherit}
[data-ts-score] audio{max-width:100%;margin-top:1.6rem}
[data-ts-score][data-score-ready] audio,[data-ts-score] .ts-score-panel[hidden]{display:none}
[data-ts-score] .ts-score-panel:not([hidden]){display:grid;align-items:center;grid-template-columns:auto minmax(4rem,1fr) auto;gap:clamp(.65rem,1.3cqw,1.5rem);max-width:33rem;margin-top:clamp(1.6rem,3cqw,4rem)}
[data-ts-score] button{background:#fff;color:#161416;border:none;border-radius:50%;width:clamp(3rem,5.5cqw,5rem);aspect-ratio:1;display:grid;place-items:center;cursor:pointer;padding:0;touch-action:manipulation}
[data-ts-score] button::before{content:"";width:32%;height:34%;background:currentColor;clip-path:polygon(13% 0,100% 50%,13% 100%)}
[data-ts-score] button[data-state=pause]::before{clip-path:polygon(0 0,34% 0,34% 100%,66% 100%,66% 0,100% 0,100% 100%,0 100%)}
[data-ts-score] input{min-width:0;width:100%;margin:0;height:2.75rem;accent-color:#fff;cursor:pointer}
[data-ts-score] :is(button,input):focus-visible{outline:3px solid currentColor;outline-offset:5px;color:#fff}
[data-ts-score] button:focus-visible{color:#111;outline-color:#fff}
[data-ts-score] .ts-score-clock{font-size:1rem;font-weight:500;line-height:1.3;font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:0}
@media (prefers-reduced-motion:no-preference){
  [data-ts-score] button{transition:transform .28s}
  [data-ts-score] button:is(:hover,:focus-visible){transform:scale(1.075)}
  [data-ts-score] button:active{transform:scale(.94)}
}
@media (forced-colors:none){
  [data-ts-score][data-score-ready]{grid-template-columns:45% minmax(0,1fr)}
  [data-ts-score][data-score-ready] canvas{display:block;width:100%;height:auto;aspect-ratio:1;grid-column:2;grid-row:1;mix-blend-mode:screen}
  [data-ts-score][data-score-ready] figcaption{grid-column:1;grid-row:1;padding-right:2cqw}
  [data-ts-score=ridge][data-score-ready]{display:flex;flex-direction:column}
  [data-ts-score=ridge][data-score-ready] canvas{aspect-ratio:2.7}
  [data-ts-score=ridge][data-score-ready] .ts-score-still{mask-image:linear-gradient(#000,#0004 80%)}
  [data-ts-score=ridge][data-score-ready] figcaption{display:grid;width:100%;grid-template-columns:minmax(0,1fr) minmax(0,.8fr);gap:0 6cqw;padding:0 7cqw 6cqw}
  [data-ts-score=ridge][data-score-ready] .ts-score-panel{align-self:center;grid-column:2;grid-row:1/span 2;margin:0}
  @container (max-width:48rem){
    [data-ts-score][data-score-ready] canvas{grid-column:1/-1;width:100%;aspect-ratio:1.06}
    [data-ts-score=ridge][data-score-ready] canvas{aspect-ratio:1.6}
    [data-ts-score][data-score-ready] figcaption{display:block;grid-column:1/-1;grid-row:2;padding:0 6cqw max(2rem,8cqw)}
    [data-ts-score][data-score-ready] .ts-score-panel{margin-top:1.5rem}
    [data-ts-score] h2{font-size:clamp(2.6rem,15cqw,6rem)}
    [data-ts-score][data-score-ready] .ts-score-still{mask-image:linear-gradient(#000,#0004 80%)}
  }
  @container (max-width:17rem){
    [data-ts-score] .ts-score-panel:not([hidden]){grid-template-columns:auto minmax(1rem,1fr)}
    [data-ts-score] .ts-score-clock{grid-column:1/-1}
  }
}
@media(forced-colors:active){
  [data-ts-score] .ts-score-panel:not([hidden]){grid-template-columns:auto minmax(0,1fr);max-width:100%}
  [data-ts-score] .ts-score-clock{grid-column:1/-1}
  [data-ts-score] .ts-score-still{display:none}
  [data-ts-score] button{border:2px solid ButtonText}
  [data-ts-score] button::before{forced-color-adjust:none;background:ButtonText}
}
`;

export function scoreFiles({info,title,text,de,src,photo,shape,color}){
  const html=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const label=html(title),lang=de?'de':'en';
  const markup=prefix=>`<figure data-ts-score="${shape}" data-tint="${color}" lang="${lang}">
  ${photo?'<img class="ts-score-still" loading="lazy" src="'+prefix+html(photo)+'" alt="">':''}
  <canvas aria-hidden="true" data-spectrum="${info.data}"></canvas>
  <figcaption>
    <h2>${label}</h2>
    ${text?'<p>'+html(text)+'</p>':''}
    <audio controls preload="metadata" aria-label="${label}" src="${prefix}${html(src)}"></audio>
    <div class="ts-score-panel" hidden>
      <button type="button" aria-label="${de?'Abspielen':'Play'} ${label}"></button>
      <input type="range" min="0" max="${info.duration}" value="0" step="0.1" aria-label="Position in ${label}">
      <span class="ts-score-clock" aria-hidden="true"></span>
    </div>
  </figcaption>
</figure>
`;
  return {
    'score.css':css,
    'score.js':'('+listen.toString()+')('+sculpture.toString()+');\n',
    'section.html':markup(''),
    'index.html':`<!doctype html>
<html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label}</title><link rel="stylesheet" href="score.css">
<style>body{margin:0;background:#0a0909;font-family:system-ui,sans-serif}main{min-height:100svh;display:grid;align-content:center}</style>
<script src="score.js" defer></script>
<main>
${markup('../../')}</main>
</html>
`,
    'use.txt':`Listen and check the words beside the sound. Give credits and a text alternative.
Use section.html at the project root. Adjust media paths on other routes.
Link score.css and load score.js once with defer after all excerpts. No dependencies.
Keep the native player and headings. Adapt the type, spacing and the decorative photo.
Set data-ts-score to shell or ridge and data-tint to a bright six-digit hex with #.
Regenerate the spectrum if the recording, edit or timing changes.
For client-side navigation send taste:detach to the figure before unmounting.
Reduced motion holds the artwork still. Check the player without scripting.
These private files contain labels, relative paths and a low-resolution spectrum.
Check the rights before publishing. No media copied.
`
  };
}
