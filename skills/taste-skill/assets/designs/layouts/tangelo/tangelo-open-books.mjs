export const meta={
  id:'tangelo-open-books',title:'What shall we read?',brand:'Tangelo',kind:'layout',role:'chooser',
  parts:['orchard-eclipse','angler-lantern','scarab-flight'],tags:['picture books','book covers','bookshelf','paper'],
  use:'Let a reader open a book from the press and play inside its first spread.',
  interaction:'Open any cover. Slide the moon, steer Pip’s light or pull the beetle’s wings. Escape returns to the books. On small screens the arrows turn the stack.',
  ratio:1.6,
  defaults:{brandName:'Tangelo',
    paper:'#f5bcca',ink:'#191a2b',accent:'#2442a3',font:'Fraunces, Georgia, serif',heading:'What shall we read?',
    passages:[
      'At half past twelve the moon slipped out in her slippers. “Just a moment,” she whispered, “I’d like to try on your halo.”',
      'Pip had a lamp but no one to read to. Then, just past the end of his nose, a little tail flicked.',
      'I counted six boots and a green coat with two shiny buttons. Where on earth did he keep his wings?'
    ],duration:4000
  }
}

const imprint='M2 19L103 16L100 52L79 53L83 143L37 146L39 55L5 59Z M151 55L152 44L193 47L190 145L151 144L152 134C131 160 89 144 89 99C89 55 124 30 151 55Z M152 93C152 65 124 68 125 96C126 127 154 123 152 93Z M203 47L241 45L241 58C257 35 301 37 301 80L303 143L262 146L263 89C264 69 242 70 242 90L243 144L205 145Z M375 54L376 44L416 46L413 138C411 190 363 207 312 180L323 151C354 166 381 166 375 132C350 156 311 137 311 99C309 49 351 31 375 54Z M375 93C376 66 347 68 348 95C348 122 375 119 375 93Z M465 107C469 125 494 120 506 110L524 132C491 161 425 150 425 98C425 26 535 24 526 101Z M463 86L491 82C490 61 465 65 463 86Z M532 15L574 11L571 145L535 146Z M582 93C582 25 688 27 690 95C692 162 583 166 582 93Z M649 96C650 66 619 65 621 97C623 129 651 123 649 96Z M636 38C641 8 666 1 689 3C681 30 663 39 636 38Z M630 37C612 37 599 28 598 12C617 10 630 19 630 37Z'

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .table{position:absolute;inset:0;isolation:isolate;--cream:#fffbe5;--red:#fa5638;--green:#066750}
    .table button{padding:0;border:0;background:none;cursor:pointer}
    h2,h3,p{margin:0}
    h2{position:absolute;top:13.6%;transform:translateY(-50%);width:100%;text-align:center;letter-spacing:-.035em;word-spacing:.04em;font-size:min(7.4cqw,11.1cqh);font-weight:770;line-height:.98;text-wrap:balance;color:var(--ink)}
    .table h2.long{font-size:min(5.2cqw,7.8cqh)}
    .desktop-cue,.turns,.return,.instruction{font:680 min(1.7cqw,2.7cqh)/1.2 'DM Sans',system-ui,sans-serif;letter-spacing:-.023em}
    .desktop-cue{position:absolute;bottom:6%;width:100%;text-align:center}
    .sprig{display:inline-block;width:2.05em;vertical-align:middle;overflow:visible;margin-inline:.75em}
    .sprig:last-child{transform:scaleX(-1)}
    .turns{display:none;position:absolute;bottom:5.7%;width:90%;left:5%;justify-content:space-between;align-items:center;font-size:min(4.5cqw,2.9cqh)}
    .turns button{min-width:44px;min-height:44px}
    .turns .peek{font-weight:750;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:.32em}
    .turns svg{width:9cqw;display:block;margin:auto}
    .return svg{width:1.6em}
    .book,.board,.sheet,.case,.plate,.lettering,.press,.visual,.table .opener{position:absolute}
    .book{left:0;top:0;transform-origin:50% 50%;container-type:size}
    .board,.case,.table .opener{inset:0}
    .board,.sheet{border-radius:1.8cqw .6cqw .6cqw 1.8cqw;box-shadow:0 .6cqw .05cqw #4e291e60,0 1.4cqw 1.5cqw -.6cqw #3e15274f,1.3cqw 4cqw 5cqw -1.6cqw #43203245}
    .board{isolation:isolate}
    .board::before{content:"";position:absolute;inset:1% .35% -1.05% 1.2%;background:repeating-linear-gradient(#fffae5 0 1px,#c6bba1 1px 2px);border-bottom:.55cqw solid var(--cover);border-radius:inherit}
    .case{background:var(--cover);border-radius:inherit;overflow:hidden}
    .case::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#00000022 0%,#ffffff18 1.6%,transparent 3.8%,#00000022 5.2%,#ffffff18 6%,transparent 7.8%);box-shadow:inset 0 0 .45cqw #0002,inset 0 .2cqw .1cqw #fff4}
    .plate{bottom:0;left:0;width:100%;height:64%;overflow:hidden}
    .visual{inset:0;pointer-events:none}
    .lettering{inset:0;width:100%;height:100%;overflow:visible}
    .press{left:41.5%;bottom:4.7%;width:20%;fill:var(--face)}
    .b0 .press{fill:var(--cream)}
    .press.named{width:44%;left:29.5%}
    .table .opener{display:block;width:100%;height:100%;border-radius:inherit;touch-action:manipulation}
    .table .opener:focus-visible{outline:3px solid var(--accent);outline-offset:7px}
    .board{transition:translate .34s cubic-bezier(.16,.78,.28,1)}
    @media (hover:hover){
      .book.rest .board:hover,.book.rest .board:focus-within{translate:0 -4%}
      .turns button:hover,.return:hover{color:var(--accent)}
      .return:hover svg{transform:translateX(-.2em)}
    }
    .sheet{container-type:size;inset:0 0 0 100%;width:100%;height:100%;transform-origin:0 50%;border-radius:.3cqw 1.4cqw 1.4cqw .3cqw;background:linear-gradient(90deg,#170e1324,transparent 11%),var(--cream);overflow:hidden}
    .prose{position:absolute;inset:7% 10.5%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:min(5cqh,6cqw)}
    .prose h3{font-size:min(10.2cqw,10cqh);font-weight:710;line-height:1;letter-spacing:-.034em;text-wrap:balance}
    .line{font-size:min(5.7cqw,5.3cqh);line-height:1.24;letter-spacing:-.024em;text-wrap:pretty;overflow:auto;overflow-wrap:anywhere;min-height:0}
    .instruction{font-size:min(4.15cqw,3.8cqh);color:var(--accent);line-height:1.28}
    .return{display:inline-flex;align-items:center;gap:.6em;min-height:min(44px,11cqh);font-size:min(4.2cqw,3.8cqh);flex-shrink:0}
    .return svg{transition:transform .23s}
    @container (max-aspect-ratio: 1/1){
      .table h2{font-size:min(13cqw,8.2cqh);width:95%;left:2.5%;top:14.5%}
      .table h2.long{font-size:min(9cqw,5.9cqh)}
      .desktop-cue{display:none}
      .turns{display:flex}
    }
    .table.tall .sheet{inset:100% 0 auto;height:96%;transform-origin:50% 0%;background:linear-gradient(180deg,#170e1321,transparent 10%),var(--cream)}
    .table.tall .prose{inset:7% 7.5%;gap:min(4cqw,4.7cqh)}
    .table.tall .line{font-size:min(5.65cqw,6.65cqh);line-height:1.2}
    .table.tall .instruction,.table.tall .return{font-size:min(4.35cqw,5.7cqh)}
    .table.tall .prose h3{font-size:min(9.2cqw,11cqh)}
  `)
  const table=api.el('section',{class:'table','aria-label':brandName+' picture books'},root)
  const headline=api.el('h2',{class:String(p.heading).length>24?'long':''},table,p.heading)
  const cue=api.el('p',{class:'desktop-cue'},table)
  const svg=(host,viewBox,cls)=>api.svg('svg',{viewBox,class:cls,'aria-hidden':true},host)
  const cut=(g,d,fill,attrs={})=>api.svg('path',{d,fill,...attrs},g)
  const sprig=()=>cut(svg(cue,'0 0 71 52','sprig'),'M66 31Q25 37 5 17Q23 14 66 31ZM54 24Q22 14 29 1Q44 1 54 24ZM47 36Q21 60 15 43Q16 36 47 36Z','var(--accent)')
  sprig()
  api.el('span',{},cue,'Pick a cover to peek inside.')
  sprig()
  function arrow(host,right=false){
    cut(svg(host,'0 0 68 36'),'M4 17L21 1L25 5L13 16L64 14L64 21L13 20L25 31L21 35Z','currentColor',{transform:right?'translate(68 0) scale(-1 1)':null})
  }
  // Size the publisher's name in the drawing's own units, including detached print artwork.
  function pressName(host,cx,cy,width,height,fill){
    const pen=api.el('canvas').getContext('2d')
    pen.font='900 100px Archivo, Arial, sans-serif'
    const lines=[brandName]
    if(width<5*height&&brandName.length>13){
      const spaces=Array.from(brandName.matchAll(/\s+/gu))
      const split=spaces.sort((a,b)=>Math.abs(a.index-brandName.length/2)-Math.abs(b.index-brandName.length/2))[0]
      if(split)lines.splice(0,1,brandName.slice(0,split.index),brandName.slice(split.index+split[0].length))
    }
    const boxes=lines.map(line=>pen.measureText(line))
    const widths=boxes.map((b,i)=>Math.max(.15,b.width/100-.042*(Array.from(lines[i]).length-1)))
    const rise=Math.max(.73,...boxes.map(b=>(b.actualBoundingBoxAscent||0)/100))
    const fall=Math.max(.22,...boxes.map(b=>(b.actualBoundingBoxDescent||0)/100))
    const step=rise+fall+.045,stack=step*lines.length+.23
    const size=Math.min(height/stack,width*1.14/Math.max(...widths))
    const top=cy-size*stack/2
    lines.forEach((text,i)=>{
      api.svg('text',{x:cx,y:top+size*(.25+rise+step*i),fill,'font-family':'Archivo, Arial, sans-serif',
        'font-size':size,'font-weight':900,'letter-spacing':'-.042em','text-anchor':'middle',
        textLength:Math.min(width,widths[i]*size),lengthAdjust:'spacingAndGlyphs'},host,text)
    })
    const x=cx+Math.min(width,widths[0]*size)/2-size*.23
    api.svg('path',{d:'M0 0C5 -30 30 -37 53 -35C45 -8 27 1 0 0Z M-6 -1C-24 -1 -37 -10 -38 -26C-19 -28 -6 -19 -6 -1Z',
      transform:'translate('+x+' '+(top+.21*size)+') scale('+(.0054*size)+')',fill},host)
  }
  const prologue=[
    ['Half past Moon','#a8dfd1',p.ink,{paper:'#a8dfd1',ink:p.ink,accent:'#ffe24d',rays:'#f45438',night:p.accent},'Slide the moon across the sun.'],
    ['Pip’s Little Light',p.ink,'#fffbe5',{paper:p.ink,ink:'#92b6fc',accent:'#eff970',fin:'#ff674d'},'Move the lamp to find Pip’s audience.'],
    ['Lift a Wing','#ffdf54','#075949',{paper:'#ffdf54',ink:p.ink,accent:'#08785f',enamel:'#a1e4d1',membrane:'#fe855c'},'Pull the green coat open.']
  ]
  const books=prologue.map(([title,stock,face,options,call],i)=>{
    const book=api.el('article',{class:'book b'+i,'aria-label':title},table)
    book.style.setProperty('--cover',stock)
    book.style.setProperty('--face',face)
    const board=api.el('div',{class:'board'},book)
    const cover=api.el('div',{class:'case'},board)
    const plate=api.el('div',{class:'plate'},cover)
    const artwork=api.part(meta.parts[i],plate,options)
    if(i===0)artwork.seek(.15)
    const dress=api.el('div',{class:'visual','aria-hidden':'true'},cover)
    const v=svg(dress,'0 0 360 480','lettering')
    function type(str,x,y,size,width,more={}){
      api.svg('text',{x,y,fill:face,'font-weight':810,'font-size':size,'letter-spacing':'-.055em','text-anchor':'middle',textLength:width,lengthAdjust:'spacingAndGlyphs',...more},v,str)
    }
    const star=(x,y,r,fill)=>cut(v,'M0 -23L4 -4L18 0L4 3L0 24L-4 4L-18 0L-4 -4Z',fill,{transform:'translate('+x+' '+y+') scale('+r+')'})
    if(i===0){
      type('Half past',193,79,45,177)
      type('Moon',189,162,100,258)
      star(58,67,.83,'#fffbe5');star(316,94,.6,'#fffbe5')
      star(288,31,.38,'#f45438');star(83,48,.26,'#f45438')
    }else if(i===1){
      type('Pip’s',181,90,75,137,{transform:'rotate(-7 182 90)'})
      type('Little Light',188,149,59,282,{fill:'#eff970',transform:'rotate(-7 183 150)'})
      for(const [x,y,r] of [[74,75,10],[288,53,8],[99,35,3.5],[319,79,4],[119,177,6],[62,203,3],[238,420,4],[78,380,7.5],[297,364,4]]){
        api.svg('circle',{cx:x,cy:y,r,fill:'none',stroke:'#92b6fc','stroke-width':2.2},v)
      }
    }else{
      type('LIFT A',186,79,55,167,{'font-family':'Archivo, sans-serif','font-weight':900,'letter-spacing':'.052em'})
      type('WING',188,160,91,265,{'font-family':'Archivo, sans-serif','font-weight':950,'letter-spacing':'-.05em'})
      cut(v,'M86 89Q41 81 39 53Q70 53 86 89ZM99 74Q71 57 81 24Q110 41 99 74ZM279 84Q317 49 335 62Q321 84 279 84ZM271 70Q272 33 303 26Q302 51 271 70Z','#fa5638')
      for(const [x,y,a] of [[53,395,-37],[298,187,74],[62,222,21],[296,388,126],[99,183,70]]){
        cut(v,'M0 0Q-26 -34 4 -46Q24 -21 0 0ZM3 -35L-3 -10L1 -14Z',face,{transform:'translate('+x+' '+y+') rotate('+a+')','fill-rule':'evenodd'})
      }
    }
    if(brandName===meta.brand)cut(svg(dress,'0 0 693 196','press'),imprint,'inherit',{'fill-rule':'evenodd'})
    else pressName(svg(dress,'0 0 432 62','press named'),216,31,420,59,'inherit')
    const open=api.el('button',{class:'opener',type:'button','aria-label':'Open '+title,'aria-expanded':'false'},board)
    const page=api.el('div',{class:'sheet'},book)
    const prose=api.el('div',{class:'prose'},page)
    api.el('h3',{},prose,title)
    api.el('p',{class:'line'},prose,p.passages?.[i]||meta.defaults.passages[i])
    api.el('p',{class:'instruction'},prose,call)
    const back=api.el('button',{type:'button',class:'return'},prose)
    arrow(back)
    api.el('span',{},back,'All books')
    api.on(open,'click',()=>show(i))
    api.on(back,'click',close)
    return {book,board,plate,dress,artwork,open,page,back}
  })
  const turns=api.el('div',{class:'turns'},table)
  const previous=api.el('button',{type:'button','aria-label':'Previous book'},turns)
  arrow(previous)
  const peek=api.el('button',{type:'button',class:'peek'},turns,'Peek inside')
  const next=api.el('button',{type:'button','aria-label':'Next book'},turns)
  arrow(next,true)
  const mix=(a,b,t)=>a+(b-a)*t
  const limit=t=>Math.max(0,Math.min(1,t))
  const ease=t=>.5-.5*Math.cos(Math.PI*limit(t))
  const mod=n=>(n+3)%3
  let w=1,h=1,tall=false,front=1,pick=1,amount=0
  // Keep the illustration mounted while the covers fan out and unfold.
  function paint(value,offset=0){
    amount=value
    const opacity=1-limit(value*3.1)
    const width=tall?Math.min(w*.613,h*.378):Math.min(w*.246,h*.397)
    const turn=tall?Math.min(w*.88,h*.683):Math.min(w*.419,h*.585)
    for(const node of [headline,cue,turns]){
      node.style.opacity=opacity
      node.inert=value>0
    }
    peek.setAttribute('aria-label','Open '+prologue[front][0])
    books.forEach(({book,plate,dress,open,page},i)=>{
      const selected=i===pick,q=selected?value:0
      const side=tall?mod(i-front+1)-1:i-1
      const row=tall?side-offset:side
      const active=selected&&value>0
      const lift=Math.min(1,Math.abs(row))
      const bw=mix(width,turn,q)
      const bh=mix(width*4/3,tall?h*.449:Math.min(h*.764,w*.64),q)
      const startX=w*.5+row*(tall?Math.min(w*.323,h*.219):Math.min(w*.308,h*.489))
      const startY=h*(tall?.552:.558)+lift*width*(tall?.055:.035)
      const cx=mix(startX,tall?w*.5:(w-bw)*.5,q)
      const cy=mix(startY,tall?(h-.96*bh)*.5:h*.5,q)
      const angle=(1-q)*(tall?row*14-3:[-7,1.2,6][i])
      const s=(1-(tall?.105*lift:0))*(1-q)+q
      book.style.width=bw+'px'
      book.style.height=bh+'px'
      book.style.transform='translate('+(cx-bw/2)+'px,'+(cy-bh/2)+'px) rotate('+angle+'deg) scale('+s+')'
      book.style.zIndex=active?'5':Math.abs(row)<.51?'3':'1'
      book.style.opacity=selected?'1':opacity
      book.classList.toggle('rest',!value)
      book.inert=!selected&&!!value
      const visible=q>.96
      plate.inert=!visible
      plate.style.height=mix(i===2?52:64,100,q)+'%'
      plate.style.bottom=mix([0,5,11][i],0,q)+'%'
      dress.style.opacity=1-limit(q*3.9)
      open.style.visibility=q?'hidden':'visible'
      open.setAttribute('aria-expanded',String(visible))
      page.inert=!visible
      page.style.visibility=q?'visible':'hidden'
      page.style.transform=(tall?'scaleY(':'scaleX(')+ease((q-.12)/.88)+')'
      page.style.opacity=limit(q*3)
    })
  }
  function announce(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function show(i){
    if(amount>0)return
    pick=i
    api.tween(p.duration*.19,t=>{
      paint(ease(t))
      if(t===1){books[pick].back.focus({preventScroll:true});announce(pick)}
    })
  }
  function close(){
    if(amount===0)return
    const start=amount
    api.tween(p.duration*.16,t=>{
      if(t===1){
        if(tall)front=pick
        books[pick].artwork.seek([.15,0,.26][pick])
      }
      paint(start*(1-ease(t)))
      if(t===1)books[pick].open.focus({preventScroll:true})
    })
  }
  function rotate(step){
    if(amount)return
    const start=front,finish=mod(front+step)
    api.tween(430,t=>{
      const f=ease(t)
      front=f<.5?start:finish
      paint(0,step*(f<.5?f:f-1))
      // The book passing behind the other two changes sides while edge-on.
      const back=books[mod(start-step)].book
      back.style.opacity=1-Math.sin(Math.PI*t)**4
      if(t===1)announce(front)
    })
  }
  api.on(previous,'click',()=>rotate(-1))
  api.on(next,'click',()=>rotate(1))
  api.on(peek,'click',()=>show(front))
  api.on(table,'keydown',e=>{
    if(e.key==='Escape'&&amount>0){e.preventDefault();close()}
    else if(!amount&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault()
      const step=e.key==='ArrowRight'?1:-1
      if(tall)rotate(step)
      else{
        const n=books.findIndex(b=>b.open===e.target)
        if(n>=0)books[mod(n+step)].open.focus({preventScroll:true})
      }
    }
  })
  api.resize((width,height)=>{
    w=width;h=height;tall=w<=h
    table.classList.toggle('tall',tall)
    paint(amount)
  })
  function seek(t){
    pick=front=1
    paint(ease(t/.32))
    books[pick].artwork.seek(limit((t-.3)/.7))
  }
  return{seek,play:()=>api.tween(p.duration,seek)}
}
