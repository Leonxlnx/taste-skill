export const meta={
  id:'egli-return-post',kind:'layout',brand:'Pension Egli',title:'A card from the lake',role:'ending',
  parts:['salt-postmark'],tags:['arrival','inn','postcard','rail','boat'],ratio:1.55,
  use:'Give guests a short arrival note and walking directions for the last few minutes of their journey.',
  interaction:'Choose the train or the steamer for directions. Turn the postcard over by dragging, tapping or using the left and right arrows.',
  defaults:{brandName:'Pension Egli',paper:'#fff8e4',ink:'#103d40',accent:'#ffdb83',font:'Newsreader, Georgia, serif',duration:1210,
    images:['@alpine/0','@alpine/3','@garden/2'],text:'Bis bald!',heading:'The walk to Egli',
    address:'Pension Egli\nBy the blue boathouse',
    routes:[
      {label:'By train',time:'8 min on foot',directions:'Take the station exit facing the lake. Walk past the jetty to the blue boathouse. We can meet your train with our luggage cart.',
       shortLetter:'Tell us your train time. We’ll bring the cart.',letter:'Let us know which train you’re on. We can meet you on the platform with the little luggage cart.'},
      {label:'By boat',time:'3 min on foot',directions:'Turn right at the end of the jetty. Take the steps behind the blue boathouse. Early arrivals can leave bags in the hall.',
       shortLetter:'Early boat? Leave your bags in the hall.',letter:'Arriving before three? Leave your bags in the hall and borrow a towel from the peg by the door.'}
    ]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,svg,on}=api
  const renamed=brandName!==meta.brand
  const autoHeading=renamed&&p.heading===meta.defaults.heading
  const autoAddress=renamed&&p.address===meta.defaults.address
  const headingText=autoHeading?'The walk to '+brandName:p.heading
  const address=autoAddress?brandName+meta.defaults.address.slice(meta.brand.length):String(p.address)
  const words=brandName.toUpperCase().split(/\s+/)
  const initials=Array.from(brandName.toUpperCase().match(/[\p{L}\p{N}]+/gu)||[brandName],w=>Array.from(w)[0]).slice(0,2).join('')
  const town=words[0].length<=12?words[0]:initials
  const tail=words.slice(1).join(' ')
  const stamp=tail&&tail.length<=12?tail:'POST'
  const routes=meta.defaults.routes.map((r,i)=>({...r,...p.routes?.[i]}))
  api.css(`
    .arrival{position:absolute;inset:0;background:var(--ink);color:var(--paper);text-align:center;isolation:isolate}
    .heading{position:absolute;z-index:1;pointer-events:none;margin:0;top:10%;left:5%;width:90%;transform:translateY(-46%);
      font:420 min(5.1cqw,7.9cqh)/1.07 var(--font);letter-spacing:-.061em;overflow:hidden;
      white-space:nowrap;text-overflow:ellipsis;padding:.12em 0}
    .postcard{position:absolute;clip-path:inset(3px);width:min(64cqw,105cqh);height:min(48cqw,71cqh);inset:0 0 2%;margin:auto;container-type:size}
    .print,.turn{position:absolute;inset:0;width:100%;height:100%}
    .turn{background:none;border:0;padding:0;cursor:grab;touch-action:pan-y;user-select:none;text-align:left}
    .turn:active{cursor:grabbing}
    .turn:focus-visible{outline-offset:-7px}
    .letter{position:absolute;inset:0;margin:auto;width:min(92cqw,136cqh);height:min(61.333cqw,90.667cqh);
      container-type:size;color:var(--ink);background:var(--paper);box-shadow:0 3px 8px #082a2d70;pointer-events:none}
    .short-note{position:absolute;left:6.4%;top:10%;width:63%;font:460 5.85cqw/1.12 var(--font);letter-spacing:-.03em;
      display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;text-wrap:pretty;overflow-wrap:anywhere}
    .sign-off{position:absolute;left:6.4%;top:44%;font:italic 510 5.6cqw/1.15 var(--font);color:#943529}
    .short-address{position:absolute;bottom:8%;left:6.4%;right:6.4%;font:520 4.65cqw/1.6 "DM Sans",Arial,sans-serif;
      letter-spacing:-.017em;white-space:pre-line;background:repeating-linear-gradient(transparent 0 calc(1.6em - 1px),color-mix(in srgb,var(--ink) 25%,transparent) 0 1.6em);
      max-height:3.2em;overflow:hidden;overflow-wrap:anywhere}
    .frank{position:absolute;width:27%;top:9%;right:4%;height:auto;color:#943529}
    .perch{position:absolute;width:16%;bottom:22%;right:7%;height:auto;color:var(--ink)}
    .way{position:absolute;top:49%;width:18.8cqw;transform:translateY(-50%);cursor:pointer;touch-action:manipulation;
      color:inherit;background:transparent;padding:.65em 0;display:grid;justify-items:center;place-content:center;
      border:0;font:430 min(2.94cqw,4.8cqh)/1.1 var(--font);letter-spacing:-.047em;transition:color .35s}
    .way[aria-pressed=true]{color:var(--accent)}
    .way:hover{color:var(--accent)}
    .way svg{display:block;width:min(15.7cqw,25cqh);height:auto;margin:0 auto .65em;overflow:visible}
    .way .etching{transition:transform .65s cubic-bezier(.15,.83,.3,1)}
    .way:is(:focus-visible,:hover) .etching{transform:translateX(var(--nudge))}
    .rail{left:2.4%;--nudge:5px}
    .boat{right:2.4%;--nudge:-5px}
    .length{display:block;margin-top:.45em;font:450 clamp(12px,min(1.19cqw,2.1cqh),22px)/1.3 "DM Sans",Arial,sans-serif;letter-spacing:-.012em}
    .directions{position:absolute;margin:0;top:89%;left:50%;width:min(65cqw,37em);transform:translate(-50%,-50%);
      font:425 min(1.55cqw,2.65cqh)/1.43 "DM Sans",Arial,sans-serif;letter-spacing:-.02em;text-wrap:balance;
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    @container(max-aspect-ratio:1/1){
      .heading{top:7.8%;font-size:min(10.3cqw,6.35cqh)}
      .postcard{width:100%;height:min(73cqw,43cqh);bottom:35.4%}
      .way{top:64%;width:42%;padding:0;font-size:min(7.5cqw,4.15cqh)}
      .way svg{width:min(32cqw,18cqh);margin-bottom:1.25cqh}
      .rail{left:6.5%}
      .boat{right:6.5%}
      .length{margin-top:.7cqh;font-size:clamp(12px,min(3.55cqw,1.9cqh),17px)}
      .directions{top:87%;width:min(85cqw,30em);font-size:min(4.05cqw,2.22cqh);line-height:1.45;-webkit-line-clamp:5}
    }
    @container(max-aspect-ratio:3/5){
      .postcard{height:min(79cqw,42cqh);bottom:38%}
      .way{top:62%}
      .way svg{width:min(34cqw,19.5cqh)}
      .directions{top:86%;font-size:min(4.36cqw,2.22cqh)}
    }
    @container(max-height:500px){
      .length{font-size:min(2.1cqw,2.95cqh)}
      .directions{font-size:min(2cqw,3.55cqh)}
      .postcard{height:68cqh}
    }
    @container(max-height:500px) and (max-aspect-ratio:1/1){
      .postcard{height:41cqh}
      .length{font-size:2.6cqh}
      .directions{font-size:2.65cqh;top:88%}
      .way{top:64%}
    }
  `)
  const stage=el('section',{class:'arrival','aria-label':'Arriving at '+brandName},root)
  const heading=el('h2',{class:'heading'},stage,headingText)
  const desk=el('div',{class:'postcard'},stage)
  const mountPoint=el('div',{class:'print'},desk)
  const path=(g,d,attr={})=>svg('path',{d,...attr},g)
  const circle=(g,x,y,r,attr={})=>svg('circle',{cx:x,cy:y,r,...attr},g)
  const fine={'stroke-width':1.3}
  const lit={fill:'currentColor',stroke:'none'}
  const dark={fill:'var(--ink)'}
  const engraving=(parent)=>{
    const canvas=svg('svg',{viewBox:'0 0 220 132',fill:'none',stroke:'currentColor','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},parent)
    const plate=svg('g',{class:'etching'},canvas)
    return {canvas,plate}
  }
  function train(parent){
    const {canvas,plate:g}=engraving(parent)
    path(canvas,'M3 112H216M14 117H149M159 117H198M20 22H191',fine)
    path(g,'M93 42L110 32L94 23H125L116 32L135 42M82 42H147M80 46V42H151V46')
    path(g,'M14 94L10 87V56Q12 48 30 47H163Q184 47 189 54L204 84L201 96H14Z',dark)
    path(g,'M13 54H185M12 80H202M16 87H188M176 57H187L196 75H177ZM169 58V95M33 57V95')
    for(let i=0;i<5;i++){
      const x=40+i*22
      svg('rect',{x,y:59,width:16,height:15,rx:1.25,...lit},g)
      path(g,'M'+(x+2)+' 71L'+(x+10)+' 61',{stroke:'var(--ink)','stroke-width':1.25})
    }
    path(g,'M18 61H27V74H18ZM151 61H161V74H151ZM147 57V94M30 90V61',fine)
    path(g,'M158 82V92M153 87H163',{'stroke-width':3.3})
    for(const x of [36,56,151,171]){
      circle(g,x,103,7,dark)
      circle(g,x,103,2.5,lit)
    }
    path(g,'M28 103H65M143 103H179M70 97V103H122V97M126 99H139M19 97L12 107H27M185 97L201 108H185M202 90H211V87M12 91H5',fine)
    circle(g,195,87,3.8,lit)
    for(let x=45;x<140;x+=5)path(g,'M'+x+' 91l2 -2',fine)
  }
  function boat(parent){
    const {canvas,plate:g}=engraving(parent)
    path(canvas,'M0 112q8 -5 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0M26 119q8 -4 16 0t16 0t16 0M116 119q8 -4 16 0t16 0t16 0t16 0',fine)
    path(g,'M51 76V18M51 20L73 26L51 31M52 32L13 80M53 32L99 80M185 81V39M186 39H209L199 45L207 53H186',fine)
    path(g,'M112 48L107 18H124L130 49ZM106 18H126M110 31H126M111 35H127',lit)
    path(g,'M111 27H126M111 34H126',{stroke:'var(--ink)','stroke-width':2.2})
    path(g,'M51 63V49Q56 45 63 45H86V62M47 48H91M88 51H177V63H60M58 48V61M69 48V61M80 48V61',dark)
    path(g,'M30 80V63H189V80ZM25 63H194M139 50L175 37L183 50',dark)
    for(let x=37;x<=180;x+=13)svg('rect',{x,y:67,width:7,height:9,rx:1,...lit},g)
    path(g,'M7 79Q86 85 210 79Q201 102 178 107L39 108Q24 103 7 79Z',dark)
    path(g,'M14 86Q104 90 205 84M30 100H191',fine)
    for(let x=42;x<=181;x+=15)circle(g,x,94,2,lit)
    circle(g,112,92,16,dark)
    circle(g,112,92,10,fine)
    for(let i=0;i<4;i++)path(g,'M112 81V103',{...fine,transform:'rotate('+(i*45)+' 112 92)'})
    path(g,'M117 13Q126 6 139 11T165 9M138 17Q149 21 158 16',fine)
  }
  let index=0
  function letter(){
    return{paper:p.paper,ink:p.ink,accent:'#a33827',font:p.font,duration:p.duration,
      images:p.images?.length?[p.images[index%p.images.length],p.images[2%p.images.length]]:[],
      text:String(p.text),note:String(routes[index].letter),signature:'Mara & Urs',recipient:address,town,date:stamp}
  }
  // The wide card has room for a divided back. On small prints the note
  // goes above the address and lies flat once it has turned over.
  const card=api.part('salt-postmark',mountPoint,letter())
  const turn=el('button',{class:'turn',type:'button',hidden:true},desk)
  const paper=el('span',{class:'letter','aria-hidden':true},turn)
  const message=el('span',{class:'short-note'},paper)
  el('span',{class:'sign-off'},paper,'Mara & Urs')
  const recipient=el('span',{class:'short-address'},paper,address)
  const frank=svg('svg',{class:'frank',viewBox:'0 0 92 83',fill:'none',stroke:'currentColor','stroke-width':1.45},paper)
  for(const r of [33,37])circle(frank,51,39,r)
  svg('text',{x:51,y:45,'font-size':30,'font-weight':540,'letter-spacing':-1.6,'text-anchor':'middle',stroke:'none',fill:'currentColor'},frank,initials)
  for(let i=0;i<3;i++)path(frank,'M0 '+(50+i*5)+'q8 -5 16 0t16 0t16 0t16 0')
  const fish=svg('svg',{class:'perch',viewBox:'0 0 128 54',fill:'currentColor'},paper)
  path(fish,'M2 32Q13 24 11 7Q28 10 38 22Q49 21 62 14L60 5L67 8L72 2L76 9L83 3L89 11Q111 10 126 27L119 29L125 32Q112 41 93 43L84 52L77 43Q62 42 46 32Q28 26 16 42L11 37ZM102 18Q95 27 99 37Q100 29 106 21ZM112 22a3.1 3.1 0 1 0 .1 .1ZM84 16L84 32L90 17ZM69 17L72 30L76 16ZM55 21L61 29L61 20Z',{'fill-rule':'evenodd'})
  let compact=false,position=0,back=false,drag,moved=false
  function describe(){
    message.textContent=routes[index].shortLetter||routes[index].letter
    turn.setAttribute('aria-pressed',String(back))
    turn.setAttribute('aria-label',back?[message.textContent,'Mara & Urs.',address.replace(/\n/g,', ')+'.','Turn to the photograph.'].join(' '):p.text+' Turn the postcard over to read.')
  }
  function draw(t){
    position=t
    // Match the fold of the photograph until it reaches the narrow edge.
    const phase=t+.125*Math.sin(Math.PI*t)
    const rear=phase>=.5
    if(rear!==back){back=rear;describe()}
    mountPoint.style.visibility=compact&&back?'hidden':'visible'
    paper.hidden=!back
    paper.style.transform=back&&t<1?'perspective(950px) rotateY('+(180*(1-phase))+'deg)':'none'
    if(!compact||!back)card.seek(t)
  }
  function flip(goal){
    const from=position
    api.tween(p.duration*Math.abs(goal-from),t=>draw(from+(goal-from)*t*t*(3-2*t)))
  }
  function play(){if(compact)flip(back?0:1);else card.play()}
  describe()
  function fitName(){
    if(autoHeading){
      heading.style.fontSize=''
      if(heading.clientWidth&&heading.scrollWidth>heading.clientWidth){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(heading).fontSize)
        heading.style.fontSize=size*.975*heading.clientWidth/heading.scrollWidth+'px'
      }
    }
    if(autoAddress){
      // Leave space for the perch at the end of the first ruled line.
      const probe=el('canvas').getContext('2d')
      probe.font='520 100px "DM Sans",Arial,sans-serif'
      const nameWidth=probe.measureText(brandName).width
      recipient.style.fontSize=Math.min(4.65,6750/Math.max(1,nameWidth))+'cqw'
    }
  }
  if(renamed)root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  api.resize(()=>{
    fitName()
    const small=Math.min(desk.clientWidth*.84,desk.clientHeight*1.29)<545
    if(compact===small)return
    compact=small;turn.hidden=!compact;mountPoint.inert=compact
    drag=null;moved=false
    draw(position)
  })
  on(turn,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();moved=false
    drag={id:e.pointerId,x:e.clientX,from:position,back}
    turn.setPointerCapture(e.pointerId)
  })
  on(turn,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=Math.abs(e.clientX-drag.x)
    if(dx<5&&!moved)return
    moved=true
    draw(Math.max(0,Math.min(1,drag.from+(drag.back?-1:1)*dx/Math.max(1,turn.clientWidth*.52))))
  })
  function settle(e){
    if(e.pointerId!==drag?.id)return
    const cancel=e.type==='pointercancel'
    const goal=cancel?drag.back:back
    drag=null
    if(moved||cancel)flip(Number(goal))
  }
  on(turn,'pointerup',settle)
  on(turn,'pointercancel',settle)
  on(turn,'click',e=>{if(!moved||!e.detail)play();moved=false})
  on(turn,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();flip(e.key==='ArrowLeft'?0:1)
    }
  })
  const choices=routes.map((r,i)=>{
    const b=el('button',{class:'way '+(i?'boat':'rail'),type:'button','aria-pressed':String(i===0)},stage)
    ;(i?boat:train)(b)
    el('span',{},b,r.label)
    el('span',{class:'length'},b,r.time)
    on(b,'click',()=>choose(i))
    on(b,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault();choices[1-i].focus();choose(1-i)
    })
    return b
  })
  const directions=el('p',{class:'directions','aria-live':'polite','aria-atomic':'true'},stage,routes[0].directions)
  function choose(i){
    if(i===index){play();return}
    index=i
    choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    directions.textContent=routes[i].directions
    card.update(letter())
    describe();draw(0);play()
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  return{seek:draw,play}
}
