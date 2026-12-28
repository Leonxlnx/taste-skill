export const meta={
  id:'bankshot-pier-six',title:'Bankshot at Pier 6',kind:'layout',role:'feature',brand:'Bankshot',
  parts:['cotton-rim'],ratio:1.55,tags:['basketball','streetball','schedule','illustration'],
  use:'Post the running order for a free three-on-three day at the waterfront courts.',
  interaction:'Use the painted arrows to look up each time slot. Tap the ball to shoot, drag to slow the shot or step through the flight with the keyboard.',
  defaults:{brandName:'Bankshot',paper:'#2545bc',ink:'#171535',accent:'#ff602c',font:'Barlow Condensed, Impact, sans-serif',duration:1780,
    date:'Saturday 14 August',location:'Pier 6, Brooklyn',
    schedule:[['10 AM','Open runs','Come solo. We’ll make teams of three.'],['1 PM','Knockouts','First to eleven. Winners stay on.'],['4 PM','Finals','The last two teams play best of three.']]}
}

// Eight block letters cut to sit on the slant of the court.
function title(api,parent,brandName){
  const s=api.svg,svg=s('svg',{class:'bill',role:'img','aria-label':brandName,preserveAspectRatio:'none'},parent)
  if(brandName!==meta.brand){
    let last
    return single=>{
      if(single===last)return
      last=single
      const rows=single?[brandName]:nameParts(brandName,brandName.includes(' ')?0:6)
      const width=single?852:441
      svg.replaceChildren()
      svg.setAttribute('viewBox','0 0 '+width+' '+rows.length*165)
      rows.forEach((text,i)=>{
        const plane=s('g',{transform:'translate('+(width/2+13)+' '+i*164+') skewX(-11)'},svg)
        const size=Math.min(192,(single?2590:1440)/Math.max(1,text.length))
        for(const [fill,x,dy] of [['var(--ink)',4,13],['var(--accent)',2,7],['#fff9de',0,0]]){
          const face=s('text',{x,y:76+size*.35+dy,'font-size':size,'font-weight':900,'text-anchor':'middle',fill,lengthAdjust:'spacingAndGlyphs'},plane,text)
          face.style.textTransform='uppercase'
          const advance=face.getComputedTextLength?.()||Array.from(text).length*size*.54
          face.setAttribute('textLength',Math.min(width-47,advance))
        }
      })
    }
  }
  const letters=[
    'M0 0H76L94 18V58L82 72L96 86V132L78 150H0ZM34 29V59H55L60 54V34L55 29ZM34 89V121H56L62 115V94L57 89Z',
    'M-2 150L16 0H79L98 150H63L61 125H33L30 150ZM36 96H58L50 31H45Z',
    'M0 150V0H34L65 86L61 0H94V150H60L29 69L32 150Z',
    'M0 0H35V57L60 0H98L65 69L98 150H60L39 94L35 102V150H0Z',
    'M0 96H34V117L39 122H55L60 117V98L55 93L13 76L0 61V18L18 0H75L94 18V52H60V33L55 28H39L34 33V49L39 54L81 71L94 86V132L76 150H18L0 132Z',
    'M0 0H35V58H60V0H95V150H60V91H35V150H0Z',
    'M0 20L20 0H76L96 20V130L76 150H20L0 130ZM35 35V115L40 120H56L61 115V35L56 30H40Z',
    'M-2 0H97V33H65V150H30V33H-2Z'
  ]
  const rows=[0,1].map((row)=>{
    const g=s('g',{},svg)
    for(const [fill,dx,dy] of [['var(--ink)',4,13],['var(--accent)',2,7],['#fff9de',0,0]]){
      const plane=s('g',{transform:'translate('+dx+' '+dy+')','fill-rule':'evenodd',fill},g)
      for(let j=0;j<4;j++)s('path',{d:letters[row*4+j],transform:'translate('+(j*103)+' 0)'},plane)
    }
    return g
  })
  return single=>{
    svg.setAttribute('viewBox',single?'0 0 852 165':'0 0 441 330')
    rows[0].setAttribute('transform','translate(40 0) skewX(-11)')
    rows[1].setAttribute('transform',single?'translate(452 0) skewX(-11)':'translate(30 164) skewX(-11)')
  }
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
    .court,.paint{position:absolute;inset:0;width:100%;height:100%}
    .paint{pointer-events:none}
    .shot{position:absolute;left:34%;top:0;width:66%;height:82%}
    .bill{position:absolute;z-index:1;left:3.3%;top:6%;width:33.9%;height:41%;pointer-events:none;transform:rotate(-5deg);overflow:visible}
    .event{position:absolute;left:4.7%;top:51%;width:36%;color:#fff9de;font-size:min(2.42cqw,4.2cqh);font-weight:700;line-height:1.05;letter-spacing:-.02em;transform:rotate(-5deg);pointer-events:none}
    .event span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .event span:first-child{font-weight:850;letter-spacing:.021em;text-transform:uppercase}
    .order{position:absolute;inset:77% 4.8% 2.4%;display:flex;align-items:center;justify-content:space-between;gap:3.4cqw}
    button{display:grid;place-items:center;flex:none;padding:0;border:0;background:none;color:var(--ink);cursor:pointer;width:7.3cqw;height:100%;max-height:13cqh}
    button svg{width:100%;height:auto;transition:translate .2s ease-out;overflow:visible}
    button:first-child svg{transform:rotate(180deg)}
    button:first-child:is(:hover,:focus-visible) svg{translate:-.6cqw 0}
    button:last-child:is(:hover,:focus-visible) svg{translate:.6cqw 0}
    .slot{display:grid;grid-template-columns:23cqw auto;align-items:center;gap:3cqw;flex:1;min-width:0}
    .when{display:block;width:100%;height:10cqh;font-family:var(--font);font-style:italic;font-weight:900;fill:var(--ink);overflow:visible}
    .copy{min-width:0;letter-spacing:-.025em}
    .name{display:block;font-weight:900;font-size:min(4.5cqw,7.2cqh);line-height:.98;text-transform:uppercase;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .note{font:600 min(1.7cqw,2.95cqh)/1.16 'DM Sans',Arial,sans-serif;letter-spacing:-.028em;margin-top:.32em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    @container(aspect-ratio < 1 / 1){
      .shot{left:0;top:22%;height:55%;width:115%}
      .bill{top:5%;left:4.1%;width:90.7%;height:min(14.2cqh,22cqw);transform:rotate(-4deg)}
      .event{left:4%;width:92%;top:20.9%;font-size:min(4.4cqw,2.9cqh);transform:rotate(-4deg);display:flex;gap:.45em;justify-content:center;align-items:center}
      .event span+span:before{content:'·';margin-right:.45em}
      .order{inset:76.7% 3.8% 2%;gap:2cqw}
      button{width:11.2cqw;min-height:44px}
      .slot{display:flex;flex-direction:column;justify-content:center;gap:1cqh;text-align:center}
      .when{width:33cqw;height:5.7cqh}.name{font-size:min(8.7cqw,5.6cqh)}
      .note{font-size:min(4cqw,2.55cqh);margin-top:.34em;text-wrap:balance}
      .copy{width:100%}
    }
    @container(max-aspect-ratio:.6){.shot{width:108%}}
    @container(min-aspect-ratio:2/1){
      .bill{width:30%;left:5%}.event{left:6.5%}
    }
  `)
  const e=api.el,s=api.svg
  const scene=e('section',{class:'court','aria-label':brandName+' streetball schedule'},root)
  const paint=s('svg',{class:'paint','aria-hidden':true},scene)
  const floor=s('path',{fill:'#e5bfc4'},paint),line=s('path',{stroke:'#fff8e4',fill:'none'},paint)
  const logo=title(api,scene,brandName)
  const facts=e('div',{class:'event'},scene)
  e('span',{},facts,'Free 3×3 · '+p.date)
  e('span',{},facts,p.location)
  const box=e('div',{class:'shot'},scene)
  // The title and time slots occupy the empty sky and apron outside the moving shot.
  facts.style.zIndex=1
  const shot=api.part('cotton-rim',box,{paper:p.paper,ink:p.ink,accent:p.accent,text:brandName===meta.brand?'BANK':brandName.toUpperCase(),font:p.font,duration:p.duration})
  api.resize((w,h)=>{
    if(!w||!h)return
    logo(w<h)
    const bw=box.clientWidth,bh=box.clientHeight,a=bw/Math.max(1,bh)
    const units=a<1.1?751:Math.max(1000,a*696),left=a<1.1?185:500-units/2
    const scale=bw/units,ox=box.offsetLeft-left*scale,oy=box.offsetTop+bh/2-333*scale
    const point=(x,y)=>[ox+x*scale,oy+y*scale].join(' ')
    const x0=-Math.max(1200,w/Math.max(.001,scale)),x1=Math.max(2350,w/Math.max(.001,scale)+900)
    paint.setAttribute('viewBox','0 0 '+w+' '+h)
    floor.setAttribute('d','M'+point(x0,584-(x0+900)*71/3200)+' L'+point(x1,584-(x1+900)*71/3200)+' V'+(h+1)+' H'+(-w)+'Z')
    line.setAttribute('d','M'+point(x0,625-(x0+900)*91/3200)+' L'+point(x1,625-(x1+900)*91/3200))
    line.setAttribute('stroke-width',12*scale)
  })
  const order=e('div',{class:'order'},scene)
  const arrow=name=>{
    const b=e('button',{type:'button','aria-label':name},order)
    const glyph=s('svg',{viewBox:'0 0 120 76','aria-hidden':true},b)
    s('path',{fill:'currentColor',d:'M0 34L75 28L58 2L72 0L119 34L69 76L54 74L77 46L0 51L8 42Z'},glyph)
    return b
  }
  const previous=arrow('Previous time slot')
  const listing=e('div',{class:'slot','aria-live':'polite','aria-atomic':true},order)
  const stamp=s('svg',{class:'when',viewBox:'0 0 260 100',preserveAspectRatio:'none',role:'img'},listing)
  const time=s('text',{x:6,y:90,'font-size':126,textLength:240,lengthAdjust:'spacingAndGlyphs'},stamp)
  const copy=e('div',{class:'copy'},listing)
  const name=e('strong',{class:'name'},copy),note=e('div',{class:'note'},copy)
  const next=arrow('Next time slot')
  const entries=Array.isArray(p.schedule)?p.schedule.filter(row=>Array.isArray(row)&&row.length>=3):[]
  const data=entries.length>1?entries:meta.defaults.schedule
  let index=0
  function show(delta){
    index=(index+delta+data.length)%data.length
    const [label,game,detail]=data[index]
    time.textContent=label
    stamp.setAttribute('aria-label',label)
    name.textContent=game
    note.textContent=detail
    if(!delta)return
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    shot.play()
    api.tween(315,t=>{
      listing.style.translate=delta*3.1*(1-t)**3+'cqw 0'
      listing.style.opacity=.4+.6*t
    })
  }
  api.on(previous,'click',()=>show(-1))
  api.on(next,'click',()=>show(1))
  api.on(order,'keydown',ev=>{
    if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();show(ev.key==='ArrowLeft'?-1:1)}
  })
  show(0)
  function settle(){listing.style.translate='none';listing.style.opacity=1}
  return {seek(t){settle();shot.seek(t)},play(){settle();shot.play()}}
}
