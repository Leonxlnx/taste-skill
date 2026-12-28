export const meta={
  id:'swell-atlas',title:'Swell atlas',kind:'component',ratio:1.67,
  tags:['coast','typography','navigation','photography','waves'],
  use:'Set coastal destinations on flowing lines of type over their own seascapes.',
  interaction:'Point at a location or move through the list with the arrow keys. Slide sideways to bend a line. Tap or press Enter to choose.',
  defaults:{paper:'#092932',ink:'#f7ffff',accent:'#fff2a3',font:'"Newsreader",Georgia,serif',
    locations:['Iceland','Port Orford','Newport Beach','Malé','Heceta Beach'],images:['@coast/1','@coast/3','@coast/0','@coast/4','@coast/8'],duration:4160}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.locations)&&p.locations.length?p.locations:meta.defaults.locations).map(String)
  const n=words.length,start=Math.min(2,n-1),one=i=>words.map((_,j)=>Number(j===i))
  let w=1,h=1,state=one(start),swell=0,chosen=start,current=start,drag=null
  api.css(`
    .sound{position:absolute;inset:0;user-select:none;touch-action:pan-y pinch-zoom}
    .sound img,.sound svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .sound text{font-weight:420;letter-spacing:-.048em;fill:var(--ink)}
    .sound button{display:block;position:absolute;left:0;top:0;width:100%;background:none;border:0;padding:0;cursor:pointer}
    .sound button:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const stage=api.el('div',{class:'sound',role:'group','aria-label':'Coastal destinations'},root)
  const photos=words.map((_,i)=>api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},stage))
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  const rows=words.map((word,i)=>{
    const id='swell-atlas-baseline-'+i
    const path=api.svg('path',{id,stroke:'var(--ink)',opacity:.43,fill:'none'},svg)
    const type=api.svg('text',{'font-size':100,'text-anchor':'middle'},svg)
    const text=api.svg('textPath',{href:'#'+id},type,word)
    const measure=api.svg('text',{'font-size':100,visibility:'hidden'},svg,word)
    const hit=api.el('button',{type:'button','aria-label':word||'Coast '+(i+1)},stage)
    api.on(hit,'pointerenter',e=>{if(e.pointerType==='mouse'&&drag===null)move(i)})
    api.on(hit,'focus',()=>move(i))
    api.on(hit,'click',()=>{
      choose(i);move(i)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    api.on(hit,'pointerdown',e=>{
      if(!e.isPrimary||e.button)return
      drag={id:e.pointerId,x:e.clientX,from:swell,width:stage.getBoundingClientRect().width}
      hit.setPointerCapture(e.pointerId);move(i)
    })
    api.on(hit,'pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||api.reduced)return
      swell=Math.max(-1,Math.min(1,drag.from+2*(e.clientX-drag.x)/(drag.width||1)))
      draw(state)
    })
    api.on(hit,'pointercancel',e=>{if(drag?.id===e.pointerId){drag=null;move(chosen)}})
    api.on(hit,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
    api.on(hit,'keydown',e=>{
      if(e.key==='Escape'){move(chosen);return}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();swell=Math.max(-1,Math.min(1,swell+(e.key==='ArrowRight'?.2:-.2)));draw(state);return
      }
      const j=({ArrowUp:(i+n-1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(j)){e.preventDefault();rows[j].hit.focus({preventScroll:true})}
    })
    return {path,type,text,hit,measure,em:1}
  })
  function draw(values){
    state=values
    const pitch=.88*h/(n+2.35),lead=pitch*2.35
    let y=.05*h,total=0
    rows.forEach(({type,text,path,hit,em},i)=>{
      const q=values[i],band=pitch+lead*q
      const photo=photos[i]
      total+=q
      photo.style.opacity=.636*q/(.364+.636*total)
      photo.style.transform='scale('+(1.025+(1-q)*.105)+') translateX('+swell+'%)'
      const amplitude=Math.min(band*.16,w*.046)
      const phase=.54*i+swell*1.6
      const size=Math.max(1,Math.min((.7+.12*q)*band,(.37+.49*q)*w/em))
      const dy=Math.max(size*.21,(band-size*.7)*.36)
      const baseline=y+band*.906
      let d=''
      for(let j=0;j<=64;j++){
        const s=j/64
        const rise=Math.sin(6.28318*s+phase)*.61+Math.sin(10.2*s-.6*phase)*.23
        d+=(j?'L':'M')+s*w+' '+(baseline+amplitude*rise)
      }
      path.setAttribute('d',d)
      type.setAttribute('font-size',size)
      type.setAttribute('dy',-dy)
      type.style.fill='color-mix(in srgb,var(--accent) '+q*100+'%,var(--ink))'
      const parked=.195+.61*(i/Math.max(1,n-1))
      text.setAttribute('startOffset',(parked+(.5-parked)*q)*100+'%')
      hit.style.height=band+'px';hit.style.transform='translateY('+y+'px)'
      y+=band
    })
  }
  function size(width,height){
    w=Math.max(1,width);h=Math.max(1,height)
    rows.forEach(row=>{row.em=Math.max(.2,row.measure.getComputedTextLength()/100)})
    draw(state)
  }
  function choose(i){
    chosen=i;rows.forEach(({hit},j)=>hit.setAttribute('aria-pressed',String(i===j)))
  }
  function move(i){
    if(i===current)return
    current=i
    const a=state,b=one(i)
    api.tween(Math.min(725,p.duration*.166),t=>{
      const u=t*t*(3-2*t)
      draw(a.map((x,j)=>x+(b[j]-x)*u))
    })
  }
  api.on(stage,'pointerleave',e=>{if(e.pointerType==='mouse'&&!drag)move(chosen)})
  api.on(stage,'focusout',e=>{if(!stage.contains(e.relatedTarget))move(chosen)})
  choose(start);api.resize(size)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)size(w,h)})
  function seek(t){
    const deck=[start,0,n-1,Math.min(1,n-1)],f=t*3,k=Math.min(2,Math.floor(f)),v=Math.max(0,Math.min(1,(f-k-.14)*1.3)),u=v*v*(3-2*v)
    const a=one(deck[k]),b=one(deck[k+1])
    swell=Math.sin(Math.PI*2*t)
    draw(a.map((x,j)=>x+(b[j]-x)*u));choose(deck[k+Math.round(u)])
    current=u>0&&u<1?-1:chosen
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
