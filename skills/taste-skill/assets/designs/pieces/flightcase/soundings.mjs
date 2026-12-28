export const meta = {
  id:'soundings',title:'Soundings',kind:'component',
  tags:['coast','reflection','photography','water'],
  use:'Turn a landscape photograph into a tidal study with a movable waterline.',
  interaction:'Pull the water up or down, tap to set its height, or swipe sideways to change the photograph. The arrow keys do the same.',
  ratio:1.32,
  defaults:{
    paper:'#172f36',ink:'#f3f5ef',accent:'#cfe3da',font:'Newsreader, Georgia, serif',
    images:['@coast/1','@coast/0','@coast/3','@coast/7','@coast/9'],
    waterline:.61, amplitude:1, duration:3600
  }
}

export function mount(root,p,api){
  api.css(`
    .water{display:block;position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:ns-resize;user-select:none;background:var(--paper)}
    .water:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const view=api.el('canvas',{class:'water',tabindex:'0',role:'slider','aria-label':'Waterline. Swipe sideways or use the left and right arrows to change the photograph.','aria-valuemin':'30','aria-valuemax':'82','aria-orientation':'vertical'},root)
  const c=view.getContext('2d',{alpha:false})
  const files=(p.images||[]).filter(Boolean)
  const photos=new Map()
  const cap=v=>Math.min(.82,Math.max(.3,v))
  const cycle=i=>(i%files.length+files.length)%files.length
  const waves=Math.min(2,Math.max(0,Number(p.amplitude)||0))
  const tau=Math.PI*2
  let w=1,h=1,index=0,photo=null,grab=null,phase=0,swell=0
  let base=cap(Number(p.waterline)||.61),line=base,previous=-1,lastIndex=-1
  function report(){
    if(index===lastIndex&&previous===line)return
    lastIndex=index;previous=line
    view.setAttribute('aria-valuenow',String(Math.round(line*100)))
    view.setAttribute('aria-valuetext',Math.round(line*100)+'% from the top, photograph '+(index+1)+' of '+files.length)
    root.dispatchEvent(new CustomEvent('waterchange',{bubbles:true,composed:true,detail:{waterline:line,index}}))
  }
  function paint(){
    report()
    if(!c||!photo?.naturalWidth)return
    const horizon=Math.max(1,Math.floor(line*h)),depth=Math.max(1,h-horizon)
    const iw=photo.naturalWidth,ih=photo.naturalHeight
    const scale=Math.max(w*1.14/iw,h*.84/ih)
    const x=(iw-w/scale)*.5
    const y=(ih-h*.835/scale)*.76
    const sw=w/scale
    c.globalAlpha=1
    c.drawImage(photo,x,y,sw,horizon/scale,0,0,w,horizon)
    // Sample ever wider bands of the inverted photograph as they approach the viewer.
    // Projected wave spacing is compressed near the far bank.
    const reach=Math.min(horizon*.96,depth*1.28)
    for(let row=0;row<depth;){
      const z=row/depth
      const band=Math.min(depth-row,Math.max(1,Math.floor((1+z*2.9)*h/870)))
      const phi=55*Math.log1p(5.8*z)
      const crest=Math.sin(phi-phase)+.51*Math.sin(2.09*phi+phase*2)+.32*Math.sin(phi*4.74-phase*3)
      const tremor=.53*Math.sin(11.65*phi+phase)+.47*Math.cos(23.41*phi-phase*2)
      const power=waves*(.055+.945*z**.68)*(1+swell*.85)
      const sway=power*(.009*crest+.007*tremor)
      const dy=power*(.043*crest+.015*tremor)
      const dx=Math.min(x,Math.max(-x,sway*sw))
      const sourceY=Math.min(horizon-1,Math.max(0,horizon-reach*(z+dy)-band))
      c.drawImage(photo,x+dx,y+sourceY/scale,sw,Math.max(.4,band/scale),0,horizon+row,w,band)
      const shine=Math.max(0,crest+tremor*.5-.91)
      if(shine>0){
        c.globalAlpha=Math.min(.26,.12*power*shine)
        c.fillStyle=p.accent
        c.fillRect(0,horizon+row,w,band)
        c.globalAlpha=1
      }
      row+=band
    }
    const wash=c.createLinearGradient(0,horizon,0,h)
    wash.addColorStop(0,'transparent')
    wash.addColorStop(1,p.paper)
    c.globalAlpha=.48
    c.fillStyle=wash
    c.fillRect(0,horizon,w,depth)
    c.globalAlpha=.12
    c.fillStyle=p.paper
    c.fillRect(0,horizon,w,depth)
    c.globalAlpha=1
  }
  function select(i){
    if(!files.length)return
    index=cycle(i)
    const id=index
    if(!photos.has(id)){
      const image=api.el('img',{alt:'',decoding:'async'})
      photos.set(id,image)
      api.on(image,'load',()=>{
        if(index!==id)return
        photo=image
        paint()
      })
      image.src=files[id]
    }
    const image=photos.get(id)
    if(image.complete&&image.naturalWidth)photo=image
    paint()
  }
  api.resize((width,height)=>{
    const factor=Math.min(globalThis.devicePixelRatio||1,2,1700/Math.max(1,width,height))
    view.width=w=Math.max(1,Math.round(width*factor))
    view.height=h=Math.max(1,Math.round(height*factor))
    paint()
  })
  function seek(t){
    phase=t*tau
    line=cap(base+.021*Math.sin(phase)*waves)
    swell=.32*(1-Math.cos(phase))
    paint()
  }
  function setLevel(target){
    const old=line,start=phase
    base=cap(target)
    api.tween(1150,t=>{
      const r=1-(1-t)**4
      line=cap(old+(base-old)*r+.013*Math.sin(t*tau)*(1-t))
      phase=start+t*tau
      swell=(1-t)*Math.sin(t*Math.PI)*1.6
      paint()
    })
  }
  function shift(step){
    api.stop()
    select(index+step)
    setLevel(line)
  }
  api.on(root,'waterselect',event=>{
    const data=event.detail||{}
    api.stop()
    if(Number.isFinite(data.waterline))line=base=cap(data.waterline)
    if(Number.isInteger(data.index))select(data.index)
    swell=0
    paint()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop()
    const box=view.getBoundingClientRect()
    grab={x:e.clientX,y:e.clientY,id:e.pointerId,box,mode:null,level:line}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(!grab.mode&&Math.hypot(dx,dy)>4)grab.mode=Math.abs(dy)>=Math.abs(dx)?'water':'plate'
    if(grab.mode!=='water')return
    line=base=cap(grab.level+dy/Math.max(1,grab.box.height))
    phase=line*tau*2.7
    swell=.55
    paint()
  })
  function up(e){
    if(!grab||grab.id!==e.pointerId)return
    const {mode,box,x}=grab
    grab=null
    if(e.type!=='pointerup'){swell=0;paint();return}
    if(mode==='plate'&&Math.abs(e.clientX-x)>Math.min(60,box.width*.1)){
      shift(e.clientX<x?1:-1)
    }else if(!mode)setLevel((e.clientY-box.top)/Math.max(1,box.height))
    else setLevel(line)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(view,name,up)
  api.on(view,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')shift(e.key==='ArrowLeft'?-1:1)
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')setLevel(base+(e.key==='ArrowUp'?-.04:.04))
    else if(e.key==='Home'||e.key==='End')setLevel(e.key==='Home'?.3:.82)
    else return
    e.preventDefault()
  })
  select(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
