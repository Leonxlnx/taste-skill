// A damped 2D water surface, rasterized only while a wave is moving.
import './help.mjs';

function refraction(root,paint){
 const host=root.querySelector('[data-water]'),photo=host?.querySelector('img');
 const control=root.querySelector('[data-wave-toggle]');
 if(!photo||!control||!window.IntersectionObserver||!window.ResizeObserver||root.hasAttribute('data-ts-mounted'))return;
 root.dataset.tsMounted='';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),canvas=document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 canvas.hidden=true;
 let gl,program,plate,field,map,W,H,prev,now,buffer,texel,shape,gridW,gridH,alive=true,active=true,inView=false;
 let sceneWidth=0,sceneHeight=0;
 let request=0,last=0,steps=0,dirty=true,played=false;
 const signals=new AbortController();
 const on=(el,key,fn,opts)=>el.addEventListener(key,fn,{...opts,signal:signals.signal});
 const vertex='attribute vec2 a; varying vec2 uv; void main(){ uv=vec2(.5+.5*a.x,.5-.5*a.y); gl_Position=vec4(a,0.,1.); }';
 const fragment=`precision highp float;
 varying vec2 uv;
 uniform vec2 pixel;
 uniform vec2 aspect;
 uniform sampler2D ink;
 uniform sampler2D water;
 float level(vec2 a){return texture2D(water,a).r;}
 void main(){
  vec2 x=vec2(pixel.x,0.), y=vec2(0.,pixel.y);
  vec2 slope=vec2(level(uv+x)-level(uv-x),level(uv+y)-level(uv-y));
  vec2 shift=aspect*slope*.106;
  vec3 light=texture2D(ink,uv+shift).rgb;
  light.r=texture2D(ink,uv+shift*1.065).r;
  light.b=texture2D(ink,uv+shift*.937).b;
  float rim=pow(clamp(dot(slope,vec2(-.8,.7))*2.2,0.,1.),2.);
  gl_FragColor=vec4(light+rim*vec3(.24,.27,.25)+min(.055,length(slope)*.21),1.);
 }`;
 function stop(){
  cancelAnimationFrame(request);request=0;last=0;
  canvas.hidden=true;
 }
 function close(){
  if(!alive)return;
  stop();alive=false;
  control.hidden=true;delete root.dataset.tsMounted;
  size.disconnect();observer.disconnect();signals.abort();
  canvas.remove();
  if(gl&&!gl.isContextLost()){
   if(plate)gl.deleteTexture(plate);if(field)gl.deleteTexture(field);
   if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program);
  }
 }
 function setup(){
  gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power',depth:false,stencil:false});
  if(!gl)throw Error('Use the still.');
  program=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error('Shader unavailable');
   gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('No link');
  gl.useProgram(program);
  buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(program,'a');
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const sampler=(id,key)=>{
   const t=gl.createTexture();
   gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,t);
   for(const d of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,d,gl.CLAMP_TO_EDGE);
   for(const f of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);
   gl.uniform1i(gl.getUniformLocation(program,key),id);
   return t;
  };
  plate=sampler(0,'ink');field=sampler(1,'water');
  texel=gl.getUniformLocation(program,'pixel');shape=gl.getUniformLocation(program,'aspect');
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  host.append(canvas);
 }
 function surface(){
  const rect=host.getBoundingClientRect();
  const w=rect.width,h=rect.height;
  if(w<2||h<2||!photo.naturalWidth)return false;
  const limit=Math.min(devicePixelRatio,1.8,Math.sqrt(2200000/(w*h)),3000/Math.max(w,h));
  W=canvas.width=Math.round(w*limit);H=canvas.height=Math.round(h*limit);
  const texture=document.createElement('canvas');
  texture.width=W;texture.height=H;
  const ctx=texture.getContext('2d',{alpha:false});
  ctx.scale(W/w,H/h);
  paint(ctx,host,photo,rect);
  gl.viewport(0,0,W,H);
  gl.activeTexture(gl.TEXTURE0);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  texture.width=texture.height=1;
  gl.activeTexture(gl.TEXTURE1);
  const unit=Math.max(w/246,h/210,4.8);
  gridW=Math.ceil(w/unit);gridH=Math.ceil(h/unit);
  const count=gridW*gridH;
  prev=new Float32Array(count);now=new Float32Array(count);map=new Uint8Array(count).fill(128);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gridW,gridH,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,map);
  gl.uniform2f(texel,1/gridW,1/gridH);
  gl.uniform2f(shape,Math.min(w,h)/w,Math.min(w,h)/h);
  sceneWidth=host.clientWidth;sceneHeight=host.clientHeight;
  dirty=false;
  return true;
 }
 function evolve(){
  const right=gridW-1,bot=gridH-1;
  for(let y=1;y<bot;y++){
   for(let x=1,i=y*gridW+1;x<right;x++,i++){
    const k=.48*(now[i-1]+now[i+1]+now[i-gridW]+now[i+gridW])+.08*now[i];
    const edge=Math.min(x,y,right-x,bot-y);
    const v=(k-prev[i])*(edge<5?.79+edge*.04:.978);
    prev[i]=v;
    map[i]=Math.max(0,Math.min(255,Math.round(128+v*93)));
   }
  }
  const old=prev;prev=now;now=old;
 }
 function frame(t){
  request=0;
  if(!active||!inView||reduced.matches||dirty||document.hidden||!alive)return stop();
  if(last&&t-last<14){request=requestAnimationFrame(frame);return;}
  const n=last?Math.max(1,Math.min(3,Math.round((t-last)/16.667))):1;
  for(let i=0;i<n;i++)evolve();
  last=t;
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gridW,gridH,gl.LUMINANCE,gl.UNSIGNED_BYTE,map);
  gl.drawArrays(gl.TRIANGLES,0,3);
  canvas.hidden=false;
  steps-=n;
  if(steps>0)request=requestAnimationFrame(frame);
  else stop();
 }
 function drop(x,y,power){
  if(!alive||!active||!inView||reduced.matches||document.hidden||!photo.naturalWidth)return;
  try{
   if(!gl)setup();
   if(dirty&&!surface())return;
   const u=x*gridW,v=y*gridH;
   for(let j=Math.max(2,Math.floor(v-7));j<Math.min(gridH-1,v+7);j++)
    for(let i=Math.max(2,Math.floor(u-7));i<Math.min(gridW-1,u+7);i++){
     const d=((i-u)**2+(j-v)**2)*.13;
     const k=j*gridW+i;
     now[k]=Math.max(-2.2,Math.min(2.2,now[k]+Math.exp(-d)*(1-d)*power));
    }
   steps=145;
   if(!request)request=requestAnimationFrame(frame);
  }catch{close();}
 }
 let prevX=0,prevY=0,lastDrop=0;
 const wake=e=>{
  const b=host.getBoundingClientRect(),when=performance.now();
  const d=Math.hypot(e.clientX-prevX,e.clientY-prevY);
  if(e.type==='pointermove'&&(when-lastDrop<30||d<4))return;
  lastDrop=when;prevX=e.clientX;prevY=e.clientY;
  drop((prevX-b.left)/b.width,(prevY-b.top)/b.height,e.type==='pointermove'?.62:1.75);
 };
 const observer=new IntersectionObserver(entries=>{
  inView=entries[entries.length-1].isIntersecting;
  if(!inView)stop();else intro();
 });
 const size=new ResizeObserver(()=>{
  if(!dirty && (host.clientWidth!==sceneWidth||host.clientHeight!==sceneHeight)){dirty=true;stop();}
 });
 const intro=()=>{
  if(!alive||!inView||reduced.matches||played||!photo.naturalWidth||document.fonts.status!=='loaded')return;
  played=true;control.hidden=false;drop(.53,.49,1.9);drop(.4,.62,-1.2);
 };
 function mode(){
  stop();control.hidden=reduced.matches||!played;
  if(!reduced.matches)intro();
 }
 observer.observe(host);size.observe(host);
 on(window,'resize',()=>{stop();dirty=true;});
 on(photo,'load',()=>{dirty=true;stop();intro();});
 on(photo,'error',close);
 on(canvas,'webglcontextlost',close);
 on(root,'taste:detach',close);
 on(document,'visibilitychange',()=>{if(document.hidden)stop()});
 on(reduced,'change',mode);
 on(control,'click',()=>{
  active=!active;control.setAttribute('aria-pressed',String(active));stop();
  if(active)drop(.55,.53,1.8);
 });
 on(host,'pointermove',wake,{passive:true});
 on(host,'pointerdown',wake,{passive:true});
 mode();
 document.fonts.ready.then(intro);
}

function print(ctx,host,photo,rect){
  ctx.fillStyle=getComputedStyle(host).backgroundColor;
  ctx.fillRect(0,0,rect.width,rect.height);
  ctx.drawImage(photo,0,0,rect.width,rect.height);
}

// Pass a custom painter for layered work. All values come from the local DOM.
export function surfaceScript(paint=print){
  return "(()=>{\n'use strict';\n"+refraction+
    '\nfor(const el of document.querySelectorAll(\'[data-taste-scene="ripple"]\'))refraction(el,'+paint+');\n})();\n';
}

export function ripple(art,photo){
  const css=`[data-taste-scene="ripple"] [data-water] {
  position: relative; background: Canvas; touch-action: pan-y pinch-zoom;
}
[data-taste-scene="ripple"] [data-water] :is(img,picture) {
  display: block; width: 100%; height: auto; user-select: none;
}
[data-taste-scene="ripple"] [data-water] canvas {
  position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;
}
[data-taste-scene="ripple"] [hidden] { display: none; }
[data-taste-scene="ripple"] [data-wave-toggle] {
  font: inherit; color: inherit; background: none; padding: .6em 0; min-height: 44px; cursor: pointer; border: 0;
}
[data-taste-scene="ripple"] [aria-pressed=true] {
  text-decoration: underline; text-underline-offset: .15em;
}
`;
  const markup=sample=>`<div data-taste-scene="ripple">
  <div data-water><img src="${sample?art:'art-1.jpg'}" alt="${sample?photo?'Picture 1':'An abstract print':''}" draggable="false"></div>
  <button type="button" data-wave-toggle aria-pressed="true" hidden>Water ripples</button>
</div>
`;
  return {css,markup,script:surfaceScript(),hint:photo?'Move across the picture. Ripples need WebGL.':'Move across the print. Enable WebGL and use a same-origin image on localhost or an embedded still. Other views keep the photo.'};
}
