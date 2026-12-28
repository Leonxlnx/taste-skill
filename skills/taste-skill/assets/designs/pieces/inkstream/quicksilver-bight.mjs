export const meta={
  id:'quicksilver-bight',title:'Quicksilver bight',kind:'component',ratio:1.55,
  tags:['silver','reflection','sculpture','surface'],
  use:'Hang a liquid silver loop beside a metalwork collection or a fragrance name.',
  interaction:'Pull sideways to roll the casting through its reflections. Arrow keys rotate it by ten degrees.',
  defaults:{paper:'#e4e6f4',ink:'#070816',accent:'#7786bd',gauge:1,tilt:-39,duration:7300}
}

export function mount(root,p,api) {
  api.css(`
    .casting{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}
    .casting:active{cursor:grabbing}
    .casting:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'casting',role:'slider','aria-label':'Rotation of the silver casting in degrees','aria-valuemin':0,'aria-valuemax':360,'aria-valuenow':0,tabindex:0},root)
  const c=canvas.getContext('2d',{alpha:false})
  const swatch=api.el('canvas').getContext('2d',{willReadFrequently:true})
  const color=ink=>{swatch.fillStyle=ink;swatch.fillRect(0,0,1,1);return swatch.getImageData(0,0,1,1).data}
  const ground=color(p.paper),shade=color(p.ink),bounce=color(p.accent)
  const clip=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
  const tau=Math.PI*2,gauge=clip(+p.gauge,.5,1.43)
  const ramp=new Uint32Array(513),raw=new Uint8ClampedArray(ramp.buffer)
  for(let i=0;i<512;i++){
    const a=clip(i/265),b=clip((i-265)/246)
    for(let k=0;k<3;k++)raw[i*4+k]=(shade[k]+a*(bounce[k]-shade[k]))*(1-b)+255*b
    raw[4*i+3]=255
  }
  raw.set(ground,2048)
  let W,H,S,x0,y0,frame,pixels,depth,turn=0,time=0
  const path=Array.from({length:129},()=>({x:0,y:0,z:0,r:0}))

  function cast(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,dr=b.r-a.r
    const radius=Math.max(a.r,b.r)
    const xmin=Math.max(0,Math.floor(Math.min(a.x,b.x)-radius))
    const xmax=Math.min(W-1,Math.ceil(Math.max(a.x,b.x)+radius))
    const ymin=Math.max(0,Math.floor(Math.min(a.y,b.y)-radius))
    const ymax=Math.min(H-1,Math.ceil(Math.max(a.y,b.y)+radius))
    // Maximise the visible height of a sphere swept down this segment,
    // allowing its radius to change linearly along the centreline.
    const A=dx*dx+dy*dy-dr*dr
    const inv=A>.00001?1/A:0,ratio=A>0?A/(A+dz*dz):0
    for(let y=ymin;y<=ymax;y++){
      const v=y-a.y,base=v*dy+a.r*dr,cap=a.r*a.r-v*v
      for(let x=xmin,i=y*W+xmin;x<=xmax;x++,i++){
        const u=x-a.x,B=u*dx+base,C=cap-u*u
        let z
        const height=C+B*B*inv
        if(inv>0&&height>0){
          const h=Math.sqrt(height*ratio)
          const t=(B+h*dz)*inv
          if(t>0&&t<1)z=a.z+dz*t+h
          else if(t<=0&&C>=0)z=a.z+Math.sqrt(C)
          else if(t>=1&&C+2*B>=A)z=b.z+Math.sqrt(C+2*B-A)
          else continue
        }else{
          z=Math.max(C>=0?a.z+Math.sqrt(C):-10000,C+2*B>=A?b.z+Math.sqrt(C+2*B-A):-10000)
        }
        if(z>depth[i])depth[i]=z
      }
    }
  }

  function polish(){
    const t=time*tau, sin=Math.sin,cos=Math.cos
    const roll=turn*tau+.58*sin(t)+.15,rot=p.tilt*tau/360+.18*cos(t)
    const cr=cos(roll),sr=sin(roll),ca=cos(rot),sa=sin(rot)
    for(let j=0;j<path.length;j++){
      const a=j*tau/(path.length-1)
      const x=sin(a)*(.344+.036*cos(a))+.045*sin(3*a-t)
      const y=.221*sin(2*a)+.034*cos(a+t),z=.188*cos(a)+.045*sin(3*a+t)
      const v=y*cr-z*sr,point=path[j]
      point.x=x0+S*(x*ca-v*sa);point.y=y0+S*(x*sa+v*ca)
      point.z=S*(z*cr+y*sr)
      point.r=S*gauge*(.105+.029*cos(3*a-t+.3)+.014*sin(5*a+2*t))
    }
    depth.fill(-10000);pixels.fill(ramp[512])
    for(let i=1;i<path.length;i++)cast(path[i-1],path[i])
    // Reflect the view ray into a studio with a dark horizon, a tall
    // window, a ceiling strip and a coloured return below the casting.
    for(let y=0,d=0;y<H;y++){
      for(let x=0;x<W;x++,d++){
        const z=depth[d]
        if(z< -5000)continue
        const l=x>0?depth[d-1]:z,r=x<W-1?depth[d+1]:z
        const a=y>0?depth[d-W]:z,b=y<H-1?depth[d+W]:z
        let dx=clip((l-r)*.5,-8,8),dy=clip((a-b)*.5,-8,8)
        if(x>1&&x<W-2&&Math.abs(depth[d-2]-depth[d+2])<10)dx=.52*dx+.12*(depth[d-2]-depth[d+2])
        if(y>1&&y<H-2&&Math.abs(depth[d-2*W]-depth[d+2*W])<10)dy=.52*dy+.12*(depth[d-2*W]-depth[d+2*W])
        const norm=2/(1+dx*dx+dy*dy)
        const rx=dx*norm,ry=dy*norm,rz=norm-1
        const horizon=ry-.24*rx+.13*rz+.12*z/S
        const pane=rx+.21*ry-.14*rz
        const edge=clip((.28-horizon)*3)
        let f=.04+.56*Math.abs(horizon)+.31*edge
        f*=1-.93*clip((.164-Math.abs(horizon-.013))*29)
        f*=1-.83*clip((.143-Math.abs(pane+.43))*18)*clip(1.7*rz+.2)
        f+=.69*clip((.174-Math.abs(pane-.57))*29)*clip(1.4*rz+.51)
        f+=.41*clip((.098-Math.abs(horizon+.49))*38)*clip(1.6*rz+.6)
        f+=.5*clip((.048-Math.abs(pane+.695))*32)
        f+=.18*clip((-rz-.38)*2)
        pixels[d]=ramp[clip((f*511)|0,0,511)]
      }
    }
    c.putImageData(frame,0,0)
  }
  api.resize((w,h)=>{
    const d=Math.min(1.75,Math.sqrt(645000/Math.max(1,w*h)),1380/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    S=Math.min(W,H)*1.045;x0=W*(.5+.156*clip((W/H-.86)/.69));y0=H*(W<H?.57:.5)
    frame=c.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer)
    depth=new Float32Array(W*H);polish()
  })
  let from=0
  function rotate(v){
    api.stop();turn=((v%1)+1)%1
    canvas.setAttribute('aria-valuenow',Math.round(turn*360))
    polish()
  }
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId);from=e.clientX
  })
  api.on(canvas,'pointermove',e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return
    const r=canvas.getBoundingClientRect()
    rotate(turn+(e.clientX-from)/Math.max(1,r.width));from=e.clientX
  })
  api.on(canvas,'keydown',e=>{
    const v={Home:0,End:.9999,ArrowLeft:turn-1/36,ArrowRight:turn+1/36,ArrowDown:turn-1/36,ArrowUp:turn+1/36}[e.key]
    if(typeof v==='number'){e.preventDefault();rotate(v)}
  })
  function seek(t){time=t;polish()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
