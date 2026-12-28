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
  const shell = el('div', 'harmony-wheel', root)
  shell.style.setProperty('--paper', win.CSS.supports('color', options.paper || '') ? options.paper : '#ede851')
  shell.style.setProperty('--ink', win.CSS.supports('color', options.ink || '') ? options.ink : '#23234d')
  shell.style.setProperty('--panel', win.CSS.supports('color', options.panel || '') ? options.panel : '#24234b')
  shell.style.setProperty('--text', win.CSS.supports('color', options.text || '') ? options.text : '#fffefe')
  shell.style.setProperty('--muted', win.CSS.supports('color', options.muted || '') ? options.muted : '#c2c6fc')
  shell.style.setProperty('--field', win.CSS.supports('color', options.field || '') ? options.field : '#42416b')
  shell.style.setProperty('--shadow', win.CSS.supports('color', options.shadow || '') ? options.shadow : '#bab735')
  const duration = Number.isFinite(options.duration) ? clamp(options.duration, 0, 3000) : 140
  shell.style.setProperty('--duration', duration + 'ms')
  const page=el('div','page',shell)
  const intro=el('div','intro',page)
  el('h2','',intro,options.title || 'Colour pairs')
  el('p','',intro,options.description)
  const panel=el('div','panel',page)
  el('h3','',panel,options.pick || 'Base colour')
  const controls=el('div','controls',panel)
  const polar=el('div','polar',controls)
  const wheel=button('wheel',polar,'Hue and saturation. Left and right change hue. Up and down change saturation.')
  wheel.setAttribute('role','slider')
  wheel.setAttribute('aria-valuemin','0')
  wheel.setAttribute('aria-valuemax','359')
  const light=el('input','light',polar)
  light.type='range'
  light.min=0
  light.max=100
  light.value=clamp(Number.isFinite(options.lightness)?options.lightness:55,0,100)
  light.setAttribute('aria-label','Lightness')
  const fields=el('div','fields',controls)
  const main=el('label','hex',fields)
  el('span','name',main,'HEX')
  const value=el('input','',main)
  value.maxLength=7
  value.spellcheck=false
  value.autocomplete='off'
  const sample=el('span','sample',main)
  const outputs=['RGB','HSL','HSB','CMYK'].map(type=>{
    const row=el('div','row',fields)
    el('span','name',row,type)
    return el('span','amount',row)
  })
  let hue=clamp(Math.round(Number(options.hue)||0),0,359)
  let sat=clamp(Number.isFinite(options.saturation)?options.saturation:76,0,100)
  let ptr=null
  function colour(h,s,l){
    const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2
    const components=[[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h/60)]
    const rgb=components.map(n=>Math.round((n+m)*255))
    const hex='#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
    return {hex,rgb}
  }
  function fromHex(){
    const text=value.value.trim()
    const hex=text.startsWith('#')?text:'#'+text
    if(!/^#[\da-f]{6}$/i.test(hex)){update();return}
    const [r,g,b]=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255)
    const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2
    if(d){
      hue=(60*(max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)+360)%360
      sat=100*d/(1-Math.abs(2*l-1))
    }else sat=0
    light.value=Math.round(l*100)
    update(l)
  }
  function read(rgb,l){
    const percent=n=>Math.round(n*100)+'%'
    const peak=Math.max(...rgb)/255
    outputs[0].textContent=rgb.join(', ')
    outputs[1].textContent=[Math.round(hue)%360+'°',Math.round(sat)+'%',percent(l)].join(', ')
    outputs[2].textContent=[Math.round(hue)%360+'°',percent(peak?(peak-Math.min(...rgb)/255)/peak:0),percent(peak)].join(', ')
    outputs[3].textContent=[...rgb.map(n=>peak?1-n/(255*peak):0),1-peak].map(n=>Math.round(100*n)).join(', ')
  }
  function position(e){
    if(e.pointerId!==ptr)return
    const {left,top,width,height}=wheel.getBoundingClientRect()
    const x=(e.clientX-left)/width*2-1
    const y=(e.clientY-top)/height*2-1
    hue=(Math.atan2(x,-y)*180/Math.PI+360)%360
    sat=clamp(Math.hypot(x,y)*100,0,100)
    update()
  }
  listen(wheel,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    ptr=e.pointerId
    wheel.setPointerCapture(ptr)
    position(e)
  })
  listen(wheel,'pointermove',position)
  listen(wheel,'lostpointercapture',()=>{ptr=null})
  listen(wheel,'keydown',e=>{
    const step=e.shiftKey?10:1
    if(e.key==='Home')hue=0
    else if(e.key==='End')hue=359
    else if(e.key==='ArrowRight')hue=(hue+step)%360
    else if(e.key==='ArrowLeft')hue=(hue-step+360)%360
    else if(e.key==='ArrowUp')sat=clamp(sat+step,0,100)
    else if(e.key==='ArrowDown')sat=clamp(sat-step,0,100)
    else return
    e.preventDefault()
    update()
  })
  listen(light,'input',()=>update())
  listen(value,'change',fromHex)
  listen(value,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();value.blur()}})
  const settings=el('label','settings',panel)
  el('span','',settings,'Harmony')
  const mode=el('select','',settings)
  const configurations=[
    ['Complementary',[0,180]],
    ['Split',[0,150,210]],
    ['Monochrome',[0,0,0]],
    ['Analogous',[0,30,330]],
    ['Triad',[0,120,240]],
    ['Square',[0,90,180,270]]
  ]
  configurations.forEach(([name])=>el('option','',mode,name))
  mode.selectedIndex=clamp(Math.round(Number(options.mode)||0),0,configurations.length-1)
  const angles=()=>configurations[mode.selectedIndex][1]
  listen(mode,'change',()=>update(actualLight))
  const track=el('div','swatches',panel)
  const markers=Array.from({length:4},()=>el('span','marker',wheel))
  const samples=markers.map(()=>{
    const b=button('swatch',track)
    const fill=el('div','colour',b)
    const code=el('span','',b)
    listen(b,'click',async ()=>{
      const v=b.dataset.value
      try{
        await win.navigator.clipboard.writeText(v)
        if(events.signal.aborted||v!==b.dataset.value)return
        code.textContent='Copied'
      }catch{
        const selection=win.getSelection()
        const range=doc.createRange()
        range.selectNodeContents(code)
        selection.removeAllRanges()
        selection.addRange(range)
      }
    })
    return {b,fill,code}
  })
  const copy=button('copy',panel,'',options.copy || 'Copy palette')
  listen(copy,'click',async ()=>{
    const visible=samples.filter(({b})=>!b.hidden)
    const snapshot=()=>visible.map(({b})=>b.dataset.value).join(', ')
    const text=snapshot()
    try{
      await win.navigator.clipboard.writeText(text)
      if(!events.signal.aborted&&snapshot()===text)copy.textContent='Copied'
    }catch{
      const selection=win.getSelection()
      const range=doc.createRange()
      range.selectNodeContents(track)
      selection.removeAllRanges()
      selection.addRange(range)
      copy.textContent='Select and copy'
    }
  })
  let actualLight=Number(light.value)/100
  function update(l=Number(light.value)/100) {
    actualLight=l
    copy.textContent=options.copy || 'Copy palette'
    const base=colour(hue,sat/100,l)
    read(base.rgb,l)
    value.value=base.hex
    sample.style.background=base.hex
    wheel.setAttribute('aria-valuenow',String(Math.round(hue)%360))
    wheel.setAttribute('aria-valuetext',Math.round(hue)%360+'° hue, '+Math.round(sat)+'% saturation')
    const neutral='hsl(0 0% '+l*100+'%'
    const stops=[0,60,120,180,240,300,360].map(h=>'hsl('+h+' 100% '+l*100+'%)')
    wheel.style.background='radial-gradient(circle closest-side,'+neutral+'),'+neutral+' / 0)),conic-gradient('+stops.join(',')+')'
    const directions=angles()
    samples.forEach(({b,fill,code},i)=>{
      const marker=markers[i]
      b.hidden=marker.hidden=i>=directions.length
      if(mode.selectedIndex===2&&i>0)marker.hidden=true
      if(b.hidden)return
      const angle=(hue+directions[i]+360)%360
      const lightness=mode.selectedIndex===2?[l,clamp(l-.13,0,1),clamp(l+.13,0,1)][i]:l
      const {hex}=colour(angle,sat/100,lightness)
      code.textContent=b.dataset.value=hex
      b.setAttribute('aria-label','Copy '+hex)
      fill.style.background=hex
      const theta=angle*Math.PI/180
      marker.style.left=50+sat*.5*Math.sin(theta)+'%'
      marker.style.top=50-sat*.5*Math.cos(theta)+'%'
      marker.style.background=hex
    })
  }
  update()
  return () => {
    events.abort()
    shell.remove()
  }
}
