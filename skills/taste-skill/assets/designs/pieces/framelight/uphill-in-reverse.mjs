export const meta={
  id:'uphill-in-reverse',title:'Uphill in reverse',kind:'component',
  tags:['parallax','scroll','alpine','travel'],
  use:'Arrange a mountain walk as a receding line of photographs with a shared title plane.',
  interaction:'Scroll sideways, drag the track, or select a distant frame to bring it forward. Arrow keys move one stop.',
  ratio:1.55,
  defaults:{paper:'#eef0ed',ink:'#182d36',accent:'#fafaf5',font:'DM Sans, Arial, sans-serif',
    images:['@alpine/3','@alpine/6','@alpine/7','@alpine/2','@alpine/5'],
    captions:['The high|meadows','Edge of|the trail','Above|the mist','Snow on|snow','Beyond|the pass'],duration:3300}
}
export function mount(root,p,api){
  api.css(`
   .air,.scroll{position:absolute;inset:0;user-select:none}
   .air{overflow:hidden;pointer-events:none}
   .frame{position:absolute;overflow:hidden}
   img{position:absolute;inset:-9%;width:118%;height:118%;object-fit:cover}
   .words{position:absolute;white-space:pre;line-height:.91;font-weight:600;letter-spacing:-.078em;transform-origin:0 50%}
   .reversed{color:var(--accent)}
   .scroll{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;display:flex;cursor:grab}
   .scroll::-webkit-scrollbar{display:none}
   .scroll:active{cursor:grabbing}
   .scroll:focus-visible{outline-offset:-5px}
   .stop{flex:0 0 100%;height:1px;scroll-snap-align:start}
  `)
  const {el,on}=api,air=el('div',{class:'air','aria-hidden':true},root)
  const sc=el('div',{class:'scroll',tabindex:0,role:'slider','aria-label':'Trail photographs','aria-valuemin':1},root)
  const labels=meta.defaults.captions.map((s,i)=>String(p.captions?.[i]||s).replace('|','\n'))
  const last=labels.length-1
  sc.setAttribute('aria-valuemax',last+1)
  const tracks=labels.map((label,i)=>{
    const frame=el('div',{class:'frame'},air)
    const photo=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},frame)
    const words=el('div',{class:'words'},air,label)
    const reversed=el('div',{class:'words reversed'},air,label)
    el('div',{class:'stop','aria-hidden':true},sc)
    return {frame,photo,words,reversed}
  })
  let w=1,h=1,pos=0,selected=0,reported=0,writing=null,grab,short=false
  const clamp=x=>Math.min(last,Math.max(0,x))
  const smooth=x=>x*x*(3-2*x)
  function current(i,emit){
    sc.setAttribute('aria-valuenow',String(i+1))
    sc.setAttribute('aria-valuetext',labels[i].replace('\n',' '))
    selected=i
    if(emit&&i!==reported){
      reported=i
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
  }
  // The vanishing point lies just outside the upper-right margin.
  function draw(q,emit=false){
    pos=clamp(q)
    const phone=w/h<.91,ox=phone?.377:.354,oy=phone?.432:.512
    const frontW=phone?.612:.383,frontH=phone?.545:.744
    const horizonX=phone?1.32:1.113, horizonY=phone?-.04:.036
    tracks.forEach((v,i)=>{
      const d=i-pos, z=d<0?1-d*1.04:Math.exp(-.802*d)
      const x=w*(horizonX+(ox-horizonX)*z), y=h*(horizonY+(oy-horizonY)*Math.pow(z,1.31))
      const W=w*frontW*z,H=h*frontH*z,left=x-W/2,top=y-H/2
      v.box=[left,top,W,H]
      v.frame.style.display=left>w||left+W<0||top>h?'none':'block'
      if(v.frame.style.display==='block'){
        Object.assign(v.frame.style,{top:top+'px',left:left+'px',width:W+'px',height:H+'px',
          filter:'blur('+(Math.max(-d-.36,0)*w*.009)+'px) saturate('+Math.min(1,.72+z*.28)+')',
          opacity:Math.min(1,.52+z*.66),zIndex:String(10-i)})
        v.photo.style.transform='translateY('+Math.max(-7,Math.min(7,-7*d))+'%) scale('+(1+.125*Math.min(1,Math.abs(d)))+')'
      }
      const a=Math.max(0,1-Math.abs(d)*1.78)
      const textX=w*((phone?.316:.472)+.115*d),textY=h*((phone?.605:.534)-.217*d)
      for(const node of [v.words,v.reversed]){
        Object.assign(node.style,{left:textX+'px',top:textY+'px',opacity:smooth(a),zIndex:12,visibility:a?'visible':'hidden',
          transform:'scaleX('+v.fit+') translateY('+(-6*d)+'%)'})
      }
      // Clip in the words' own coordinate system, including the horizontal fit.
      const edge=(left+W-textX)/v.fit, floor=top+H-textY+v.textH*.06*d
      v.reversed.style.clipPath='polygon(-2px -2px,'+edge+'px -2px,'+edge+'px '+floor+'px,-2px '+floor+'px)'
      v.words.style.clipPath='polygon('+edge+'px -2px,110% -2px,110% 110%,-2px 110%,-2px '+floor+'px,'+edge+'px '+floor+'px)'
    })
    current(Math.round(pos),emit)
  }
  function place(q,emit=false){
    writing=Math.round(clamp(q)*w)
    sc.scrollLeft=writing
    draw(q,emit)
  }
  function stopSnap(){sc.style.scrollSnapType='none'}
  function restore(){sc.style.removeProperty('scroll-snap-type')}
  function measure(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    short=w/h<.91
    for(const v of tracks){
      for(const node of [v.words,v.reversed])node.style.fontSize=Math.min(w*(short?.162:.112),h*.189)+'px'
      v.fit=Math.min(1,(short?.65:.489)*w/Math.max(1,v.words.offsetWidth))
      v.textH=v.words.offsetHeight
    }
    place(pos)
  }
  api.resize(measure)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)measure(w,h)})
  function go(i){
    const from=pos,to=clamp(i)
    stopSnap()
    api.tween(p.duration*(.21+.068*Math.abs(to-from)),t=>{
      place(from+(to-from)*smooth(t),true)
      if(t===1)restore()
    })
  }
  on(sc,'scroll',()=>{
    if(writing!==null&&Math.abs(sc.scrollLeft-writing)<1.1)return
    writing=null
    if(!grab||grab.touch)draw(sc.scrollLeft/w,true)
  },{passive:true})
  on(sc,'wheel',e=>{
    if(!e.deltaX)return
    api.stop();writing=null;restore()
  },{passive:true})
  on(sc,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    grab={x:e.clientX,y:e.clientY,a:pos,id:e.pointerId,touch:e.pointerType==='touch'}
    if(!grab.touch){stopSnap();sc.setPointerCapture(e.pointerId)}else restore()
  })
  on(sc,'pointermove',e=>{
    if(grab?.id===e.pointerId&&!grab.touch)place(grab.a+(grab.x-e.clientX)/w*1.45)
  })
  on(sc,'pointercancel',()=>{if(grab&&!grab.touch)go(Math.round(pos));grab=null})
  on(sc,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const g=grab;grab=null
    if(Math.hypot(g.x-e.clientX,g.y-e.clientY)<7){
      const r=sc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
      const hit=tracks.findIndex(({box:[l,t,W,H]})=>x>=l&&x<=l+W&&y>=t&&y<=t+H)
      go(hit>=0&&hit!==selected?hit:x<w*.18&&selected>0?selected-1:(selected+1)%(last+1))
    }else if(!g.touch)go(Math.round(pos+.24*Math.sign(g.x-e.clientX)))
  })
  on(sc,'keydown',e=>{
    const i=({ArrowRight:selected+1,ArrowUp:selected+1,ArrowLeft:selected-1,ArrowDown:selected-1,Home:0,End:last})[e.key]
    if(typeof i==='number'){e.preventDefault();go(i)}
  })
  function seek(t){stopSnap();place(last*t);reported=selected;if(t===1||t===0)restore()}
  function play(){stopSnap();api.tween(p.duration,t=>{place(last*smooth(t),true);if(t===1)restore()})}
  return {seek,play}
}
