export const meta={
  id:'thermal-lag',title:'Thermal lag',kind:'component',ratio:1.75,
  tags:['thermochromic','photography','infrared','diffusion'],
  use:'Turn a sports photograph into a heat-sensitive print. Warm areas lift and distort the emulsion before color diffuses into neighboring pixels.',
  interaction:'Press or sweep to heat up the print. Use the arrow keys to move the heat source, Space to reheat it and Escape to cool the image.',
  defaults:{images:['@motion/7'],paper:'#111329',ink:'#eceffa',accent:'#c9ff24',radius:.237,shimmer:.043,duration:3200}
}
export function mount(root,p,api){
  api.css(`
    canvas,img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    canvas{cursor:crosshair;touch-action:pinch-zoom}
    canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
  `)
  const exposure=api.el('img',{alt:'',draggable:false},root)
  const plate=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Heat-sensitive print. Touch or use arrows and Space to warm the image. Escape cools it.'},root)
  const ctx=plate.getContext('2d',{willReadFrequently:true})
  const clip=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
  const radius=clip(+p.radius,.11,.41),shimmer=clip(+p.shimmer,.004,.115)
  let w,h,columns,lines,heat,spare,temp,source,frame,tones,phase=0,pos=[.49,.47],demo=true
  function ready(){
    if(!ctx||!w||!h||!exposure.naturalWidth)return
    plate.width=w;plate.height=h
    const scale=1.05*Math.max(w/exposure.naturalWidth,h/exposure.naturalHeight)
    const a=exposure.naturalWidth*scale,b=exposure.naturalHeight*scale
    ctx.drawImage(exposure,(w-a)*.5,(h-b)*.5,a,b)
    let rgba
    try {rgba=ctx.getImageData(0,0,w,h).data} catch {source=null;return}
    frame=ctx.createImageData(w,h)
    source=new Float32Array(w*h)
    for(let i=0,k=0;i<source.length;i++,k+=4)source[i]=(rgba[k]*.22+rgba[k+1]*.67+rgba[k+2]*.11)/255
    const stops=[p.paper,'#242b97','#406af1','#28d1de',p.accent,'#fffa8a','#fbffef'].map(col=>{
      ctx.fillStyle=col;ctx.fillRect(0,0,1,1);return ctx.getImageData(0,0,1,1).data
    })
    tones=new Uint8ClampedArray(256*3)
    for(let i=0;i<256;i++){
      const n=i*5.999/255,l=n|0,f=n-l
      for(let d=0;d<3;d++)tones[3*i+d]=stops[l][d]*(1-f)+stops[l+1][d]*f
    }
    draw()
  }
  function deposit(x,y,r,amount){
    const R=r*Math.min(w,h)*.25,X=x*w*.25+1,Y=y*h*.25+1
    const l=Math.max(0,Math.floor(X-R*2)),top=Math.max(0,Math.floor(Y-R*2))
    const right=Math.min(columns,Math.ceil(X+R*2)),bottom=Math.min(lines,Math.ceil(Y+R*2))
    for(let j=top;j<bottom;j++)for(let i=l;i<right;i++){
      const dx=(i-X)/R,dy=(j-Y)/R
      const t=amount*Math.exp(-.97*(dx*dx+dy*dy))
      const k=j*columns+i
      heat[k]=Math.min(1.47,Math.max(heat[k],t)+Math.min(t,heat[k])*.086)
    }
  }
  function diffuse(){
    // Discrete heat equation. The second buffer keeps each update symmetric.
    for(let j=0,k=0;j<lines;j++)for(let i=0;i<columns;i++,k++){
      const n=heat[k]
      const cross=(i>0?heat[k-1]:n)+(i<columns-1?heat[k+1]:n)+
        (j>0?heat[k-columns]:n)+(j<lines-1?heat[k+columns]:n)
      spare[k]=.998*(n+.213*(cross-4*n))
    }
    temp=heat;heat=spare;spare=temp
  }
  function draw(){
    if(!source)return
    const dst=frame.data,m=Math.min(w,h)
    for(let y=0,k=0;y<h;y++){
      const row=((y>>2)+1)*columns,fy=(y&3)*.25
      const current=.65*Math.sin(y*31/m+phase*6.28)+.32*Math.sin(y*93/m+phase*12.566)
      for(let x=0;x<w;x++,k+=4){
        const i=row+1+(x>>2),j=i+columns,fx=(x&3)*.25
        const l=heat[i]+(heat[j]-heat[i])*fy,r=heat[i+1]+(heat[j+1]-heat[i+1])*fy
        const t=l+(r-l)*fx
        const mix=clip((t-.17+.19*(.49-source[y*w+x]))*10)
        const drift=m*shimmer*t
        const sx=clip(Math.round(x+drift*(current*.62+(r-l)*8)),0,w-1)
        const sy=clip(Math.round(y+drift*(.49*current+.71*(1-t))),0,h-1)
        const value=source[sy*w+sx]
        const index=3*Math.floor(255*clip((1-value)*.63+t*.468-.09))
        const cold=clip(value*1.17-.09)*214
        dst[k]=(cold+11)*(1-mix)+tones[index]*mix
        dst[k+1]=(cold+13)*(1-mix)+tones[index+1]*mix
        dst[k+2]=(cold+19)*(1-mix)+tones[index+2]*mix
        dst[k+3]=255
      }
    }
    ctx.putImageData(frame,0,0)
  }
  function seek(t){
    phase=t;demo=true
    heat.fill(0)
    const u=.49+.124*(1-Math.cos(6.283*t))+.108*Math.sin(6.283*t),v=.47+.188*Math.sin(6.283*t)
    pos=[u,v]
    deposit(u-.245,v+.1,radius*.98,.62)
    deposit(u-.125,v+.07,radius*1.06,.96)
    deposit(u,v,radius*1.19,1.31)
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  function heatAt(q,first){
    demo=false
    const n=first?1:Math.max(1,Math.min(15,Math.ceil(Math.hypot(pos[0]-q[0],pos[1]-q[1])/.05)))
    for(let i=1;i<=n;i++)deposit(pos[0]+(q[0]-pos[0])*i/n,pos[1]+(q[1]-pos[1])*i/n,radius,1.19)
    pos=q;draw()
  }
  function settle(){
    if(api.reduced)return
    let done=0
    const start=phase
    api.tween(1280,t=>{
      const target=Math.round(t*56)
      while(done<target){diffuse();done++}
      phase=start+t*.64;draw()
    })
  }
  function at(e){
    const b=plate.getBoundingClientRect()
    return [clip((e.clientX-b.left)/b.width),clip((e.clientY-b.top)/b.height)]
  }
  let finger=null
  api.on(plate,'pointerdown',e=>{
    if(finger!==null||e.button)return
    api.stop();finger=e.pointerId;plate.setPointerCapture(finger)
    for(let i=0;i<heat.length;i++)heat[i]*=.38
    heatAt(at(e),true)
  })
  api.on(plate,'pointermove',e=>{
    if(finger!==e.pointerId)return
    const q=at(e)
    if(Math.hypot(q[0]-pos[0],q[1]-pos[1])>.014)heatAt(q,false)
  })
  api.on(plate,'lostpointercapture',e=>{if(finger===e.pointerId){finger=null;settle()}})
  api.on(plate,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Escape',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='Escape'){demo=false;heat.fill(0);draw();return}
    const x=clip(pos[0]+(e.key==='ArrowRight'?.09:e.key==='ArrowLeft'?-.09:0))
    const y=clip(pos[1]+(e.key==='ArrowDown'?.09:e.key==='ArrowUp'?-.09:0))
    heatAt([x,y],false);settle()
  })
  api.on(exposure,'load',ready)
  api.resize((a,b)=>{
    const d=Math.min(1.35,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(276000/Math.max(1,a*b)))
    const old=heat,n=columns,l=lines
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d))
    columns=Math.ceil(w/4)+3;lines=Math.ceil(h/4)+3
    heat=new Float32Array(columns*lines);spare=new Float32Array(heat.length)
    source=null
    if(demo)seek(phase)
    else if(old)for(let y=0;y<lines;y++)for(let x=0;x<columns;x++)heat[y*columns+x]=old[Math.floor(y*l/lines)*n+Math.floor(x*n/columns)]
    ready()
  })
  if(p.images?.[0])exposure.src=p.images[0]
  return {seek,play}
}
