export const meta={
  id:'bogenhaus-vitrine',title:'Bogenhaus in the windows',brand:'Bogenhaus',kind:'layout',role:'opening',
  ratio:1.55,parts:['plate-glass-walk'],tags:['graphic design','posters','arcade','perspective'],
  use:'Walk along six poster windows, then bring the printed sheet out of the street to see the design edge to edge.',
  interaction:'Drag the windows, tap the next one or use the arrow keys. Open the selected print for its full composition and studio note. Escape takes you back.',
  defaults:{
    brandName:'Bogenhaus',paper:'#101115',ink:'#fffcf4',accent:'#c9f8ac',font:'Archivo, Arial, sans-serif',
    images:['@prints/4','@prints/11','@prints/2','@prints/9','@prints/10','@prints/5'],
    works:[
      ['Fonderie','A mark for metal','A single loop of polished metal floats above the red ground. Its shadow gives the ring its weight.'],
      ['Light and substance','Material study','Three pieces of coloured acrylic make seven colours where they meet. Even the polished edges leave a trace on the page.'],
      ['Nazaré','Coastal edition','From a distance the surfers look like flecks of ink. Come closer and they give the swell its scale.'],
      ['Breaks','Music poster','The name leans into the drumsticks. A single stroke under the lettering carries the beat across the photograph.'],
      ['Herbaria','Botanical annual','We kept the fine stems and let the flower heads bleed into the edges of the sheet. Two inks carry the whole cover.'],
      ['Corvus','Listening guide','A wide margin of blue separates the thin white letters from the bird. The open beak breaks the silence.']
    ],duration:5100
  }
}

export function mount(root,p,api){
  const e=api.el,s=api.svg
  const brandName=String(p.brandName??'').trim()||meta.brand
  const works=meta.defaults.works.map((row,i)=>row.map((v,k)=>String(p.works?.[i]?.[k]||v)))
  const images=works.map((_,i)=>p.images?.length?p.images[i%p.images.length]:'')
  api.css(`
    .vitrine,.street,.details,.pavement{position:absolute;inset:0}
    .vitrine{isolation:isolate;overflow:hidden;background:var(--paper)}
    .street{overflow:hidden;user-select:none;transform-origin:39% 47%}
    .walk{position:absolute;left:0;top:-4.7%;width:100%;height:94%}
    .pavement{pointer-events:none;background:linear-gradient(to bottom,transparent 58%,color-mix(in srgb,var(--paper) 7%,transparent) 67%,var(--paper) 84%)}
    .signature{position:absolute;bottom:2.6%;left:3.5%;width:61%;height:min(13.45cqw,24cqh);fill:var(--ink);pointer-events:none}
    button{display:flex;align-items:center;justify-content:space-between;gap:1em;cursor:pointer;background:none;padding:0;text-align:left;border:0;min-height:44px}
    .open{position:absolute;right:4.15%;bottom:6.55%;width:27.5%;font-size:min(2.15cqw,3.8cqh)}
    .open span{min-width:0}
    .open strong{display:block;font-weight:625;font-size:1.51em;letter-spacing:-.061em;line-height:1.03;text-wrap:balance;overflow-wrap:anywhere}
    .open small{display:block;margin-top:.58em;font-size:max(14px,.72em);font-weight:490;letter-spacing:-.012em;color:var(--accent)}
    button svg{flex:none;width:1.9em;height:1.9em;fill:none;stroke:var(--accent);transition:transform .28s}
    button:hover svg,button:focus-visible svg{transform:translate(.1em,-.1em)}
    button:focus-visible{outline:2px solid var(--accent);outline-offset:6px}
    .details{background:var(--paper);overflow:hidden}
    .sheet{position:absolute;left:5%;top:5.5%;width:52%;height:89%;object-fit:contain;filter:drop-shadow(1.7cqmin 2.4cqmin 2.4cqmin #0006);transform-origin:50% 50%}
    .reading{position:absolute;left:62%;width:32%;top:11%;bottom:12%;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;gap:3.5cqh}
    .reading h2{margin:0;font:520 min(5.5cqw,9cqh)/.96 var(--font);letter-spacing:-.062em;text-wrap:balance;overflow-wrap:anywhere}
    .reading p{margin:0;font:440 clamp(15px,min(2cqw,3cqh),42px)/1.23 var(--font);letter-spacing:-.018em;text-wrap:pretty;overflow-wrap:anywhere}
    .back{margin-top:5cqh;font-size:clamp(15px,min(1.62cqw,3.4cqh),40px);font-weight:570;letter-spacing:-.018em;gap:.65em}
    .back:hover svg,.back:focus-visible svg{transform:translateX(-.2em)}
    .back svg{width:1.48em;height:1.48em}
    @container(max-aspect-ratio:6/5){
      .signature{height:14.5cqw;bottom:6%;width:58%}
      .open{bottom:8%;width:31%;font-size:2.5cqw}
      .reading{left:60%;width:35%}
    }
    @container(max-aspect-ratio:9/10){
      .walk{top:-3%;height:86%}
      .pavement{background:linear-gradient(to bottom,transparent 58%,color-mix(in srgb,var(--paper) 11%,transparent) 65%,var(--paper) 77%)}
      .signature{bottom:15%;height:min(24cqw,17cqh);left:5.2%;width:89.6%}
      .open{left:6.1%;bottom:3.6%;width:87.8%;font-size:min(5.2cqw,2.7cqh)}
      .open strong{font-size:1.36em}
      .open small{margin-top:.31em;font-size:max(14px,.8em)}
      .sheet{top:3.5%;height:56%;left:5%;width:90%}
      .reading{left:6%;width:88%;top:63%;bottom:3%;gap:1.8cqh;justify-content:flex-start}
      .reading h2{font-size:min(10.3cqw,5.1cqh);line-height:1}
      .reading p{font-size:max(14px,min(4.5cqw,2.45cqh));line-height:1.23}
      .back{margin-top:auto;font-size:max(15px,min(4.6cqw,2.42cqh))}
    }
    @container(max-height:500px) and (min-aspect-ratio:9/10){
      .reading{top:5%;bottom:4%;gap:2.5cqh}.back{margin-top:1.5cqh}
      .reading h2{font-size:min(5.1cqw,8cqh)}.reading p{font-size:max(12px,min(2.03cqw,3.7cqh))}
    }
  `)
  const scene=e('div',{class:'vitrine'},root)
  const street=e('div',{class:'street'},scene)
  const arcade=e('div',{class:'walk'},street)
  e('div',{class:'pavement'},street)
  const sign=s('svg',{class:'signature',viewBox:'0 0 1041 181',role:'img','aria-label':brandName+' graphic art studio',preserveAspectRatio:brandName===meta.brand?'none':'xMinYMid meet'},street)
  if(brandName===meta.brand){
    // The descender folds back under the round bowl of the g.
    const letters=[
      [0,'M0 0H67C100 0 116 11 116 35Q116 55 96 63Q122 68 122 95Q122 133 72 133H0ZM37 28V52H63Q79 52 79 40Q79 28 63 28ZM37 79V105H67Q84 105 84 92Q84 79 66 79Z'],
      [125,'M58 25C91 25 116 47 116 80S91 136 58 136S0 114 0 80S25 25 58 25ZM58 54C45 54 37 63 37 80S45 107 58 107S79 97 79 80S71 54 58 54Z'],
      [245,'M111 28V128C111 164 85 180 53 180Q17 180 0 161L20 139Q32 153 53 153Q76 153 76 129V120Q66 132 45 132C20 132 0 111 0 79S19 25 46 25Q66 25 77 40V28ZM57 54Q36 54 36 79Q36 104 57 104Q77 104 77 79Q77 54 57 54Z'],
      [361,'M111 91H36Q39 111 60 111Q73 111 80 101L109 112Q94 136 59 136Q0 136 0 81Q0 25 57 25Q112 25 112 83ZM36 70H77Q75 51 57 51Q39 51 36 70Z'],
      [478,'M0 28H35V43Q45 25 70 25Q109 25 109 68V133H73V76Q73 55 56 55Q36 55 36 78V133H0Z'],
      [595,'M0 0H36V42Q47 25 70 25Q109 25 109 68V133H73V76Q73 55 56 55Q36 55 36 78V133H0Z'],
      [710,'M5 60Q9 25 57 25Q107 25 107 67V111Q107 127 111 133H77L74 121Q61 136 37 136Q0 136 0 105Q0 78 35 73L59 69Q73 67 73 60Q73 49 56 49Q41 49 39 60ZM73 86Q69 89 53 91Q36 93 36 103Q36 113 49 113Q73 113 73 90Z'],
      [825,'M0 28H36V86Q36 107 53 107Q73 107 73 83V28H109V133H74V118Q64 136 39 136Q0 136 0 92Z'],
      [940,'M1 100H35Q37 113 53 113Q66 113 66 105Q66 98 46 95Q2 90 2 61Q2 25 50 25Q93 25 99 59H65Q63 48 50 48Q37 48 37 55Q37 62 57 65Q101 71 101 100Q101 136 52 136Q4 136 1 100Z']
    ]
    for(const [x,d] of letters)s('path',{d,transform:'translate('+x+' 0)','fill-rule':'evenodd'},sign)
  }else{
    const word=s('text',{'font-family':'var(--font)','font-size':100,'font-weight':820,'letter-spacing':-5},sign,brandName)
    function fit(){
      const {x,y,width,height}=word.getBBox()
      if(width>0&&height>0)sign.setAttribute('viewBox',[x-4,y,width+9,height].join(' '))
    }
    api.resize(fit)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const action=e('button',{class:'open',type:'button'},street)
  const words=e('span',{},action)
  const label=e('strong',{'aria-live':'polite'},words)
  e('small',{},words,'See the print')
  const arrow=(host,d)=>s('path',{d,'stroke-width':3.3},s('svg',{viewBox:'0 0 40 40','aria-hidden':true},host))
  arrow(action,'M4 36L35 5M6 5H35V34')
  const detail=e('div',{class:'details'},scene)
  const poster=e('img',{class:'sheet',draggable:false,alt:''},detail)
  const story=e('div',{class:'reading'},detail)
  const heading=e('h2',{},story),body=e('p',{},story)
  const back=e('button',{type:'button',class:'back'},story)
  arrow(back,'M38 20H4L19 5M4 20L19 35')
  e('span',{},back,'Back to the windows')
  let index=-1,progress=0,showing=false
  function select(i){
    if(i===index||!works[i])return
    index=i
    const [title,subtitle,note]=works[i]
    label.textContent=title
    poster.alt=title+' poster'
    if(images[i])poster.src=images[i]
    heading.textContent=subtitle
    body.textContent=note
    action.setAttribute('aria-label','See the '+title+' print')
  }
  select(0)
  const walk=api.part('plate-glass-walk',arcade,{images,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:Math.min(1400,p.duration*.235)})
  api.on(arcade,'select',ev=>select(ev.detail.index))
  const clamp=t=>Math.max(0,Math.min(1,t))
  const ease=t=>t*t*(3-2*t)
  function reveal(v){
    progress=v
    street.inert=v>.5
    detail.inert=v<=.5
    detail.style.visibility=v===0?'hidden':'visible'
    street.style.visibility=v===1?'hidden':'visible'
    const spread=ease(clamp(v*1.35)),read=ease(clamp((v-.38)/.62))
    street.style.transform='scale('+(1+.14*spread)+')'
    detail.style.backgroundColor='color-mix(in srgb,var(--paper) '+100*spread+'%,transparent)'
    poster.style.opacity=String(Math.min(1,v*3))
    poster.style.transform='perspective(180cqh) translate3d('+(1-spread)*12+'%,0,'+(1-spread)*(-29)+'cqh) rotateY('+(1-spread)*39+'deg)'
    story.style.opacity=String(read)
    story.style.transform='translateX('+(1-read)*18+'%)'
  }
  function show(open){
    walk.stop()
    const start=progress
    showing=open
    api.tween(Math.min(910,p.duration*.168),t=>{
      reveal(start+(Number(open)-start)*t)
      if(t===1)(open?back:action).focus({preventScroll:true})
    })
  }
  api.on(action,'click',()=>show(true))
  api.on(back,'click',()=>show(false))
  api.on(scene,'keydown',ev=>{if(ev.key==='Escape'&&(showing||progress>.5)){ev.preventDefault();show(false)}})
  for(const type of ['pointerdown','keydown'])api.on(arcade,type,()=>{api.stop();reveal(0);showing=false},true)
  function seek(t){
    walk.seek(clamp((t-.05)/.49))
    showing=t>.71
    reveal(clamp((t-.59)/.27))
  }
  reveal(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
