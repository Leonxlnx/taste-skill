export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  const num = (n, fallback, min, max) => clamp(Number.isFinite(n) ? n : fallback, min, max)
  const create = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const cleanups = []
  const listen = (element, name, fn, config) => {
    element.addEventListener(name, fn, config)
    cleanups.push(() => element.removeEventListener(name, fn, config))
  }
  let alive = true
  const host = create('div', 'topic-tree', root)
  if (typeof options.font==='string' && options.font.length<=120) host.style.fontFamily=options.font
  function dispose() {
    if (!alive) return
    alive = false
    for (const release of cleanups.splice(0)) release()
    host.remove()
  }
  function source(value) {
    if (typeof value !== 'string' || !value.trim()) return ''
    if (/^data:image\/(png|avif|jpeg|webp|gif);base64,/i.test(value)) return value
    try {
      const url = new URL(value, doc.baseURI)
      if (/^(https?|blob):$/.test(url.protocol) || (url.protocol==='file:' && doc.location.protocol==='file:')) return url.href
    } catch {}
    return ''
  }
  function picture(parent, value, alt = '', cls = '') {
    const image = create('img', cls, parent)
    image.alt = alt
    image.draggable = false
    const src = source(value)
    if (src) image.src = src
    else image.hidden = true
    return image
  }
  const surface = (parent = host) => {
    const canvas = create('canvas', 'surface', parent)
    canvas.setAttribute('aria-hidden','true')
    const ctx = canvas.getContext('2d')
    const fit = (w, h) => {
      const scale = Math.min(win.devicePixelRatio || 1, 2, 8192 / Math.max(1,w,h))
      const x = Math.max(1,Math.round(w*scale)), y = Math.max(1,Math.round(h*scale))
      if (canvas.width !== x || canvas.height !== y) { canvas.width=x; canvas.height=y }
      ctx.setTransform(scale,0,0,scale,0,0)
      ctx.clearRect(0,0,w,h)
    }
    return {canvas, ctx, fit}
  }
  function observe(layout) {
    let width = 0, height = 0
    const apply = () => {
      const w = host.clientWidth, h = host.clientHeight
      if (!alive || !w || !h || (width === w && height === h)) return
      width=w; height=h
      layout(w,h)
    }
    const observer = new win.ResizeObserver(apply)
    observer.observe(host)
    cleanups.push(() => observer.disconnect())
    apply()
  }
  const {ctx,fit}=surface()
  host.style.backgroundColor=options.paper
  host.style.color=options.ink
  host.style.setProperty('--muted',options.muted)
  host.style.setProperty('--highlight',options.accent)
  host.setAttribute('role','group')
  host.setAttribute('aria-label',options.title)
  const origin=create('div','topic title',host)
  if(options.image)picture(origin,options.image)
  create('span','',origin,options.title)
  const groups=(options.groups||[]).slice(0,8)
  const center={node:origin,level:0}
  const vertices=[center],edges=[]
  let hover=null, pinned=null, width=0, height=0
  function vertex(name,group,level,parent){
    const node=create('button',level===1?'topic branch':'topic leaf',host,name)
    node.type='button'
    if(level===2)node.setAttribute('aria-label',groups[group].name+' · '+name)
    const v={node,name,group,level,parent}
    vertices.push(v);edges.push([parent,v])
    listen(node,'pointerenter',e=>{ if(e.pointerType!=='touch'){ hover=v;paint() } })
    listen(node,'pointerleave',()=>{hover=null;paint()})
    listen(node,'focus',()=>{if(node.matches(':focus-visible')){hover=v;paint()}})
    listen(node,'blur',()=>{hover=null;paint()})
    listen(node,'click',()=>{
      pinned=pinned===v?null:v
      hover=null
      options.onSelect?.(pinned ? groups[group].name:null,pinned?.level===2 ? pinned.name:null)
      paint()
    })
    return v
  }
  const arms=groups.map((item,i)=>{
    const main=vertex(item.name,i,1,center)
    main.leaves=(item.leaves || []).slice(0,5).map(title=>vertex(title,i,2,main))
    return main
  })
  function reset(){
    hover=pinned=null
    paint()
    options.onSelect?.(null,null)
  }
  listen(host,'keydown',e=>{ if(e.key==='Escape')reset() })
  listen(host,'click',e=>{ if(!e.target.closest('button'))reset() })
  function paint(){
    if(!width || !alive)return
    const focus=hover || pinned
    fit(width,height)
    const dim=num(options.focusFade,.44,.05,1)
    for(const a of vertices.slice(1)){
      const here=!focus || a.group===focus.group
      a.node.style.opacity=here?1:dim
      a.node.classList.toggle('selected',!!focus&&here&&(a===focus || a.level===1))
      a.node.setAttribute('aria-pressed',String(pinned===a))
    }
    const cut=(v,dx,dy)=>Math.min((v.w/2+2)/Math.max(.001,Math.abs(dx)),(v.h/2+2)/Math.max(.001,Math.abs(dy)))
    for(const [a,b] of edges){
      const on=!!focus&&b.group===focus.group&&(a===center || b===focus || focus.level===1)
      ctx.strokeStyle=on?options.accent:options.line
      ctx.globalAlpha=on?.88:focus?dim:.96
      ctx.lineWidth=num(options.weight,1,.3,4)*(on?1.3:1)
      const dx=b.x-a.x,dy=b.y-a.y
      const start=cut(a,dx,dy),end=1-cut(b,dx,dy)
      if(start>=end)continue
      ctx.beginPath()
      ctx.moveTo(a.x+dx*start,a.y+dy*start)
      ctx.lineTo(a.x+dx*end,a.y+dy*end)
      ctx.stroke()
    }
    ctx.globalAlpha=1
  }
  function place(w,h){
    width=w;height=h
    const compact=w<540, tall=w<h
    const unit=clamp(Math.min(w/810,h/505),.56,2.1)*num(options.scale,1,.55,2)
    const mark=Math.min(44*unit,w*.098,h*.124)
    const leaf=Math.min(Math.max(10,13*unit),w*.034,h*.067)
    const arm=Math.max(leaf+1,17*unit)
    const targets=[]
    function target(v,x,y){
      v.x=v.pinX=x*w
      v.y=v.pinY=y*h
      v.node.style.fontSize=([mark,arm,leaf][v.level])+'px'
      v.node.style.maxWidth=v===center?'none':(w*(compact?.24:.19))+'px'
      targets.push(v)
    }
    target(center,.5,tall?.5:.48)
    const wide=[[.24,.249],[.63,.151],[.78,.47],[.557,.797],[.226,.716]]
    const narrow=[[.23,.246],[.69,.176],[.8,.487],[.675,.806],[.234,.757]]
    arms.forEach((v,i)=>{
      const theta=-2.46+i*2*Math.PI/arms.length
      const fallback=[.5+.299*Math.cos(theta),.5+.31*Math.sin(theta)]
      const [x,y]=arms.length===5?(tall?narrow:wide)[i]:fallback
      target(v,x,y)
      const dir=Math.atan2(y-(tall?.5:.48),x-.5)
      const n=v.leaves.length
      const spread=n<=1?0:Math.min(3.76,(n-1)*1.23)
      v.leaves.forEach((b,k)=>{
        const angle=dir-spread/2+(n>1?k*spread/(n-1):0)
        const distance=.136+((i*3+k*5)%4)*.009
        target(b,x+distance*(tall?1.14:1)*Math.cos(angle),y+distance*(tall?.82:1.06)*Math.sin(angle))
      })
    })
    for(const v of targets){
      v.w=v.node.offsetWidth;v.h=v.node.offsetHeight
      if(v===center&&v.w>w*.48){
        v.node.style.fontSize=mark*(w*.48/v.w)+'px'
        v.w=v.node.offsetWidth;v.h=v.node.offsetHeight
      }
    }
    // Relax collisions in local coordinates so longer names also fit.
    for(let pass=0;pass<70;pass++) {
      for(const v of targets.slice(1)){
        const margin=compact?5:12
        v.x=clamp(v.x,v.w/2+margin,w-v.w/2-margin)
        v.y=clamp(v.y,v.h/2+margin,h-v.h/2-margin)
      }
      for(let i=1;i<targets.length;i++)for(let j=0;j<i;j++){
        const a=targets[i],b=targets[j]
        const dx=a.x-b.x,dy=a.y-b.y
        const mx=(a.w+b.w)/2+(compact?5:15)-Math.abs(dx)
        const my=(a.h+b.h)/2+(compact?9:17)-Math.abs(dy)
        if(mx<=0 || my<=0)continue
        const split=b===center?1:a.level>b.level?.8:.5
        const axis=mx<my?'x':'y'
        const magnitude=(axis==='x'?mx:my)*Math.sign((axis==='x'?dx:dy)||1)
        a[axis]+=split*magnitude;b[axis]-=(1-split)*magnitude
      }
    }
    for(const v of targets){
      v.node.style.left=v.x+'px';v.node.style.top=v.y+'px'
    }
    paint()
  }
  observe(place)
  doc.fonts?.ready.then(()=>{if(alive&&width)place(width,height)})
  return dispose
}
