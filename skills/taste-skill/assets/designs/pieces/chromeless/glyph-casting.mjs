export const meta={
  id:'glyph-casting',title:'Glyph casting',kind:'component',
  tags:['art direction','lettering','type substitution','wordmark'],
  use:'Cast each character of a wordmark independently while preserving the common baseline and kerning the neighbouring forms back into place.',
  interaction:'Pull a letter vertically to roll through the available faces. Tap an alternate to seat it. Left and right select a letter, up and down change its face. Escape restores the original setting.',
  ratio:1.75,defaults:{paper:'#16223d',ink:'#f7f2e7',accent:'#caf490',font:'Instrument Serif, Georgia, serif',text:'Largo',faces:['Fraunces','Bodoni Moda','Anton','IBM Plex Mono','Space Grotesk'],duration:2170}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none} text{pointer-events:none}.cast{cursor:ns-resize;touch-action:none;outline:0}.cast:focus-visible path{opacity:1} .alternate{cursor:pointer;touch-action:manipulation}')
  const chars=Array.from(String(p.text||'g').trim().normalize()).slice(0,40)
  if(!chars.length)chars.push('g')
  const s=api.svg('svg',{role:'group','aria-label':'Letter casting for '+chars.join('')},root)
  const faces=[p.font,...(p.faces||[]).filter(f=>typeof f==='string').slice(0,10)]
  if(faces.length<2)faces.push('Archivo')
  const index=n=>(n%faces.length+faces.length)%faces.length
  const attr=(el,as)=>{for(const [k,v] of Object.entries(as))el.setAttribute(k,v)}
  const layer=api.svg('g',{},s)
  const reel=api.svg('g',{},layer)
  const choices=chars.map(()=>0)
  const initial=Math.max(0,chars.lastIndexOf('g')>=0?chars.lastIndexOf('g'):Math.floor(chars.length/2))
  let height=570,active=initial,offset=0,drag=null,step=0,fs=0
  const widths=chars.map(()=>[])
  const probes=api.svg('g',{opacity:0,'aria-hidden':true,'pointer-events':'none'},s)
  const glyph=(parent,copy)=>api.svg('text',{'font-size':200,'text-anchor':'middle'},parent,copy)
  function style(el,n){
    const i=index(n)
    el.style.fontFamily=faces[i]
    el.style.fontWeight=i===3?'400':(i===1||i===5?'700':'400')
    el.style.fontStyle=i===2?'italic':'normal'
  }
  const gauges=faces.map((_,j)=>chars.map(c=>{
    const g=glyph(probes,c===' '?'\u00a0':c)
    style(g,j);return g
  }))
  const slots=chars.map((c,i)=>{
    const g=api.svg('g',{class:'cast',tabindex:'0',role:'button'},layer)
    const letter=glyph(g,c)
    const line=api.svg('path',{stroke:p.accent,opacity:0,'stroke-width':3},g)
    const hit=api.svg('rect',{fill:'transparent'},g)
    api.on(g,'focus',()=>{if(!drag&&i!==active){api.stop();draw(i,0)}})
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,y:e.clientY,d:0}
      g.setPointerCapture(e.pointerId)
      draw(i,0)
    })
    api.on(g,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      drag.d=(drag.y-e.clientY)/(step*s.getScreenCTM().d)
      draw(i,drag.d)
    })
    api.on(g,'lostpointercapture',e=>{
      if(drag?.id!==e.pointerId)return
      const d=drag.d
      drag=null
      settle(Math.abs(d)<.055?1:Math.round(d))
    })
    api.on(g,'keydown',e=>{
      if(e.key==='Escape'){api.stop();reset();return}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        slots[(i+(e.key==='ArrowRight'?1:-1)+chars.length)%chars.length].g.focus()
      }
      if(['ArrowUp','ArrowDown','Enter',' '].includes(e.key)){
        e.preventDefault()
        settle(Math.round(offset)+(e.key==='ArrowUp'?-1:1))
      }
    })
    return {g,letter,line,hit}
  })
  const floats=[-2,-1,0,1,2].map(n=>{
    const g=api.svg('g',{'aria-hidden':true},reel)
    const l=glyph(g,'')
    const hit=api.svg('rect',{class:'alternate',fill:'transparent'},g)
    api.on(hit,'click',()=>settle(Math.round(offset)+n))
    return {g,l,hit,n}
  })
  function measure(){
    for(let i=0;i<chars.length;i++)for(let j=0;j<faces.length;j++){
      const len=gauges[j][i].getComputedTextLength()/200
      widths[i][j]=Math.max(.15,len||.48)
    }
    draw(active,offset)
  }
  function draw(i,d){
    active=i;offset=d
    const base=choices[i]+Math.floor(d),f=d-Math.floor(d),u=f*f*(3-2*f)
    const advance=widths.map((w,j)=>j===i?w[index(base)]*(1-u)+w[index(base+1)]*u:w[choices[j]])
    const span=advance.reduce((a,b)=>a+b,0)-.027*(chars.length-1)
    fs=Math.min(860/span,height*.54)
    step=Math.max(height*.39,fs*.84)
    const y=height*.5+fs*.263
    let x=500-span*fs*.5
    attr(layer,{'font-size':fs})
    slots.forEach(({g,letter,line,hit},k)=>{
      const w=advance[k]*fs,mid=x+w/2
      if(k!==i)style(letter,choices[k])
      attr(letter,{fill:p.ink,'font-size':fs,x:mid,y,visibility:k===i?'hidden':'visible'})
      attr(hit,{x:x-.0135*fs,y:height*.5-step*.5,width:w+.006*fs,height:step})
      line.setAttribute('d','M'+(x+2)+' '+(y+fs*.24)+'h'+Math.max(1,w-4))
      if(k===i){
        for(const {g,l,n,hit} of floats){
          const v=n+Math.round(d)-d,a=Math.abs(v),r=index(choices[i]+n+Math.round(d))
          const t=Math.max(0,1-a),size=fs*(.68+.32*t)
          if(l.textContent!==chars[i]) l.textContent=chars[i]
          style(l,r)
          const lineY=y+v*step-(fs-size)*.263
          attr(l,{fill:a<=.5?p.accent:p.ink,'font-size':size,x:mid,y:lineY})
          attr(g,{opacity:Math.max(0,a<=1?1-.69*a:.31*(2-a))})
          attr(hit,{x:mid-w*.6,y:height*.5+(v-.41)*step,width:w*1.2,height:.82*step,'pointer-events':n?'all':'none'})
        }
      }
      x+=w-.027*fs
    })
  }
  function describe(){
    slots.forEach(({g},i)=>g.setAttribute('aria-label',chars[i]+', '+faces[choices[i]].split(',')[0]+'. Arrow keys to change face.'))
  }
  function settle(to){
    const i=active,from=offset
    api.tween(315,t=>{
      draw(i,from+(to-from)*(1-(1-t)**3*Math.cos(t*2.35)))
      if(t===1){
        choices[i]=index(choices[i]+to)
        draw(i,0)
        describe()
        root.dispatchEvent(new CustomEvent('select',{detail:{index:choices[i],character:i},bubbles:true,composed:true}))
      }
    })
  }
  function reset(){
    choices.fill(0);choices[initial]=1
    draw(initial,0);describe()
  }
  function seek(t){
    choices.fill(0);choices[initial]=1
    const u=Math.min(1,t/.87)
    const d=3*(u*u*(3-2*u))+.085*Math.sin(Math.PI*t*4)*Math.sin(t*Math.PI)
    if(t===1){choices[initial]=index(4);draw(initial,0);describe()}
    else draw(initial,d)
  }
  choices[initial]=1
  api.resize((w,h)=>{
    height=Math.max(350,Math.min(990,1000*h/Math.max(1,w)))
    s.setAttribute('viewBox','0 0 1000 '+height)
    measure()
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  describe()
  return {seek,play(){api.tween(p.duration,seek)}}
}
