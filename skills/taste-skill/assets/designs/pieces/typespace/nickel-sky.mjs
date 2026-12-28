export const meta = {
  id:'nickel-sky', title:'Nickel sky', kind:'text',
  tags:['chrome','reflection','automotive','specular'],
  use:'Polish a name in cast nickel and reflect a moving skyline in its bevels.',
  interaction:'Pull sideways to turn the reflected scenery. The arrow keys adjust the angle and Enter runs a pass.',
  ratio:2.08, defaults:{text:'Mach', paper:'#101525', ink:'#e1ecff', accent:'#5981ee', font:'Archivo, Arial Black, sans-serif', duration:3050}
}

export function mount(root,p,api) {
  const name=String(p.text || 'Mach').trim() || 'Mach'
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize;outline-offset:-4px!important}')
  const view=api.el('canvas',{role:'slider',tabindex:0,'aria-label':name+' reflected skyline','aria-valuemin':0,'aria-valuemax':100},root)
  const c=view.getContext('2d',{willReadFrequently:true})
  const palette=api.el('canvas')
  palette.width=1024; palette.height=1
  const strip=palette.getContext('2d')
  const sky=strip.createLinearGradient(0,0,1024,0)
  for(const [x,color] of [[0,p.paper],[.13,p.accent],[.23,p.ink],[.31,'#fff'],[.337,p.accent],[.345,p.paper],[.361,p.accent],[.48,p.ink],[.505,'white'],[.512,p.paper],[.55,'#070813'],[.67,p.accent],[.735,p.ink],[.75,'#fff'],[.752,p.accent],[.804,p.paper],[.94,p.accent],[1,p.paper]]) sky.addColorStop(x,color)
  strip.fillStyle=sky; strip.fillRect(0,0,1024,1)
  const colors=strip.getImageData(0,0,1024,1).data
  let width,height,frame,field,count,value=.4

  // Two chamfer walks estimate each pixel's distance from the edge of a stroke.
  // Box filtering the height field rounds the creases where two walks meet.
  function scan(mask,w,h,r) {
    let a=new Float32Array(w*h), b=new Float32Array(w*h)
    for(let i=0;i<a.length;i++) a[i]=mask[4*i+3]>127?1e4:0
    for(let i=w+1;i<a.length-w-1;i++) if(a[i])
      a[i]=Math.min(a[i-1]+1,a[i-w]+1,a[i-w-1]+1.414,a[i-w+1]+1.414)
    for(let i=a.length-w-2;i>w;i--) if(a[i])
      a[i]=Math.min(a[i],a[i+1]+1,a[i+w]+1,a[i+w+1]+1.414,a[i+w-1]+1.414)
    for(let k=0;k<4;k++){
      const n=k%2?h:w, jump=k%2?w:1, d=k%2?1:w
      for(let j=0;j<a.length/n;j++){
        let sum=0,start=j*d
        for(let i=-r;i<n;i++) {
          if(i+r<n) sum+=a[start+(i+r)*jump]
          if(i>r) sum-=a[start+(i-r-1)*jump]
          if(i>=0)b[start+i*jump]=sum/(2*r+1)
        }
      }
      const temp=b; b=a; a=temp
    }
    return a
  }
  function build(w,h) {
    width=w; height=h
    if(!w||!h)return
    const scale=Math.min(2,1350/w,850/h)
    const W=view.width=Math.max(2,Math.round(w*scale)), H=view.height=Math.max(2,Math.round(h*scale))
    c.font='900 160px '+p.font
    const m=c.measureText(name), wide=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
    const high=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    const sy=Math.min(H*.615/high,W*1.35/wide), sx=Math.min(W*.882/wide,sy*1.08)
    c.save()
    c.translate(W/2,H/2); c.transform(sx,0,-.106*sy,sy,0,0)
    c.fillText(name,m.actualBoundingBoxLeft-wide/2,m.actualBoundingBoxAscent-high/2)
    c.restore()
    frame=c.getImageData(0,0,W,H)
    const mask=frame.data, r=Math.max(1,Math.floor(sy*high*.036))
    const z=scan(mask,W,H,r)
    field=new Float32Array(W*H*3)
    count=0
    for(let i=W+1;i<z.length-W-1;i++) if(mask[4*i+3]){
      const x=(i%W)/W, y=(Math.floor(i/W)-H/2)/Math.max(1,sy*high)
      const gx=(z[i+1]-z[i-1])*.5, gy=(z[i+W]-z[i-W])*.5
      const k=1/(1+.24*z[i]/r)
      field[count++]=i*4
      field[count++]=.505+y*.412-gy*k*.446-gx*k*.093+.035*Math.cos(x*13)+.013*Math.sin(y*18+x*6)
      field[count++]=x*.64+gx*k*.39
    }
    light(value)
  }
  function light(u) {
    value=Math.min(1,Math.max(0,u))
    view.setAttribute('aria-valuenow',Math.round(100*value))
    if(!frame)return
    const out=frame.data, a=(value-.5)*.37, tilt=.23*Math.sin((value-.5)*4.8)
    for(let j=0;j<count;j+=3){
      const offset=field[j], azimuth=field[j+2]
      const band=((field[j+1]+a+tilt*(azimuth-.33))*1024)&1023
      const window=Math.max(0,1-Math.abs(azimuth-value*1.78+.55)*16)**2
      for(let q=0;q<3;q++){
        const hue=colors[band*4+q]
        out[offset+q]=hue+(255-hue)*window*.94
      }
    }
    c.putImageData(frame,0,0)
  }
  const seek=t=>light(.4+.37*Math.sin(t*2*Math.PI)+.1*(1-Math.cos(t*2*Math.PI)))
  const play=()=>api.tween(p.duration,seek)
  api.resize(build)
  root.ownerDocument.fonts?.load('900 160px '+p.font,name).then(()=>{if(!api.signal.aborted)build(width,height)}).catch(()=>{})
  function adjust(e){
    const box=view.getBoundingClientRect()
    light((e.clientX-box.left)/Math.max(1,box.width))
  }
  api.on(view,'pointerdown',e=>{if(e.button!==0)return;api.stop();view.setPointerCapture(e.pointerId);adjust(e)})
  api.on(view,'pointermove',e=>{if(view.hasPointerCapture(e.pointerId))adjust(e)})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Home','End'].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='Enter'||e.key===' ')play()
    else light(e.key==='Home'?0:e.key==='End'?1:value+(['ArrowRight','ArrowUp'].includes(e.key)?.055:-.055))
  })
  return {seek,play}
}
