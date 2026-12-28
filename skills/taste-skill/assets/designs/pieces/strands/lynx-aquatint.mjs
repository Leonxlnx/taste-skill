export const meta={
  id:'lynx-aquatint',title:'Lynx aquatint',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','wildlife','printmaking','aquatint','dry brush'],
  use:'Bring a wildlife photograph up through the grain of a copperplate using a dry flat brush.',
  interaction:'Brush to lay ink. Press and drag or hold a finger still before dragging to burnish it away. Use the arrows to brush, Shift with arrows to burnish, Enter for the next plate and Home to restore.',
  defaults:{paper:'#f8f6ea',ink:'#142e30',accent:'#bf562a',images:['@wild/1','@wild/8','@wild/9'],brush:1,duration:4800}
}

export function mount(root,p,api){
  api.css(`
    .plate{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:crosshair}
    .plate:focus-visible{outline-offset:-4px}
  `)
  const plate=api.el('canvas',{class:'plate',role:'group',tabindex:'0','aria-label':meta.interaction},root)
  const ctx=plate.getContext('2d')
  const film=api.el('canvas'), f=film.getContext('2d',{willReadFrequently:true})
  const veil=api.el('canvas'), v=veil.getContext('2d')
  const {min,max,sin,cos,hypot}=Math
  const diameter=max(.33,min(2.5,+p.brush||1))
  let index=0,source,w,h,u,seed=0,live=[],head={x:.78,y:.64},prev,t=0,ready=false,raf,touchDown,burnish
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function rgb(col){
    f.fillStyle=col;f.fillRect(0,0,1,1)
    return f.getImageData(0,0,1,1).data
  }
  function develop(){
    if(!source?.naturalWidth)return
    film.width=w;film.height=h
    const ink=rgb(p.ink), rust=rgb(p.accent)
    const s=max(w/source.naturalWidth,h/source.naturalHeight)
    const sw=s*source.naturalWidth,sh=s*source.naturalHeight
    f.drawImage(source,(w-sw)/2,(h-sh)*.47,sw,sh)
    try{
      const data=f.getImageData(0,0,w,h),a=data.data
      seed=24
      for(let y=0;y<h;y++){
        const slew=(rand()-.5)*.11
        for(let x=0;x<w;x++){
          const i=4*(y*w+x)
          const light=(a[i]*.32+a[i+1]*.58+a[i+2]*.1)/255
          const density=max(0,min(1,1.14-light*1.52))
          const grain=(rand()+rand()-.96)*.54+slew
          const tooth=sin((x*.12+y*.92)*2.1)*.056
          const level=density+grain+tooth
          const copper=min(1,max(0,(a[i]-a[i+2])/65))*min(1,density*2.7)*(1-.91*density)
          for(let k=0;k<3;k++)a[i+k]=ink[k]+(rust[k]-ink[k])*copper
          a[i+3]=255*min(1,max(0,density*.54+(level>.5?.54:0)))
        }
      }
      f.putImageData(data,0,0)
    }catch{
      // The dry stencil remains usable for a remote image without pixel access.
      f.globalCompositeOperation='color';f.fillStyle=p.ink;f.fillRect(0,0,w,h);f.globalCompositeOperation='source-over'
    }
    ready=true
    redraw()
  }
  function change(){
    if(!p.images.length)return
    const photo=api.el('img',{alt:''})
    source=photo
    api.on(photo,'load',()=>{if(photo===source)develop()})
    photo.src=p.images[index]
  }
  // Each pull has a belly of ink and fine, independent bristles on either side.
  function pull(a,b,r,erase){
    const dx=(b.x-a.x)*w,dy=(b.y-a.y)*h
    const length=hypot(dx,dy), radius=r*u*diameter, damp=erase?.82:1
    v.save();v.translate(a.x*w,a.y*h);v.rotate(Math.atan2(dy,dx))
    v.globalCompositeOperation=erase?'destination-out':'source-over'
    v.fillStyle='#000';v.globalAlpha=damp
    v.beginPath();v.roundRect(-radius*.27,-radius*.8,length+radius*.53,radius*1.6,radius*.24);v.fill()
    for(let i=0;i<Math.ceil(radius*.91);i++){
      const side=i%2?1:-1, edge=.61+rand()*.5
      const start=radius*(rand()-.74)*.84, end=radius*(rand()-.26)*.92
      v.globalAlpha=damp*(.3+rand()*.67)
      v.fillRect(start,side*edge*radius,max(1,length-start+end),.6+rand()*1.9)
    }
    v.restore()
  }
  function compose(){
    if(!ready)return
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(film,0,0)
    ctx.globalCompositeOperation='destination-in';ctx.drawImage(veil,0,0)
    ctx.globalCompositeOperation='source-over'
  }
  function redraw(){
    seed=9007;v.clearRect(0,0,w,h)
    const a=2*Math.PI*t, x=.06*sin(a), y=.058*sin(a*2)
    const line=(x1,y1,x2,y2,r)=>pull({x:x1,y:y1},{x:x2,y:y2},r,false)
    line(.29+x,.27,.68,.13+y,.075)
    line(.79,.188+x,.145+x,.39,.115)
    line(.1-x,.51+y,.885,.368,.121)
    line(.842+x,.534,.223,.656+y,.125)
    line(.285,.78-x,.724+x,.66,.102)
    line(.692,.79,.38+x,.883,.072)
    if(!live.length)head={x:.66+x,y:.75+y}
    live.forEach(row=>pull(...row))
    compose()
  }
  function seek(q){t=q;live=[];prev=null;redraw()}
  function brush(x,y,erase){
    api.stop()
    const point={x:min(1,max(0,x)),y:min(1,max(0,y))}
    const base=prev||{x:point.x-.046,y:point.y+.012}
    if(hypot((point.x-base.x)*w,(point.y-base.y)*h)<u*.005)return
    const drag=[base,point,.096,erase]
    if(live.length>430){live.splice(0,60);redraw()}
    live.push(drag);pull(...drag)
    prev=head=point
    if(api.reduced)compose()
    else if(!raf)raf=api.frame(()=>{raf();raf=null;compose()})
  }
  function pen(e){
    if(touchDown&&hypot(e.clientX-touchDown.clientX,e.clientY-touchDown.clientY)>5){
      burnish=e.timeStamp-touchDown.timeStamp>360;touchDown=null
    }
    const b=plate.getBoundingClientRect()
    brush((e.clientX-b.left)/(b.width||1),(e.clientY-b.top)/(b.height||1),e.pointerType==='touch'?burnish:!!e.buttons)
  }
  api.on(plate,'pointermove',pen)
  api.on(plate,'pointerdown',e=>{prev=null;touchDown=e.pointerType==='touch'?e:null;burnish=false;pen(e)})
  for(const name of ['pointerup','pointerleave','pointercancel'])api.on(plate,name,()=>{prev=null;touchDown=null})
  api.on(plate,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){
      prev=head;brush(head.x+.065*d[0],head.y+.065*d[1],e.shiftKey)
    }else if(e.key==='Home'){api.stop();seek(0)}
    else if(e.key==='Enter'&&p.images.length){
      index=(index+1)%p.images.length;change()
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    const ratio=min(2,1180/max(1,W,H))
    w=max(1,Math.round(W*ratio));h=max(1,Math.round(H*ratio));u=min(w,h)
    plate.width=veil.width=w;plate.height=veil.height=h;ready=false
    develop()
  })
  change()
  return {seek,play(){api.tween(p.duration,seek)}}
}
