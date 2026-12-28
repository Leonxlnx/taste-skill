export const meta={
  id:'mise-en-pieces',title:'Mise en pièces',kind:'component',ratio:1.75,
  tags:['editorial','collage','gesture','photography','process'],
  use:'Cut three kitchen photographs into a continuous sequence of hands at work and food on the plate.',
  interaction:'Pull an exposed paper edge to recompose the spread. Select a photograph to enlarge it, then select again to see all three. Arrow keys move between pictures.',
  defaults:{paper:'#d7cbbc',ink:'#29150f',accent:'#fffbed',images:['@kitchen/1','@kitchen/6','@kitchen/4'],captions:['Drawing pasta from the rollers','Plating the greens','Linguine al pesto'],duration:2750}
}
export function mount(root,p,api){
  api.css(`
    .spread,.photo,.exposed,.edge,.crease{position:absolute;inset:0}
    .spread{background:var(--ink);user-select:none;isolation:isolate}
    .exposed,.edge,.crease{pointer-events:none}
    .exposed{background:var(--paper)}
    .edge{background:var(--accent)}
    .crease{background:var(--ink);mix-blend-mode:multiply;opacity:.38;filter:blur(.63cqmin)}
    .photo{outline:none;cursor:ew-resize;touch-action:pan-y;overflow:hidden}
    .upright .photo{cursor:ns-resize;touch-action:none}
    .photo img{display:block;position:absolute;object-fit:cover;max-width:none;pointer-events:none}
    .photo:focus-visible img{outline:solid .75cqmin var(--accent);outline-offset:-1cqmin;filter:brightness(1.13)}
  `)
  const wrap=api.el('div',{class:'spread',role:'group','aria-label':'Kitchen photo sequence'},root)
  const files=(p.images||[]).filter(Boolean)
  const photos=[['57% 51%'],['48% 53%'],['39% 45%']].map(([position],i)=>{
    const crease=i?api.el('div',{class:'crease'},wrap):null
    const under=i?api.el('div',{class:'exposed'},wrap):null
    const edge=i?api.el('div',{class:'edge'},wrap):null
    const panel=api.el('div',{class:'photo',role:'button',tabindex:'0','aria-label':p.captions?.[i]||'Kitchen photograph '+(i+1),'aria-pressed':false},wrap)
    const img=api.el('img',{src:files.length?files[i%files.length]:null,alt:'',draggable:'false'},panel)
    img.style.objectPosition=position
    return {panel,img,crease,under,edge}
  })
  // Each rag edge has a long bend, a short torn fibre and slightly delaminated backing.
  const tears=[1,-1].map((sign,i)=>{
    const noise=k=>Math.sin(38.26*k+9*i)*.68+Math.sin(k*57.17)*.32
    return Array.from({length:117},(_,k)=>{
      const y=k/116
      return {y,x:sign*(y-.5)*.117+.014*Math.sin(y*12+4*i)+.007*Math.cos(y*41)+.0033*noise(k)+.002*noise(k*k),back:.0035+.003*Math.abs(noise(k*3)),lip:.003+.0025*noise(k*k*8)}
    })
  })
  let w=1,h=1,tall=false,selected=-1,grab
  const rest=[.306,.696]
  const layout=i=>[[.675,.838],[.172,.828],[.162,.325]][i]||rest
  let edges=rest
  function pose(a){
    edges=a
    const length=tall?h:w,span=tall?w:h
    const coord=(u,v)=>tall?v+'px '+u+'px':u+'px '+v+'px'
    const limit=[0,...edges,1]
    photos.forEach(({panel,img,crease,under,edge},i)=>{
      const start=limit[i]*length,end=limit[i+1]*length
      const extra=.097*Math.min(length,span*1.45)
      const left=i?start-extra:0,right=i===2?length:end+extra
      const size=right-left
      img.style.width=(tall?w:size)+'px';img.style.height=(tall?size:h)+'px'
      img.style.left=(tall?0:left)+'px';img.style.top=(tall?left:0)+'px'
      if(!i)return
      const seam=tears[i-1]
      const scale=Math.min(length,span*1.45)
      function clip(layer,amount){
        const points=seam.map(({y,x,lip,back})=>coord(start+(x-amount(lip,back))*scale,y*span))
        layer.style.clipPath='polygon('+points.join(',')+','+coord(length,span)+','+coord(length,0)+')'
      }
      clip(crease,(l,b)=>l+b+.012);clip(under,(l,b)=>l+b)
      clip(edge,l=>l);clip(panel,()=>0)
    })
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    tall=w/h<.91;wrap.classList.toggle('upright',tall)
    pose(edges)
  })
  const ease=t=>t*t*t*(10+t*(-15+6*t))
  const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*ease(t))
  function mark(index){
    selected=index
    photos.forEach(({panel},i)=>panel.setAttribute('aria-pressed',i===index))
  }
  function focus(index){
    const from=edges,to=layout(index)
    mark(index)
    api.tween(p.duration*.32,t=>pose(blend(from,to,t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  photos.forEach(({panel},i)=>{
    api.on(panel,'pointerdown',e=>{
      if(e.button!==0||grab)return
      api.stop()
      const box=wrap.getBoundingClientRect()
      const pos=tall?(e.clientY-box.top)/box.height:(e.clientX-box.left)/box.width
      grab={id:e.pointerId,x:tall?e.clientY:e.clientX,from:edges,edge:Math.abs(pos-edges[0])<Math.abs(pos-edges[1])?0:1}
      panel.setPointerCapture(e.pointerId)
    })
    api.on(panel,'pointermove',e=>{
      if(e.pointerId!==grab?.id)return
      const dx=(tall?e.clientY:e.clientX)-grab.x
      if(Math.abs(dx)>3)grab.moved=true
      if(!grab.moved)return
      const a=grab.from.slice(),k=grab.edge
      a[k]=Math.max(k?a[0]+.16:.15,Math.min(k ? .85 : a[1]-.16,a[k]+dx/(tall?h:w)))
      mark(-1);pose(a)
    })
    api.on(panel,'pointerup',e=>{
      if(e.pointerId!==grab?.id)return
      if(!grab.moved)focus(selected===i?-1:i)
      grab=null
    })
    for(const ev of ['pointercancel','lostpointercapture'])api.on(panel,ev,e=>{if(e.pointerId===grab?.id)grab=null})
    api.on(panel,'keydown',e=>{
      const target={ArrowRight:(i+1)%3,ArrowDown:(i+1)%3,ArrowLeft:(i+2)%3,ArrowUp:(i+2)%3,Home:-1,Escape:-1,Enter:selected===i?-1:i,' ':selected===i?-1:i}[e.key]
      if(target==null)return
      e.preventDefault();focus(target)
      if(target>=0)photos[target].panel.focus({preventScroll:true})
    })
  })
  function seek(t){
    const k=t<.46?0:1
    mark(t===1?2:-1)
    pose(k?blend(layout(0),layout(2),(t-.46)/.54):blend(rest,layout(0),t/.46))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
