export const meta={
  id:'orrery-lantern',title:'Orrery lantern',kind:'component',ratio:1.75,
  tags:['projection','astronomy','slide disc','optics'],
  use:'Select an astronomical plate on a pierced disc and enlarge it in a dark projection chamber.',
  interaction:'Spin the disc, tap a plate or press the arrow keys to advance. Tap the projected picture or press Enter to move to the next plate.',
  defaults:{paper:'#050609',ink:'#eeeae1',accent:'#ff6039',font:'IBM Plex Mono, monospace',
    images:['@cosmos/0','@cosmos/7','@cosmos/1','@cosmos/5','@cosmos/9','@cosmos/2','@cosmos/4','@cosmos/6','@cosmos/8','@cosmos/3'],
    names:['Neptune','Sunflower galaxy','Saturn','Helix nebula','Earthset','Solar prominence','Pluto','Pleiades','Airglow','Mars'],duration:2300}
}
export function mount(root,p,api){
  api.css(`
    .lantern{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-5px}
    .lantern:active{cursor:grabbing}.lantern:focus-visible{outline-color:var(--accent)}
    .lantern *{position:absolute}
    .beam{inset:0;background:linear-gradient(90deg,transparent 15%,var(--ink) 32%,transparent 86%);pointer-events:none}
    .screen{transform-origin:50% 50%;background:#000;overflow:hidden;cursor:pointer}
    .screen img{inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .axis{transform-style:preserve-3d}
    .disc{inset:0;border-radius:50%;background:var(--ink);box-shadow:0 .24em .02em #87847d,inset 0 0 .4em #0003}
    .disc::before,.disc::after{position:absolute;content:'';border-radius:50%;pointer-events:none}
    .disc::before{inset:29%;border:1px solid var(--paper);outline:1px solid var(--paper);outline-offset:.25em}
    .disc::after{inset:43%;background:var(--paper);box-shadow:0 0 0 .5em var(--accent)}
    .teeth{inset:1.2%;border-radius:50%;background:repeating-conic-gradient(var(--paper) 0deg .18deg,transparent .19deg 1.8deg);mask-image:radial-gradient(circle,transparent 65.2%,black 65.3%)}
    .mount{inset:0;pointer-events:none}
    .negative{left:76%;width:18%;height:13%;top:43.5%;display:block;object-fit:cover;pointer-events:auto;background:var(--paper);border-radius:5%;box-shadow:inset 0 0 .5em #000}
    .legend{left:72.4%;top:38%;width:22%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:1em;letter-spacing:-.03em;color:var(--paper);text-transform:uppercase}
    .slot{left:73%;top:48.2%;width:1%;height:3.6%;background:var(--paper)}
    .lock{height:5%;top:47.5%;width:5%;left:58%;border-radius:50%;background:var(--accent)}
    .disc .mount:nth-child(even) .lock{background:var(--paper)}
    .shine{inset:0;border-radius:50%;pointer-events:none;background:linear-gradient(120deg,#0009,transparent 63%,#fff2)}
  `)
  const n=p.images.length
  if(!n)return {seek(){},play(){}}
  const stage=api.el('div',{class:'lantern',role:'slider',tabindex:0,'aria-label':'Astronomical plates','aria-valuemin':1,'aria-valuemax':n},root)
  const beam=api.el('div',{class:'beam'},stage),screen=api.el('div',{class:'screen'},stage)
  const screenImages=p.images.map(src=>api.el('img',{src,alt:'',draggable:false},screen))
  const axis=api.el('div',{class:'axis'},stage),disc=api.el('div',{class:'disc'},axis)
  api.el('div',{class:'teeth'},disc)
  const count=n<6?n*Math.ceil(8/n):n,step=Math.PI*2/count,mod=i=>(i%n+n)%n
  for(let i=0;i<count;i++){
    const mount=api.el('div',{class:'mount'},disc)
    mount.style.transform=`rotate(${step*i}rad)`
    api.el('img',{class:'negative',src:p.images[i%n],alt:'',draggable:false,'data-slot':i},mount)
    api.el('span',{class:'legend'},mount,p.names[(i%n)%p.names.length])
    api.el('div',{class:'slot'},mount);api.el('div',{class:'lock'},mount)
  }
  api.el('div',{class:'shine'},axis)
  let q=0,active=0,portrait=false,cx=0,cy=0,radius=1,drag
  function select(index){
    index=mod(index);const changed=index!==active;active=index
    stage.setAttribute('aria-valuenow',index+1)
    stage.setAttribute('aria-valuetext',p.names[index%p.names.length]||String(index+1))
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function draw(position){
    q=position
    const front=Math.round(q),v=q-front,light=1-.78*Math.abs(v)**1.4
    disc.style.transform=`rotate(${-step*q-(portrait?Math.PI/2:0)}rad)`
    beam.style.opacity=.17*light
    for(const [i,image] of screenImages.entries()){
      const delta=q-Math.floor(q)
      const opacity=n===1?1:i===mod(Math.floor(q))?1:i===mod(Math.ceil(q))?delta:0
      image.style.zIndex=i===mod(Math.floor(q))?'0':'1'
      image.style.opacity=opacity
      if(opacity)image.style.transform=`scale(${1+.1*Math.abs(v)})`
    }
    screen.style.opacity=light
  }
  api.resize((w,h)=>{
    portrait=w/h<1.02
    radius=Math.max(1,portrait?Math.min(w*.71,h*.46):Math.min(h*.706,w*.393))
    cx=portrait?w*.5:w*.035;cy=portrait?h*.986:h*.5
    Object.assign(axis.style,{left:cx-radius+'px',top:cy-radius+'px',width:radius*2+'px',height:radius*2+'px',fontSize:radius*.023+'px',
      transform:`perspective(${radius*4}px) ${portrait?'rotateX(-21deg)':'rotateY(23deg)'}`})
    const sw=portrait?Math.min(w*.88,h*.62):Math.min(w*.548,h*1.04),sh=sw*.79
    const x=(portrait ? .5 : .684)*w-sw/2,y=(portrait ? .289 : .5)*h-sh/2
    Object.assign(screen.style,{top:y+'px',left:x+'px',width:sw+'px',height:sh+'px',transform:`perspective(${sw*3}px) ${portrait?'rotateX(-8deg)':'rotateY(8deg)'}`})
    const a=radius*.57,r=radius*.115
    const vertices=portrait?[[cx-r,cy-a],[x,y+sh],[x+sw,y+sh],[cx+r,cy-a]]:[[cx+a,cy-r],[x,y],[x,y+sh],[cx+a,cy+r]]
    beam.style.clipPath='polygon('+vertices.map(pt=>pt.join('px ')+'px').join(',')+')'
    beam.style.background=`linear-gradient(${portrait?'0deg':'90deg'},transparent 10%,var(--ink) 28%,transparent 87%)`
    draw(q)
  })
  select(0)
  function turn(target){
    const from=q
    api.tween(490+Math.min(450,Math.abs(from-target)*110),t=>{
      draw(from+(target-from)*(1-(1-t)**3))
      if(t===1)select(target)
    })
  }
  function angle(e){
    const bounds=stage.getBoundingClientRect()
    return Math.atan2(e.clientY-bounds.top-cy,e.clientX-bounds.left-cx)
  }
  api.on(stage,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle(e),v:0,stamp:e.timeStamp,target:e.target.dataset.slot}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
    drag.moved=true
    const a=angle(e),d=drag.a-a,delta=Math.atan2(Math.sin(d),Math.cos(d))/step
    drag.v=.35*drag.v+.65*delta/Math.max(10,e.timeStamp-drag.stamp)
    drag.a=a;drag.stamp=e.timeStamp
    draw(q+delta)
  })
  function end(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(!d.moved&&e.type==='pointerup'){
      if(d.target!=null)turn(+d.target+Math.round((q-d.target)/count)*count)
      else turn(Math.round(q)+1)
    }else turn(Math.round(q+Math.max(-3,Math.min(3,e.timeStamp-d.stamp<80?d.v*124:0))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,Enter:1}[e.key]
    if(d){e.preventDefault();turn(Math.round(q)+d)}
  })
  function seek(t){
    draw(3*t*t*(3-2*t))
    if(t===1||t===0)select(3*t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
