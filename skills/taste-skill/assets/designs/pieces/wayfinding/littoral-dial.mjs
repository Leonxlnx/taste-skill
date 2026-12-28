export const meta={
  id:'littoral-dial',title:'Littoral dial',kind:'component',ratio:1.75,
  tags:['navigation','dial','location','photography','wayfinding'],
  use:'Rotate through locations in a photographic survey.',
  interaction:'Turn the dial, tap a bearing or use the arrow keys to visit a location.',
  defaults:{paper:'#cae1e4',ink:'#0b3038',accent:'#ef3d22',font:'Manrope, Arial, sans-serif',
    items:['Surf','Stack','Beach','Point','Break','Strand','Rocks','Shore'],
    images:['@coast/0','@coast/1','@coast/2','@coast/3','@coast/4','@coast/5','@coast/6','@coast/7'],duration:2640}
}
export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const photos=Array.isArray(p.images)?p.images:[]
  const n=words.length,turn=2*Math.PI,step=turn/n,wrap=i=>(i%n+n)%n
  api.css(`.littoral{position:absolute;inset:0;cursor:grab;user-select:none;outline:none;overflow:hidden;touch-action:pan-y pinch-zoom}
  .littoral:active{cursor:grabbing}
  .littoral:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
  .littoral .rim,.littoral .port,.littoral .needle,.littoral .bearing{position:absolute;pointer-events:none}
  .littoral .port{border-radius:50%;overflow:hidden;isolation:isolate;color:var(--paper);background:var(--ink)}
  .littoral .view{position:absolute;inset:0;overflow:hidden}
  .littoral .view img{position:absolute;inset:0;height:100%;width:100%;object-fit:cover}
  .littoral .bearing{font-weight:800;letter-spacing:-.045em;line-height:1;text-transform:uppercase;white-space:pre;width:max-content;transform-origin:center}
  .littoral .needle{background:var(--accent);clip-path:polygon(0 100%,50% 0,100% 100%);transform:translateX(-50%)}
  .littoral .fallback{position:absolute;inset:0;display:grid;place-items:center;font-size:min(25cqw,38cqh);font-weight:800}`)
  const stage=api.el('div',{class:'littoral',role:'slider',tabindex:0,'aria-label':'Location','aria-valuemin':1,
    'aria-valuemax':n,'aria-orientation':'horizontal'},root)
  const rim=api.svg('svg',{class:'rim','aria-hidden':true,viewBox:'-100 -100 200 200'},stage)
  const divisions=n*Math.max(3,Math.round(104/n))
  for(let i=0;i<divisions;i++){
    const major=i%(divisions/n)===0
    api.svg('path',{d:major?'M0 -88 V-79':'M0 -85 V-81',stroke:'currentColor',
      'stroke-width':major?.86:.33,transform:'rotate('+(360*i/divisions)+')'},rim)
  }
  const port=api.el('div',{class:'port','aria-hidden':true},stage)
  const locations=words.map((word,i)=>{
    const label=api.el('span',{class:'bearing','aria-hidden':true},stage,word)
    const view=api.el('div',{class:'view'},port)
    const fallback=api.el('div',{class:'fallback'},view,word.slice(0,1))
    let img
    if(photos.length&&photos[i%photos.length]){
      img=api.el('img',{src:photos[i%photos.length],alt:'',decoding:'async',draggable:false},view)
      api.on(img,'load',()=>fallback.style.display='none')
      api.on(img,'error',()=>{img.style.display='none';fallback.style.display='grid'})
      if(img.complete&&img.naturalWidth)fallback.style.display='none'
    }
    return {view,img,label,scale:1}
  })
  const needle=api.el('div',{class:'needle','aria-hidden':true},stage)
  let width=1,height=1,cx=0,cy=0,radius=1,angle=0,goal=0,drag=null
  function rotate(q){
    angle=q
    const base=Math.floor(q),part=q-base,selected=wrap(Math.round(q))
    stage.setAttribute('aria-valuenow',selected+1)
    stage.setAttribute('aria-valuetext',words[selected])
    rim.style.transform='rotate('+(-q*step)+'rad)'
    locations.forEach(({label,scale,view,img},i)=>{
      const a=(i-q)*step
      label.style.transform='translate(-50%,-50%) translate('+(radius*Math.sin(a))+'px,'+(-radius*Math.cos(a))+'px) rotate('+a+'rad) scaleX('+scale+')'
      const incoming=i===wrap(base+1)&&n>1
      const visible=i===wrap(base)||(part>0&&incoming)
      view.style.visibility=visible?'visible':'hidden'
      if(!visible)return
      view.style.zIndex=incoming?'2':'1'
      view.style.maskImage=incoming?'conic-gradient(black '+(part*360)+'deg,transparent 0)':'none'
      if(img)img.style.transform='rotate('+((incoming?1-part:-part)*step*.24)+'rad) scale('+(1+.09*Math.sin(Math.PI*part))+')'
    })
  }
  function size(w,h){
    width=Math.max(1,w);height=Math.max(1,h)
    radius=Math.min(.412*width,.79*height)
    cx=.5*width;cy=Math.max(height*.5,radius+height*.123)
    function circle(el,r){
      el.style.width=el.style.height=r*2+'px'
      el.style.left=cx-r+'px';el.style.top=cy-r+'px'
    }
    circle(rim,radius);circle(port,radius*.768)
    needle.style.left=cx+'px'
    needle.style.top=cy-radius*.889+'px'
    needle.style.height=radius*.231+'px'
    needle.style.width=radius*.077+'px'
    for(const {label} of locations){
      label.style.left=cx+'px';label.style.top=cy+'px'
      label.style.fontSize=Math.min(.134,step*.185)*radius+'px'
    }
    for(const item of locations){
      item.scale=Math.min(1,Math.min(.9,.774*step)*radius/Math.max(1,item.label.offsetWidth))
    }
    rotate(angle)
  }
  api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(width,height)})
  function turnTo(target,send=true){
    const from=angle
    goal=Math.round(target)
    const distance=goal-from
    api.tween(Math.min(990,p.duration*(.187+.055*Math.abs(distance))),t=>{
      rotate(from+distance*(1-Math.pow(1-t,4)*(1+2.35*t)))
    })
    if(send) root.dispatchEvent(new CustomEvent('select',{detail:{index:wrap(goal)},bubbles:true,composed:true}))
  }
  function dialPoint(e){
    const box=stage.getBoundingClientRect()
    const x=(e.clientX-box.left)*width/(box.width||1)-cx
    const y=(e.clientY-box.top)*height/(box.height||1)-cy
    return {x,y,a:Math.atan2(x,-y),d:Math.hypot(x,y)}
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    stage.setPointerCapture(e.pointerId)
    stage.focus({preventScroll:true})
    const start=dialPoint(e)
    drag={id:e.pointerId,start,previous:start,origin:angle,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const next=dialPoint(e),start=drag.start
    if(!drag.moved && Math.hypot(next.x-start.x,next.y-start.y)<4)return
    drag.moved=true
    if(start.d<radius*.69){
      rotate(drag.origin-(next.x-start.x)/(radius*.58))
    }else if(next.d>.25*radius){
      const diff=next.a-drag.previous.a
      rotate(angle-Math.atan2(Math.sin(diff),Math.cos(diff))/step)
    }
    drag.previous=next
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const {start,moved}=drag
    drag=null
    if(moved)turnTo(angle)
    else if(start.d>=radius*.75)turnTo(angle+start.a/step)
    else turnTo(Math.round(angle)+(start.x<0?-1:1))
  })
  api.on(stage,'lostpointercapture',e=>{if(e.pointerId===drag?.id){drag=null;turnTo(goal,false)}})
  api.on(stage,'keydown',e=>{
    let next=goal
    if(e.key==='ArrowRight'||e.key==='ArrowDown')next++
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next--
    else if(e.key==='Home')next-=wrap(next)
    else if(e.key==='End')next+=n-1-wrap(next)
    else if(e.key!=='Enter'&&e.key!==' ')return
    e.preventDefault();turnTo(next)
  })
  function seek(t){
    const s=t*Math.min(n-1,3)
    const u=Math.min(1,(s-Math.floor(s))*1.16)
    rotate(Math.floor(s)+u*u*(3-2*u))
    goal=Math.round(angle)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
