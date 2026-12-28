export const meta={
  id:'dew-transfer',title:'Dew transfer',kind:'component',ratio:1.55,
  tags:['botanical','lenses','macro','photography'],
  use:'Explore a botanical series through two hand-movable lenses over a large specimen.',
  interaction:'Pull either lens across the photograph and release to adopt its image. Tap a lens or use the arrow keys to step through the series.',
  defaults:{paper:'#160f19',ink:'#260c19',accent:'#faf4dd',images:['@garden/3','@garden/1','@garden/4','@garden/8','@garden/0','@garden/5','@garden/6'],duration:1900}
}
export function mount(root,p,api){
  const files=p.images.filter(Boolean),n=files.length,mod=q=>(q%n+n)%n
  api.css(`
    .scope{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
    .scope:active{cursor:grabbing}.scope:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .scope img,.shade{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .shade{background:linear-gradient(95deg,transparent 33%,var(--ink));opacity:.38}
    .bubble{position:absolute;left:0;top:0;transform-origin:0 0;border-radius:50%;overflow:hidden;
      background:var(--ink);box-shadow:0 0 0 .11cqmin #fff7,0 .46cqmin .62cqmin #02000168,1.9cqmin 3.2cqmin 4cqmin #07020592}
    .bubble img{width:128%;height:128%;top:-14%;left:-14%;object-position:center}
    .bubble .bent{width:154%;height:154%;left:-27%;top:-27%;transform:rotate(180deg);opacity:.69}
    .bubble .core{border-radius:50%;width:92%;height:92%;top:4%;left:4%}
    .bubble:before{content:'';position:absolute;inset:0;border-radius:inherit;z-index:2;
      background:radial-gradient(circle at 29% 14%,#fff5,transparent 29%),radial-gradient(circle at 61% 54%,transparent 42%,#0a010856 67%,#fffcf36e 72%,#ffffff19 76%);
      box-shadow:inset .14cqmin .18cqmin .23cqmin #fff9,inset -.46cqmin -.56cqmin 1.15cqmin #eddcb882,inset -.1cqmin -.14cqmin .26cqmin #050703ba}
    .bubble:after{content:'';position:absolute;top:7%;left:18%;width:30%;height:9%;border-radius:50%;
      background:linear-gradient(to bottom,#fff9,#fff1 60%,transparent);transform:rotate(-26deg);filter:blur(.28cqmin)}
  `)
  const stage=api.el('div',{class:'scope',role:'slider',tabindex:'0','aria-label':'Botanical macro series',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const field=api.el('img',{alt:'',draggable:false},stage)
  api.el('div',{class:'shade'},stage)
  const lenses=(n<2?[]:n===2?[1]:[-1,1]).map(side=>{
    const lens=api.el('div',{class:'bubble','data-side':side},stage)
    const ring=api.el('img',{class:'bent',alt:'',draggable:false},lens)
    const picture=api.el('img',{class:'core',alt:'',draggable:false},lens)
    return {side,lens,ring,picture}
  })
  let w=1,h=1,selected=0,from=0,direction=1,phase=0,dx=0,dy=0,hand=null
  function state(q,t=0,d=1,x=0,y=0){
    from=q;phase=t;direction=d;dx=x;dy=y
    if(!n)return
    const base=mod(t<.51?q:q+d)
    if(field.dataset.index!==String(base)){field.src=files[base];field.dataset.index=base}
    const swell=Math.sin(Math.PI*t)**2
    field.style.transform=`scale(${1+.09*swell})`
    const unit=Math.min(w,h)
    for(const obj of lenses){
      const {lens,side,picture,ring}=obj
      const moving=side===Math.sign(d)||n===2
      const next=mod(base+side)
      const enlarged=moving&&t>0&&t<.53
      const index=enlarged?mod(q+d):next
      if(obj.index!==index){ring.src=picture.src=files[index];obj.index=index}
      const wide=w>h
      const size=unit*(side===1?.545:.285)
      const px=w*(side===1?(wide?.708:.655):wide?.506:.334)
      const py=h*(side===1?(wide?.415:.36):.707)
      const incoming=Math.min(1,Math.max(0,(t-.53)/.47))
      const emergence=1-(1-incoming)**4
      const pulse=moving?(t<.53?swell:0):0
      const radius=moving&&t>=.53?size*emergence:size+pulse*(Math.hypot(w,h)*1.15-size)
      const mx=px+(moving?x:0),my=py+(moving?y:0)
      const centerX=mx+(w/2-mx)*pulse,centerY=my+(h/2-my)*pulse
      const opacity=moving?(t<.53?Math.min(1,Math.max(0,(.53-t)*16)):emergence):1-swell
      Object.assign(lens.style,{width:size+'px',height:size+'px',zIndex:moving?3:2,opacity,
        transform:`translate(${centerX-radius*.5}px,${centerY-radius*.5}px) scale(${radius/size})`})
      const rw=.92+pulse*(1.09*w/(Math.hypot(w,h)*1.15)-.92)
      const rh=.92+pulse*(1.09*h/(Math.hypot(w,h)*1.15)-.92)
      Object.assign(picture.style,{width:rw*100+'%',height:rh*100+'%',left:(1-rw)*50+'%',top:(1-rh)*50+'%',borderRadius:(1-pulse)*50+'%'})
    }
  }
  api.resize((a,b)=>{w=Math.max(1,a);h=Math.max(1,b);state(from,phase,direction,dx,dy)})
  function finish(q){
    const index=mod(q)
    if(index===selected)return
    selected=index;stage.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function merge(d,ms){
    if(n<2)return
    const q=selected,x=dx,y=dy
    api.tween(ms,t=>{
      state(q,t,d,x*(1-t),y*(1-t))
      if(t===1){state(q+d);finish(q+d)}
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||n<2)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,side:Number(e.target.dataset.side)}
    state(selected,0,hand.side||1)
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(hand?.id!==e.pointerId||api.reduced)return
    const x=e.clientX-hand.x,y=e.clientY-hand.y
    state(selected,0,hand.side||(x>0?-1:1),Math.tanh(x/w)*w*.73,Math.tanh(y/h)*h*.73)
  })
  function end(e){
    if(hand?.id!==e.pointerId)return
    const g=hand;hand=null
    if(e.type==='pointerup'){
      const d=g.side||(e.clientX-g.x>6?-1:1)
      merge(d,p.duration*.7)
    }else state(selected)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Enter:1,' ':1,Home:-selected,End:n-1-selected}[e.key]
    if(typeof d!=='number'||n<2)return
    e.preventDefault();hand=null
    if(d!==0)merge(d,p.duration*.65)
  })
  return {seek(t){hand=null;if(n>1){state(0,t,1);if(t===0||t===1)finish(t)}},
    play(){hand=null;merge(1,p.duration)}}
}
