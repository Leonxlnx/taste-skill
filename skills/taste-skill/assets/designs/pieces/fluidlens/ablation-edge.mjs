export const meta={
  id:'ablation-edge',title:'Ablation edge',kind:'component',ratio:1.75,
  tags:['dissolve','landscape','collage','water'],
  use:'Let one landscape eat into the other. The grain and brightness of the upper photograph determine which outcrops last longest.',
  interaction:'Pull up to erode the surface and down to restore it. Move sideways to alter the currents. The arrow keys adjust both. Space runs a full tide.',
  defaults:{images:['@alpine/2','@coast/4'],paper:'#145254',ink:'#161d22',accent:'#e1ffed',shore:.62,roughness:.245,duration:4800}
}
export function mount(root,p,api){
  api.css(`
    canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pinch-zoom;cursor:ns-resize}
    canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
  `)
  const rock=api.el('img',{alt:'',hidden:true},root)
  const ocean=api.el('img',{alt:'',hidden:true},root)
  const cv=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Glacier and sea. Drag vertically to erode the glacier and sideways to bend the current. Arrow keys adjust the flow. Space plays.'},root)
  const ctx=cv.getContext('2d',{willReadFrequently:true})
  const clip=(v,l=0,h=1)=>Math.min(h,Math.max(l,v))
  const rough=clip(+p.roughness,.04,.48),rest=clip(+p.shore,.08,.92)
  let w,h,top,under,ink,foam,sheet,relief,vein,shore=rest,current=.12
  const hash=new Float32Array(65536)
  let seed=261
  for(let i=0;i<hash.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    hash[i]=seed/2147483648-1
  }
  function noise(x,y){
    const fx=Math.floor(x),fy=Math.floor(y),a=(y-fy),b=(x-fx)
    const u=b*b*(3-2*b),v=a*a*(3-2*a)
    const i=fy*217+fx
    return (hash[i&65535]*(1-u)+hash[(i+1)&65535]*u)*(1-v)+
      (hash[(i+217)&65535]*(1-u)+hash[(i+218)&65535]*u)*v
  }
  function process(){
    if(!ctx||!w||!h||!rock.naturalWidth||!ocean.naturalWidth)return
    cv.width=w;cv.height=h
    const cover=(img,y)=>{
      const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
      const a=img.naturalWidth*scale,b=img.naturalHeight*scale
      ctx.drawImage(img,(w-a)*.5,(h-b)*y,a,b)
    }
    const swatch=color=>{
      ctx.fillStyle=color;ctx.fillRect(0,0,1,1)
      return ctx.getImageData(0,0,1,1).data
    }
    try{
      cover(ocean,.7);under=ctx.getImageData(0,0,w,h).data
      cover(rock,.58);top=ctx.getImageData(0,0,w,h).data
      ink=swatch(p.ink);foam=swatch(p.accent)
    }catch{top=null;cover(rock,.58);return}
    sheet=ctx.createImageData(w,h)
    relief=new Float32Array(w*h);vein=new Float32Array(w*h)
    const m=Math.min(w,h)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      const u=x/m,v=y/m
      const a=noise(u*3.1+4,v*4.3+2),b=noise(u*5.2+5,v*5.6)
      const j=4*i,luma=(top[j]*.25+top[j+1]*.6+top[j+2]*.15)/255
      const U=u+a*.13,V=v+b*.105
      const crags=.47*noise(U*4,V*6)+.27*noise(U*11,V*14)+.13*noise(U*25,V*39)+
        .084*noise(U*56,V*67)+.043*noise(U*102,V*108)+.031*hash[i&65535]
      relief[i]=y/h+.16*(x/w-.5)+rough*(crags+.33*(.57-luma))
      vein[i]=noise(u*8+9,v*7.2+3)+.33*noise(u*25,v*19)
    }
    draw()
  }
  function draw(){
    if(!top)return
    const dst=sheet.data,m=Math.min(w,h)
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      const delta=relief[i]-shore+vein[i]*current*.158
      const k=4*i
      const water=delta>=0,src=water?under:top
      if(Math.abs(delta)>.16){
        dst[k]=src[k];dst[k+1]=src[k+1];dst[k+2]=src[k+2];dst[k+3]=255
        continue
      }
      const z=clip(1-Math.abs(delta)/.16),warp=z*z*m
      const bow=Math.sin(delta*59+vein[i]*3.2)
      const sx=clip(Math.round(x+warp*(vein[i]*.062+current*.081)),0,w-1)
      const sy=clip(Math.round(y+warp*(bow*.044+(water?.057:-.052))),0,h-1)
      const s=4*(sy*w+sx)
      const breakLine=clip(1-Math.abs(delta-.006)*75)
      const froth=breakLine*.93+clip(1-Math.abs(delta-.036)*155)*clip(.49+vein[i])*.81
      const shadow=clip(1-Math.abs(delta+.017)*41)*.84
      for(let d=0;d<3;d++){
        const color=src[s+d]*(1-shadow)+ink[d]*shadow
        dst[k+d]=color*(1-froth)+foam[d]*froth
      }
      dst[k+3]=255
    }
    ctx.putImageData(sheet,0,0)
  }
  function seek(t){
    const a=2*Math.PI*t
    shore=rest-(rest-.23)*(.5-.5*Math.cos(a))+.11*Math.sin(a)
    current=.12+.43*Math.sin(a);draw()
  }
  function play(){api.tween(p.duration,seek)}
  let active=null,queued
  function steer(e){
    const rect=cv.getBoundingClientRect()
    shore=clip((e.clientY-rect.top)/rect.height,-.06,1.06)
    current=clip(2*(e.clientX-rect.left)/rect.width-1,-1,1)
    if(!queued)queued=api.frame(()=>{queued();queued=null;draw()})
  }
  api.on(cv,'pointerdown',e=>{
    if(active!==null||e.button)return
    api.stop();active=e.pointerId;cv.setPointerCapture(active);steer(e)
  })
  api.on(cv,'pointermove',e=>{if(active===e.pointerId)steer(e)})
  api.on(cv,'lostpointercapture',e=>{if(active===e.pointerId)active=null})
  api.on(cv,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '){play();return}
    shore=clip(shore+(e.key==='ArrowDown'?.051:e.key==='ArrowUp'?-.051:0),-.06,1.06)
    current=clip(current+(e.key==='ArrowRight'?.12:e.key==='ArrowLeft'?-.12:0),-1,1);draw()
  })
  for(const image of [rock,ocean])api.on(image,'load',process)
  api.resize((a,b)=>{
    const d=Math.min(1.48,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(432000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));process()
  })
  if(p.images?.length){rock.src=p.images[0];ocean.src=p.images[1%p.images.length]}
  return {seek,play}
}
