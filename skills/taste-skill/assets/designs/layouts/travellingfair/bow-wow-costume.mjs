export const meta={
  id:'bow-wow-costume',title:'Costumes from the scrap box',brand:'Bow Wow!',kind:'layout',role:'chooser',
  parts:['parade-beasts'],ratio:1.55,tags:['paper craft','costume','workshop','family fair'],
  use:'Invent a parade character, then take its three-piece materials list to the Bow Wharf costume tent.',
  interaction:'Tap or swipe any part of the figure to trade pieces. Up and Down choose a row, Left and Right swap it. Read the updated list below the book.',
  defaults:{
    brandName:'Bow Wow!',
    paper:'#ffc4d8',ink:'#241933',accent:'#eb392f',font:'Fraunces, Georgia, serif',
    mat:'#27309c',gold:'#ffe268',stock:'#fffbe5',blue:'#2947bb',
    session:'Bow Wow! costume tent, 1 pm',prompt:'Tap a line to swap it.',
    masks:['a paper beak','two felt ears','a whisker mask'],
    cloth:['striped cloth','flower patches','checked cotton'],
    trim:['four wheels','blue boot covers','two paper poles'],duration:3200
  }
}

// The wharf terrier. All coordinates are local to its 160 by 112 paper cutout.
function terrier(api,holder,dark,spot,stock){
  const cut=(d,fill=dark,g=holder)=>api.svg('path',{d,fill},g)
  cut('M28 66L30 5L70 36L102 34L117 55L149 48Q160 81 125 86L94 90L82 107L26 86Z')
  const ear=api.svg('g',{},holder)
  cut('M51 46L7 9Q56 -1 76 41Z',spot,ear)
  cut('M65 42L24 15L54 43Z',dark,ear)
  cut('M101 67Q127 66 138 55L152 59Q157 86 119 83L91 79Z',stock)
  cut('M146 46Q162 39 157 56L151 64L137 53Z')
  cut('M91 72Q113 78 131 70Q121 80 96 78Z')
  cut('M109 77L125 75Q129 92 116 96Q106 98 109 77Z',spot)
  cut('M80 53Q77 43 90 44Q101 49 93 58Q84 65 80 53Z',stock)
  api.svg('circle',{cx:91,cy:51,r:4.7,fill:dark},holder)
  cut('M17 76L95 99L81 112L18 91L0 108L5 82L0 65Z',spot)
  cut('M36 88L41 95L46 90L39 84Z M58 94L61 102L68 98L62 91Z',stock)
  return ear
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {paper,ink,accent,stock,mat,gold}=p
  for(const key of ['stock','mat','gold'])root.style.setProperty('--'+key,p[key])
  api.css(`
    .desk{position:absolute;inset:0;isolation:isolate;background-color:var(--mat);
      background-image:linear-gradient(to right,#ffffff10 .13cqmin,transparent .13cqmin),
        linear-gradient(to bottom,#ffffff10 .13cqmin,transparent .13cqmin);
      background-size:5.2cqmin 5.2cqmin}
    .book{position:absolute;left:50%;top:46%;width:min(78cqw,99cqh);aspect-ratio:1000/742;
      transform:translate(-50%,-50%) rotate(2.2deg);isolation:isolate;
      box-shadow:.8cqmin 1.4cqmin 1.4cqmin #120f583b}
    .book:before,.book:after{content:'';position:absolute;inset:-1.6%;background:var(--stock);z-index:-1;
      transform:rotate(-1.3deg) translate(.1%,1%);box-shadow:.1cqmin .4cqmin 0 #11103c55}
    .book:after{inset:-1.4%;transform:none;background:var(--paper)}
    .figure,.binding{position:absolute;inset:0;width:100%;height:100%}
    .binding{pointer-events:none;overflow:visible}
    .tape{position:absolute;top:3.4%;left:5.2%;text-align:center;transform:rotate(-6.5deg);
      line-height:1.11;font:710 min(2.05cqw,3.8cqh)/1.13 'DM Sans',system-ui,sans-serif;
      letter-spacing:-.043em;background:var(--gold);width:32cqw;padding:.63em 1em;
      clip-path:polygon(0 1%,100% 0,98% 17%,100% 36%,98% 48%,100% 76%,98.5% 88%,100% 100%,0 98%,1% 83%,0 59%,1.4% 42%,0% 26%,1.3% 15%)}
    .tape span{display:block;font-weight:550;font-size:.81em;margin-top:.14em}
    .pick{position:absolute;left:6%;right:6%;bottom:0;height:14%;display:grid;place-items:center;
      text-wrap:balance;color:var(--stock);font:625 min(2.54cqw,4.65cqh)/1.14 'DM Sans',system-ui,sans-serif;
      letter-spacing:-.035em;text-align:center;overflow-wrap:anywhere}
    .pick .item{display:inline-block}
    .pick b{color:var(--gold);font-weight:780;display:inline-block}
    .tools{position:absolute;right:-1.8%;top:14%;width:21%;height:64%;overflow:visible;pointer-events:none}
    .measure{position:absolute;left:-3%;bottom:11%;width:23%;height:58%;pointer-events:none}
    .puppy{position:absolute;right:4.5%;top:3.1%;width:10%;height:14%;transform:rotate(12deg)}
    @container(max-aspect-ratio:7/5){.tools{right:-4%}}
    @container(max-aspect-ratio:6/5){
      .book{width:min(82cqw,97cqh);top:47%}.tools{right:-6%;width:18%}.measure{left:-6%;width:19%}
      .tape{top:5%;width:42cqw;font-size:min(2.6cqw,3.4cqh)}.puppy{top:4%;right:10%}
      .pick{height:16%;font-size:min(3cqw,4cqh)}
    }
    @container(max-aspect-ratio:1/1){
      .book{width:min(87cqw,49cqh);aspect-ratio:760/990;top:49%}
      .tools{width:24%;height:24%;top:-2%;right:0;transform:rotate(21deg)}
      .measure{width:28%;height:23%;left:-10%;bottom:4%}
      .tape{top:6.5%;left:4%;width:70cqw;font-size:min(4.35cqw,3.25cqh);transform:rotate(-4deg)}
      .puppy{display:none}.pick{height:15.5%;left:10%;right:5%;font-size:min(4.65cqw,3.7cqh)}
    }
    @container(max-aspect-ratio:3/5){
      .tape{top:7%;font-size:4.45cqw;width:74cqw}.pick{height:18%;font-size:5.15cqw;left:13%;right:7%}
      .tools{width:28%;height:21%;top:0;right:-3%}.measure{bottom:0}
    }
    @container(min-aspect-ratio:2/1){.tools{right:6%}.measure{left:4%}.tape{left:12%}}
  `)
  const desk=api.el('div',{class:'desk'},root)
  const make=(className,viewBox,parent=desk)=>api.svg('svg',{class:className,viewBox,'aria-hidden':true},parent)
  const cut=(g,d,fill,attrs)=>api.svg('path',{d,fill,...attrs},g)
  const line=(g,d,color,w,attrs)=>cut(g,d,'none',{stroke:color,'stroke-width':w,'stroke-linecap':'round',...attrs})
  const book=api.el('div',{class:'book'},desk)
  const box=api.el('div',{class:'figure'},book)
  const beast=api.part('parade-beasts',box,{paper,ink,accent,blue:p.blue,white:stock,gold,font:p.font,duration:p.duration*.65})
  const wire=make('binding','0 0 1000 742',book)
  // The actual cut lines sit in the margins of the three turnable leaves.
  const spines=[]
  api.resize((w,h)=>{
    const tall=w<=h
    const width=tall?760:1000
    wire.setAttribute('viewBox',tall?'0 0 760 990':'0 0 1000 742')
    wire.replaceChildren()
    spines.length=0
    for(const y of [270,500]){
      const cutTo=tall?124:335
      line(wire,'M-13 '+y+'H'+cutTo+' M'+(width-99)+' '+y+'h111',ink,2.4,{'stroke-dasharray':'9 10',opacity:.43})
      cut(wire,'M'+(width+12)+' '+(y-10)+'l-21 10 21 9Z',mat)
    }
    for(const [i,y] of [144,388,tall?620:616].entries()){
      const chain=api.svg('g',{transform:'translate(0 '+y+')'},wire)
      const spine=api.svg('g',{},chain)
      spines.push(spine)
      for(const a of [-72,-30,30,72]){
        const ring=api.svg('g',{transform:'translate(0 '+a+')'},spine)
        api.svg('circle',{r:9,cx:15,cy:1,fill:ink},ring)
        line(ring,'M15 1C-11 -7 -61 -5 -40 14',ink,14)
        line(ring,'M14 -2C-12 -9 -60 -7 -40 11',stock,8)
      }
      if(tall&&i===2)for(const y of [160,202,261,303]){
        line(chain,'M15 '+y+'q-60 -12 -54 8',ink,13)
        line(chain,'M15 '+(y-2)+'q-60 -12 -54 8',stock,7)
      }
    }
  })
  const session=p.session===meta.defaults.session?brandName+p.session.slice(meta.brand.length):p.session
  const longer=session!==p.session&&session.length>p.session.length
  const note=api.el('div',{class:'tape'},desk,longer?null:session)
  if(longer){
    // Allow a second balanced line inside the torn edges. Leave the prompt at its original size.
    const title=api.el('div',{},note,session)
    title.style.textWrap='balance'
    title.style.overflowWrap='anywhere'
    title.style.fontSize='.86em'
    note.style.paddingInline='.65em'
  }
  api.el('span',{},note,p.prompt)
  const stamp=make('puppy','0 0 160 112')
  terrier(api,stamp,stock,accent,mat)
  const tools=make('tools','0 0 260 500')
  const joint=api.svg('g',{transform:'translate(121 265) rotate(-17)'},tools)
  // Pinking shears, with independent blades riveted together at the pivot.
  const blades=[0,1].map(side=>{
    const blade=api.svg('g',{},joint)
    cut(blade,'M-9 12L-17 -148L-11 -209Q-6 -230 -2 -186L13 -12L36 68H11Z',side?'#aab4da':stock)
    cut(blade,'M-10 -141L-5 -199L2 -58Z',side?stock:'#bec6dc')
    line(blade,'M24 50C92 47 100 149 53 161C-9 176 -23 83 21 57Z',ink,29)
    line(blade,'M24 50C92 47 100 149 53 161C-9 176 -23 83 21 57Z',side?accent:gold,21)
    return blade
  })
  api.svg('circle',{r:15,fill:ink},joint)
  api.svg('circle',{r:9,fill:gold},joint)
  line(joint,'M-4 4L4 -4',ink,2.5)
  const ruler=make('measure','0 0 270 480')
  const track=api.svg('g',{transform:'translate(119 -15) rotate(12 0 260)'},ruler)
  cut(track,'M-22 0H43V524H-22Z',gold)
  cut(track,'M-22 0H43V25H-22Z',accent)
  for(let i=0;i<60;i++){
    const y=30+8*i
    line(track,'M-22 '+y+'h'+(i%5?10:29),ink,2)
    if(i%5===0)api.svg('text',{x:14,y:y+5,'font-family':'DM Sans, sans-serif','font-size':16,'font-weight':700,fill:ink},track,i/5+1)
  }
  const pick=api.el('div',{class:'pick','aria-live':'polite'},desk)
  const sentence=api.el('div',{},pick,'Ask for ')
  const items=[0,1,2].map((_,i)=>{
    const chunk=api.el('span',{class:'item'},sentence)
    const word=api.el('b',{},chunk)
    if(i!==1)api.el('span',{},chunk,i===0?',':'.')
    if(i!==2)api.el('span',{},sentence,i===0?' ':' and ')
    return word
  })
  const material=[p.masks,p.cloth,p.trim]
  let current=[-1,-1,-1]
  function dress(parts){
    parts.forEach((value,i)=>{
      if(current[i]!==value)items[i].textContent=material[i][value]||meta.defaults[['masks','cloth','trim'][i]][value]
    })
    current=[...parts]
  }
  function snip(row,k){
    blades.forEach((blade,i)=>blade.setAttribute('transform','scale('+(i?-1:1)+' 1) rotate('+(-12+11*k)+')'))
    items.forEach((word,i)=>{
      const lift=i===row?k:0
      word.style.transform='translateY('+(-.22*lift)+'em) rotate('+(-4*lift)+'deg)'
      spines[i]?.setAttribute('transform','translate('+(-5*lift)+' 0)')
    })
  }
  api.on(box,'pointerdown',()=>api.stop())
  api.on(box,'select',e=>{
    const parts=e.detail.selection
    const row=parts.findIndex((v,i)=>v!==current[i])
    dress(parts)
    api.tween(.17*p.duration,t=>snip(row,Math.sin(t*Math.PI)**2))
  })
  function seek(t){
    beast.seek(t)
    dress([0,1,2].map(i=>Number(t*3>=i+.5)))
    snip(Math.floor(3*t),Math.sin(3*t*Math.PI)**2)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
