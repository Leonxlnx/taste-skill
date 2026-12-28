// Concentric, refracted bands. One full-screen triangle, no texture fetches.
const vertex=`
attribute vec2 point;
void main(){gl_Position=vec4(point,0.,1.);}
`
const fragment=`
precision highp float;
uniform vec2 extent;
uniform vec3 paper, shortWave, longWave;
uniform float time, radius, depth, width, intensity;
float glow(float d,float w){
  float t=d/w;
  return 1./(1.+t*t);
}
float signal(float a,float t){
  return .34*sin(7.*a+t)+.28*cos(13.*a-t*.83)
        +.18*cos(22.*a+t*1.32)+.14*sin(39.*a-t)
        +.08*sin(92.*a+1.6*t)+.06*cos(157.*a-2.*t);
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*extent)/radius;
  float r=length(p);
  if(r<.55 || r>1.52){gl_FragColor=vec4(paper,1.);return;}
  float a=atan(p.y,p.x);
  float q=time*.87;
  float edge=signal(a,q);
  float flecks=signal(5.*a,-q);
  float low=.5+.5*cos(3.*a+q);
  float energy=.06+.68*pow(max(0.,edge+.31),3.);
  float grain=energy*flecks*depth;
  float core=.99+.022*sin(1.7*q)+.011*edge*depth;
  float s=r-core;
  float center=s-.024*grain;
  float antialias=.65/radius;
  float diff=.015*width*(.72+.57*low);
  float w=width*(.008+.004*abs(flecks)+.008*abs(grain))+antialias;
  vec3 c=vec3(0.);
  c+=mix(shortWave,longWave,.52+.48*cos(a*3.+q))
      *(.20+.18*low)*glow(s,.067*width);
  c+=shortWave*(.76*glow(center+diff,w)+.23*glow(center+diff,.034*width));
  c+=longWave*(.75*glow(center-diff,w)+.26*glow(center-diff,.028*width));
  c+=vec3(.76,.85,1.)*.58*glow(center,.005*width+antialias);
  // Fine, more regular ripples on the inside. Broken filaments outside.
  for(int i=0;i<5;i++){
    float index=float(i);
    float wave=fract(.2*index+.113*q);
    float shift=wave*.30-.21;
    float dist=s-shift-.0075*edge*depth*(.4+wave);
    float fade=smoothstep(0.,.20,wave)*(1.-smoothstep(.85,1.,wave));
    float size=antialias+.0016*width*(.4+1.3*wave);
    float hi=.47+.32*sin(4.*a+index+q);
    c+=mix(shortWave,longWave,hi)*fade*glow(dist,size)*.87;
    c+=mix(longWave,shortWave,hi)*fade*glow(dist-.006*width,size+antialias)*.29;
  }
  float rough=s-.046*width-.084*depth*energy-.019*grain;
  c+=mix(shortWave,longWave,.65+.34*flecks)*(.28+.55*energy)*glow(rough,.009*width+abs(.026*grain));
  float rays=max(0.,1.-abs(s-.056)/(.062*width+.32*depth*energy));
  c+=mix(longWave,shortWave,.5+.49*flecks)*rays*rays*(.09+.56*abs(grain));
  float opacity=smoothstep(.58,.8,r)*(1.-smoothstep(1.21,1.48,r));
  vec3 color=1.-exp(-1.32*max(vec3(0.),c)*intensity);
  gl_FragColor=vec4(mix(paper,color+(1.-color)*paper,opacity),1.);
}
`
function rgb(value){
  const hex=value.slice(1)
  const n=parseInt(hex.length===3?hex.split('').map(c=>c+c).join(''):hex,16)
  return [n>>16&255,n>>8&255,n&255].map(v=>v/255)
}
function pipeline(canvas,opts){
  const gl=canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'low-power'})
  if(!gl)return
  const program=gl.createProgram()
  for(const [shaderType,source]of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const shader=gl.createShader(shaderType)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
      gl.deleteShader(shader);gl.deleteProgram(program);return
    }
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program)
  const buf=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buf)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const pos=gl.getAttribLocation(program,'point')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0)
  const loc=n=>gl.getUniformLocation(program,n)
  const ex=loc('extent'),size=loc('radius'),t=loc('time')
  for(const k of ['paper','shortWave','longWave'])gl.uniform3fv(loc(k),rgb(opts[k]))
  gl.uniform1f(loc('intensity'),Math.max(0,opts.intensity??1))
  gl.uniform1f(loc('width'),Math.max(.05,opts.width??1))
  gl.uniform1f(loc('depth'),Math.max(0,opts.depth??1))
  return {
    render(time,r){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform2f(ex,canvas.width,canvas.height)
      gl.uniform1f(size,r)
      gl.uniform1f(t,time)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose(){gl.deleteBuffer(buf);gl.deleteProgram(program)}
  }
}
function fallback(canvas,opts){
  const c=canvas.getContext('2d')
  return {
    render(t,r){
      c.globalAlpha=1
      c.fillStyle=opts.paper
      c.fillRect(0,0,canvas.width,canvas.height)
      for(let j=0;j<20;j++){
        const inner=j<6
        const base=inner ? .79+(j*.037+t*.028)%.225:1+.05*Math.sin(t*.92+.26*j)
        c.strokeStyle=j%2?opts.shortWave:opts.longWave
        c.lineWidth=Math.max(1,r*(inner ? .0027:.004+.00077*j)*(opts.width||1))
        c.globalAlpha=Math.min(1,(inner ? .44:.12)*(opts.intensity??1))
        c.beginPath()
        for(let i=0;i<460;i++){
          const a=Math.PI*2*i/460
          const v=.57*Math.cos(21*a-t)+.32*Math.sin(66*a+t)+.18*Math.cos(159*a-2*t)
          const b=r*(base+(inner ? .004:.004+.00086*j)*(opts.depth??1)*v)
          c.lineTo(canvas.width/2+Math.cos(a)*b,canvas.height/2+Math.sin(a)*b)
        }
        c.closePath()
        c.stroke()
      }
    },
    dispose(){}
  }
}
export function mount(root, options = {}){
  const d=root.ownerDocument,w=d.defaultView
  const main=d.createElement('section')
  main.className='wavefront-halo'
  const motion=w.matchMedia('(prefers-reduced-motion: reduce)')
  const el=(name,target=main)=>target.appendChild(d.createElement(name))
  const opts={play:'Play',pause:'Pause',paper:'#081425',ink:'#f7f8ff',shortWave:'#76bdff',longWave:'#fe926d',...options}
  main.style.setProperty('--wfh-bg',opts.paper)
  main.style.setProperty('--wfh-color',opts.ink)
  if(opts.font)main.style.setProperty('--wfh-font',opts.font)
  if(opts.captionFont)main.style.setProperty('--wfh-caption',opts.captionFont)
  root.appendChild(main)
  let canvas=el('canvas'),renderer
  function init(cpu=false){
    renderer=cpu?null:pipeline(canvas,opts)
    if(!renderer){
      const fresh=d.createElement('canvas')
      canvas.replaceWith(fresh);canvas=fresh
      renderer=fallback(fresh,opts)
    }
    canvas.setAttribute('aria-hidden','true')
  }
  init()
  function lost(e){e.preventDefault();renderer?.dispose();init(true);size()}
  canvas.addEventListener('webglcontextlost',lost,{once:true})
  const copy=el('div')
  const overline=el('p',copy)
  overline.textContent=opts.label||''
  overline.hidden=!opts.label
  const title=el('h2',copy)
  title.textContent=opts.title||''
  const control=el('button')
  control.type='button'
  let manual=null,t=opts.phase??0,frame=0,last=0,visible=true,active=true
  const playing=()=>manual??(!motion.matches&&opts.autoplay!==false)
  function label(){
    const on=playing()
    control.setAttribute('aria-label',on?opts.pause:opts.play)
    control.textContent=on?'Ⅱ':'▶'
    control.hidden=opts.showControl===false
  }
  function draw(){
    const pos=Math.min(canvas.width,canvas.height)*Math.max(.04,opts.radius??.43)
    renderer.render(t,pos)
  }
  function tick(now){
    frame=0
    if(!active||!visible||!playing()||d.hidden)return
    if(!last||now-last>=1000/46){
      t+=last?Math.min(90,now-last)*(opts.speed??1)/1000:0
      last=now;draw()
    }
    frame=w.requestAnimationFrame(tick)
  }
  function schedule(){
    last=0
    w.cancelAnimationFrame(frame)
    label()
    if(active&&visible&&!d.hidden&&playing())frame=w.requestAnimationFrame(tick)
  }
  function size(){
    const a=main.clientWidth,b=main.clientHeight
    const scale=Math.min(2,w.devicePixelRatio||1,Math.sqrt(1760000/Math.max(1,a*b)))
    canvas.width=Math.max(1,Math.round(a*scale))
    canvas.height=Math.max(1,Math.round(b*scale))
    draw()
  }
  control.onclick=()=>{manual=!playing();schedule();options.onPlayback?.(manual)}
  const resize=new w.ResizeObserver(size);resize.observe(main)
  const watch=new w.IntersectionObserver(([item])=>{if(active){visible=item.isIntersecting;schedule()}})
  watch.observe(main)
  const change=()=>{manual=null;schedule()}
  motion.addEventListener('change',change)
  d.addEventListener('visibilitychange',schedule)
  size();schedule()
  return ()=>{
    active=false
    resize.disconnect();watch.disconnect()
    motion.removeEventListener('change',change)
    d.removeEventListener('visibilitychange',schedule)
    w.cancelAnimationFrame(frame)
    canvas.removeEventListener('webglcontextlost',lost)
    renderer.dispose()
    main.remove()
  }
}
