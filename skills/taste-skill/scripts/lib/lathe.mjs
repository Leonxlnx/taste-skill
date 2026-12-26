// A single front view can support a modest turn. Avoid guessing the back,
// irregular shapes, handles, and products whose centre shifts down the pack.
import './help.mjs';

export async function scanBottle(mask){
  const photo=new Image();
  photo.src=mask;
  await photo.decode();
  const el=document.createElement('canvas'),ctx=el.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  const w=el.width=photo.naturalWidth,h=el.height=photo.naturalHeight;
  ctx.drawImage(photo,0,0);
  const a=ctx.getImageData(0,0,w,h).data,rows=[];
  for(let y=0;y<h;y++){
    let left=w,right=0,n=0;
    for(let x=0;x<w;x++){
      if(a[(y*w+x)*4+3]<128)continue;
      if(x<left)left=x;
      right=x+1;n++;
    }
    if(n)rows.push([y,left,right,n]);
  }
  return {rows,w,h};
}

export function profile({rows,w,h}={}){
  const n=rows?.length;
  if(!n||n<100||n>1280||rows[0][0]<1||rows[n-1][0]>h-2||n!==rows[n-1][0]-rows[0][0]+1)return;
  const median=values=>values.sort((a,b)=>a-b)[Math.floor(values.length*.5)];
  const width=rows.map(([,a,b])=>b-a);
  const middle=rows.map(([,a,b])=>(a+b)*.5);
  const span=(from,to)=>width.slice(Math.floor(from*n),Math.ceil(to*n));
  const size=median(span(.45,.87)),axis=median(middle.slice(6,-6));
  if(size<54||n/size<1.38||n/size>6||Math.max(...width)>size*1.14)return;
  const neck=median(span(.04,.11));
  if(neck>size*.81||neck<size*.11||median(span(.89,.97))<size*.65)return;
  for(let i=3;i<n-3;i++){
    const [,a,b,count]=rows[i];
    if(a<1||b>=w||count<.95*width[i]||width[i]<size*.085||Math.abs(middle[i]-axis)>.04*size)return;
  }
  // Recover the generating curve. Stay just inside the photographed edge.
  const rings=[];
  for(let k=0;k<=160;k++){
    const y=Math.round((n-1)*k/160);
    const diameter=Math.min(width[y],median(width.slice(Math.max(0,y-2),y+3)));
    const half=Math.max(1,diameter*.5-1.6);
    rings.push(Math.round(10000*half/n),Math.round(10000*middle[y]/w),Math.round(10000*(rows[y][0]+.5)/h));
  }
  return {width:+(size/n).toFixed(5),aspect:+(n/w).toFixed(7),rings};
}


function lathe(gl,photo,{rings,aspect}){
  // Each pair of rings forms a strip of a surface of revolution.
  const body=[],indices=[],sides=96,N=rings.length/3,sector=sides+1;
  const radius=k=>rings[k*3]/10000;
  for(let row=-1;row<=N;row++){
    const k=Math.max(0,Math.min(N-1,row));
    const r=radius(k),u=rings[3*k+1]/10000,v=rings[3*k+2]/10000;
    const rise=(radius(Math.min(N-1,k+1))-radius(Math.max(0,k-1)))*(N-1)*.5;
    const cap=k!==row;
    const y=.5-k/(N-1);
    for(let i=0;i<sector;i++){
      const phi=(i/sides-.5)*Math.PI*2;
      const x=Math.sin(phi),z=Math.cos(phi);
      // The photograph is a front projection. Never mirror the label or
      // invent its reverse. Extend the narrow rim only for the side light.
      const edge=Math.sin(Math.max(-1.39,Math.min(1.39,phi)));
      if(cap)body.push(0,y,0,0,k?-1:1,0,u,v);
      else body.push(x*r,y,z*r,x,rise,z,u+edge*r*aspect,v);
      if(row<N&&i<sides){
        const p=(row+1)*sector+i;
        indices.push(p,p+sector,p+1,p+sector,p+sector+1,p+1);
      }
    }
  }
  const program=gl.createProgram();
  function shader(type,src){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    precision highp float;
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 uv;
    uniform vec4 pose;
    out vec3 n;
    out vec2 coord;
    mat2 turn(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
    vec3 rotate(vec3 v){
      v.xz=turn(pose.x)*v.xz;
      v.yz=turn(pose.y)*v.yz;
      v.xy=turn(pose.z)*v.xy;
      return v;
    }
    void main(){
      vec3 a=rotate(point);
      n=rotate(normalize(normal));
      coord=uv;
      gl_Position=vec4(a.xy*1.72*pose.w,-a.z,1.0-a.z*.20);
    }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    in vec3 n;
    in vec2 coord;
    uniform sampler2D label;
    uniform vec4 pose;
    out vec4 paint;
    float band(float a,float c,float w){return 1.-smoothstep(w*.12,w,abs(a-c));}
    void main(){
      vec4 texel=texture(label,coord);
      vec3 N=normalize(n);
      vec3 R=reflect(vec3(0.,0.,-1.),N);
      float rim=pow(1.-clamp(N.z,0.,1.),4.);
      float phi=atan(R.x,R.z);
      float key=.92+.5*pose.x-.27*pose.z;
      float spec=band(phi,-key,.27)*.11+band(phi,2.1-key*.18,.17)*.09;
      float top=max(R.y*.45+.55,0.);
      float gloss=1.-.7*smoothstep(.15,.55,texel.r);
      float light=.92+.14*max(0.,dot(N,normalize(vec3(-.72,.46,.88))));
      vec3 rgb=texel.rgb*light+vec3(1.,.98,.91)*gloss*(spec*top+.12*rim+.095*pow(top,9.));
      paint=vec4(rgb,1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const buffer=(t,data)=>{
    const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,data,gl.STATIC_DRAW);return b;
  };
  const points=buffer(gl.ARRAY_BUFFER,new Float32Array(body));
  for(const [loc,bits,offset] of [[0,3,0],[1,3,12],[2,2,24]]){
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,bits,gl.FLOAT,false,32,offset);
  }
  const cells=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices));
  const map=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.enable(gl.DEPTH_TEST);
  const pose=gl.getUniformLocation(program,'pose'),count=indices.length;
  return {
    draw(yaw,pitch,roll,scale){
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(pose,yaw,pitch,roll,scale);
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    },
    close(){
      gl.deleteTexture(map);gl.deleteBuffer(points);gl.deleteBuffer(cells);gl.deleteProgram(program);
    }
  };
}

function spin(render,stamp,src,shape){
  if(!('ResizeObserver' in window&&'IntersectionObserver' in window&&'AbortController' in window&&
    CSS.supports('height:1svh')&&CSS.supports('overflow:clip')&&CSS.supports('clip-path:path("M0 0 H1 V1 Z")')))return;
  const motion=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), print');
  const slim=matchMedia('(max-width:870px), (max-aspect-ratio:10/9)');
  const clamp=v=>Math.min(1,Math.max(v,0));
  const ease=t=>{t=clamp(t);return t*t*t*(10+t*(-15+6*t))};
  for(const root of document.querySelectorAll('[data-taste-bottle]')){
    const rack=root.querySelector(':scope > .tv-slide');
    const holder=rack?.querySelector('.tv-frame');
    const steps=Array.from(root.querySelectorAll(':scope > section'));
    const copy=steps.map(s=>s.querySelector('.tv-copy'));
    const pics=steps.map(s=>s.querySelector(':scope > .tv-view'));
    const n=steps.length;
    if(!holder||root.hasAttribute('data-tv-mount')||!holder.querySelector('.ts-cut.'+stamp)||
      n<2||n>4||root.children.length!==n+1||copy.some(t=>!t))continue;
    const controller=new AbortController(),opt={signal:controller.signal,passive:true};
    const image=new Image(),canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    let W,H,S,stride,mesh,frame=0,ended=false,failed=false,near=true,dirty=true;
    let live=false,last=-10,shift=0,resize=true,active=-1;
    const auto=copy.map(s=>!s.hasAttribute('tabindex'));
    function reset(){
      live=false;last=-10;active=-1;
      canvas.remove();root.removeAttribute('data-tv-run');root.removeAttribute('data-tv-ready');
      root.style.removeProperty('--tv-count');
      for(const [i,s] of steps.entries()){
        s.style.removeProperty('--tv-row');s.style.removeProperty('--tv-shift');
        s.style.removeProperty('--tv-wash');s.removeAttribute('data-tv-hide');
        s.style.removeProperty('--tv-wave');
        if(auto[i])copy[i].removeAttribute('tabindex');
      }
    }
    function layout(){
      resize=false;
      if(failed||motion.matches||!image.naturalWidth)return reset();
      if(!live){
        root.style.setProperty('--tv-count',n);
        for(let i=0;i<n;i++){
          steps[i].style.setProperty('--tv-row',i+1);
          if(auto[i])copy[i].tabIndex=-1;
        }
        root.setAttribute('data-tv-run','');holder.append(canvas);
      }
      W=rack.clientWidth;H=rack.getBoundingClientRect().height;S=holder.clientWidth;
      stride=steps[0].getBoundingClientRect().height;
      const limit=slim.matches ? .385 : .63;
      if(H<475||W<285||stride<1||S<100||copy.some(t=>t.offsetHeight>H*limit||t.scrollWidth>t.clientWidth+1))return reset();
      if(!mesh){
        const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
        if(!gl){failed=true;return reset()}
        mesh=render(gl,image,shape);
        if(!mesh){failed=true;return reset()}
      }
      const f=Math.min(1280,Math.ceil(S*Math.min(2,devicePixelRatio||1)));
      if(canvas.width!==f||canvas.height!==f)canvas.width=canvas.height=f;
      live=true;last=-10;
    }
    function paint(){
      const top=root.getBoundingClientRect().top;
      const a=(rack.getBoundingClientRect().top-top+(H-stride)*.5)/stride;
      if(Math.abs(a-last)<.00001&&!dirty)return;
      dirty=false;last=a;
      const phone=slim.matches;
      const i=Math.max(0,Math.min(n-2,Math.floor(a))),u=clamp(a-i),dir=i%2?-1:1;
      const p=ease((u-.31)/.38);
      const side=dir*(1-2*p),lift=4*p*(1-p);
      const start=1-ease((a+.12)/.65),land=ease((a-n+1+.38)/.46);
      const fat=Math.min(1,Math.max(0,(shape.width-.34)*2.65));
      const goal=phone?W*.052*side:W*(.184+.046*fat)*side;
      const pitch=.065+.104*Math.cos(a*2.7)+lift*.11;
      const turn=.32*Math.sin((a+.23)*Math.PI)+.055*shift;
      const roll=(.11+.084*start)*side*(1-land)-dir*lift*(phone ? .62 : 1.04);
      const scale=(phone ? .935 : 1-.24*fat)-.15*lift;
      holder.style.setProperty('--tv-x',goal+'px');
      holder.style.setProperty('--tv-y',(phone?H*(-.224+.012*lift):H*(.02*lift-.028*start))+'px');
      holder.style.setProperty('--tv-dx',roll*S*.42+'px');
      holder.style.setProperty('--tv-alpha',land*.68);
      const focus=Math.max(0,Math.min(n-1,Math.round(a)));
      for(const [k,s] of steps.entries()){
        const delta=a-k;
        s.style.setProperty('--tv-shift',(phone?delta*stride:0)+'px');
        s.style.setProperty('--tv-wash',phone?1-ease((Math.abs(delta)-.29)/.42):1);
        s.toggleAttribute('data-tv-hide',phone&&k!==focus);
        if(!pics[k]||Math.abs(delta)>1.1)continue;
        // A rolling edge always stays on the photograph's side of the text.
        const part=k%2?-1:1;
        const bend=part*Math.sin(a*4.3);
        let path;
        if(phone){
          const y=H*.345,d=(.06+.075*bend)*H;
          path='M-1 -1 H'+(W+1)+' V'+(y-d*.5)+' C'+[W*.72,y-d*1.35,W*.31,y+1.1*d,-1,y+d*.42]+' Z';
        }else{
          const z=v=>W*(part>0?v:.624-v),y=v=>v*stride;
          const x=.208+.06*bend;
          path='M'+z(.626)+' -1 C'+[z(.34),y(.006),z(x),y(.071),z(x),y(.205)]+
            ' C'+[z(.18+.21*bend),y(.42),z(.44-.17*bend),y(.61),z(.162),y(.775)]+
            ' S'+[z(.44),y(.928),z(.626),y(1)]+' Z';
        }
        s.style.setProperty('--tv-wave','path("'+path+'")');
      }
      if(focus!==active){
        const old=copy[active];active=focus;
        if(old?.contains(document.activeElement))copy[focus].focus({preventScroll:true});
        root.dispatchEvent(new CustomEvent('taste:step',{detail:{section:steps[active],index:active}}));
      }
      mesh.draw(turn,pitch,roll,scale);
      root.setAttribute('data-tv-ready','');
    }
    function draw(){
      frame=0;
      if(ended||(!near&&!resize))return;
      try{if(resize)layout();if(live)paint()}
      catch{failed=true;reset()}
    }
    function request(){if(!frame&&!ended&&(near||resize))frame=requestAnimationFrame(draw)}
    function fit(){resize=true;request()}
    function point(v){shift=v;dirty=true;request()}
    root.addEventListener('pointermove',e=>{
      if(e.pointerType==='mouse'&&live)point(2*clamp((e.clientX-rack.getBoundingClientRect().left)/W)-1);
    },opt);
    root.addEventListener('pointerleave',()=>point(0),opt);
    root.addEventListener('focusin',e=>{
      const i=copy.findIndex(t=>t.contains(e.target));
      if(!live||i<0||e.target===copy[i]||i===active&&!e.target.matches(':focus-visible')&&!steps[i].hasAttribute('data-tv-hide'))return;
      const st=parseFloat(getComputedStyle(rack).top)||0;
      const dy=root.getBoundingClientRect().top+i*stride+(stride-H)*.5-st;
      if(Math.abs(dy)>1)scrollBy({top:dy,behavior:'instant'});
      near=true;cancelAnimationFrame(frame);draw();
    },opt);
    const sizes=new ResizeObserver(fit);sizes.observe(root);for(const t of copy)sizes.observe(t);
    const view=new IntersectionObserver(events=>{near=events.at(-1).isIntersecting;request()},{rootMargin:'100% 0px'});
    view.observe(root);
    root.setAttribute('data-tv-mount','');
    canvas.addEventListener('webglcontextlost',()=>{failed=true;reset()},opt);
    document.addEventListener('scroll',request,{...opt,capture:true});
    window.addEventListener('resize',fit,opt);motion.addEventListener('change',fit,opt);
    root.addEventListener('taste:change',fit,opt);
    root.addEventListener('taste:detach',e=>{
      if(e.target!==root)return;
      ended=true;cancelAnimationFrame(frame);view.disconnect();sizes.disconnect();controller.abort();reset();
      root.removeAttribute('data-tv-mount');
      mesh?.close();
    },opt);
    image.addEventListener('load',fit,opt);image.src=src;
  }
}

const css=`
[data-taste-bottle]{
  --tv-h:calc(100svh - var(--tv-top,0px));
  --tv-travel:calc(var(--tv-h)*1.24);
  --tv-size:min(75vw,calc(var(--tv-h)*.96));
  position:relative;isolation:isolate;
  color:var(--tv-ink,#233220);background:var(--tv-paper,#efede3);
}
[data-taste-bottle] :is(section,.tv-copy,.tv-slide,.tv-frame){box-sizing:border-box;min-width:0;margin:0}
[data-taste-bottle] .tv-slide{
  display:grid;place-items:center;pointer-events:none;position:relative;
  height:min(72svh,85vw);overflow:clip
}
[data-taste-bottle] .tv-frame{position:relative;width:min(78vw,62svh);aspect-ratio:1;display:grid;place-items:center}
[data-taste-bottle] .tv-frame .ts-cut{width:calc(86% * var(--ts-cut-ratio,.37));filter:drop-shadow(.4rem 1rem 1.65rem #23190925)}
[data-taste-bottle] .tv-frame canvas{position:absolute;inset:0;display:block;width:100%;height:100%;max-width:none;filter:drop-shadow(0 1.1vmin 1.45vmin #20130030)}
[data-taste-bottle][data-tv-ready] .ts-cut{opacity:0}
[data-taste-bottle] > section{
  display:grid;position:relative;align-items:center;padding:clamp(2rem,4vw,7rem) 6vw;gap:7vw;grid-template-columns:repeat(2,minmax(0,1fr));
  scroll-margin-top:var(--tv-top,0px)
}
[data-taste-bottle] .tv-copy{display:grid;justify-items:start;gap:1.55rem;align-self:center;overflow-wrap:anywhere}
[data-taste-bottle] .tv-copy h2{color:inherit;font-size:clamp(3rem,min(7.7vw,12svh),11rem);line-height:.955;letter-spacing:-.05em;margin:0;text-wrap:balance}
[data-taste-bottle] .tv-copy p{color:inherit;line-height:1.36;max-width:31ch;font-size:clamp(1.15rem,1.56vw,1.5rem);margin:0}
[data-taste-bottle] .tv-copy a{color:inherit;text-underline-offset:.2em}
[data-taste-bottle] .tv-copy :focus-visible{outline:2px solid currentColor;outline-offset:3px}
[data-taste-bottle] .tv-view{display:block;width:100%;aspect-ratio:5/4;object-fit:cover}
[data-taste-bottle] > section:nth-of-type(even) .tv-copy{grid-column:2;grid-row:1}
[data-taste-bottle][data-tv-run]{
  display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:repeat(var(--tv-count),var(--tv-travel));overflow:clip;
}
[data-taste-bottle][data-tv-run] .tv-slide{
  position:sticky;top:var(--tv-top,0px);align-self:start;grid-area:1 / 1 / -1;
  height:var(--tv-h);z-index:2;
}
[data-taste-bottle][data-tv-run] .tv-frame{
  width:var(--tv-size);transform:translate3d(var(--tv-x,0px),var(--tv-y,0px),0);
}
[data-taste-bottle][data-tv-run] .tv-frame::after{
  content:"";position:absolute;top:91.5%;left:29%;width:43%;height:6%;
  background:radial-gradient(ellipse at center,#1d160ab3,transparent 68%);
  transform:translateX(var(--tv-dx,0px));opacity:var(--tv-alpha,0);z-index:-1;
}
[data-taste-bottle][data-tv-run] > section{grid-row:var(--tv-row);grid-column:1;scroll-margin-top:calc(var(--tv-top,0px) - var(--tv-h) * .12)}
[data-taste-bottle][data-tv-run] .tv-view{
  position:absolute;right:0;top:0;z-index:-1;max-width:none;width:62.4%;height:calc(100% + .5px);
  object-fit:cover;object-position:25% center;clip-path:var(--tv-wave,inset(0 0 0 30%));
}
[data-taste-bottle][data-tv-run] > section:nth-of-type(even) .tv-view{
  right:auto;left:0;object-position:75% center;clip-path:var(--tv-wave,inset(0 30% 0 0));
}
@media (max-width:870px),(max-aspect-ratio:10/9){
 [data-taste-bottle]{--tv-size:min(99vw,calc(var(--tv-h)*.6))}
 [data-taste-bottle] > section{display:flex;flex-direction:column;align-items:stretch}
 [data-taste-bottle] .tv-copy{align-self:start;gap:1rem}
 [data-taste-bottle] .tv-copy h2{font-size:clamp(2.35rem,min(10vw,6.6svh),4.5rem)}
 [data-taste-bottle] .tv-copy p{font-size:clamp(1.07rem,2.1svh,1.35rem);max-width:34ch}
 [data-taste-bottle][data-tv-run] > section{justify-content:center}
 [data-taste-bottle][data-tv-run] .tv-copy{
   width:100%;align-self:center;align-items:center;text-align:center;justify-items:center;
   transform:translateY(calc(var(--tv-h) * .24));
 }
 [data-taste-bottle][data-tv-run] > section .tv-view,[data-taste-bottle][data-tv-run] > section:nth-of-type(even) .tv-view{
   left:0;right:0;top:0;width:100%;height:44%;object-position:center;clip-path:var(--tv-wave,ellipse(75% 85% at 50% 0));
 }
 [data-taste-bottle][data-tv-run] > section{transform:translateY(var(--tv-shift,0px));pointer-events:none}
 [data-taste-bottle][data-tv-run] .tv-view{opacity:var(--tv-wash,1)}
 [data-taste-bottle][data-tv-run] .tv-copy{pointer-events:auto;animation:tv-enter .26s cubic-bezier(.27,.8,.4,1)}
 [data-taste-bottle][data-tv-run] [data-tv-hide] .tv-copy{pointer-events:none;opacity:0;animation:none}
}

@keyframes tv-enter{from{translate:0 .55rem;opacity:.72}}
@media print,(forced-colors:active),(prefers-reduced-motion:reduce){
 [data-taste-bottle][data-tv-run] .tv-copy{animation:none}
}
`;

export async function bottle(tab,{report,mask}){
  if((report.mode==='studio'||report.mode==='bottle')&&report.largest&&report.parts===1)
    return profile(await tab.evaluate(scanBottle,mask));
}

export function turnFiles({shape,src},files){
  const cut=files['cutout.html'];
  const stamp=cut?.match(/class="ts-cut (cut[a-z0-9]+)"/)?.[1];
  if(!shape||!stamp||!/^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(src))return;
  const item=(title,body)=>'  <section>\n    <div class="tv-copy"><h2>'+title+'</h2><p>'+body+'</p></div>\n'+
    '    <!-- Optional companion photo here, class="tv-view". Set the crop and alt text. -->\n  </section>\n';
  const markup=(a,b)=>'<div data-taste-bottle>\n  <div class="tv-slide"><div class="tv-frame">'+cut.trim()+'</div></div>\n'+a+b+'</div>\n';
  const slot=item('<!-- Heading -->','<!-- Copy -->');
  const use='Round bottles only. Check both edges of the label in turn.html. A single front photo cannot show the back.\n'+
    'Use turn-template.html for two to four consecutive sections outside other sticky scenes.\n'+
    'Link mask.css and turn.css. Keep photo.webp and defer turn.js. Set --tv-top for fixed bars.\n'+
    'Match --tv-ink and --tv-paper to the label. Put a link or action inside the final .tv-copy.\n'+
    'Check crops on a phone. Keep accents optional. Reduced motion shows the original cutout and all the copy.\n'+
    'After a mask change run the CLI again. The editor saves the reveal only.\n';
  files['turn-template.html']='<!-- '+use+'-->\n'+markup(slot,slot);
  files['turn.js']=("'use strict';\n("+spin+")("+lathe+","+JSON.stringify(stamp)+","+JSON.stringify(src)+","+JSON.stringify(shape)+");\n").replace(/\r\n?/g,"\n");
  files['turn.css']=css.trim()+'\n';
  files['turn.html']='<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'+
    '<title>Turn the bottle</title><link rel="stylesheet" href="mask.css"><link rel="stylesheet" href="turn.css">'+
    '<style>body{margin:0;font:100%/1.5 system-ui;color:#233220;background:#efede3}</style>\n<body>'+
    markup(item('Turn the bottle','Scroll to see how the label moves across the glass. Check that the letters stay on the front.'),
      item('Look at the edges','If the cap looks uneven or a line bends too far, use the original photo.'))+
    '<script src="turn.js"></script></body></html>\n';
  files['use.txt']+='\n'+use;
}
