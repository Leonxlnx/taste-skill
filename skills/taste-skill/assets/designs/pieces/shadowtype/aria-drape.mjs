export const meta={
  id:'aria-drape',title:'Aria drape',kind:'text',
  tags:['theatre','silk','projection','folds'],
  use:'Project the title of a performance onto gathered silk.',
  interaction:'Pull horizontally to move the silk, or adjust it with the arrows. Tap or press Enter to draw a wave across the stage.',
  ratio:1.75,
  defaults:{text:'Aria',paper:'#47051a',ink:'#ffeed2',accent:'#dd2a43',font:'Bodoni Moda, Georgia, serif',duration:4700}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'Aria'
  const font='italic 620 180px '+p.font
  api.css('button{display:block;width:100%;height:100%;border:0;background:none;padding:0;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':copy+' — move the silk'},root)
  const screen=api.el('canvas',{'aria-hidden':'true'},stage),c=screen.getContext('2d')
  const mask=api.el('canvas'),m=mask.getContext('2d',{willReadFrequently:true})
  function rgb(colour){
    m.fillStyle=colour
    m.fillRect(0,0,1,1)
    return m.getImageData(0,0,1,1).data
  }
  const shade=rgb(p.paper),satin=rgb(p.accent),lamp=rgb(p.ink)
  const tau=Math.PI*2
  let w,h,pixels,image,depth,base,light,offset=0
  function resize(width,height){
    if(!width||!height)return
    const ratio=Math.min(2,1180/width,740/height)
    w=screen.width=mask.width=Math.max(2,Math.round(width*ratio))
    h=screen.height=mask.height=Math.max(2,Math.round(height*ratio))
    m.font=font
    const rows=[]
    for(const paragraph of copy.split(/\n/)){
      let str=''
      for(const token of paragraph.trim().split(/\s+/)){
        const run=str?str+' '+token:token
        if(str&&m.measureText(run).width>Math.max(520,465*w/h)){rows.push(str);str=token}
        else str=run
      }
      if(str)rows.push(str)
    }
    const bounds=rows.map(s=>m.measureText(s))
    const row=Math.max(1,...bounds.map(b=>b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    const dx=Math.max(1,...bounds.map(b=>b.actualBoundingBoxLeft+b.actualBoundingBoxRight))
    const dy=(1.1*rows.length-.1)*row
    const scale=Math.min(.744*w/dx,.651*h/dy)
    m.translate(w/2,(h-dy*scale)/2)
    m.scale(scale,scale)
    m.fillStyle='#fff'
    bounds.forEach((b,i)=>m.fillText(rows[i],.5*(b.actualBoundingBoxLeft-b.actualBoundingBoxRight),row*(1.1*i+1)-b.actualBoundingBoxDescent))
    pixels=m.getImageData(0,0,w,h).data
    image=c.createImageData(w,h)
    for(let i=3;i<image.data.length;i+=4)image.data[i]=255
    depth=new Float32Array(w*4+10)
    base=new Float32Array(depth.length*3)
    light=new Float32Array(base.length)
    seek(offset)
  }
  function seek(t){
    offset=t
    if(!w)return
    const a=tau*t,b=Math.sin(a),s=Math.cos(a)
    const lampAngle=.41+.28*b,projection=.022*s-.003
    // An asymmetric wave train makes broad suspended folds with fine creases
    // where the cloth turns away. The derivative gives the surface normal.
    for(let i=0,k=0;i<depth.length;i++){
      const u=(i/w-2)*.5
      const q=tau*(u*3.14+.14*b)+1.4
      const r=q*1.72+s*.88,z=q*2.39-1.6*b
      const relief=.72*Math.sin(q)+.29*Math.sin(r)+.14*Math.sin(z)
      depth[i]=relief
      const slope=.72*Math.cos(q)+.499*Math.cos(r)+.335*Math.cos(z)
      const normal=Math.atan(1.33*slope)
      const key=Math.max(0,Math.cos(normal-lampAngle))
      const spec=Math.pow(Math.max(0,Math.cos(normal-.57*lampAngle)),43)
      const weave=Math.max(0,.64*key*key+.22*relief+.082)
      for(let j=0;j<3;j++,k++){
        const colour=shade[j]+weave*(satin[j]-shade[j])
        base[k]=colour+.155*spec*(lamp[j]-colour)
        light[k]=(lamp[j]*(.51+.474*key+.043*spec)-base[k])/255
      }
    }
    const dst=image.data
    for(let y=0,k=0;y<h;y++){
      const v=y/h-.5
      // The gathers hang on a bias. Inverse projection samples the original
      // shaped lettering at the point where a lamp ray intersects the silk.
      const bend=.332*v+.066*Math.sin(v*4+a)+.046*v*b
      const dy=h*(.042*v+.018+.021*b)
      const first=Math.round(w*(1+2*bend))
      for(let x=0,i=first;x<w;x++,i+=2,k+=4){
        const z=depth[i],j=i*3
        const tx=x+z*(projection*w+.026*(x-.5*w)),ty=y+z*dy
        const u=Math.floor(tx),v=Math.floor(ty)
        let alpha=0
        if(u>=0&&v>=0&&u<w-1&&v<h-1){
          const a=(v*w+u)*4+3,b=a+w*4,fx=tx-u,fy=ty-v
          alpha=(1-fy)*((1-fx)*pixels[a]+fx*pixels[a+4])+fy*((1-fx)*pixels[b]+fx*pixels[b+4])
        }
        dst[k]=base[j]+alpha*light[j]
        dst[k+1]=base[j+1]+alpha*light[j+1]
        dst[k+2]=base[j+2]+alpha*light[j+2]
      }
    }
    c.putImageData(image,0,0)
  }
  function play(){api.tween(p.duration,seek)}
  let start,held,moved=false
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    start=e.clientX;held=offset;moved=false
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!stage.hasPointerCapture(e.pointerId))return
    const delta=e.clientX-start
    if(Math.abs(delta)>3)moved=true
    if(moved)seek((held+delta/Math.max(1,root.clientWidth)+2)%1)
  })
  api.on(stage,'click',e=>{
    if(e.detail&&moved)return
    if(api.reduced)seek((offset+.25)%1)
    else play()
  })
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop()
    seek((offset+(e.key==='ArrowRight' ? .025 : -.025)+1)%1)
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
