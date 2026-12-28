export const meta = {
  id:'inlaid-index',title:'Inlaid index',kind:'text',
  tags:['navigation','photography','section title'],
  use:'Cut an image into the active entry of a photographic series. Put each title on a new line.',
  interaction:'Choose a title by tapping it, using the arrow keys or focusing it and pressing Enter.',
  ratio:1.39,
  defaults:{text:'Tide\nIce\nFlora',images:['@coast/1','@alpine/4','@garden/6'],paper:'#f4f3ef',ink:'#15212a',accent:'#185f70',font:'Syne, Arial, sans-serif',duration:2200}
}

export function mount(root,p,api) {
  const rows=String(p.text||'').split(/\n|\|/).map(s=>s.trim()).filter(Boolean)
  if(!rows.length)rows.push(meta.defaults.text.split('\n')[0])
  const images=Array.isArray(p.images)?p.images:[]
  const n=rows.length
  api.css(`
    .list{position:absolute;inset:0}
    svg{width:100%;height:100%;display:block}
    text{font-family:var(--font);text-anchor:middle;letter-spacing:-.06em;fill:var(--ink)}
    .start{fill:var(--accent)}
    button{position:absolute;left:3%;width:94%;padding:0;background:transparent;border:none;cursor:pointer;touch-action:manipulation}
    button:focus-visible{outline-offset:0}
  `)
  const list=api.el('div',{class:'list',role:'group','aria-label':'Select a photographic series'},root)
  const svg=api.svg('svg',{'aria-hidden':true,preserveAspectRatio:'none'},list)
  const defs=api.svg('defs',{},svg)
  const entries=rows.map((label,i)=>{
    const g=api.svg('g',{},svg)
    const type=parent=>api.svg('text',{lengthAdjust:'spacingAndGlyphs',x:500},parent,label)
    const ink=type(g)
    const pic=images[i%images.length]
    const clip=api.svg('clipPath',{id:'inlaid-word-'+i},defs)
    const mask=type(clip)
    const inlay=api.svg('g',{'clip-path':'url(#inlaid-word-'+i+')'},g)
    const fill=api.svg('rect',{class:'start',x:0,width:1000},inlay)
    const image=pic?api.svg('image',{href:pic,preserveAspectRatio:'xMidYMid slice'},inlay):null
    const btn=api.el('button',{type:'button','aria-label':label},list)
    const weight=[...label].reduce((w,c)=>w+(/[IJiftl1 ]/.test(c)?.48:/[wmMW]/.test(c)?1.26:1),0)
    return {ink,mask,inlay,fill,image,btn,weight}
  })
  let H=713,active=0,levels=rows.map((_,i)=>+(i===0))
  function layout(values,zoom=0) {
    levels=values
    const spread=H*.872
    const unit=spread/(n+1.91)
    let y=(H-spread)*.5
    entries.forEach(({ink,mask,inlay,fill,image,btn,weight},i)=>{
      const power=values[i]
      const space=unit*(1+1.91*power)
      const mid=y+space*.5
      const size=Math.min(space*1.014,(1490+350*power)/weight)
      const width=Math.min(888,size*weight*(.57+.207*power))
      const baseline=mid+size*.309
      for(const node of [ink,mask]){
        node.setAttribute('y',baseline)
        node.setAttribute('textLength',width)
        node.setAttribute('font-size',size)
        node.style.fontWeight=String(Math.round(422+378*power))
      }
      inlay.setAttribute('opacity',Math.min(1,power*1.45))
      fill.setAttribute('y',y-size*.125)
      fill.setAttribute('height',space+size*.25)
      if(image){
        const scale=1.38-.38*power+.31*zoom
        image.setAttribute('x',500-scale*500)
        image.setAttribute('width',1000*scale)
        image.setAttribute('y',mid-space*.66*scale)
        image.setAttribute('height',space*1.32*scale)
        image.setAttribute('opacity',.92)
      }
      btn.style.top=100*y/H+'%'
      btn.style.height=100*space/H+'%'
      y+=space
    })
    active=values.indexOf(Math.max(...values))
    entries.forEach(({btn},i)=>btn.setAttribute('aria-pressed',String(i===active)))
  }
  function select(index){
    index=(index+n)%n
    const from=levels
    api.tween(p.duration/Math.max(1.7,n),v=>{
      const t=v*v*(3-2*v)
      layout(from.map((k,i)=>k*(1-t)+(i===index?t:0)),from[index]===1?Math.sin(v*Math.PI):0)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  entries.forEach(({btn},i)=>{
    api.on(btn,'click',()=>select(i))
    api.on(btn,'keydown',e=>{
      const map={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:n-1}
      if(!Object.hasOwn(map,e.key))return
      e.preventDefault()
      const index=(map[e.key]+n)%n
      entries[index].btn.focus({preventScroll:true})
      select(index)
    })
  })
  api.resize((w,h)=>{H=Math.max(389,Math.min(993,1000*h/(w||1)));svg.setAttribute('viewBox','0 0 1000 '+H);layout(levels)})
  function seek(t){
    if(n===1){layout([1],Math.sin(Math.PI*t));return}
    const x=t*(n-1)
    layout(rows.map((_,i)=>{
      const a=Math.max(0,1-Math.abs(x-i))
      return a*a*(3-2*a)
    }))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
