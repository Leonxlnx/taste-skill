export const meta={
  id:'switchback-line',title:'Switchback line',kind:'component',ratio:1.75,
  tags:['route','wayfinding','map','programme','scrubber'],
  use:'Travel through rooms in a venue or consecutive stops on a tour.',
  interaction:'Trace the line around its bend, tap a room or move one stop with an arrow key.',
  defaults:{paper:'#193bcb',ink:'#f3f5ef',accent:'#deff46',font:'Anton, Impact, sans-serif',
    items:['Foyer','Archive','Cinema','Studio','Library','Roof'],duration:2540}
}
export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const n=words.length,topCount=Math.ceil(n/2)
  api.css(`.switchback{position:absolute;inset:0;outline:none;cursor:pointer;touch-action:pan-y pinch-zoom;user-select:none;overflow:hidden}
  .switchback:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  .switchback svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
  .switchback .room{position:absolute;width:max-content;text-transform:uppercase;white-space:pre;line-height:1;font-weight:400;letter-spacing:-.02em;transform-origin:center}
  .switchback:active{cursor:grabbing}`)
  const stage=api.el('div',{class:'switchback',role:'listbox','aria-label':'Tour stops',tabindex:0},root)
  const map=api.svg('svg',{'aria-hidden':true,fill:'none'},stage)
  const track=api.svg('path',{stroke:'var(--ink)','stroke-linecap':'round'},map)
  const run=api.svg('path',{stroke:'var(--accent)','stroke-linecap':'round'},map)
  const labels=words.map((word,i)=>{
    const text=api.el('div',{class:'room',role:'option',id:'room-'+i},stage,word)
    const ring=api.svg('circle',{fill:'var(--paper)'},map)
    return {text,ring}
  })
  const head=api.svg('g',{},map)
  const marker=api.svg('circle',{fill:'var(--accent)'},head)
  const eye=api.svg('circle',{fill:'var(--paper)'},head)
  const core=api.svg('circle',{fill:'var(--accent)'},head)
  let w=1,h=1,r=1,mid=1,bend=1,total=1,start=0,thick=1,stops=[],u=0,chosen=0,drag=null,stretch=0
  const clamp=x=>Math.max(0,Math.min(1,x))
  function point(s){
    const t=s*total
    if(t<bend)return [t,mid-r,0]
    if(t>bend+Math.PI*r)return [total-t,mid+r,180]
    const a=(t-bend)/r
    return [bend+r*Math.sin(a),mid-r*Math.cos(a),a*180/Math.PI]
  }
  function nearest(s){
    return stops.reduce((best,value,i)=>Math.abs(s-value)<Math.abs(s-stops[best])?i:best,0)
  }
  function paint(s,elongation=0){
    u=s
    stretch=elongation
    const [x,y,a]=point(s)
    const nearestIndex=nearest(s)
    run.setAttribute('stroke-dasharray',(s*total)+' '+(total+1))
    head.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+(1+stretch)+' '+(1-stretch*.33)+')')
    labels.forEach(({text,ring,fit},i)=>{
      const weight=Math.max(0,1-Math.abs(s-stops[i])*total/(w*.215))
      text.style.transform='translate(-50%,-50%) scale('+(fit*(.9+.1*weight))+','+(.91+.09*weight)+')'
      text.style.color=weight>.52?'var(--accent)':'var(--ink)'
      ring.setAttribute('stroke',s>=stops[i]?'var(--accent)':'var(--ink)')
      text.setAttribute('aria-selected',nearestIndex===i?'true':'false')
    })
    stage.setAttribute('aria-activedescendant','room-'+nearestIndex)
  }
  function size(width,height){
    const anchor=stops.findIndex(v=>Math.abs(u-v)<1e-6)
    w=Math.max(1,width); h=Math.max(1,height)
    mid=h*.5;r=Math.min(.178*h,.183*w); bend=w*.922-r
    total=2*bend+Math.PI*r
    start=w*.151
    thick=Math.min(h*.054,w*.031)
    const path='M0 '+(mid-r)+' H'+bend+' a'+r+' '+r+' 0 0 1 0 '+(2*r)+' H0'
    for(const line of [track,run]){
      line.setAttribute('d',path)
      line.setAttribute('stroke-width',thick)
    }
    marker.setAttribute('r',1.72*thick)
    eye.setAttribute('r',.83*thick)
    core.setAttribute('r',.34*thick)
    stops=labels.map(({text,ring},i)=>{
      const top=i<topCount,count=top?topCount:n-topCount,k=top?i:n-1-i
      const x=count===1?w*.461:start+(Math.min(w*.71,bend)-start)*k/(count-1)
      const y=mid+(top?-r:r)
      ring.setAttribute('cx',x);ring.setAttribute('cy',y)
      ring.setAttribute('r',.73*thick);ring.setAttribute('stroke-width',.39*thick)
      text.style.top=(y+(top?-1:1)*Math.min(.172*h,.147*w))+'px'
      text.style.left=x+'px'
      text.style.fontSize=Math.min(h*.124,w*.088)+'px'
      return (top?x:total-x)/total
    })
    const slot=Math.min(.248*w,.87*(Math.min(w*.71,bend)-start)/Math.max(1,topCount-1))
    labels.forEach(item=>{item.fit=Math.min(1,slot/Math.max(1,item.text.offsetWidth))})
    paint(anchor>=0?stops[anchor]:(u||stops[0]),stretch)
  }
  api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(w,h)})
  function choose(index,send=true){
    const from=u,goal=stops[index],squash=Math.min(.47,Math.abs(goal-from)*1.25)
    chosen=index
    api.tween(Math.min(1150,p.duration*(.155+.32*Math.abs(goal-from))),t=>{
      paint(from+(goal-from)*(t*t*(3-2*t)),squash*Math.sin(Math.PI*t))
    })
    if(send) root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function project(e){
    const b=stage.getBoundingClientRect()
    const x=(e.clientX-b.left)*w/(b.width||1), y=(e.clientY-b.top)*h/(b.height||1)
    let arc
    if(x<=bend) arc=y<=mid?x:total-x
    else arc=bend+Math.atan2(x-bend,mid-y)*r
    return Math.max(stops[0],Math.min(stops[n-1],arc/total))
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    stage.setPointerCapture(e.pointerId)
    stage.focus({preventScroll:true})
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved && Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return
    if(!drag.moved)api.stop()
    drag.moved=true
    const s=project(e)
    paint(s,Math.min(.36,Math.abs(u-s)*6))
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    drag=null
    choose(nearest(project(e)))
  })
  api.on(stage,'lostpointercapture',e=>{if(e.pointerId===drag?.id){drag=null;choose(chosen,false)}})
  api.on(stage,'keydown',e=>{
    let target=chosen
    if(e.key==='ArrowRight'||e.key==='ArrowDown')target++
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')target--
    else if(e.key==='Home')target=0
    else if(e.key==='End')target=n-1
    else if(e.key!=='Enter'&&e.key!==' ')return
    e.preventDefault();choose(Math.max(0,Math.min(n-1,target)))
  })
  function seek(t){
    const x=clamp(t)*(n-1),i=Math.floor(x),j=Math.min(i+1,n-1),v=clamp((x-i)*1.2)
    chosen=v<.5?i:j
    paint(stops[i]+(stops[j]-stops[i])*v*v*(3-2*v),.34*Math.sin(v*Math.PI))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
