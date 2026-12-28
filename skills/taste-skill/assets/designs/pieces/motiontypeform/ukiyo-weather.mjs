export const meta={
  id:'ukiyo-weather',title:'Weather in the prints',kind:'component',ratio:1.62,
  tags:['woodcuts','collection','weather','fan','lettering'],
  use:'Explore a print archive by the weather depicted in each scene.',
  interaction:'Spread a sector with a tap, pull the fan sideways or move through the weather with arrow keys.',
  defaults:{paper:'#fff4da',ink:'#152d32',accent:'#bf3520',font:'"Newsreader",Georgia,serif',
    weather:['Rain','Sun','Wind','Snow'],images:['@woodcut/1','@woodcut/0','@woodcut/4','@woodcut/5'],duration:3500}
}
const radians=Math.PI/180
const pt=(r,a)=>[Math.sin(a*radians)*r,-Math.cos(a*radians)*r]
const sector=(r0,r1,a,b)=>`M${pt(r0,a)}L${pt(r1,a)}A${r1} ${r1} 0 0 1 ${pt(r1,b)}L${pt(r0,b)}A${r0} ${r0} 0 0 0 ${pt(r0,a)}Z`
export function mount(root,p,api){
  const words=(p.weather?.length?p.weather:meta.defaults.weather).slice(0,6),n=words.length,start=Math.min(1,n-1)
  api.css(`
    .fan{width:100%;height:100%;display:block;touch-action:pan-y;user-select:none;isolation:isolate}
    .slice{cursor:pointer;outline:none}
    .outline{stroke:transparent;stroke-width:6;fill:none;pointer-events:none}
    .slice:focus-visible .outline,.slice:hover .outline{stroke:var(--paper)}
    .slice:focus-visible .outline{stroke-dasharray:10 5}
    .print{pointer-events:none}
    .letters{font-weight:550;fill:var(--paper);pointer-events:none}
  `)
  const fan=api.svg('svg',{class:'fan',preserveAspectRatio:'none',role:'group','aria-label':'Weather in prints'},root)
  const body=api.svg('g',{},fan)
  api.svg('path',{fill:'var(--ink)',d:sector(11,518,-72,72)},body)
  let current=start, vertical=false, grab=null, dragged=false
  let spreads=words.map((_,i)=>+(i===start))
  const slices=words.map((word,i)=>{
    const g=api.svg('g',{class:'slice',role:'button',tabindex:0,'aria-label':word},body)
    const panel=api.svg('path',{},g)
    const photo=api.svg('image',{class:'print',href:p.images?.[i%p.images.length],preserveAspectRatio:'xMidYMid slice'},g)
    const folds=Array.from({length:6},(_,k)=>api.svg('path',{fill:k%2?'#ffffff':'#091314',opacity:k%2 ? .07 : .105,'pointer-events':'none'},g))
    const ribs=Array.from({length:6},()=>api.svg('path',{fill:'var(--paper)','pointer-events':'none'},g))
    const letters=Array.from(String(word).toUpperCase()).slice(0,16).map(letter=>api.svg('text',{class:'letters','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},g,letter))
    const outline=api.svg('path',{class:'outline'},g)
    api.on(g,'click',e=>{if(!e.detail||!dragged)open(i);dragged=false})
    api.on(g,'keydown',e=>{
      const to=({ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:n-1,' ':i,Enter:i})[e.key]
      if(to==null)return
      e.preventDefault();open(to);slices[current].g.focus({preventScroll:true})
    })
    return {g,panel,photo,folds,ribs,letters,outline}
  })
  api.svg('circle',{r:23,fill:'var(--ink)'},body)
  api.svg('circle',{r:13,fill:'var(--accent)'},body)
  api.svg('circle',{r:5,fill:'var(--paper)'},body)
  const set=(el,values)=>{for(const k in values)el.setAttribute(k,values[k])}
  function paint(weights){
    spreads=weights
    let a=-72
    slices.forEach(({g,panel,photo,folds,ribs,letters,outline},i)=>{
      const w=weights[i],width=144*(.65/n+.35*w),b=a+width,mid=(a+b)/2
      set(g,{'aria-pressed':String(i===current)})
      set(panel,{d:sector(135,518,a,b+.05),fill:`color-mix(in srgb,var(--accent) ${w*100}%,var(--ink))`})
      const size=Math.max(356,840*Math.sin(width*radians/2)+8)
      const cy=-(417+131*Math.cos(width*radians/2))/2
      set(photo,{x:-size/2,y:cy-size/2,width:size,height:size,transform:`rotate(${mid})`})
      photo.style.clipPath=`path("${sector(133,420,-width/2,width/2+.03)}")`
      for(let j=0;j<6;j++){
        const angle=a+j*width/6
        folds[j].setAttribute('d',sector(136,518,angle,angle+width/6))
        ribs[j].setAttribute('d',sector(28,133,angle+.95,angle+width/6-.95))
      }
      const step=width*.84/Math.max(1,letters.length)
      const flip=vertical&&mid>0
      const fontSize=Math.min(89,48+38*w)
      const glyphWidth=Math.min(fontSize*.83,step*7.45)
      letters.forEach((letter,j)=>{
        const angle=mid+(flip?-1:1)*(j-(letters.length-1)/2)*step
        set(letter,{'font-size':fontSize,textLength:glyphWidth,transform:`rotate(${angle}) translate(0 -466) rotate(${flip?180:0}) translate(0 ${fontSize*.333})`})
      })
      outline.setAttribute('d',sector(141,513,a+.6,b-.6))
      a=b
    })
  }
  api.resize((w,h)=>{
    vertical=h>w*1.08
    fan.setAttribute('viewBox',vertical?'0 0 625 1040':'0 0 1040 625')
    body.setAttribute('transform',vertical?'translate(52 520) rotate(90)':'translate(520 573)')
    paint(spreads)
  })
  function open(index){
    index=Math.max(0,Math.min(n-1,index))
    const from=spreads
    current=index
    api.tween(p.duration*.21,t=>paint(from.map((v,i)=>v+(+(i===index)-v)*(1-(1-t)**4))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(fan,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    dragged=false
    grab={x:e.clientX,id:e.pointerId,from:current}
  })
  api.on(fan,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>7&&!dragged){dragged=true;fan.setPointerCapture(e.pointerId);api.stop()}
    if(!dragged)return
    const pos=Math.max(0,Math.min(n-1,grab.from+dx*n/Math.max(1,fan.getBoundingClientRect().width)))
    current=Math.round(pos)
    paint(words.map((_,i)=>Math.max(0,1-Math.abs(i-pos))))
  })
  api.on(fan,'pointerup',()=>{if(grab&&dragged)open(current);grab=null})
  api.on(fan,'pointerleave',()=>{if(!dragged)grab=null})
  api.on(fan,'pointercancel',()=>{if(grab&&dragged){current=grab.from;paint(words.map((_,i)=>+(i===current)))}grab=null})
  function seek(t){
    const x=t*(n-1),k=Math.floor(x),a=(k+start)%n,b=(a+1)%n,u=Math.min(1,(x-k)*1.45)
    const s=u*u*(3-2*u)
    current=s<.5?a:b
    paint(words.map((_,i)=>(i===a?1-s:0)+(i===b?s:0)))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
