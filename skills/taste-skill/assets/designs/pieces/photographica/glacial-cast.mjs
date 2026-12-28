export const meta={
  id:'glacial-cast',title:'Glacial cast',kind:'component',
  tags:['photographic sculpture','relief','terrain','ice'],
  use:'Cast a photographic texture over an imagined ridge and fold it flat again to inspect the print.',
  interaction:'Drag to turn the relief. Press to flatten it. Arrow keys rotate it and Enter changes the elevation.',
  ratio:1.55,
  defaults:{paper:'#0b1014',ink:'#1a304a',accent:'#afd7f5',font:'DM Sans, sans-serif',images:['@alpine/4'],duration:1940}
}

export function mount(root,p,api){
  api.css(`
    .relief{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab}
    .relief:active{cursor:grabbing}.relief:focus-visible{outline:2px solid var(--accent);outline-offset:-5px}
  `)
  const view=api.el('canvas',{class:'relief',tabindex:'0',role:'button','aria-label':'Flatten or raise the glacial print. Arrow keys rotate it.'},root)
  const g=view.getContext('2d')
  const N=560,M=315,half=M/N,count=N*M
  const master=api.el('canvas');master.width=N;master.height=M
  const pigment=master.getContext('2d',{willReadFrequently:true})
  const terrain=new Float32Array(count),light=new Float32Array(count)
  const sin=Math.sin,cos=Math.cos,abs=Math.abs
  // The fictitious ridge is cut at print scale. Successive octaves break
  // up its spine while a broad saddle connects its two summits.
  for(let j=0;j<M;j++){
    const z=(2*j/M-1)*half
    for(let i=0;i<N;i++){
      const x=2*i/N-1
      const k=j*N+i
      const seam=z+.085*sin(x*6)+.041*sin(x*12)+.035*sin(x*27)
      const shoulder=.49*Math.exp(-((x+.18)**2)*2.1)+.26*Math.exp(-((x-.51)**2)*13)
      let rough=0
      for(let f=12;f<=192;f*=2){
        rough+=(sin((x+z*.51)*f)*cos((seam-x*.6)*f)+.67*sin((x-z)*f*1.72))/f
      }
      const belt=Math.max(0,1.08-abs(seam)*1.88)
      const rim=Math.max(0,(1-x*x)*(1-z*z/(half*half)))
      terrain[k]=.027+Math.pow(rim,.52)*Math.max(.02,belt*shoulder+rough)
    }
  }
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){
    const k=j*N+i
    const a=(terrain[k+(i<N-1?1:0)]-terrain[k-(i?1:0)])*N*.25
    const b=(terrain[k+(j<M-1?N:0)]-terrain[k-(j?N:0)])*N*.25
    light[k]=.55+Math.max(-.24,(.75+a*.43+b*.49)/Math.sqrt(1+a*a+b*b))*.84
  }
  const tone=color=>{
    pigment.fillStyle=color; pigment.fillRect(0,0,1,1)
    return pigment.getImageData(0,0,1,1).data
  }
  const edge=tone(p.ink),ice=tone(p.accent)
  let W=1,H=1,pixels=null,source=null,angle=-.52,lift=1,hold=null
  const img=api.el('img',{alt:''})
  api.on(img,'load',()=>{
    const k=Math.max(N/img.naturalWidth,M/img.naturalHeight)
    const w=img.naturalWidth*k,h=img.naturalHeight*k
    pigment.drawImage(img,(N-w)/2,(M-h)/2,w,h)
    try{source=pigment.getImageData(0,0,N,M).data}catch{source=null}
    draw(angle,lift)
  })
  if(p.images[0])img.src=p.images[0]
  function draw(yaw,value){
    angle=yaw;lift=value
    if(!pixels)return
    const output=pixels.data
    output.fill(0)
    const a=yaw*value,c=cos(a),s=sin(a)
    const pitch=Math.PI*.5-(Math.PI*.5-.51)*value,sy=sin(pitch),cy=cos(pitch)
    const radiusX=abs(c)+half*abs(s),radiusZ=abs(s)+half*abs(c)
    const depth=.116*value,extent=radiusZ*sy
    const top=Math.max(extent,.64*value*cy+.28*extent)
    const scale=Math.min(W*.437/Math.max(radiusX,.86),H*.814/(extent+top+depth))
    const horizon=H*.5+(top-extent-depth)*.5*scale
    const from=Math.max(0,Math.floor(W*.5-scale*radiusX)),end=Math.min(W,Math.ceil(W*.5+scale*radiusX))
    // Scan front-to-back. Each vertical ray keeps its highest visible point,
    // so distant ridges disappear correctly behind nearer folds.
    for(let column=from;column<end;column++){
      const u=(column+.5-W*.5)/scale
      let min=-radiusZ,max=radiusZ
      if(abs(s)>.00001){
        const m=-u*c/s,d=1/abs(s);min=Math.max(min,m-d);max=Math.min(max,m+d)
      }
      if(abs(c)>.00001){
        const m=u*s/c,d=half/abs(c);min=Math.max(min,m-d);max=Math.min(max,m+d)
      }
      if(max<=min)continue
      const bottom=Math.min(H,Math.round(horizon+scale*(max*sy+depth)))
      let y=bottom
      const steps=Math.max(1,Math.ceil((max-min)*Math.min(310,Math.max(150,scale*1.18))))
      const dz=(max-min)/steps
      for(let pos=0;pos<=steps;pos++){
        const z=max-dz*pos
        const ix=Math.max(0,Math.min(N-1,((u*c+z*s+1)*N*.5)|0))
        const iz=Math.max(0,Math.min(M-1,((z*c-u*s+half)*N*.5)|0))
        const k=iz*N+ix
        const next=Math.max(0,Math.round(horizon+scale*(z*sy-terrain[k]*cy*value)))
        if(next>=y)continue
        const brightness=1+value*(light[k]-1)
        const r=(source?source[4*k]:ice[0])*brightness
        const green=(source?source[4*k+1]:ice[1])*brightness
        const b=(source?source[4*k+2]:ice[2])*brightness
        while(y>next){
          const q=(--y*W+column)*4
          if(pos===0&&value>.025){
            const f=(bottom-y)/(Math.max(1,bottom-next))
            const stripe=f>.82&&f<.89?.84:.068+f*.23
            output[q]=edge[0]+(ice[0]-edge[0])*stripe
            output[q+1]=edge[1]+(ice[1]-edge[1])*stripe
            output[q+2]=edge[2]+(ice[2]-edge[2])*stripe
          }else{
            output[q]=r;output[q+1]=green;output[q+2]=b
          }
          output[q+3]=255
        }
      }
    }
    g.putImageData(pixels,0,0)
  }
  api.resize((w,h)=>{
    const d=Math.min(1.7,globalThis.devicePixelRatio||1,950/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d))
    pixels=g.createImageData(W,H);draw(angle,lift)
  })
  function move(a,v){
    const from=angle,start=lift
    api.tween(p.duration*.68,t=>{
      const u=t*t*(3-2*t)
      draw(from+(a-from)*u,start+(v-start)*u)
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={id:e.pointerId,x:e.clientX,from:angle};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(hold?.id!==e.pointerId||Math.abs(e.clientX-hold.x)<2)return
    draw(hold.from+(e.clientX-hold.x)*4.1/Math.max(1,view.clientWidth),1)
  })
  api.on(view,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    if(Math.abs(e.clientX-hold.x)<4)move(angle,lift>.5?0:1)
    hold=null
  })
  api.on(view,'pointercancel',()=>{hold=null})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter'].includes(e.key))return
    e.preventDefault()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(angle+(e.key==='ArrowLeft'?-1:1)*.52,1)
    else if(e.key.startsWith('Arrow'))move(angle,e.key==='ArrowUp'?1:0)
    else move(angle,lift>.5?0:1)
  })
  function seek(t){const u=t*t*(3-2*t);draw(-.52+1.23*u,1-.48*sin(u*Math.PI)**2)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
