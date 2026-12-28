export const meta={
  id:'street-zenith',title:'Street zenith',kind:'component',
  tags:['architecture','perspective','sky','navigation'],
  use:'Locate a city chapter in the narrow piece of sky between two photographic façades.',
  interaction:'Pull the opening sideways, tap either building, or use the arrow keys to turn a corner.',
  ratio:1.41,
  defaults:{paper:'#2549c4',ink:'#f6f7ee',accent:'#12234d',font:'Archivo, Arial, sans-serif',
    images:['@city/6','@city/4','@city/2','@city/7'],bearings:['North','East','South','West'],duration:3150}
}
export function mount(root,p,api){
  api.css(`
   .street{position:absolute;inset:0;touch-action:pan-y pinch-zoom;user-select:none;cursor:ew-resize}
   .street:focus-visible{outline-offset:-6px}
   .facade,.overhang,.view{position:absolute;inset:0;overflow:hidden;pointer-events:none}
   .overhang{background:var(--accent)}
   .facade img{display:block;position:absolute;object-fit:cover;height:106%;top:-3%;width:100%;filter:grayscale(1) contrast(1.09)}
   .facade:after{content:'';position:absolute;inset:0;background:var(--accent);mix-blend-mode:color;opacity:.29}
   .view{position:absolute;inset:0;background:linear-gradient(180deg,var(--paper) 5%,color-mix(in srgb,var(--paper),var(--accent) 35%) 103%)}
   .compass{position:absolute;display:block;font-weight:600;letter-spacing:-.088em;line-height:1;white-space:nowrap;transform-origin:50% 50%}
  `)
  const {el,on}=api
  const street=el('div',{class:'street',tabindex:0,role:'slider','aria-label':'Street direction','aria-valuemin':1,'aria-valuemax':4},root)
  const directions=meta.defaults.bearings.map((label,i)=>String(p.bearings?.[i]||label))
  const wrap=i=>((i%4)+4)%4
  // Each pair shares its corner building with the next street.
  const sightlines=[
    [.057,.891,.465,.618],[.143,.982,.301,.439],[.102,.859,.532,.706],[.044,.814,.287,.454]
  ]
  const sections=directions.map((name,i)=>{
    const view=el('div',{class:'view','aria-hidden':true},street)
    const word=el('span',{class:'compass'},view,name)
    const walls=[i,wrap(i+1)].map((item,side)=>{
      const lip=el('div',{class:'overhang'},view)
      const plane=el('div',{class:'facade'},view)
      const photo=el('img',{src:p.images[item%p.images.length],alt:'',draggable:false},plane)
      photo.style.objectPosition=['46% 40%','72% 45%','62% 48%','49% 35%'][item]
      plane.style.filter=side?'brightness(1.08)':'brightness(.79)'
      return {lip,plane,photo}
    })
    return {view,word,walls,fit:1}
  })
  let w=1,h=1,pos=0,index=0,grab,lean=0
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function shape(a,b,side){
    const outside=side?100:0
    return 'polygon('+outside+'% 0,'+(a*100)+'% 0,'+(b*100)+'% 100%,'+outside+'% 100%)'
  }
  function perspective(q){
    const k=Math.floor(q),part=q-k
    const front=wrap(k+1),rear=wrap(k)
    const pass=smooth(clamp((part-.105)/.79))
    const leanSky=Math.sin(part*Math.PI)**2
    sections.forEach(({view,word,walls,fit},i)=>{
      if(i!==front&&i!==rear){view.style.visibility='hidden';return}
      view.style.visibility='visible';view.style.zIndex=i===front?2:1
      const d=i===front?1-part:-part
      const turn=d*(.37+.36*Math.abs(d))
      // The wipe follows the leading cornice as the viewpoint tilts.
      view.style.clipPath=i===front?shape(1.001-pass*1.52,1.52-pass*1.52,1):'none'
      const [u,v,s,t]=sightlines[i]
      const a=u+turn*.42+lean*.039,b=v+turn*.42+lean*.039
      const c=s+turn*.83-lean*.061,e=t+turn*.83-lean*.061
      walls.forEach(({plane,lip,photo},side)=>{
        const x=side?b:a,y=side?e:c
        const shade=side?-1:1
        lip.style.clipPath=shape(x+shade*.008,y+shade*.023,side)
        plane.style.clipPath=shape(x,y,side)
        const left=side?Math.min(x,y):0
        const span=side?1-left:Math.max(x,y)
        const distance=Math.abs(x-y)
        photo.style.width=(Math.max(.35,span)+distance*.42+.13)*w+'px'
        photo.style.left=(left-.065-distance*.21)*w+'px'
        photo.style.transform='translateX('+(-d*3.5+lean*1.4)+'%) skewX('+Math.atan((y-x)*w/h*.34)+'rad) scale('+(1+.14*Math.abs(d))+')'
      })
      const anchor=.22+.055*leanSky
      const center=((a+b)*(1-anchor)+(c+e)*anchor)*.5
      word.style.left=center*w+'px';word.style.top=anchor*h+'px'
      word.style.opacity=clamp(1.16-1.42*Math.abs(d))
      word.style.transform='translate(-50%,-50%) scaleX('+fit+') skewX('+((a+b-c-e)*w/h*.225)+'rad) translateY('+(d*53)+'%)'
    })
  }
  function look(q){
    pos=q;perspective(q)
    const i=wrap(Math.round(q))
    street.setAttribute('aria-valuenow',String(i+1))
    street.setAttribute('aria-valuetext',directions[i])
  }
  function measure(){
    for(const entry of sections){
      entry.word.style.fontSize=Math.min(.211*w,.293*h)+'px'
      entry.fit=Math.min(1,w*.515/Math.max(1,entry.word.offsetWidth))
    }
    look(pos)
  }
  api.resize((W,H)=>{w=W||1;h=H||1;measure()})
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function turn(q){
    const from=pos,b=lean
    commit(wrap(q))
    api.tween(p.duration*(.166+.103*Math.abs(q-from)),t=>{
      lean=b*(1-t);look(from+(q-from)*smooth(t))
    })
  }
  on(street,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();grab={id:e.pointerId,x:e.clientX,q:pos};street.setPointerCapture(e.pointerId)
  })
  on(street,'pointermove',e=>{
    if(grab?.id===e.pointerId)look(grab.q+(grab.x-e.clientX)/(.67*w))
    else if(!api.reduced&&e.pointerType==='mouse'){
      lean=2*((e.clientX-street.getBoundingClientRect().left)/w-.5)
      perspective(pos)
    }
  })
  on(street,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    grab=null
    if(Math.abs(dx)<6)turn(Math.round(pos)+(e.clientX-street.getBoundingClientRect().left>w*.5?1:-1))
    else turn(Math.round(pos+Math.sign(dx)*.24))
  })
  on(street,'pointercancel',()=>{if(grab){grab=null;turn(Math.round(pos))}})
  on(street,'keydown',e=>{
    const d=({ArrowRight:1,ArrowUp:1,ArrowDown:-1,ArrowLeft:-1,Home:-index,End:3-index})[e.key]
    if(typeof d==='number'){e.preventDefault();turn(Math.round(pos)+d)}
  })
  function seek(t){lean=0;look(3*t);index=wrap(Math.round(pos))}
  function play(){api.tween(p.duration,t=>{lean=0;look(3*t);commit(wrap(Math.round(pos)))})}
  return {seek,play}
}
