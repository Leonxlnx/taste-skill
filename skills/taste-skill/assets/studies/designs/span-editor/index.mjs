export function mount(root, options = {}) {
  const doc = root.ownerDocument, win = doc.defaultView
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal })
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
  const el = (tag, cls, parent, text) => {
    const node = doc.createElement(tag)
    node.className = cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const button = (cls, parent, label, caption) => {
    const node = el('button', cls, parent, caption)
    node.type = 'button'
    if (label) node.setAttribute('aria-label', label)
    return node
  }
  const image = (cls, parent, source, alt = '') => {
    const node = el('img', cls, parent)
    node.alt = alt
    node.draggable = false
    if (typeof source !== 'string' || !source.trim()) return node
    try {
      const url = new URL(source, doc.baseURI)
      if ((['http:', 'https:', 'blob:'].includes(url.protocol) && !url.username && !url.password) ||
        /^data:image\/(?:png|webp|avif|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(source)) node.src = url.href
    } catch {}
    return node
  }
  const shell = el('div', 'span-editor', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ead9ca')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#28251f')
  shell.style.setProperty('--accent', win.CSS.supports('color', options.accent || '') ? options.accent : '#38cecd')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 180
  shell.style.setProperty('--duration', duration + 'ms')
  const photos = (options.photos || []).filter(p=>p?.src)
  const count = n=>clamp(Math.round(Number(n)||5),2,8)
  const gap = n=>clamp(Math.round(Number(n)||0),0,24)
  let cols=count(options.columns),rows=count(options.rows),gx=gap(options.columnGap),gy=gap(options.rowGap)
  const scene=el('div','scene',shell)
  el('h2','',scene,options.title)
  const builder=el('div','builder',scene)
  const carton=el('div','carton',builder)
  const across=el('div','across',carton)
  const down=el('div','down',carton)
  const board=el('div','board',carton)
  board.setAttribute('role','group')
  board.setAttribute('aria-label','Drag to span cells or press Space, arrows and Enter')
  const settings=el('div','settings',builder)
  const addNumber=(host,name,val,min,max,callback) => {
    const field=el('input','',host)
    field.type='number'
    field.min=min
    field.max=max
    field.value=val
    field.setAttribute('aria-label',name)
    listen(field,'input',()=>{ if (field.value && field.validity.valid) callback(Number(field.value)) })
    listen(field,'change',()=>{ field.value=clamp(Math.round(Number(field.value)||min),min,max); callback(Number(field.value)) })
    return field
  }
  const axes=[across,down].map((host,axis) => Array.from({length:8},(_,i)=>
    addNumber(host,(axis?'Row ':'Column ')+(i+1)+' weight',1,1,6,()=>layout())
  ))
  const controls=[['Columns',cols,2,8,n=>{cols=n}],['Rows',rows,2,8,n=>{rows=n}],['Horizontal gap',gx,0,24,n=>{gx=n}],['Vertical gap',gy,0,24,n=>{gy=n}]]
  controls.forEach(([label,value,min,max,set]) => {
    const field=el('label','field',settings)
    el('span','',field,label)
    addNumber(field,label,value,min,max,n=>{set(n);layout()})
  })
  const inspect=button('inspect',settings,'',options.inspect || 'Get grid CSS')
  const clear=button('clear',settings,'',options.clear || 'Clear layout')
  const dialog=el('div','dialog',shell)
  dialog.hidden=true
  const report=el('div','report',dialog)
  report.setAttribute('role','dialog')
  report.setAttribute('aria-modal','true')
  report.setAttribute('aria-label','Grid CSS')
  const output=el('pre','',report)
  const copy=button('copy',report,'','Copy CSS')
  const close=button('close',report,'','Close')
  function copyOutput(target, trigger) {
    const original = trigger.textContent
    listen(trigger,'click',async () => {
      const value = typeof target.value === 'string' ? target.value : target.textContent
      try {
        await win.navigator.clipboard.writeText(value)
        if (!events.signal.aborted) trigger.textContent = 'Copied'
      } catch {
        if (events.signal.aborted) return
        const range = doc.createRange()
        range.selectNodeContents(target)
        const selection = win.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        trigger.textContent = 'Select and copy'
      }
    })
    return () => { trigger.textContent = original }
  }
  const changed=copyOutput(output,copy)
  let regions=[], pointer=null, anchor, end, cursor=0
  const cells=Array.from({length:64},(_,i)=>{
    const row=Math.floor(i/8),col=i%8
    const cell=button('cell',board,'Row '+(row+1)+', column '+(col+1))
    cell.dataset.index=i
    cell.style.gridArea=(row+1)+' / '+(col+1)
    return cell
  })
  const overlay=el('div','photos',board)
  const outline=el('span','outline',board)
  const rect=(a,b)=>({x:Math.min(a%8,b%8),y:Math.min(a>>3,b>>3),w:Math.abs(a%8-b%8)+1,h:Math.abs((a>>3)-(b>>3))+1})
  const area=r=>[r.y+1,r.x+1,r.y+r.h+1,r.x+r.w+1].join(' / ')
  const visible=r=>r.x>=0&&r.y>=0&&r.x+r.w<=cols&&r.y+r.h<=rows
  const fits=r=>visible(r)&&!regions.some(q=>r.x<q.x+q.w && q.x<r.x+r.w && r.y<q.y+q.h && q.y<r.y+r.h)
  const weights=(axis,n)=>axes[axis].slice(0,n).map(f=>(Number(f.value)||1)+'fr').join(' ')
  function layout() {
    anchor=null
    outline.hidden=true
    const x=weights(0,cols),y=weights(1,rows)
    board.style.gridTemplateColumns=across.style.gridTemplateColumns=x
    board.style.gridTemplateRows=down.style.gridTemplateRows=y
    board.style.columnGap=across.style.columnGap=gx+'px'
    board.style.rowGap=down.style.rowGap=gy+'px'
    axes.forEach((list,k)=>list.forEach((field,i)=>{field.hidden=i>=(k?rows:cols)}))
    if(cursor%8>=cols || cursor>>3>=rows)cursor=0
    cells.forEach((cell,i)=>{
      cell.hidden=(i%8>=cols || i>>3>=rows)
      cell.tabIndex=i===cursor?0:-1
    })
    overlay.replaceChildren()
    const active=regions.filter(visible)
    active.forEach((r,i)=>{
      const tile=el('div','region',overlay)
      tile.style.gridArea=area(r)
      const photo=photos[r.photo%photos.length]
      if(photo)image('',tile,photo.src,photo.alt)
      else el('span','',tile,String(i+1))
      const remove=button('remove',tile,'Remove area '+(i+1),'×')
      remove.dataset.slot=regions.indexOf(r)
    })
    output.textContent='.layout {\n  display: grid;\n  grid-template-columns: '+x+';\n  grid-template-rows: '+y+';\n  gap: '+gy+'px '+gx+'px;\n}\n'+active.map((r,i)=>'.item-'+(i+1)+' { grid-area: '+area(r)+'; }').join('\n')
    changed()
  }
  function preview(i) {
    end=i
    outline.hidden=false
    const r=rect(anchor,end)
    outline.style.gridArea=area(r)
    outline.classList.toggle('blocked',!fits(r))
  }
  function commit() {
    if (anchor==null) return
    const r=rect(anchor,end)
    if (fits(r))regions.push({...r,photo:regions.length})
    layout()
  }
  listen(board,'pointerdown',e=>{
    if (pointer!=null || e.button!==0 || !e.target.classList.contains('cell')) return
    pointer=e.pointerId
    board.setPointerCapture(pointer)
    anchor=Number(e.target.dataset.index)
    preview(anchor)
  })
  listen(board,'pointermove',e=>{
    if(pointer!==e.pointerId || anchor==null)return
    const hit=cells.findIndex(cell=>{
      if(cell.hidden) return false
      const box=cell.getBoundingClientRect()
      return box.left<=e.clientX && box.right>=e.clientX && box.top<=e.clientY && box.bottom>=e.clientY
    })
    if(hit>=0&&hit!==end) preview(hit)
  })
  listen(board,'pointerup',e=>{ if(e.pointerId===pointer){pointer=null;commit()} })
  listen(board,'lostpointercapture',()=>{if(pointer!=null){pointer=null;layout()}})
  listen(board,'keydown',e=>{
    const i=cells.indexOf(e.target)
    if(i<0)return
    if(e.key==='Escape')layout()
    if(e.key===' '||e.key==='Enter'){
      e.preventDefault()
      if(anchor==null){anchor=i;preview(i)}else commit()
    }
    const step=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]})[e.key]
    if(!step)return
    e.preventDefault()
    cells[cursor].tabIndex=-1
    cursor=clamp((i>>3)+step[1],0,rows-1)*8+clamp(i%8+step[0],0,cols-1)
    cells[cursor].tabIndex=0
    cells[cursor].focus({preventScroll:true})
    if(anchor!=null)preview(cursor)
  })
  listen(overlay,'click',e=>{
    if(!e.target.hasAttribute('data-slot'))return
    regions.splice(Number(e.target.dataset.slot),1)
    layout()
    cells[cursor].focus({preventScroll:true})
  })
  listen(clear,'click',()=>{regions=[];layout()})
  listen(inspect,'click',()=>{dialog.hidden=false;scene.inert=true;close.focus({preventScroll:true})})
  function hide(){dialog.hidden=true;scene.inert=false;inspect.focus({preventScroll:true})}
  listen(close,'click',hide)
  listen(dialog,'keydown',e=>{
    if(e.key==='Escape')hide()
    if(e.key==='Tab'){e.preventDefault();(e.target===close?copy:close).focus()}
  })
  for(const entry of options.placements || []){
    const [x,y,w,h]=entry
    const r={x,y,w,h,photo:regions.length}
    if([x,y,w,h].every(Number.isInteger)&&w>0&&h>0&&fits(r))regions.push(r)
  }
  layout()

  return () => {
    events.abort()
    shell.remove()
  }
}
