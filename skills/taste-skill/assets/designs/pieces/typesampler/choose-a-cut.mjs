export const meta = {
  id:'choose-a-cut',title:'Choose a cut',kind:'text',
  tags:['type sampler','font picker','lettering'],
  use:'Try the typeface of any one letter on the entire title. The original mixture stays available.',
  interaction:'Tap a letter or focus it and press Enter to set the title in its cut. Repeat or press Escape to restore the mix.',
  ratio:2.08,
  defaults:{text:'FORMES',paper:'#facf4c',ink:'#291a1c',accent:'#ba2122',font:'Unbounded, Arial, sans-serif',duration:990}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim()||meta.defaults.text
  const glyphs=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter().segment(title)].map(g=>g.segment):[...title]
  const chunk=Math.ceil(glyphs.length/10),units=[]
  for(let i=0;i<glyphs.length;i+=chunk){
    const str=glyphs.slice(i,i+chunk).join('')
    if(!str.trim()&&units.length)units[units.length-1]+=str
    else units.push(str)
  }
  const styles=[
    [p.font,845,'normal'],
    ['Bodoni Moda, Georgia, serif',440,'italic'],
    ['Archivo, Arial, sans-serif',865,'normal'],
    ['Manrope, Arial, sans-serif',255,'normal'],
    ['Anton, Impact, sans-serif',400,'normal'],
    ['Fraunces, Georgia, serif',855,'italic']
  ]
  const cut=i=>styles[i%styles.length]
  const faceName=i=>cut(i)[0].split(',')[0].replace(/["']/g,'')
  api.css(`
    .cuts{position:absolute;inset:0}
    svg{width:100%;height:100%;display:block}
    text{font-optical-sizing:none;white-space:pre;fill:var(--ink)}
    .pointer{fill:var(--accent)}
    button{position:absolute;top:15%;height:70%;border:none;padding:0;background:none;cursor:pointer;touch-action:manipulation}
    button:focus-visible{outline-offset:0}
    .caption{font-weight:550;letter-spacing:-.03em;text-anchor:middle;fill:var(--accent);font-family:"DM Sans",Arial,sans-serif}
  `)
  const box=api.el('div',{class:'cuts',role:'group','aria-label':'Choose a typeface for '+title},root)
  const svg=api.svg('svg',{'aria-hidden':true,preserveAspectRatio:'none'},box)
  const defs=api.svg('defs',{},svg)
  const cards=units.map((unit,i)=>{
    const layers=[0,1].map(side=>{
      const id='choose-cut-'+i+'-'+side
      const mask=api.svg('clipPath',{id},defs)
      const band=api.svg('rect',{x:0,width:1000},mask)
      const text=api.svg('text',{'clip-path':'url(#'+id+')'},svg,unit)
      return {text,band}
    })
    const btn=api.el('button',{type:'button','aria-label':'Set in '+faceName(i)},box)
    return {layers,btn}
  })
  const caption=api.svg('text',{class:'caption'},svg)
  const pointer=api.svg('path',{class:'pointer',d:'M -18 13 L 0 0 L 18 13 Z'},svg)
  const meter=root.ownerDocument.createElement('canvas').getContext('2d')
  const sample=Math.min(1,cards.length-1)
  let H=465,source=-1,target=sample,selected=-1,point=sample,phase=0,metrics,captionWidths,captionScale=1
  function measure(){
    metrics=styles.map(([font,weight,style])=>{
      meter.font=style+' '+weight+' 100px '+font
      const cap=Math.max(40,meter.measureText('H').actualBoundingBoxAscent||72)
      return units.map(unit=>{
        const m=meter.measureText(unit)
        const left=m.actualBoundingBoxLeft||0
        const width=Math.max(m.width*.62,m.actualBoundingBoxRight+left)
        return {cap,left:left/cap,width:width/cap+(/\s$/.test(unit)?.33:0)}
      })
    })
    meter.font='550 100px "DM Sans", Arial, sans-serif'
    captionWidths=cards.map((_,i)=>meter.measureText(faceName(i)).width/100)
    paint(phase)
  }
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
  const mix=(a,b,t)=>a+(b-a)*t
  function paint(k) {
    phase=k
    if(!metrics)return
    const origin=target<0?source:target
    const waves=cards.map((_,i)=>smooth((k-.44*Math.abs(i-origin)/Math.max(1,cards.length-1))/.56))
    const resolve=(state,i)=>(state<0?i:state)%styles.length
    const width=cards.map((_,i)=>mix(metrics[resolve(source,i)][i].width,metrics[resolve(target,i)][i].width,waves[i])+.079)
    const total=width.reduce((s,n)=>s+n,0)
    const cap=Math.min(H*.517,911/total)
    const baseline=H*.434+cap*.40
    let x=500-cap*total*.50,anchor=500
    cards.forEach(({layers,btn},i)=>{
      const span=width[i]*cap
      const edge=baseline+cap*(.45-1.82*waves[i])
      layers.forEach(({text,band},side)=>{
        const id=resolve(side?target:source,i)
        const [font,weight,style]=styles[id]
        const m=metrics[id][i]
        text.style.fontFamily=font
        text.style.fontStyle=style
        text.style.fontWeight=String(weight)
        text.style.fill=i===point?'var(--accent)':'var(--ink)'
        text.setAttribute('font-size',cap*100/m.cap)
        text.setAttribute('x',x+span*.5+cap*(m.left-m.width*.5))
        text.setAttribute('y',baseline)
        const cutY=Math.max(0,Math.min(H,edge))
        band.setAttribute('y',side?cutY:0)
        band.setAttribute('height',side?H-cutY:cutY)
      })
      btn.style.left=x/10+'%'
      btn.style.width=span/10+'%'
      btn.setAttribute('aria-pressed',String(i===selected))
      if(i===point){
        anchor=x+span*.5
        pointer.setAttribute('transform','translate('+anchor+' '+(baseline+Math.min(57,cap*.31))+')')
      }
      x+=span
    })
    caption.textContent=faceName(point)
    const size=Math.min(41,H*.084/captionScale,910/Math.max(1,captionWidths[point]))
    const margin=42+captionWidths[point]*size*.5
    caption.setAttribute('x',Math.max(margin,Math.min(1000-margin,anchor)))
    caption.setAttribute('y',Math.min(H*.898,baseline+cap*.31+H*.17)/captionScale)
    caption.setAttribute('transform','scale(1 '+captionScale+')')
    caption.setAttribute('font-size',size)
  }
  function apply(index){
    source=selected
    selected=target=index
    if(index>=0)point=index
    api.tween(p.duration,paint)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  cards.forEach(({btn},i)=>{
    function preview(){point=i;paint(phase)}
    api.on(btn,'pointerenter',e=>{if(e.pointerType==='mouse'&&(phase===0||phase===1))preview()})
    api.on(btn,'focus',preview)
    api.on(btn,'click',()=>apply(selected===i?-1:i))
    api.on(btn,'keydown',e=>{
      if(e.key==='Escape'){if(selected>=0)apply(-1);return}
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      cards[(i+cards.length+(e.key==='ArrowRight'?1:-1))%cards.length].btn.focus({preventScroll:true})
    })
  })
  api.resize((w,h)=>{
    if(!w||!h)return
    const aspectHeight=1000*h/w
    H=Math.max(345,Math.min(630,aspectHeight))
    captionScale=H/aspectHeight
    svg.setAttribute('viewBox','0 0 1000 '+H)
    measure()
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function seek(t){source=-1;target=sample;point=sample;selected=t>.5?sample:-1;paint(t)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
