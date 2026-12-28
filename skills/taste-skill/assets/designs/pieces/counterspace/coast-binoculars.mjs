export const meta = {
  id:'coast-binoculars', title:'Coast binoculars', kind:'text',
  tags:['panorama','counters','ocean','photography'],
  use:'Frame one uninterrupted photograph inside the enclosed spaces of a short name.',
  interaction:'Tap or press Enter to widen the lenses. Use the arrow keys to pan.',
  ratio:2, defaults:{text:'LOOK',paper:'#c1eff1',ink:'#092536',accent:'#3caeb9',font:'Archivo, Arial Black, sans-serif',images:['@coast/0'],duration:4000}
}

export function mount(root,p,api){
  const text=String(p.text??'').trim().replace(/\s+/gu,' ')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{background:none;border:0;padding:0;cursor:pointer}button:focus-visible{outline-offset:-5px}')
  const control=api.el('button',{type:'button','aria-label':text+' — widen the view'},root)
  const surface=api.el('canvas',{'aria-hidden':'true'},control),g=surface.getContext('2d')
  const type=api.el('canvas'),s=type.getContext('2d',{willReadFrequently:true})
  const glass=api.el('canvas'),v=glass.getContext('2d')
  const photo=api.el('img',{alt:''})
  const font='900 320px '+p.font
  let W=0,H=0,time=0,axes=[]
  // Flood only the outside paper. Enclosed paper is the film gate.
  function expose(){
    if(api.signal.aborted)return
    s.font=font
    const scale=Math.min(1,2200/Math.max(1,s.measureText(text).width))
    const face='900 '+(320*scale)+'px '+p.font
    s.font=face
    const m=s.measureText(text),x=4+Math.ceil(m.actualBoundingBoxLeft),y=4+Math.ceil(m.actualBoundingBoxAscent)
    const w=type.width=glass.width=Math.max(9,Math.ceil(x+m.actualBoundingBoxRight)+4)
    const h=type.height=glass.height=Math.max(9,Math.ceil(y+m.actualBoundingBoxDescent)+4)
    s.font=face;s.fillStyle='#000';s.fillText(text,x,y)
    const px=s.getImageData(0,0,w,h),a=px.data,stack=new Int32Array(w*h),used=new Uint8Array(w*h)
    let n=0
    function add(i){
      if(used[i]||a[i*4+3]>125)return
      used[i]=1;stack[n++]=i
    }
    add(0)
    while(n){
      const i=stack[--n]
      if(i>=w)add(i-w)
      if(i<w*h-w)add(i+w)
      if(i%w)add(i-1)
      if(i%w!==w-1)add(i+1)
    }
    const weight=new Uint16Array(w)
    for(let i=0;i<used.length;i++){
      const open=!used[i]&&a[i*4+3]<255
      if(open&&a[i*4+3]<64)weight[i%w]++
      a[i*4+3]=open?255:0
    }
    const gates=[]
    for(let i=0;i<w;){
      if(weight[i]<h*.08){i++;continue}
      const start=i
      let area=0
      while(i<w&&weight[i]>=h*.08)area+=weight[i++]
      if(i-start>h*.028)gates.push({at:Math.floor((i+start)/2),area})
    }
    axes=gates.sort((a,b)=>b.area-a.area).slice(0,2).map(d=>d.at).sort((a,b)=>a-b)
    v.putImageData(px,0,0)
    s.globalCompositeOperation='source-in';s.fillStyle=p.ink;s.fillRect(0,0,w,h)
    if(!axes.length){
      // An open alphabet carries the photograph on its strokes instead.
      v.clearRect(0,0,w,h);v.drawImage(type,0,0)
    }
    seek(time)
  }
  function seek(t){
    time=t
    if(!W||!H)return
    const w=type.width,h=type.height
    const L=Math.round(Math.min(W*.923,H*w/h*.81)),D=Math.max(1,Math.round(Math.min(H*.59,L*h/w*1.68)))
    const x0=Math.round((W-L)/2),y=Math.round((H-D)/2)
    const open=Math.sin(t*Math.PI)**2,pan=Math.sin(t*Math.PI*2)
    const gift=axes.length?Math.round(L*(.23+.18*open)):0
    const left=axes.length===2?Math.round(gift*(.5+.39*pan)):gift
    // Add straight material only at the two optical axes. Shoulders keep their curvature.
    function print(source){
      let prev=0,x=x0,extra=0
      function section(stop){
        const edge=x0+Math.round(stop*(L-gift)/w)+extra
        if(edge>x&&stop>prev)g.drawImage(source,prev,0,stop-prev,h,x,y,edge-x,D)
        x=edge;prev=stop
      }
      axes.forEach((axis,i)=>{
        section(axis)
        const span=i?gift-left:left
        if(span>0)g.drawImage(source,axis,0,1,h,x,y,span,D)
        extra+=span;x+=span
      })
      section(w)
    }
    g.clearRect(0,0,W,H)
    print(glass)
    g.save();g.globalCompositeOperation='source-in'
    g.fillStyle=p.accent;g.fillRect(0,0,W,H)
    if(photo.complete&&photo.naturalWidth){
      const z=Math.max(L/photo.naturalWidth,D/photo.naturalHeight)*(1.08+.28*open)
      const sw=z*photo.naturalWidth,sh=z*photo.naturalHeight
      g.drawImage(photo,(W-sw)/2+(sw-L)*pan*.43,(H-sh)/2,sw,sh)
      g.globalCompositeOperation='source-atop';g.globalAlpha=.11;g.fillRect(0,0,W,H)
    }
    g.restore()
    if(axes.length)print(type)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((time+(e.key==='ArrowRight'?.05:.95))%1)
  })
  api.on(photo,'load',()=>seek(time))
  if(p.images?.[0])photo.src=p.images[0]
  expose()
  api.resize((w,h)=>{
    const d=Math.min(2,2400/Math.max(1,w,h))
    W=surface.width=Math.round(w*d);H=surface.height=Math.round(h*d)
    seek(time)
  })
  root.ownerDocument.fonts?.load(font,text).then(expose,()=>{})
  return {seek,play}
}
