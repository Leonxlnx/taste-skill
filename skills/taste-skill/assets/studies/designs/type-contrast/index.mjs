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
  const shell = el('div', 'type-contrast', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#f8f9fc')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#10121a')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 190
  shell.style.setProperty('--duration', duration + 'ms')
  const page=el('div','page',shell)
  const controls=el('div','controls',page)
  const bar=el('div','bar',controls)
  el('h2','',bar,options.title || 'Contrast')
  const target=el('div','target',bar)
  el('span','',target,'Minimum')
  let minimum=[3,4.5,7].includes(options.minimum)?options.minimum:4.5
  const marks=[3,4.5,7].map(value=>{
    const mark=button('mark',target,'Minimum ratio '+value+' to one',value)
    mark.setAttribute('aria-pressed',String(value===minimum))
    listen(mark,'click',()=>{
      minimum=value
      marks.forEach(b=>b.setAttribute('aria-pressed',String(b===mark)))
      update()
    })
    return mark
  })
  const generate=button('generate',bar,'',options.generate || 'Generate')
  const cards=el('div','cards',controls)
  const valid=value=>/^#[\da-f]{6}$/i.test(value)
  const pair=[options.background,options.foreground].map((v,i)=>valid(v)?v:i?'#152c18':'#f1fa6e')
  const fields=['Background','Foreground'].map((name,i)=>{
    const card=el('div','card',cards)
    const label=el('label','colour',card)
    el('span','',label,name)
    const field=el('input','hex',label)
    field.setAttribute('aria-label',name+' hex value')
    field.value=pair[i]
    field.autocomplete='off'
    field.maxLength=7
    field.spellcheck=false
    const picker=el('input','picker',card)
    picker.type='color'
    picker.setAttribute('aria-label',name+' picker')
    picker.value=pair[i]
    listen(picker,'input',()=>{
      field.removeAttribute('aria-invalid')
      field.value=pair[i]=picker.value
      update()
    })
    listen(field,'input',()=>{
      const v=field.value.startsWith('#')?field.value:'#'+field.value
      field.setAttribute('aria-invalid',String(!valid(v)))
      if(!valid(v))return
      picker.value=pair[i]=v
      update()
    })
    listen(field,'change',()=>{
      field.value=pair[i]
      field.removeAttribute('aria-invalid')
    })
    return {field,picker}
  })
  const result=el('div','result',controls)
  const info=el('div','info',result)
  el('span','',info,'sRGB · WCAG 2.1')
  const status=el('span','status',info)
  const out=el('output','score',result)
  const preview=el('div','preview',page)
  const definitions=options.definitions || []
  const specimen=(cls,item)=>{
    const card=el('div','specimen '+cls,preview)
    el('span','glyph',card,item?.glyph || 'Aa')
    const notes=el('div','details',card)
    el('h3','',notes,item?.title || '')
    el('p','',notes,item?.body || '')
  }
  specimen('first',definitions[0])
  specimen('second',definitions[1])
  const sample=el('div','sample',preview)
  for(const row of (options.chart || []).slice(0,6))el('span','',sample,row)
  function light(value){
    const rgb=value.slice(1).match(/../g).map(v=>{
      const c=parseInt(v,16)/255
      return c<=.04045?c/12.92:((c+.055)/1.055)**2.4
    })
    return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]
  }
  function ratio(a,b){
    const x=light(a),y=light(b)
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
  }
  function update(){
    const value=ratio(...pair)
    preview.style.setProperty('--bg',pair[0])
    preview.style.setProperty('--fg',pair[1])
    out.textContent=(Math.floor(value*1000)/1000).toFixed(3)+' : 1'
    status.textContent=value>=minimum?'Meets minimum':'Below minimum'
  }
  const randomColour=()=>'#'+Math.floor(Math.random()*16777216).toString(16).padStart(6,'0')
  listen(generate,'click',()=>{
    for(let i=0;i<512;i++){
      pair[0]=randomColour()
      pair[1]=randomColour()
      if(ratio(...pair)>=minimum)break
    }
    if(ratio(...pair)<minimum){pair[0]='#ffffff';pair[1]='#000000'}
    fields.forEach(({field,picker},i)=>{
      picker.value=field.value=pair[i]
      field.removeAttribute('aria-invalid')
    })
    update()
  })
  update()
  return () => {
    events.abort()
    shell.remove()
  }
}
