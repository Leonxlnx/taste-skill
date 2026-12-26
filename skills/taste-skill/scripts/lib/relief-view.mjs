// Self-contained decorative terrain and accessible HTML stops.
import './help.mjs';
import { deflateSync } from 'node:zlib';

function encode(data){
  const n=data.w*data.h,source=Buffer.from(data.samples,'base64'),bands=Buffer.alloc(4*n);
  for(let j=0;j<4;j++)for(let i=0;i<n;i++)bands[n*j+i]=source[4*i+j];
  return JSON.stringify({...data,samples:deflateSync(bands,{level:9}).toString('base64')});
}

async function unpack(data){
  const bytes=Uint8Array.from(atob(data.samples),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const packed=new Uint8Array(await new Response(stream).arrayBuffer());
  const n=data.w*data.h;
  if(packed.length!==4*n)return;
  const pixels=new Uint8Array(4*n);
  for(let j=0;j<4;j++)for(let i=0;i<n;i++)pixels[4*i+j]=packed[n*j+i];
  mount(document.querySelector('.ts-relief'),{...data,pixels});
}

function paint(canvas,data){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,stencil:false});
  if(!gl) return null;
  const {w,h,aspect,strength,pixels}=data;
  const program=gl.createProgram();
  function attach(type,code){
    const s=gl.createShader(type);
    gl.shaderSource(s,code);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
uniform sampler2D field;
uniform ivec2 grid;
uniform vec2 size;
uniform vec2 scale;
uniform vec4 turn;
uniform vec2 aim;
uniform vec2 zoom;
out vec2 uv;
out vec3 local;
out float wall;
vec2 st(vec2 p){return (p*(size-1.)+.5)/size;}
void main(){
  int n=gl_VertexID;
  vec2 q=vec2(n%grid.x-1,n/grid.x-1)/vec2(grid-3);
  uv=clamp(q,0.,1.);
  wall=uv==q?0.:1.;
  float h=textureLod(field,st(uv),0.).r;
  local=vec3((uv.x-.5)*scale.x,h*scale.y*(1.-wall),uv.y-.5);
  float side=dot(local.xz,turn.xy);
  float away=dot(local.xz,vec2(-turn.y,turn.x));
  float up=dot(vec2(local.y,-away),turn.zw);
  float depth=dot(vec2(away,local.y),turn.zw);
  gl_Position=vec4((vec2(side,up)-aim)*zoom,-depth*.2,1.);
}`);
  attach(gl.FRAGMENT_SHADER,`#version 300 es
precision highp float;
uniform sampler2D field;
uniform vec2 size;
uniform vec2 scale;
in vec2 uv;
in vec3 local;
in float wall;
out vec4 outColor;
float grain(vec2 p){
  vec3 t=fract(vec3(p.xyx)*.1031);
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
}
float band(float n){
  float w=fwidth(n);
  return (1.-smoothstep(.0,max(.001,w)*.82,abs(fract(n+.5)-.5)))*(1.-smoothstep(.3,.48,w));
}
void main(){
  vec4 v=texture(field,(uv*(size-1.)+.5)/size);
  float h=v.r;
  vec3 tint=vec3(.902,.914,.890);
  vec3 base=vec3(.045,.146,.119);
  vec3 grass=mix(vec3(.25,.43,.27),vec3(.70,.71,.39),smoothstep(.0,.68,h));
  vec3 sun=mix(grass,vec3(1.,.86,.596),smoothstep(.65,1.,h));
  vec3 shade=mix(base,vec3(.29,.25,.23),h);
  vec3 land=mix(shade,sun,smoothstep(.15,.95,v.g));
  land-=.050*band(h*10.)*smoothstep(.0,.03,h);
  vec2 edge=min(uv,1.-uv)*vec2(scale.x,1.);
  float a=smoothstep(.0,.036,min(edge.x,edge.y));
  float d=v.b;
  vec3 water=mix(tint,vec3(.54,.77,.71),.58*pow(1.-d,2.)*a);
  water=mix(water,base,.33*(1.-v.a)*a);
  float bank=(1.-smoothstep(.0,.90,d))*a;
  water-=bank*band(log(1.+d*12.)*2.)*.13;
  water+=bank*band(log(1.+d*12.)*2.-.12)*.17;
  float beach=smoothstep(.0,.002,h);
  vec3 color=mix(water,land,beach);
  color+=(grain(floor(gl_FragCoord.xy))-.5)*(.014*a+.049*beach);
  if(wall>0.)color=mix(vec3(.175,.20,.16),vec3(.39,.34,.25),sqrt(max(0.,local.y/scale.y)))+
    .027*cos(local.y*720.)+.022*grain(floor(gl_FragCoord.xy));
  outColor=vec4(color,1.);
}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
  for(const key of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
  for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
  const uniforms=Object.fromEntries(['size','scale','turn','aim','zoom','grid'].map(name=>[name,gl.getUniformLocation(program,name)]));
  gl.enable(gl.DEPTH_TEST);
  gl.uniform2f(uniforms.size,w,h);
  gl.uniform2f(uniforms.scale,aspect,strength);
  gl.clearColor(.902,.914,.890,1);
  const buffers=[];
  function mesh(cols,rows){
    cols+=2;rows+=2; // The outermost ring closes the sides of cut terrain.
    const buffer=gl.createBuffer();
    buffers.push(buffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
    const idx=new Uint32Array((rows-1)*(2*cols+1));
    let j=0;
    for(let i=0;i<rows-1;i++){
      for(let k=0;k<cols;k++){
        idx[j++]=i*cols+k;
        idx[j++]=i*cols+k+cols;
      }
      idx[j++]=0xffffffff;
    }
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
    return ()=>{
      gl.uniform2i(uniforms.grid,cols,rows);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
      gl.drawElements(gl.TRIANGLE_STRIP,idx.length,gl.UNSIGNED_INT,0);
    }
  }
  const fine=mesh(w,h),coarse=mesh(Math.ceil(w/2),Math.ceil(h/2));
  function draw(theta,phi,k,x,y,low){
    const cw=canvas.clientWidth,ch=canvas.clientHeight,ratio=Math.min(devicePixelRatio,4096/Math.max(cw,ch),Math.sqrt(2140000/(cw*ch)));
    const width=Math.round(cw*ratio),height=Math.round(ch*ratio);
    if(width!==canvas.width||height!==canvas.height){canvas.width=width;canvas.height=height}
    gl.viewport(0,0,width,height);
    gl.uniform4f(uniforms.turn,Math.cos(theta),Math.sin(theta),Math.cos(phi),Math.sin(phi));
    gl.uniform2f(uniforms.aim,x,y);
    gl.uniform2f(uniforms.zoom,k,k*cw/ch);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    (low?coarse:fine)();
  }
  draw.dispose=()=>{
    gl.useProgram(null);
    for(const buffer of buffers)gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
    gl.deleteProgram(program);
  };
  return draw;
}

function mount(root,data){
  if(!root||root.hasAttribute('data-tr-bound')||!('ResizeObserver' in window&&'AbortController' in window)||
    !CSS.supports('height: 100svh')||!CSS.supports('mask-image: linear-gradient(white,black)'))return;
  const canvas=root.querySelector('.tr-field canvas'),pins=root.querySelector('.tr-pins');
  const stops=[root.querySelector('.tr-intro'),...root.querySelectorAll('.tr-stop')];
  const links=[...root.querySelectorAll('.tr-guide a')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (max-height: 609px), (max-width:319px), print');
  const narrow=matchMedia('(max-width:899px)');
  const points=[[0,.031,0],...data.points];
  if(!canvas||!pins||links.length!==points.length||stops.length!==points.length||!stops[0])return;
  root.setAttribute('data-tr-bound','');
  const flags=points.slice(1).map(()=>pins.appendChild(document.createElement('i')));
  const life=new AbortController(),signal=life.signal;
  const {min,max,sin,cos}=Math;
  const clamp=x=>min(1,max(0,x)),smooth=x=>x*x*(3-2*x);
  const mix=(a,b,t)=>a+(b-a)*t;
  function pose(i,ratio,phone){
    if(i===0)return [.12,.78,min(1.99/data.aspect,1.67/ratio),0,phone?-.11:-.09];
    const x=points[i][0]/data.aspect;
    const turn=max(-1.06,min(1.06,3.8*x));
    return [turn,.48+Math.abs(turn)*.23,min(phone?2.45:2.33,4.35/ratio),phone?0:.36,phone?-.04:.18];
  }
  let visible=true,draw,observer,frame,settle,live,last='',detail=false;
  function queue(){
    if(!live||!visible||frame)return;
    frame=requestAnimationFrame(()=>{frame=0;update(false)});
  }
  function update(fine){
    if(!live||!visible)return;
    if(!draw){try{draw=paint(canvas,data)}catch{} if(!draw){failed=true;paused();return}}
    const cw=canvas.clientWidth,ch=canvas.clientHeight,phone=narrow.matches;
    if(!cw||!ch)return;
    const ratio=cw/ch;
    const screen=stops.map((s,i)=>s.getBoundingClientRect().top-(phone&&i?ch:0));
    let at=0;
    while(at<screen.length-2&&screen[at+1]<=0)at++;
    const step=clamp(-screen[at]/max(1,screen[at+1]-screen[at]));
    const all=at+step,key=[cw,ch,all.toFixed(5),+phone].join('/');
    if(last===key&&(!fine||detail))return;
    last=key;detail=fine;
    const q=smooth(clamp((step-.15)/.7));
    const a=pose(at,ratio,phone),b=pose(at+1,ratio,phone);
    const [turn,tilt,zoom,dx,dy]=a.map((v,i)=>mix(v,b[i],q));
    const focus=points[at].map((v,i)=>mix(v,points[at+1][i],q));
    const k=zoom*(1-.18*sin(q*Math.PI));
    function spot([x,y,z]){
      return [cos(turn)*x+sin(turn)*z,cos(tilt)*y-sin(tilt)*(cos(turn)*z-sin(turn)*x)];
    }
    const [fx,fy]=spot(focus);
    const ax=fx-dx/k,ay=fy-dy/(k*ratio);
    root.style.setProperty('--tr-enter',at?'1':String(smooth(clamp(step*1.65))));
    for(let i=0;i<flags.length;i++){
      const [x,y]=spot(points[i+1]);
      let strength=1-Math.min(1,Math.abs(at+q-i-1)*1.5);
      if(!at)strength=max(strength,(1-q)**3);
      const flag=flags[i];
      flag.style.opacity=String(strength);
      flag.style.transform='translate('+((1+(x-ax)*k)*cw/2)+'px,'+((1-(y-ay)*k*ratio)*ch/2)+'px) translate(-50%,-100%) scale('+(strength*(.68+.32*min(1,all)))+')';
    }
    const index=Math.round(all);
    links.forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    draw(turn,tilt,k,ax,ay,!fine);
    if(!fine){
      clearTimeout(settle);
      settle=setTimeout(()=>update(true),125);
    }
  }
  function paused(){
    live=false;
    root.classList.remove('tr-live');
    links.forEach(a=>a.removeAttribute('aria-current'));
    clearTimeout(settle);
    cancelAnimationFrame(frame);
    frame=0;last='';
  }
  let failed=false;
  function configure(){
    if(failed||reduce.matches||!root.clientWidth){paused();return}
    if(live){queue();return}
    root.classList.add('tr-live');
    live=true;
    update(true);
  }
  const resize=new ResizeObserver(configure);
  resize.observe(root);
  function reset(){
    life.abort();paused();resize.disconnect();observer?.disconnect();
    pins.replaceChildren();
    root.removeAttribute('data-tr-bound');
    root.style.removeProperty('--tr-enter');
    draw?.dispose();
  }
  function select(e){
    if(!live||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
    const i=links.indexOf(e.currentTarget);
    const target=i?stops[i]:root;
    e.preventDefault();
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'smooth'});
  }
  links.forEach((a,i)=>{
    a.addEventListener('click',select,{signal});
    if(i)for(const e of ['pointerenter','pointerleave','focus','blur'])
      a.addEventListener(e,()=>flags[i-1].classList.toggle('tr-lit',e==='focus'||e==='pointerenter'),{signal});
  });
  canvas.addEventListener('webglcontextlost',()=>{failed=true;paused()},{signal});
  root.addEventListener('taste:detach',reset,{signal});
  reduce.addEventListener('change',configure,{signal});
  window.addEventListener('resize',configure,{signal});
  window.addEventListener('scroll',queue,{passive:true,signal});
  if('IntersectionObserver' in window){
    visible=false;
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)queue()},{rootMargin:'200px'});
    observer.observe(root);
  }
  configure();
}

const styles=`.ts-relief{--tr-sea:#e6e9e3;--tr-pad:5vw;isolation:isolate;overflow-wrap:anywhere;position:relative;background:var(--tr-sea);color:#112f26;line-height:1.3}
.ts-relief *{box-sizing:border-box}
.ts-relief :is(h2,h3,p,figure){margin:0}
.ts-relief :is(h2,h3){font-weight:550;letter-spacing:-.049em;line-height:.98;text-wrap:balance}
.tr-intro{text-align:center;padding:clamp(3rem,7svh,6rem) var(--tr-pad)}
.tr-intro h2{font-size:clamp(2.6rem,min(8vw,12svh),9.5rem)}
.tr-intro p,.tr-stop p{font-size:clamp(1.125rem,min(1.52vw,2.7svh),1.6875rem);line-height:1.28;margin-top:.85em;text-wrap:pretty;letter-spacing:-.018em}
.tr-stop h3{font-size:clamp(2.375rem,min(5.1vw,8svh),6.25rem)}
.tr-stop p{max-width:37ch}
.tr-stop{display:grid;align-content:center;justify-items:center;padding:3rem var(--tr-pad)}
.tr-stop>div{width:min(100%,36rem)}
.tr-stop figure{margin-bottom:clamp(1.4rem,3svh,2.4rem);overflow:hidden}
.tr-stop img{width:100%;display:block;aspect-ratio:1.52;object-fit:cover}
.tr-stop:focus{outline:none}
.tr-stop:focus-visible h3{outline:2px solid currentColor;outline-offset:6px}
.tr-guide{padding-inline:var(--tr-pad)}
.tr-guide nav{display:flex;flex-wrap:wrap;justify-content:center;column-gap:clamp(.65rem,3vw,3rem);padding:1rem 0}
.tr-guide a{display:flex;align-items:center;color:inherit;text-decoration:none;min-height:44px;font-weight:550;font-size:clamp(1rem,1.39vw,1.5rem);letter-spacing:-.018em}
.tr-guide a[aria-current],.tr-guide a:hover{text-decoration:underline;text-underline-offset:.32em;text-decoration-thickness:.11em}
.tr-guide a:focus-visible{outline:2px solid currentColor;outline-offset:-1px}
.tr-field{display:none}
.tr-stop figure:empty{display:none}
.tr-guide + .tr-intro p{max-width:45ch;margin-inline:auto}
.ts-relief.tr-live{display:grid;overflow:clip;grid-template-columns:100%;grid-template-rows:auto auto;align-items:start;--tr-vh:100svh;--tr-rail:clamp(64px,9svh,100px)}
.tr-live .tr-field{display:block;position:sticky;pointer-events:none;top:0;width:100%;height:var(--tr-vh);grid-area:1/1/3/2}
.tr-field canvas,.tr-pins{display:block;position:absolute;inset:0;width:100%;height:100%}
.tr-pins{overflow:hidden}
.tr-field canvas{mask-image:linear-gradient(to right,#0000 calc(38% * var(--tr-enter,0)),#000 calc(50% * var(--tr-enter,0)))}
.tr-pins i{--pin:clamp(27px,4vw,70px);display:block;height:var(--pin);width:2px;background:#1a2c20;position:absolute;left:0;top:0;transform-origin:50% 100%}
.tr-pins i:before,.tr-pins i:after{content:"";position:absolute}
.tr-pins i:before{width:calc(.57 * var(--pin));height:calc(.36 * var(--pin));left:2px;background:#ed4f1c;clip-path:polygon(0 0,100% 50%,0 100%)}
.tr-pins i.tr-lit:before{width:calc(.81 * var(--pin))}
.tr-pins i:after{bottom:-4px;left:-4px;width:6px;height:6px;border-radius:50%;border:2px solid white;background:#ed4f1c}
.tr-live .tr-guide{position:sticky;top:calc(var(--tr-vh) - var(--tr-rail));height:var(--tr-rail);grid-area:1/1/3/2;background:linear-gradient(to top,var(--tr-sea) 78%,transparent);z-index:3}
.tr-live .tr-guide nav{height:100%;flex-wrap:nowrap;overflow-x:auto;justify-content:safe center;align-items:center;padding:0}
.tr-live .tr-guide a{white-space:nowrap;line-height:1;flex-shrink:0}
.tr-live .tr-stops{grid-area:2/1/3/2}
.tr-live .tr-intro{grid-area:1/1/2/2;position:relative;min-height:var(--tr-vh);padding-top:6svh}
.tr-live :is(.tr-stop,.tr-stop>div,.tr-intro,.tr-stops,.tr-guide){min-width:0}
.tr-live .tr-stop{position:relative;min-height:var(--tr-vh);padding:var(--tr-rail) 0;justify-items:start;padding-left:var(--tr-pad)}
.tr-live .tr-stop>div{width:clamp(17.5rem,31.5vw,41rem)}
.tr-live .tr-stop img{height:min(40svh,26vw)}
@media(max-width:899px){
  .ts-relief.tr-live{--tr-rail:60px;--tr-map:40svh}
  .tr-live .tr-field{z-index:2}
  .tr-live .tr-field :is(canvas,.tr-pins){height:var(--tr-map)}
  .tr-live .tr-field canvas{mask-image:none;background:var(--tr-sea)}
  .tr-live .tr-field:after{content:"";position:absolute;top:calc(var(--tr-map) - 1.6rem);left:0;width:100%;height:2.6rem;background:linear-gradient(to bottom,transparent,var(--tr-sea) 62%,transparent)}
  .tr-live .tr-intro{min-height:70svh;padding-top:calc(var(--tr-map) + 2rem);padding-bottom:2rem}
  .tr-live .tr-intro h2{font-size:clamp(2.35rem,11.5vw,4.7rem)}
  .tr-live .tr-intro p{font-size:1.15rem}
  .tr-live .tr-guide{padding:0 .45rem}
  .tr-live .tr-guide nav{justify-content:safe space-evenly;column-gap:.9rem;overflow:auto;scrollbar-width:thin}
  .tr-live .tr-guide a{font-size:clamp(.89rem,3.8vw,1rem)}
  .tr-live .tr-guide a:first-child{display:none}
  .tr-live .tr-stop{padding:1.35rem var(--tr-pad);min-height:calc(var(--tr-vh) - var(--tr-map) - var(--tr-rail));scroll-margin-top:var(--tr-map);justify-items:center}
  .tr-live .tr-stops{padding-bottom:var(--tr-rail)}
  .tr-live .tr-stop>div{width:min(100%,27rem)}
  .tr-live .tr-stop img{height:clamp(10rem,25svh,32rem)}
  .tr-live .tr-stop figure{margin-bottom:1rem}
  .tr-live .tr-stop p{font-size:1.08rem;margin-top:.6em}
}
@media(min-width:850px){
  .ts-relief:not(.tr-live) .tr-stops{display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:4vw;padding:3rem var(--tr-pad) 6rem}
  .ts-relief:not(.tr-live) .tr-stop{padding:0;align-content:start}
  .ts-relief:not(.tr-live) .tr-stop h3{font-size:clamp(2rem,3.4vw,4rem)}
}`;

// Still slices near each stop.
function cuts(data){
  const {w,h,aspect,points}=data,pixels=Buffer.from(data.samples,'base64');
  return points.map(([x,,z])=>{
    const a=x/aspect+.5,b=z+.5;
    let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">'+
      '<rect width="640" height="440" fill="#d1dbd5"/>';
    const get=(u,v)=>pixels[4*(Math.min(w-1,Math.max(0,Math.round(u*(w-1))))+
      w*Math.min(h-1,Math.max(0,Math.round(v*(h-1)))))];
    for(let i=0;i<19;i++){
      const path=[];
      for(let j=0;j<=160;j++){
        const s=(j/160-.5)*.49;
        const level=get(a+(s+.002*(i-9))/aspect,b+(i-9)*.009);
        path.push((j*4)+' '+Math.round(244+i*10-level*.88));
      }
      const green=115-Math.round(i*3.4);
      art+='<path d="M'+path.join(' ')+' V444 H0Z" fill="rgb('+Math.round(green*.4)+','+green+','+(green-10)+
        ')" stroke="#d1dbd5" stroke-width="1.5"/>';
    }
    return art+'</svg>\n';
  });
}


function markup(places,heading,lead) {
  const links=places.map((p,i)=>'<a href="#tr-place-'+i+'">'+p.short+'</a>').join('\n      ');
  const articles=places.map((p,i)=>`    <article id="tr-place-${i}" class="tr-stop" tabindex="-1">
      <div>
        <figure><img src="${p.src}" alt="${p.alt}"></figure>
        <h3>${p.name}</h3>
        <p>${p.text}</p>
      </div>
    </article>`).join('\n');
  return `<section class="ts-relief" id="tr-island" tabindex="-1" aria-labelledby="tr-title">
  <div class="tr-field" aria-hidden="true">
    <canvas></canvas>
    <div class="tr-pins"></div>
  </div>
  <div class="tr-guide">
    <nav aria-label="Places">
      <a href="#tr-island">Overview</a>
      ${links}
    </nav>
  </div>
  <header class="tr-intro">
    <h2 id="tr-title">${heading}</h2>
    <p>${lead}</p>
  </header>
  <div class="tr-stops">
${articles}
  </div>
</section>`;
}

export function reliefFiles(data,fictional){
  const names=['West ridge','The summit','East coast'];
  const notes=[
    'In the morning the rocks cast long shadows across the western valley.',
    'From the highest point you can see both sides of the island.',
    'The last stretch of coast narrows to a strip of rock.'
  ];
  const svg=cuts(data);
  const places=svg.map((_,i)=>({src:'terrain-'+(i+1)+'.svg',alt:'',
    short:fictional?names[i]:'Place '+(i+1),name:fictional?names[i]:'Place '+(i+1),
    text:fictional?notes[i]:'Describe what a visitor can see or do here.'}));
  const title=fictional?'An imaginary island':'Your region';
  const section=markup(places,title,fictional?'Go from the western ridge to the sea.':'Give a reason to compare these places.');
  return {
    ...Object.fromEntries(svg.map((s,i)=>[places[i].src,s])),
    'section.html':'<!-- One per page. Edit heading, captions, names, linked pictures and credits. -->\n'+section+'\n',
    'relief.css':styles+'\n',
    'relief.js':'(()=>{\n'+paint.toString()+'\n'+mount.toString()+
      '\n('+unpack.toString()+')('+encode(data)+').catch(()=>{});\n})();\n',
    'index.html':'<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n'+
      '<title>'+title+'</title><link rel="stylesheet" href="relief.css"><script defer src="relief.js"></script>\n'+
      '<style>body{margin:0;background:#e6e9e3;color:#112f26;font:110%/1.35 system-ui,sans-serif}</style>\n'+
      '<body><main>'+section+'</main></body></html>\n',
    'use.txt':[
      fictional?'The island and all three stops are fictional. Use real terrain for a real place.':
        'Use only locations you can publish.',
      'Insert section.html once. Link relief.css and defer relief.js.',
      'Keep the order, IDs and one .tr-stop per location.',
      'Write short link names and one passage per place.',
      'Keep terrain-*.svg or use licensed photos with alt text. Check crops.',
      'Credit sources. Disclose exaggerated heights. Check coasts, pins and framing.',
      'Illustration only. Keep all usable facts and controls in HTML.',
      'Avoid scroll wrappers, clipping and competing sticky stages.',
      'Test the last stop, links, keys, no JS and reduced motion.',
      'Dispatch taste:detach on .ts-relief before removal.'
    ].join('\n')+'\n'
  };
}
