export const meta={
  id:'marquee-days',title:'Marquee days',kind:'component',ratio:1.65,
  tags:['programme','schedule','dot matrix','day picker','navigation'],
  use:'Select an evening of a programme. Each day can have its own three-character display code.',
  interaction:'Scrub across the display, choose a day by name or use ← and →.',
  defaults:{paper:'#151613',ink:'#eeeee5',accent:'#f0f250',font:'"Barlow Condensed", Impact, sans-serif',
    items:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],codes:[],duration:1980}
}

// Five columns of light per character. One hexadecimal pair encodes one row.
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',
 F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'1f02020202120c',
 K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'111111110a0a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11131519110e',1:'040c140404041f',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',
 5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '-':'0000001f000000','+':'0004041f040400','/':'01010204081010','?':'0e110102040004',' ':'00000000000000'
}
export function mount(root,p,api){
  const words=Array.isArray(p.items)&&p.items.length?p.items.map(String):meta.defaults.items
  const n=words.length
  const codes=words.map((word,i)=>{
    const code=String(p.codes?.[i]||word).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().slice(0,3)
    return code.length===1?' '+code+' ':code.padEnd(3)
  })
  api.css(`.marquee{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;outline:none;user-select:none;overflow:hidden}
  .marquee:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  .marquee svg{position:absolute;width:100%;height:81%;left:0;top:0;pointer-events:none}
  .marquee .names{position:absolute;top:81%;left:4.7%;right:4.7%;bottom:3.2%;display:flex;align-items:center;cursor:pointer}
  .marquee .name{display:flex;align-items:center;justify-content:center;flex:1;min-width:0;height:100%;font-weight:600;line-height:1;text-transform:uppercase;white-space:nowrap;letter-spacing:.025em}
  .marquee .name span{display:inline-block;flex:none}
  .marquee .track{height:max(1px,.27cqh);position:absolute;top:0;left:0;right:0;background:color-mix(in srgb,var(--ink) 18%,transparent)}
  .marquee .cursor{position:absolute;height:max(2px,.72cqh);top:0;left:0;background:var(--accent);transform-origin:left center}`)
  const stage=api.el('div',{class:'marquee',role:'listbox','aria-label':'Programme','aria-orientation':'horizontal',tabindex:0},root)
  const board=api.svg('svg',{viewBox:'0 0 19 9',preserveAspectRatio:'xMidYMid meet','aria-hidden':true},stage)
  const names=api.el('div',{class:'names'},stage)
  const tabs=words.map((word,i)=>{
    const el=api.el('div',{role:'option',class:'name',id:'evening-'+i,'aria-label':word},names)
    return {el,caption:api.el('span',{},el,word)}
  })
  api.el('div',{class:'track','aria-hidden':true},names)
  const bar=api.el('div',{class:'cursor','aria-hidden':true},names)
  const dots=Array.from({length:19*9},(_,k)=>{
    const x=k%19,y=Math.floor(k/19)
    const panel=api.svg('g',{transform:'translate('+(x+.5)+' '+(y+.5)+')'},board)
    const face=api.svg('circle',{r:.411,fill:'var(--ink)'},panel)
    return {x,y,face,last:-1}
  })
  const masks=codes.map(code=>dots.map(({x,y})=>{
    if(y===0||y===8||x%6===0) return 0
    const glyph=glyphs[code[Math.floor(x/6)]]||glyphs['?']
    return (parseInt(glyph.slice(2*y-2,2*y),16)>>(5-x%6))&1
  }))
  let pos=0,chosen=0,values=masks[0].slice(),drag=null
  function paint(from,to,t,a,b){
    const forward=b>=a
    const ease=t*t*(3-2*t)
    pos=a+(b-a)*ease
    const half=(.405+.12*Math.sin(Math.PI*t))/n
    bar.style.left=(100*((pos+.5)/n-half))+'%'
    bar.style.width=200*half+'%'
    tabs.forEach(({el},i)=>{
      const factor=Math.max(0,1-Math.abs(i-pos))
      el.style.opacity=.56+.44*factor
      el.style.color=factor>.56?'var(--accent)':'var(--ink)'
      el.setAttribute('aria-selected',i===chosen?'true':'false')
    })
    stage.setAttribute('aria-activedescendant','evening-'+chosen)
    dots.forEach((dot,k)=>{
      const delay=((forward?dot.x:18-dot.x)/18)*.385+dot.y*.018
      const u=Math.max(0,Math.min(1,(t-delay)/.47))
      const mix=from[k]+(to[k]-from[k])*(u*u*(3-2*u))
      values[k]=mix
      if(mix===dot.last)return
      dot.last=mix
      dot.face.setAttribute('fill',mix<.5?'var(--ink)':'var(--accent)')
      dot.face.setAttribute('opacity',mix<.5?.105:1)
      const folding=Math.abs(Math.cos(Math.PI*mix))
      dot.face.setAttribute('transform','scale(1 '+Math.max(.055,folding)+')')
    })
  }
  api.resize((w,h)=>{
    names.style.fontSize=Math.min(.058*h,.235*w/n)+'px'
    const short=w/n<67
    tabs.forEach(({caption},i)=>{caption.textContent=short?codes[i].trim():words[i];caption.style.transform='none'})
    const fit=tabs.map(({caption})=>Math.min(1,w*.815/(n*Math.max(1,caption.offsetWidth))))
    tabs.forEach(({caption},i)=>{caption.style.transform='scaleX('+fit[i]+')'})
  })
  function go(index,announce=true){
    const from=values.slice(),start=pos
    chosen=index
    api.tween(Math.min(680,p.duration*.32),t=>paint(from,masks[index],t,start,index))
    if(announce) root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function locate(e){
    const bounds=names.getBoundingClientRect()
    return Math.max(0,Math.min(n-1,Math.floor((e.clientX-bounds.left)*n/(bounds.width||1))))
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    stage.setPointerCapture(e.pointerId)
    stage.focus({preventScroll:true})
    drag={id:e.pointerId,original:chosen}
    go(locate(e),false)
  })
  api.on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const i=locate(e)
    if(i!==chosen)go(i,false)
  })
  api.on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    drag=null
    const index=locate(e)
    if(index!==chosen) go(index,false)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  })
  api.on(stage,'lostpointercapture',e=>{if(drag?.id===e.pointerId){go(drag.original,false);drag=null}})
  api.on(stage,'keydown',e=>{
    let target=chosen
    if(e.key==='ArrowRight'||e.key==='ArrowDown')target=(target+1)%n
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')target=(target+n-1)%n
    else if(e.key==='Home')target=0
    else if(e.key==='End')target=n-1
    else if(e.key!=='Enter'&&e.key!==' ')return
    e.preventDefault();go(target)
  })
  function seek(t){
    const extent=Math.min(3,n-1),travel=t*extent
    const a=Math.floor(travel),b=Math.min(n-1,a+1)
    const u=Math.min(1,(travel-a)*1.24)
    chosen=u<.5?a:b
    paint(masks[a],masks[b],u,a,b)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
