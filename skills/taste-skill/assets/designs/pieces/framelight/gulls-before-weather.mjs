export const meta={
  id:'gulls-before-weather',title:'Gulls before weather',kind:'component',
  tags:['migration','coast','silhouettes','photography'],
  use:'Carry a reader between short studies of the shore with a flock emerging from the print.',
  interaction:'Pull the birds toward you or tap to take flight. The arrow keys choose a shore.',
  ratio:1.6,
  defaults:{paper:'#f4f3ea',ink:'#14292d',accent:'#bf4832',font:'Instrument Serif, Georgia, serif',
    images:['@coast/7','@coast/5','@coast/3'],titles:['At sea','In fog','Landfall'],duration:3300}
}
export function mount(root,p,api){
  api.css(`
   .wind{position:absolute;inset:0;display:block;padding:0;border:none;background:none;cursor:grab;text-align:left;overflow:hidden;user-select:none;touch-action:pan-y pinch-zoom}
   .wind:focus-visible{outline-offset:-6px}
   .wind:active{cursor:grabbing}
   .print{position:absolute;overflow:hidden;right:0;bottom:0}
   img{width:100%;height:100%;object-fit:cover;pointer-events:none}
   .caption{position:absolute;display:block;letter-spacing:-.043em;white-space:nowrap;line-height:1.06;font-weight:400;transform-origin:0 50%;pointer-events:none}
   .gulls{position:absolute;inset:0;overflow:visible;pointer-events:none}
  `)
  const {el,on,svg}=api,wind=el('button',{class:'wind',type:'button'},root)
  const essays=meta.defaults.titles.map((fallback,i)=>{
    const title=String(p.titles?.[i]||fallback)
    const print=el('span',{class:'print','aria-hidden':true},wind)
    const still=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},print)
    still.style.objectPosition=['53% 37%','52% 52%','47% 50%'][i]
    const caption=el('span',{class:'caption','aria-hidden':true},wind,title)
    return {title,print,still,caption}
  })
  const sky=svg('svg',{class:'gulls',width:'100%',height:'100%','aria-hidden':true},wind)
  // Flight order runs from the smallest bird over the breakers to the lead gull.
  const flock=[
    [.85,.528,.043,-14],[.92,.449,.057,12],[.761,.457,.072,-4],
    [.678,.384,.112,-19],[.792,.263,.083,23],[.608,.175,.057,8],
    [.494,.286,.196,-14],[.359,.165,.109,18],[.234,.324,.281,-22]
  ].map(([x,y,span,bank],i)=>({x,y,span,bank,bird:svg('path',{fill:i===7?'var(--accent)':'var(--ink)'},sky)}))
  let w=1,h=1,pos=0,index=0,pull=0,rise=0,grab
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function flight(q){
    const tall=h>w
    flock.forEach(({bird,x,y,span,bank},i)=>{
      const delay=i*.065
      const phase=q*Math.PI*2
      const depth=i/8
      const pulse=Math.sin(phase*.5)**2
      const a=q*1.52+delay
      const up=.21+.23*Math.cos(a*4.4+pulse*(5+i%3))+.1*pull
      const tip=-up*1.35+.105
      // Wrist, primaries, neck and forked tail share a single continuous silhouette.
      bird.setAttribute('d','M-1 '+tip+
        ' Q-.62 '+(-up-.117)+' -.35 '+(-up*.91)+
        ' Q-.18 '+(-up*.63)+' -.069 -.036 L-.026 -.075 Q.016 -.085 .033 -.05 L.055 -.025'+
        ' Q.32 '+(-up-.075)+' .603 '+(-up-.065)+' Q.804 '+(-up-.035)+' 1 '+(tip+.063)+
        ' Q.704 '+(-up+.052)+' .472 '+(-up+.054)+' Q.32 '+(-up+.094)+' .072 .056'+
        ' L.027 .104 L.051 .195 L-.024 .157 L-.099 .177 L-.057 .061'+
        ' Q-.315 '+(-up+.072)+' -.498 '+(-up+.042)+' Q-.779 '+(-up+.004)+' -1 '+tip+'Z')
      const drift=(.025+.134*depth)*Math.sin(phase+.004*i)+.055*Math.sin(q*2.7+delay)*q*.52
      const X=w*((tall?.04+.89*x:x)+drift+pull*(.06+.105*depth))
      const Y=h*(y*(tall?.89:1)+.045*Math.sin(q*2.35+i)+pulse*(.092+.07*depth)+rise*(.08+.085*depth))
      const size=Math.min(w*(tall?1.32:1),h*2.15)*span*.5*(1+pulse*.54+pull*.1)
      const tilt=bank+14*Math.sin(q*4+i*.52)+pull*12
      bird.setAttribute('transform','translate('+X+' '+Y+') rotate('+tilt+') scale('+size+')')
    })
  }
  function frame(q){
    pos=q
    const tall=h>w
    const base=Math.floor(q),part=q-base
    essays.forEach(({print,still,caption,fit},i)=>{
      const d=i-q,a=Math.abs(d)
      print.style.visibility=caption.style.visibility=a<1?'visible':'hidden'
      if(a>=1)return
      const W=tall?.88:.599,H=tall?.42:.545
      const sweep=Math.sin(part*Math.PI)**2
      const width=(W+.17*sweep)*w,height=(H+.083*sweep)*h
      print.style.width=width+'px';print.style.height=height+'px'
      const cut=smooth(clamp((part-.09)/.79))
      print.style.clipPath=i===base?'none':'inset('+(100*(1-cut))+'% 0 0 0)'
      still.style.transform='translateY('+(-d*11)+'%) scale('+(1+.24*a)+')'
      caption.style.opacity=clamp(1-a*2.55)
      caption.style.left=(tall?.088:.059)*w+'px'
      caption.style.top=((tall?.417:.667)+d*.091)*h+'px'
      caption.style.transform='scaleX('+fit+')'
    })
    wind.setAttribute('aria-label',essays[Math.round(q)].title+'. Next shore')
    flight(q)
  }
  function measure(W,H){
    w=W||1;h=H||1
    for(const entry of essays){
      entry.caption.style.fontSize=Math.min(w*(h>w?.153:.12),h*(h>w?.12:.237))+'px'
      entry.fit=Math.min(1,(h>w?.78:.301)*w/Math.max(1,entry.caption.offsetWidth))
    }
    frame(pos)
  }
  api.resize(measure)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)measure(w,h)})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function travel(i){
    const start=pos,x=pull,y=rise
    commit(i)
    api.tween(p.duration*(.25+.102*Math.abs(i-start)),t=>{
      pull=x*(1-t)**3;rise=y*(1-t)**3
      frame(start+(i-start)*smooth(t))
    })
  }
  on(wind,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,y:e.clientY}
    wind.setPointerCapture(e.pointerId)
  })
  on(wind,'pointermove',e=>{
    if(grab?.id!==e.pointerId||api.reduced)return
    pull=2*clamp(.5+(e.clientX-grab.x)/w)-1
    rise=2*clamp(.5+(e.clientY-grab.y)/h)-1
    flight(pos)
  })
  on(wind,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const back=e.clientX-grab.x>w*.12
    grab=null;travel((index+(back?2:1))%3)
  })
  on(wind,'pointercancel',()=>{if(grab){grab=null;travel(index)}})
  on(wind,'click',e=>{if(!e.detail)travel((index+1)%3)})
  on(wind,'keydown',e=>{
    const i=({ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();travel(i)}
  })
  function seek(t){pull=rise=0;frame(2*t);index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{pull=rise=0;frame(2*t);commit(Math.round(pos))})}
  return {seek,play}
}
