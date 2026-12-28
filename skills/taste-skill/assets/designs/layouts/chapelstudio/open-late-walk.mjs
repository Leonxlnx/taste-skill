export const meta={
  id:'open-late-walk',title:'Open Late',brand:'Open Late',kind:'layout',role:'guide',
  tags:['placemaking','illustration','walking map','street festival'],parts:['ragshop-ramble'],
  use:'A foldout programme for an evening of open studios along the canal. The cat keeps the time for each stop.',
  interaction:'Pick a studio sign, move the walker or press the illustrated cover to visit the next event. Left and Right follow the route.',
  ratio:1.55,
  defaults:{
    brandName:'Open Late',
    paper:'#fffefa',ink:'#13141e',accent:'#fa4c85',font:'"Barlow Condensed", Impact, sans-serif',
    green:'#96d8b8',blue:'#3949cd',yellow:'#e1f65b',images:['@city/0'],duration:8700,
    streets:['Oriole Road','West Canal','Ribbon Lane'],
    events:[
      {name:'Daybreak',caption:'Coffee and a pottery sale',hour:6,x:120,y:438,sign:'cup'},
      {name:'Soft Spine',caption:'Bind a pocket notebook',hour:7,x:320,y:202,via:[[222,399],[192,293],[304,247]],sign:'book'},
      {name:'Cut Room',caption:'Patchwork from offcuts',hour:8,x:545,y:425,via:[[408,169],[450,307],[515,284]],sign:'shears'},
      {name:'Bloom',caption:'Make a paper flower',hour:9,x:769,y:178,via:[[681,378],[615,226]],sign:'flower'},
      {name:'Wax Works',caption:'A listening party by the water',hour:10,x:972,y:376,via:[[823,319],[930,280]],sign:'record'}
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .walk{position:absolute;inset:0;isolation:isolate;background:var(--blue)}
    .underpass{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;mix-blend-mode:luminosity;opacity:.38;filter:contrast(1.3)}
    .sheet{position:absolute;left:50%;top:50%;width:min(88cqw,153cqh);height:min(43cqw,76cqh);transform:translate(-50%,-50%) rotate(-3deg);filter:drop-shadow(.8cqw 2.2cqh 1.45cqw #06092a61) drop-shadow(.11cqw .19cqh .12cqw #06062151)}
    .district{position:absolute;inset:0 0 0 26%;background:var(--paper)}
    .folds{position:absolute;inset:0 0 0 26%;pointer-events:none;mix-blend-mode:multiply;
      background:linear-gradient(90deg,#090f364a,#121b3710 4%,transparent 14%,#14213b08 31%,#1c204818 33.25%,#fff 33.4%,#fff 37%,#fff 55%,#05143a17 66.5%,#030f3e32 66.66%,#151f410f 67.6%,transparent 90%)}
    .folds::after{content:'';position:absolute;inset:0;background:linear-gradient(177deg,#ffffff33,transparent 58%,#07081214)}
    .cover{position:absolute;inset:0 auto 0 0;display:block;width:26.15%;height:100%;padding:0;cursor:pointer;border:none;background:linear-gradient(88deg,transparent 85%,#00041719),var(--yellow);transform-origin:100% 50%;transform:skewY(5deg);touch-action:manipulation}
    .cover:focus-visible{outline:3px solid var(--paper);outline-offset:-5px}
    .title{position:absolute;width:89%;height:42%;top:5%;left:5.7%;overflow:visible}
    .cat{position:absolute;left:2%;top:49%;width:96%;height:38%;overflow:visible}
    .cat .tip{transform-origin:51px 90px;transition:transform .36s}
    .cover:hover .tip{transform:rotate(-11deg)}
    .next{position:absolute;bottom:3.3%;left:0;right:0;font:750 min(1.78cqw,3.2cqh)/1 "DM Sans",Arial,sans-serif;letter-spacing:-.05em;display:flex;align-items:center;justify-content:center;gap:.65em}
    .next svg{width:2.1em;transition:transform .32s cubic-bezier(.15,.83,.3,1)}
    .cover:hover .next svg{transform:translateX(.32em)}
    @container(max-aspect-ratio:1.07){
      .sheet{top:51%;transform:translate(-50%,-50%) rotate(-2.2deg);width:min(91cqw,89cqh);height:min(144cqw,84cqh)}
      .cover{inset:0 0 auto;width:100%;height:35.1%;transform-origin:50% 100%;transform:skewX(3.2deg);background:linear-gradient(0deg,#06042f20,transparent 11%),var(--yellow)}
      .district,.folds{inset:35% 0 0}
      .title{left:4.7%;top:7%;width:40%;height:85%}
      .cat{left:47%;width:49%;top:3%;height:69%}
      .next{left:45%;bottom:8%;font-size:min(4.7cqw,3.2cqh);gap:.5em}
      .next svg{width:1.7em}
    }
    @container(max-aspect-ratio:.6){
      .sheet{height:min(162cqw,83cqh);width:90cqw}
    }
  `)
  const walk=api.el('div',{class:'walk'},root)
  for(const key of ['blue','yellow'])walk.style.setProperty('--'+key,p[key])
  if(p.images?.[0])api.el('img',{class:'underpass',src:p.images[0],alt:'',draggable:'false'},walk)
  const sheet=api.el('div',{class:'sheet'},walk)
  const district=api.el('div',{class:'district'},sheet)
  api.el('div',{class:'folds','aria-hidden':'true'},sheet)
  const cover=api.el('button',{class:'cover',type:'button'},sheet)
  const print=api.svg('svg',{class:'title',viewBox:'0 0 228 194',preserveAspectRatio:'none',fill:'currentColor','fill-rule':'evenodd',role:'img','aria-label':brandName},cover)
  // Two lines of ink cut with the same knife as the street signs.
  if(brandName===meta.brand)api.svg('path',{d:`M0 24Q0 2 28 1Q57 0 56 24L57 70Q56 92 30 94Q1 95 1 71ZM23 24L24 72Q24 78 30 78Q35 78 35 71L34 23Q34 17 28 17Q23 17 23 24
     M62 4L91 2Q117 2 117 21V42Q117 62 96 62H86L87 92H64ZM85 19L86 46H90Q95 45 95 39V25Q95 18 89 19Z
     M121 4L167 2L167 21H144L144 35H163V54L144 55L145 73L168 72L169 91L122 92Z
     M171 2H192L208 44L207 3L226 1L228 91L207 92L191 50L192 92L173 93Z
     M3 101L28 100L29 171H54L52 192L4 193Z
     M56 192L66 100L103 98L119 190L93 192L91 175L80 176L80 192ZM80 157L89 156L84 119Z
     M111 99L169 97L170 119L154 120L156 191L130 192L128 120H111Z
     M174 99L225 98L226 118L199 119V133L221 132V152L199 153V171L227 170L228 191L175 192Z`},print)
  else{
    // Keep word boundaries on the folded cover. A long programme name can take a third line.
    const words=brandName.toUpperCase().split(/\s+/)
    const lines=Math.min(words.length,brandName.length>16?3:2)
    const block=api.svg('g',{'text-anchor':'middle','font-size':100,'font-weight':900,'letter-spacing':'-.033em'},print)
    let longest=1
    for(let n=lines;n>0;n--){
      const target=words.join(' ').length/n
      let row=words.shift()
      while(words.length>=n&&(n===1||row.length+(words[0].length+1)/2<target))row+=' '+words.shift()
      longest=Math.max(longest,row.length)
      api.svg('text',{x:0,y:(lines-n)*81},block,row)
    }
    print.setAttribute('preserveAspectRatio','xMidYMid meet')
    const width=longest*54
    print.setAttribute('viewBox',[-width/2,-82,width,100+81*(lines-1)].join(' '))
    function fit(){
      if(api.signal.aborted)return
      const b=block.getBBox?.()
      if(b?.width&&b.height)print.setAttribute('viewBox',[b.x-2,b.y-1,b.width+4,b.height+2].join(' '))
    }
    api.resize(fit)
    print.ownerDocument?.fonts?.ready?.then(fit)
  }
  const cat=api.svg('svg',{class:'cat',viewBox:'0 0 278 201','aria-hidden':'true',fill:'currentColor'},cover)
  const cut=(d,fill='currentColor',attrs={},g=cat)=>api.svg('path',{d,fill,...attrs},g)
  cut('M102 91C65 105 53 89 49 67C46 49 70 27 52 13C31 -3 1 15 7 28C12 39 29 20 35 30C40 43 12 60 28 94Q47 128 104 117Z','currentColor',{class:'tip'})
  cut('M65 107Q76 40 158 50L198 61L227 84L217 111L267 147L253 168L208 131L189 132L190 179L211 181L211 193L166 193L162 138L119 144L92 179L111 181L109 194H65L70 174L91 144L72 142L35 170L20 157L54 124Z')
  cut('M171 7L197 30L228 26L248 0L255 55L265 62L247 85L208 89L178 74Z')
  for(const [x,y] of [[199,48],[233,44]]){
    api.svg('ellipse',{cx:x,cy:y,rx:11,ry:9,fill:p.paper},cat)
    api.svg('ellipse',{cx:x+4,cy:y,rx:2.5,ry:8},cat)
  }
  cut('M214 59L225 57L220 64Z',p.accent)
  cut('M182 60L155 54M178 66L151 66M246 54L274 45M247 61L277 59','none',{stroke:p.ink,'stroke-width':3})
  const clock=api.svg('g',{transform:'translate(133 99)'},cat)
  api.svg('circle',{r:44,fill:p.paper},clock)
  for(let i=0;i<12;i++)cut('M-1.6 -40H1.5V-34H-1.6Z','currentColor',{transform:'rotate('+i*30+')'},clock)
  cut('M-2.6 0L-1.7 -32H1.6L2.6 0Z','currentColor',{},clock)
  const hand=cut('M-4 3L-2 -26H3L4 3Z',p.accent,{},clock)
  api.svg('circle',{r:4},clock)
  const next=api.el('div',{class:'next'},cover)
  const hint=api.el('span',{},next,'Walk on')
  const arrow=api.svg('svg',{viewBox:'0 0 52 24','aria-hidden':'true'},next)
  api.svg('path',{d:'M0 10L38 9L32 1L39 0L52 12L38 24L32 23L38 15L1 16Z',fill:'currentColor'},arrow)
  const events=(Array.isArray(p.events)&&p.events.length?p.events:meta.defaults.events).slice(0,14)
  const points=events.map((event,i)=>{
    const data={...meta.defaults.events[i%5],...event}
    const hour=Number.isFinite(+data.hour)?+data.hour:6+i
    return {...data,hour,caption:hour+' pm · '+data.caption}
  })
  // Express each stop as a distance along the printed path, then undo the child's cosine easing.
  let distance=0,last
  const bounded=(a,b,x)=>Math.min(b,Math.max(a,+x||0))
  function add(x,y){if(last)distance+=Math.hypot(x-last[0],y-last[1]);last=[x,y]}
  const marks=points.map((s,i)=>{
    if(i&&Array.isArray(s.via))for(const v of s.via.slice(0,30))add(bounded(0,1100,v?.[0]),bounded(0,550,v?.[1]))
    add(bounded(55,1045,s.x),bounded(130,496,s.y))
    return distance
  })
  const at=i=>Math.acos(1-2*marks[i]/(distance||1))/Math.PI
  let active=0,position=0,driving=false
  const town=api.part('ragshop-ramble',district,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,green:p.green,yellow:p.yellow,blue:p.blue,
    points,streets:p.streets,initial:0,duration:p.duration
  })
  function render(i){
    active=i
    hand.setAttribute('transform','rotate('+(points[i].hour*30)+')')
    hint.textContent=i===points.length-1?'Walk back':'Walk on'
    cover.setAttribute('aria-label',brandName+'. '+hint.textContent+' to '+points[(i+1)%points.length].name)
  }
  render(0)
  if(points.length===1){cover.disabled=true;next.hidden=true;next.style.display='none';cover.style.cursor='auto'}
  api.on(district,'select',e=>{
    if(!points[e.detail?.index])return
    render(e.detail.index)
    if(!driving)position=at(active)
  })
  for(const type of ['pointerdown','keydown'])api.on(district,type,()=>api.stop())
  function seek(t){driving=true;position=t;town.seek(t);driving=false}
  api.on(cover,'click',()=>{
    const from=position,to=at((active+1)%points.length)
    api.tween(570+Math.abs(to-from)*1470,t=>seek(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
