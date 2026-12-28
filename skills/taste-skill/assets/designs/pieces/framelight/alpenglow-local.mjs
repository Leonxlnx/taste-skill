export const meta={
  id:'alpenglow-local',title:'Alpenglow local',kind:'component',
  tags:['railway','travel','dusk','foreground'],
  use:'Travel between landscapes in the interval between two telegraph poles.',
  interaction:'Pull the landscape past the window or tap to ride on. Use the arrow keys to visit another stop.',
  ratio:2.08,
  defaults:{paper:'#b598a1',ink:'#131926',accent:'#fff2d6',font:'Instrument Serif, Georgia, serif',
    images:['@alpine/9','@alpine/0','@coast/5'],titles:['The last train','First light','By the sea'],duration:3540}
}
export function mount(root,p,api){
  api.css(`
   .train{position:absolute;inset:0;display:block;padding:0;border:none;text-align:left;background:var(--paper);overflow:hidden;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
   .train:active{cursor:grabbing}
   .train:focus-visible{outline-offset:-6px;color:var(--accent)}
   .country,.poles,.sill,.camera{position:absolute;inset:0;display:block;overflow:hidden;pointer-events:none}
   .country img{position:absolute;width:124%;height:111%;left:-12%;top:-5%;object-fit:cover}
   .country{background:var(--paper)}
   .poles,.camera{width:100%;height:100%;overflow:visible}
   .sill{background:linear-gradient(transparent 46%,color-mix(in srgb,var(--ink) 24%,transparent) 63%,color-mix(in srgb,var(--ink) 92%,transparent))}
   .caption{position:absolute;display:block;left:8.6%;bottom:10%;color:var(--accent);white-space:nowrap;letter-spacing:-.03em;line-height:1.04;transform-origin:0 50%;pointer-events:none}
   @container (max-aspect-ratio:1/1){.caption{bottom:15%;left:7%}}
  `)
  const {el,svg,on}=api
  const view=el('button',{class:'train',type:'button'},root)
  const countries=meta.defaults.titles.map((word,i)=>{
    const land=el('span',{class:'country','aria-hidden':true},view)
    const photo=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},land)
    photo.style.objectPosition=['46% 52%','53% 54%','48% 46%'][i]
    return {land,photo,title:String(p.titles?.[i]||word)}
  })
  const line=svg('svg',{class:'poles',width:'100%',height:'100%','aria-hidden':true},view)
  const cables=svg('path',{fill:'none',stroke:'var(--ink)'},line)
  const posts=Array.from({length:6},()=>{
    const post=svg('g',{fill:'var(--ink)'},line)
    svg('path',{d:'M-5 0L5 0L15 3100H-15Z M-62 23H63V31H-62Z M-43 55H42V62H-43Z'},post)
    svg('path',{d:'M-48 29L-3 72M48 29L3 72M-26 60L-3 87M26 60L3 87',stroke:'var(--ink)','stroke-width':3,fill:'none'},post)
    for(const [x,y] of [[-54,23],[-22,23],[25,23],[54,23],[-35,55],[35,55]]){
      svg('path',{d:'M-1 0V-4H-4V-10H-3V-13H3V-10H4V-4H1V0Z',transform:'translate('+x+' '+y+')'},post)
    }
    return post
  })
  el('span',{class:'sill'},view)
  countries.forEach(v=>v.caption=el('span',{class:'caption','aria-hidden':true},view,v.title))
  const camera=svg('svg',{class:'camera','aria-hidden':true},view)
  const embankment=svg('path',{fill:'var(--ink)'},camera)
  const bridge=svg('g',{fill:'var(--ink)'},camera)
  svg('path',{d:'M-31 -100L30 -100L46 1200L-39 1200Z M-490 0L15 245V295L-520 28Z'},bridge)
  svg('path',{d:'M12 142L335 -100L371 -92L12 198Z'},bridge)
  let w=1,h=1,pos=0,index=0,grab,section=1
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function telegraph(q){
    const spacing=Math.max(w*.721,h*.473)
    const pixel=Math.max(h/3000,Math.min(w/1270,h/640))
    const offset=(.785*w-spacing*.864*q)%spacing
    const points=posts.map((node,k)=>{
      const x=offset+spacing*(k-2)
      const y=h*(.239+.033*Math.sin((x/w)*3.1+q*.5))
      node.setAttribute('transform','translate('+x+' '+y+') scale('+pixel+')')
      return {x,y}
    })
    let d=''
    for(const [side,height,sag] of [[-54,14,.111],[-22,14,.115],[54,14,.119],[35,46,.144]]){
      points.forEach(({x,y},i)=>{
        if(!i)d+='M'+(x+side*pixel)+' '+(y+height*pixel)
        else d+=' Q'+(x+side*pixel-spacing*.5)+' '+((points[i-1].y+y)*.5+h*sag+height*pixel)+' '+(x+side*pixel)+' '+(y+height*pixel)
      })
    }
    cables.setAttribute('d',d);cables.setAttribute('stroke-width',Math.max(.5,1.08*pixel))
  }
  function landscape(q){
    pos=q
    const segment=Math.floor(q),t=q-segment
    const passing=1.3-1.6*t
    const x=passing*w
    countries.forEach(({land,photo,caption,fit},i)=>{
      const d=i-q,a=Math.abs(d)
      land.style.visibility=caption.style.visibility=a<1?'visible':'hidden'
      if(a>=1)return
      land.style.clipPath=i===segment?'none':'inset(0 0 0 '+clamp(passing)*100+'%)'
      photo.style.transform='translate('+d*7+'%,'+(-1.5*Math.sin(q*2.7))+'%) scale('+(1+.037*a)+')'
      caption.style.transform='translateX('+(d*w*.18)+'px) scaleX('+fit+')'
      caption.style.opacity=clamp(1.16-2.15*a)
    })
    telegraph(q)
    // A close bridge upright occludes the cut. The embankment passes faster than the wires.
    bridge.setAttribute('transform','translate('+x+' 0) scale('+Math.min(section,w/1760)+' '+section+')')
    embankment.setAttribute('transform','translate('+(-q*w*1.35)+' 0)')
    view.setAttribute('aria-label',countries[Math.round(q)].title+'. Next landscape')
  }
  function measure(){
    for(const v of countries){
      v.caption.style.fontSize=Math.min(w*(w<h?.138:.088),h*.164)+'px'
      v.fit=Math.min(1,w*.83/Math.max(1,v.caption.offsetWidth))
    }
    section=Math.max(h/1000,w/2050)
    bridge.style.filter='blur('+(section*9)+'px)'
    embankment.style.filter='blur('+(h*.008)+'px)'
    let path='M-10 '+(h*1.08)
    for(let i=-1;i<=360;i++){
      const y=.967+.018*Math.sin(i*.196)+.012*Math.cos(i*.51)+.007*Math.sin(i*1.77)
      path+='L'+(w*i/87)+' '+(h*y)
    }
    embankment.setAttribute('d',path+'L'+(w*4.2)+' '+(h*1.1)+'Z')
    landscape(pos)
  }
  api.resize((W,H)=>{w=W||1;h=H||1;measure()})
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function ride(i){
    const start=pos
    commit(i)
    api.tween(p.duration*(.152+.198*Math.abs(i-start)),t=>landscape(start+(i-start)*smooth(t)))
  }
  on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,q:pos};view.setPointerCapture(e.pointerId)
  })
  on(view,'pointermove',e=>{
    if(grab?.id===e.pointerId)landscape(2*clamp((grab.q+(grab.x-e.clientX)/(.714*w))/2))
  })
  on(view,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    grab=null
    if(Math.abs(dx)<6)ride((index+1)%3)
    else ride(Math.round(2*clamp((pos+Math.sign(dx)*.24)/2)))
  })
  on(view,'pointercancel',()=>{if(grab){grab=null;ride(index)}})
  on(view,'click',e=>{if(!e.detail)ride((index+1)%3)})
  on(view,'keydown',e=>{
    const i=({ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();ride(i)}
  })
  function seek(t){landscape(2*smooth(t));index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{landscape(2*smooth(t));commit(Math.round(pos))})}
  return {seek,play}
}
