export const meta={
  id:'yard-window',title:'Yard window',kind:'component',ratio:1.75,
  tags:['documentary','archive','photography','typography','mask'],
  use:'Read through the title of a railway photograph, then move a circular opening around the print.',
  interaction:'Choose a scene below the photograph. Drag the opening or use the arrow keys on the image to inspect the print. Enter centres the view.',
  defaults:{paper:'#f7f3e7',ink:'#172620',accent:'#982e20',font:'Anton,Impact,sans-serif',
    scenes:['Roundhouse','Lunch','Switch','Signals','Watches'],captions:['Roundhouse light, December 1942','Clinton, Iowa, April 1943','Indiana Harbor Belt, February 1943','Chicago, December 1942','Corwith yard, March 1943'],
    images:['@people/2','@people/1','@people/3','@people/7','@people/8'],duration:4040}
}
export function mount(root,p,api){
  const words=(Array.isArray(p.scenes)&&p.scenes.length?p.scenes:meta.defaults.scenes).map(String)
  const n=words.length,start=Math.min(1,n-1),one=i=>words.map((_,j)=>Number(j===i))
  let chosen=start,shown=start,state=one(start),w=1,h=1,x=.63,y=.43,drag=null
  api.css(`
    .yard{position:absolute;inset:0;user-select:none}
    .inspect{position:absolute;inset:0 0 21% 0;overflow:hidden;cursor:crosshair;touch-action:pinch-zoom;background:var(--ink)}
    .inspect:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .inspect img,.mask{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .mask text{letter-spacing:-.028em;font-size:110px;text-anchor:start}
    .caption{position:absolute;bottom:15%;width:92%;left:4%;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:500 min(2.8cqh,2.1cqw)/1.4 "IBM Plex Mono",monospace;letter-spacing:-.04em}
    .sections{position:absolute;bottom:2%;left:3.5%;width:93%;height:11%;display:flex;justify-content:space-between;align-items:center;gap:2%;touch-action:manipulation}
    .sections button{display:block;cursor:pointer;min-width:0;padding:0;border:0;background:none;font:680 min(3.3cqw,5.6cqh)/1.25 "Archivo",Arial,sans-serif;letter-spacing:-.05em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sections button[aria-pressed=true]{color:var(--accent)}
    @container(aspect-ratio < 11/10){
      .inspect{bottom:28%}
      .caption{bottom:20%;font-size:min(3cqw,2.7cqh)}
      .sections{height:16%;justify-content:center;flex-wrap:wrap;column-gap:5%}
      .sections button{font-size:min(5.3cqw,4.7cqh);min-height:44%}
    }
  `)
  const stage=api.el('div',{class:'yard'},root)
  const inspect=api.el('div',{class:'inspect',tabindex:0,role:'group','aria-label':'Print detail. Arrow keys move the opening. Enter centres it.'},stage)
  const prints=words.map((_,i)=>api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},inspect))
  const svg=api.svg('svg',{class:'mask','aria-hidden':true},inspect)
  const defs=api.svg('defs',{},svg)
  const mask=api.svg('mask',{id:'yard-window-cut',maskUnits:'userSpaceOnUse',x:0,y:0,width:'100%',height:'100%'},defs)
  api.svg('rect',{width:'100%',height:'100%',fill:'white'},mask)
  const cuts=[]
  const names=words.map((word,i)=>{
    const id='yard-letter-'+i
    const clip=api.svg('clipPath',{id},defs)
    cuts.push(api.svg('rect',{x:0,width:'100%'},clip))
    const strip=api.svg('g',{'clip-path':'url(#'+id+')'},mask)
    return api.svg('text',{fill:'black'},strip,(word||'–').toUpperCase())
  })
  const hole=api.svg('circle',{fill:'black'},mask)
  api.svg('rect',{width:'100%',height:'100%',fill:'var(--paper)',mask:'url(#yard-window-cut)'},svg)
  const edge=api.svg('circle',{fill:'none',stroke:'var(--paper)','stroke-width':1.4},svg)
  const note=api.el('div',{class:'caption'},stage)
  const nav=api.el('div',{class:'sections',role:'group','aria-label':'Railway photographs'},stage)
  const buttons=words.map((word,i)=>{
    const b=api.el('button',{type:'button'},nav,word||'Print '+(i+1))
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse')reveal(i)})
    api.on(b,'focus',()=>reveal(i))
    api.on(b,'click',()=>{
      mark(i);reveal(i)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    api.on(b,'keydown',e=>{
      const to=({ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(to)){e.preventDefault();buttons[to].focus({preventScroll:true})}
      if(e.key==='Escape')reveal(chosen)
    })
    return b
  })
  let offsets=[]
  function move(a,b){
    x=Math.max(.08,Math.min(.92,a));y=Math.max(.08,Math.min(.92,b))
    for(const c of [hole,edge]){
      c.setAttribute('cx',x*w);c.setAttribute('cy',y*h)
      c.setAttribute('r',Math.min(w*.285,h*.386))
    }
  }
  function draw(values){
    state=values
    const front=values.indexOf(Math.max(...values))
    note.textContent=String(p.captions?.[front]??words[front])
    let cut=0
    values.forEach((v,i)=>{
      const photo=prints[i],title=names[i]
      photo.style.visibility=v?'visible':'hidden'
      photo.style.clipPath='inset('+cut*100+'% 0 '+Math.max(0,1-cut-v)*100+'% 0)'
      photo.style.objectPosition='50% '+(50+(1-v)*(cut>.01?-22:22))+'%'
      cuts[i].setAttribute('y',cut*h)
      cuts[i].setAttribute('height',v*h)
      const [sx,sy,dx,dy]=offsets[i]
      title.setAttribute('transform','translate('+dx+' '+(dy+(1-v)*h*.055)+') scale('+sx+' '+sy+')')
      cut+=v
    })
  }
  const probe=api.el('canvas',{}).getContext('2d')
  function layout(){
    w=Math.max(1,inspect.clientWidth);h=Math.max(1,inspect.clientHeight)
    probe.font='110px '+p.font
    probe.letterSpacing='-3.08px'
    offsets=names.map(node=>{
      const m=probe.measureText(node.textContent)
      const width=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)||m.width||55
      const top=m.actualBoundingBoxAscent||84,base=m.actualBoundingBoxDescent||0
      const sx=w*.925/width,sy=h*.806/(top+base)
      return [sx,sy,w*.0375+(m.actualBoundingBoxLeft||0)*sx,h*.12+top*sy]
    })
    move(x,y);draw(state)
  }
  function mark(i){
    chosen=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function reveal(i){
    if(shown===i)return
    shown=i
    const a=state,b=one(i),ox=x,oy=y
    api.tween(Math.min(595,p.duration*.136),t=>{
      const f=t*t*(3-2*t)
      draw(a.map((q,j)=>q+(b[j]-q)*f))
      if(drag===null)move(ox+((i%2?.63:.385)-ox)*f,oy+(.43-oy)*f)
    })
  }
  const point=e=>{
    const rect=inspect.getBoundingClientRect()
    move((e.clientX-rect.left)/(rect.width||1),(e.clientY-rect.top)/(rect.height||1))
  }
  api.on(nav,'pointerleave',e=>{if(e.pointerType==='mouse')reveal(chosen)})
  api.on(nav,'focusout',e=>{if(!nav.contains(e.relatedTarget))reveal(chosen)})
  api.on(inspect,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();draw(one(chosen));shown=chosen;drag=e.pointerId
    inspect.setPointerCapture(drag);point(e)
  })
  api.on(inspect,'pointermove',e=>{if(e.pointerId===drag)point(e)})
  api.on(inspect,'lostpointercapture',e=>{if(e.pointerId===drag)drag=null})
  api.on(inspect,'keydown',e=>{
    const to=({ArrowUp:[x,y-.08],ArrowDown:[x,y+.08],ArrowLeft:[x-.08,y],ArrowRight:[x+.08,y],Enter:[.5,.5],Home:[.5,.5]})[e.key]
    if(Array.isArray(to)){e.preventDefault();api.stop();draw(one(chosen));shown=chosen;move(...to)}
  })
  api.resize(layout);mark(start)
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  function seek(t){
    const u=Math.min(1,Math.max(0,(t-.26)*2.65)),v=u*u*(3-2*u),end=n-1,a=one(start),b=one(end)
    draw(a.map((q,j)=>q+(b[j]-q)*v));move(.46+.17*Math.cos(2*Math.PI*t),.43+.145*Math.sin(2*Math.PI*t))
    mark(v>.5?end:start);shown=v>0&&v<1?-1:chosen
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
