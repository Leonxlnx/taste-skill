export const meta={
  id:'abbe-slab',title:'Abbe slab',kind:'component',ratio:1.55,
  tags:['architecture','dispersion','prism','refraction'],
  use:'Cut an architectural study with an adjustable optical wedge. Its three edges fold the negative and split its color channels.',
  interaction:'Pull any corner of the glass to change its cross section. Keys 1, 2 and 3 select corners for the arrow keys. Escape resets the wedge.',
  defaults:{images:['@city/8'],paper:'#dedede',ink:'#000000',dispersion:.052,bevel:.044,duration:3500}
}
export function mount(root,p,api){
  api.css(`
    canvas,img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    canvas{cursor:grab;touch-action:pinch-zoom}
    canvas:active{cursor:grabbing} canvas:focus-visible{outline-offset:-6px}
  `)
  const facade=api.el('img',{alt:'',draggable:false},root)
  const slab=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Triangular prism. Drag a corner. Keys 1, 2 and 3 select the top, right and left corners. Arrow keys move the selected corner.'},root)
  const ctx=slab.getContext('2d',{willReadFrequently:true})
  const clip=(x,l=0,h=1)=>Math.min(h,Math.max(l,x))
  const bevel=clip(+p.bevel,.012,.097),spread=clip(+p.dispersion,.003,.128)
  let w,h,src,result,verts=[[.411,.057],[.903,.731],[.136,.902]],selected=0
  function ready(){
    if(!ctx||!w||!h||!facade.naturalWidth)return
    slab.width=w;slab.height=h
    const scale=Math.max(w/facade.naturalWidth,h/facade.naturalHeight)
    const a=facade.naturalWidth*scale,b=facade.naturalHeight*scale
    ctx.drawImage(facade,(w-a)*.5,(h-b)*.47,a,b)
    try {src=ctx.getImageData(0,0,w,h).data} catch {src=null;return}
    result=ctx.createImageData(w,h)
    draw()
  }
  function edge(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1
    const nx=-dy/d,ny=dx/d
    return {nx,ny,c:-nx*a[0]-ny*a[1]}
  }
  function fold(x,size){
    const n=Math.abs(x)%(size*2)
    return n>size?size*2-n:n
  }
  function draw(){
    if(!src)return
    const m=Math.min(w,h),rim=bevel*m,delta=spread*m
    const pts=verts.map(([x,y])=>[x*w,y*h])
    const A=edge(pts[0],pts[1]),B=edge(pts[1],pts[2]),C=edge(pts[2],pts[0])
    const cx=(pts[0][0]+pts[1][0]+pts[2][0])/3,cy=(pts[0][1]+pts[1][1]+pts[2][1])/3
    const tilt=(.5-verts[0][0])*1.34+.42*(verts[2][1]-verts[1][1])
    const sx=Math.sin(tilt),co=Math.cos(tilt)
    const pixels=result.data
    pixels.set(src)
    const l=Math.max(0,Math.floor(Math.min(...pts.map(pt=>pt[0]))-m*.1))
    const r=Math.min(w,Math.ceil(Math.max(...pts.map(pt=>pt[0]))+m*.1))
    const top=Math.max(0,Math.floor(Math.min(...pts.map(pt=>pt[1]))-m*.1))
    const bottom=Math.min(h,Math.ceil(Math.max(...pts.map(pt=>pt[1]))+m*.1))
    for(let y=top;y<bottom;y++)for(let x=l;x<r;x++){
      const a=A.nx*x+A.ny*y+A.c,b=B.nx*x+B.ny*y+B.c,c=C.nx*x+C.ny*y+C.c
      const d=Math.min(a,b,c),i=(y*w+x)*4
      if(d<0){
        const shadow=Math.min(a-m*(.029*A.nx+.038*A.ny),b-m*(.029*B.nx+.038*B.ny),c-m*(.029*C.nx+.038*C.ny))
        const fade=1-.29*clip(.5+shadow/(m*.065))
        if(fade<1)for(let k=0;k<3;k++)pixels[i+k]*=fade
        continue
      }
      const e=a===d?A:b===d?B:C
      const f=clip(d/rim),wall=1-f
      const u=x-cx,v=y-cy
      const offset=wall*(.095*m+rim*f*3)
      const dx=cx+(u*co-v*sx)*.82+m*(.085+tilt*.115)+e.nx*offset
      const dy=cy+(v*co+u*sx)*.82-m*.154+e.ny*offset
      const split=delta*(.49+1.4*wall+.68*a/m)
      const gleam=clip(1.35-d)*114+clip(1.3-Math.abs(rim-d))*87+
        (wall>0?Math.max(0,e.nx-e.ny)*39+wall*44:0)
      for(let channel=0;channel<3;channel++){
        const color=(channel-1)*split
        const U=fold(dx+color*(co+wall*e.nx),w-1.001)
        const V=fold(dy+color*(sx-.39+wall*e.ny),h-1.001)
        const j=4*((V|0)*w+(U|0))+channel,k=j+4*w,tx=U%1,ty=V%1
        const tone=(src[j]*(1-tx)+src[j+4]*tx)*(1-ty)+(src[k]*(1-tx)+src[k+4]*tx)*ty
        pixels[i+channel]=tone*(.95-.33*wall)+gleam+7+3*channel
      }
    }
    ctx.putImageData(result,0,0)
  }
  function seek(t){
    queued?.();queued=null
    const a=t*Math.PI*2
    verts=[[.411+.248*Math.sin(a),.057+.117*(1-Math.cos(a))],
      [.903-.088*Math.sin(a),.731+.147*Math.sin(a*2)],[.136+.102*Math.sin(a*2),.902-.137*(1-Math.cos(a))]]
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  function move(x,y){
    const bounds=[[.18,.82,.02,.31],[.67,.987,.588,.98],[.014,.33,.586,.976]][selected]
    verts[selected]=[clip(x,bounds[0],bounds[1]),clip(y,bounds[2],bounds[3])]
    draw()
  }
  function point(e){
    const box=slab.getBoundingClientRect()
    return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]
  }
  let drag=null,queued,dest
  api.on(slab,'pointerdown',e=>{
    if(drag!==null||e.button)return
    api.stop();drag=e.pointerId;slab.setPointerCapture(drag)
    const [x,y]=point(e)
    const distances=verts.map(([u,v])=>Math.hypot(w*(u-x),h*(v-y)))
    selected=distances.indexOf(Math.min(...distances));move(x,y)
  })
  api.on(slab,'pointermove',e=>{
    if(e.pointerId!==drag)return
    dest=point(e)
    if(!queued)queued=api.frame(()=>{queued();queued=null;move(...dest)})
  })
  api.on(slab,'lostpointercapture',e=>{if(e.pointerId===drag)drag=null})
  api.on(slab,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Escape','1','2','3'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='Escape'){seek(0);return}
    if(e.key.length===1){selected=+e.key-1;return}
    const [x,y]=verts[selected]
    move(x+(e.key==='ArrowRight'?.041:e.key==='ArrowLeft'?-.041:0),y+(e.key==='ArrowDown'?.051:e.key==='ArrowUp'?-.051:0))
  })
  api.on(facade,'load',ready)
  api.resize((a,b)=>{
    const d=Math.min(1.55,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(461000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));ready()
  })
  if(p.images?.[0])facade.src=p.images[0]
  return {seek,play}
}
