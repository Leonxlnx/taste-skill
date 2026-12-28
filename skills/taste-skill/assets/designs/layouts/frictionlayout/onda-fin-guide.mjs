export const meta={
  id:'onda-fin-guide',title:'The shape of a turn',brand:'Onda',kind:'layout',role:'story',ratio:1.55,
  parts:['resin-rakes'],tags:['surfing','equipment','illustration','fin profiles'],
  use:'Show longboard surfers how the outline of a single fin changes the line of a turn.',
  interaction:'Press the fins to line up the pins. Choose a profile below to trace its turn. Arrow keys move between profiles.',
  defaults:{brandName:'Onda',paper:'#d7f0dc',ink:'#153d4b',accent:'#e33b2d',font:'Fraunces, Georgia, serif',duration:1480,
    profiles:[
      ['Dolphin','A rounded tip and a little sweep make it easy to link one turn to the next.'],
      ['Sweep','The tip reaches back past the base. The board draws a long arc down the line.'],
      ['Pivot','A tall, upright blade lets the tail swing through a tight turn.']
    ]}
}

// The terminal returns under the entire name like a swell breaking back on itself.
function signature(api,host,brandName){
  const s=api.svg,svg=s('svg',{viewBox:'0 0 655 211',class:'onda',role:'img','aria-label':brandName,preserveAspectRatio:'none'},host)
  const g=s('g',{transform:'translate(39 2) skewX(-11)',fill:'var(--ink)','fill-rule':'evenodd'},svg)
  if(brandName!==meta.brand){
    const names=nameParts(brandName,13)
    names.forEach((label,i)=>{
      const size=names.length===1?173:82
      const type=s('text',{x:306,y:names.length===1?134:66+82*i,'font-size':size,'font-weight':900,'letter-spacing':'-.065em','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},g,label)
      type.setAttribute('textLength',Math.min(595,type.getComputedTextLength?.()||Array.from(label).length*size*.57))
    })
  }else for(const d of [
    'M3 94C3 41 43 2 110 2C171 2 190 34 190 80C190 131 154 173 88 173C31 173 3 141 3 94ZM74 99C74 133 80 148 94 148C110 148 120 115 120 71C120 44 117 26 103 26C83 26 74 60 74 99Z',
    'M193 62Q222 62 250 49L249 73Q271 49 302 49C338 49 341 69 341 101V146Q341 161 354 165L275 168V100Q275 78 265 79Q252 80 252 100V168H189Z',
    'M347 122C347 78 378 50 411 50Q437 50 446 64V14L509 3V146Q509 158 522 164L446 170V153Q432 173 402 173C366 173 347 154 347 122ZM414 121Q414 148 425 148Q445 148 445 101Q445 76 436 76C419 76 414 105 414 121Z',
    'M521 76Q536 48 589 48Q651 48 651 94V142Q651 156 662 157Q650 173 625 173Q600 173 593 157Q576 173 549 173Q513 173 513 144C513 109 555 107 589 96V82Q589 66 579 66Q570 66 570 79Q570 101 545 101Q518 100 521 76ZM589 111Q565 118 565 138Q565 150 574 150Q591 150 589 111Z'
  ])s('path',{d},g)
  s('path',{d:'M3 207C185 154 379 209 642 173C525 224 174 180 3 207Z',fill:'var(--accent)'},svg)
}
function nameParts(name,threshold=0){
  const letters=Array.from(name)
  const gaps=Array.from(name.matchAll(/\s+/gu),m=>m.index)
  const mid=name.length/2
  if(letters.length<=threshold)return [name]
  const cut=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):letters.slice(0,Math.ceil(letters.length/2)).join('').length
  return cut<name.length?[name.slice(0,cut),name.slice(cut)]:[name]
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .study{position:absolute;inset:0;background:linear-gradient(115deg,#ffffff30,transparent 58%,#66512614);isolation:isolate}
    .mast{position:absolute;left:1.9%;top:6%;width:18.9%;height:88%;pointer-events:none}
    .onda{position:absolute;top:50%;left:50%;width:88cqh;height:18.6cqw;transform:translate(-50%,-50%) rotate(-90deg);overflow:visible}
    .cast{position:absolute;left:23.6%;width:73.6%;top:6%;height:61%;mask-image:linear-gradient(to bottom,transparent,#000 6%,#000 97%,transparent),linear-gradient(to right,transparent,#000 5%,#000 95%,transparent);mask-composite:intersect}
    .study:has(.cast:focus-within) .intro span{text-decoration:underline;text-underline-offset:.2em}
    .intro{position:absolute;left:24%;width:72.4%;top:3.3%;font:600 min(1.34cqw,2.1cqh)/1.1 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;display:flex;align-items:center;justify-content:space-between;pointer-events:none}
    h2{margin:0;font:italic 600 min(2.55cqw,4.35cqh)/1 var(--font);letter-spacing:-.065em}
    .intro span{display:flex;align-items:center;gap:.45em}.intro svg{width:2.6em;height:1.3em}
    .names{position:absolute;top:65%;left:23.6%;width:73.6%;display:flex;align-items:center;justify-content:space-around;height:11%}
    button{position:absolute;padding:0 0 .1em;background:none;border:0;cursor:pointer;font:550 min(3.2cqw,5.4cqh)/1 var(--font);letter-spacing:-.075em;max-width:31%;transform:translateX(-50%)}
    button span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.23;padding-inline:.1em}
    button svg{position:absolute;top:94%;width:103%;left:-1.5%;height:.3em;fill:var(--fin);pointer-events:none;transform-origin:left center;transition:transform .32s ease;transform:scaleX(0)}
    button[aria-pressed=true] svg{transform:scaleX(1)}
    button[aria-pressed=false]:is(:focus-visible,:hover) svg{transform:scaleX(.4)}
    .wake{position:absolute;left:24%;top:80%;bottom:3.6%;width:72%;display:grid;grid-template-columns:37% auto;align-items:center;gap:4%}
    .wake svg{width:100%;height:100%;overflow:visible}
    p{margin:0;max-width:31em;font:500 min(1.87cqw,3.3cqh)/1.15 'DM Sans',Arial,sans-serif;letter-spacing:-.032em;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
    @container(aspect-ratio < 1 / 1){
      .mast{top:3.6%;left:5%;width:90%;height:13.9%}
      .onda{transform:translate(-50%,-50%);width:min(82cqw,46cqh);height:100%}
      .intro{left:6%;width:88%;top:19.2%;font-size:min(3.33cqw,2.3cqh)}
      h2{font-size:min(5.5cqw,3.3cqh)}.intro span{gap:.15em}
      .cast{left:0;top:23.8%;height:47.2%;width:100%}
      .names{left:1%;width:98%;top:71%;height:7%}
      button{position:relative;transform:none;font-size:min(7.5cqw,4.5cqh);left:auto!important}
      .wake{left:7%;top:80.4%;bottom:2.3%;width:86%;grid-template-columns:1fr;grid-template-rows:42% 1fr;gap:.7cqh;justify-items:center}
      .wake svg{width:60%}p{font-size:min(4.05cqw,2.55cqh);text-align:center;text-wrap:balance;max-width:33em;-webkit-line-clamp:3}
    }
    @container(min-aspect-ratio:1/1) and (max-aspect-ratio:1.08){
      .cast{height:56%;top:10%}
    }
  `)
  const e=api.el,s=api.svg,study=e('section',{class:'study','aria-label':brandName+' single fin guide'},root)
  const mast=e('div',{class:'mast'},study)
  signature(api,mast,brandName)
  const intro=e('div',{class:'intro'},study)
  e('h2',{},intro,'Single fin guide')
  const prompt=e('span',{},intro)
  const arrows=s('svg',{viewBox:'0 0 60 26','aria-hidden':true},prompt)
  s('path',{d:'M1 13H24L14 3M24 13L14 23M59 13H36L46 3M36 13L46 23',fill:'none',stroke:'currentColor','stroke-width':3},arrows)
  e('span',{},prompt,'Press fins to compare')
  const cast=e('div',{class:'cast'},study)
  const fins=api.part('resin-rakes',cast,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,text:brandName})
  const names=e('div',{class:'names',role:'group','aria-label':'Explore a turn'},study)
  const wake=e('div',{class:'wake'},study)
  const water=s('svg',{viewBox:'0 0 342 140','aria-hidden':true},wake)
  const report=e('p',{'aria-live':'polite'},wake)
  const tracks=[
    'M8 106C52 110 80 23 141 31S224 129 278 101Q306 89 329 48',
    'M8 32C111 143 205 149 329 32',
    'M8 113C85 100 186 112 202 63C214 13 130 14 150 62C172 111 247 83 329 29'
  ]
  const sea=['#e48163','#748288','#258f84']
  const trails=tracks.map((d,i)=>s('path',{d,fill:'none',stroke:sea[i],'stroke-width':2,'stroke-dasharray':'5 6',opacity:.46},water))
  const line=s('path',{fill:'none','stroke-width':4,'stroke-linecap':'round',pathLength:1},water)
  const board=s('g',{},water)
  s('path',{d:'M-24 -6C-13 -10 15 -10 23 0C15 10 -13 10 -24 6L-20 0Z',fill:p.paper,stroke:p.ink,'stroke-width':2.4},board)
  s('path',{d:'M-20 0H18M-14 -7V7M-9 -7V7',stroke:p.ink,'stroke-width':1.4},board)
  const data=tracks.map((_,i)=>Array.isArray(p.profiles?.[i])&&p.profiles[i].length>1?p.profiles[i]:meta.defaults.profiles[i])
  const color=[p.accent,p.ink,'#258f84']
  const buttons=data.map(([title],i)=>{
    const b=e('button',{type:'button'},names)
    b.style.setProperty('--fin',color[i])
    e('span',{},b,title)
    const curl=s('svg',{viewBox:'0 0 151 15',preserveAspectRatio:'none','aria-hidden':true},b)
    s('path',{d:'M1 6C42 -8 75 13 151 1C112 27 44 2 1 11Z'},curl)
    api.on(b,'click',()=>pick(i))
    api.on(b,'keydown',ev=>{
      if(!['ArrowLeft','ArrowRight'].includes(ev.key))return
      ev.preventDefault()
      const j=(i+(ev.key==='ArrowRight'?1:2))%3
      buttons[j].focus({preventScroll:true});pick(j)
    })
    return b
  })
  api.resize(()=>{
    const fraction=Math.min(1,cast.clientHeight*1136/(617*Math.max(1,cast.clientWidth)))
    buttons.forEach((b,i)=>b.style.left=(50+100*[-371,-42,342][i]/1136*fraction)+'%')
  })
  let length=0
  function trace(t){
    const l=length*t,a=line.getPointAtLength(l),b=line.getPointAtLength(Math.min(length,l+1)),c=line.getPointAtLength(Math.max(0,l-1))
    line.setAttribute('stroke-dasharray',t+' 1')
    board.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(b.y-c.y,b.x-c.x)*180/Math.PI+')')
  }
  function pick(index,init=false){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
    trails.forEach((path,i)=>path.setAttribute('visibility',i===index?'hidden':'visible'))
    line.setAttribute('d',tracks[index]);line.setAttribute('stroke',color[index])
    length=line.getTotalLength()
    report.textContent=data[index][1]
    if(init)trace(1)
    else{
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
      api.tween(p.duration*.73,t=>trace(t*t*(3-2*t)))
    }
  }
  pick(1,true)
  const seek=t=>{fins.seek(t);trace(t)}
  return {seek,play(){fins.play();api.tween(p.duration,trace)}}
}
