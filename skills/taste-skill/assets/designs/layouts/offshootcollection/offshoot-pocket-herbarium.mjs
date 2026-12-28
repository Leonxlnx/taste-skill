export const meta={
  id:'offshoot-pocket-herbarium',title:'Offshoot · Pocket herbarium',kind:'layout',brand:'Offshoot',role:'ending',
  parts:['vellum-dogear'],ratio:1.6,
  tags:['botanical','printable','bookbinding','linocut','souvenir'],
  use:'Finish the day at Fern House with a pocket herbarium to bind. Each illustrated cover comes with its own printable sheet.',
  interaction:'Choose a book by pressing its cover or using the arrows. Open the binding guide or save the selected A4 sheet as a vector file.',
  defaults:{
    brandName:'Offshoot',
    paper:'#d6fe8a',ink:'#102c20',accent:'#55e038',font:'Unbounded, Arial, sans-serif',
    stock:'#fffeef',blue:'#173c9c',petal:'#f79cba',date:'18 May',venue:'Fern House, Leeds',
    time:'15.30',title:['Pocket','herbarium'],name:'Offshoot',
    plants:['Ginkgo','Wood anemone','Dandelion'],duration:1380
  }
}

// The face shown on the table is also the plate sent to the printer.
// All artwork uses local vectors. An A6 leaf is 420 by 594 design units.
function cover(api,p,i){
  const {svg}=api
  const pine=p.ink,light=p.paper,leaf=p.accent,white=p.stock,pink=p.petal,blue=p.blue
  const stock=[light,pine,white][i],ink=[pine,light,blue][i]
  const art=svg('svg',{viewBox:'0 0 420 594',width:'100%',height:'100%',overflow:'hidden','aria-hidden':true})
  const path=(g,d,fill,stroke,width)=>svg('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},g)
  const group=(parent,transform)=>svg('g',{transform},parent)
  svg('rect',{width:420,height:594,fill:stock},art)
  function leafFan(x,y,turn,scale,color,cut){
    const g=group(art,'translate('+x+' '+y+') rotate('+turn+') scale('+scale+')')
    path(g,'M-3 171C-17 108 2 70 -4 0L3 0C11 75 -12 107 3 171Z',color)
    const radius=(a,f)=>{
      const r=f*(181-24*Math.abs(a)**3-47*Math.exp(-((a+.09)**2)/.002)+6*Math.sin(a*19)+3*Math.cos(a*31))
      return [r*Math.sin(a),-r*Math.cos(a)]
    }
    const edge=[]
    for(let k=0;k<=128;k++)edge.push(radius(-1.47+k/44.5,1-k%2*.017).join(' '))
    path(g,'M0 3Q-42 -24 '+edge[0]+' L'+edge.join('L')+' Q55 -36 0 3Z',color)
    for(let k=0;k<=36;k++){
      const a=-1.42+k/12.96
      const [x,y]=radius(a,.96),[u,v]=radius(a,.53),[m,n]=radius(a-.018,.18)
      const [bx,by]=radius(a+.034,.94)
      path(g,'M'+m+' '+n+'Q'+(u*.77)+' '+v+' '+x+' '+y+'Q'+(u*.84)+' '+v+' '+m+' '+n+'Z',cut)
      path(g,'M'+(u*.85)+' '+v+'Q'+(u*.93)+' '+(v*1.24)+' '+bx+' '+by,'none',cut,.92)
    }
  }
  function flower(x,y,k,turn){
    const g=group(art,'translate('+x+' '+y+') rotate('+turn+') scale('+k+')')
    for(let j=0;j<6;j++){
      const petal=group(g,'rotate('+(j*60+(j%2?7:-2))+')')
      const ground=j%2?pink:white
      path(petal,'M-3 4C-27 -36 -80 -99 -43 -133Q-21 -156 -4 -142Q17 -159 39 -135C75 -95 36 -62 -3 4Z',ground,pine,1.8)
      for(let t=-4;t<5;t++){
        const end=-128+Math.abs(t)*4+(t%2)*13
        path(petal,'M0 -10Q'+(t*7)+' -45 '+(t*9)+' '+end+'Q'+(t*8+3)+' -55 0 -10Z',pine)
      }
    }
    svg('circle',{r:39,fill:pine},g)
    svg('circle',{r:28,fill:light},g)
    for(let t=0;t<45;t++){
      const a=t*2.39996,r=3.89*Math.sqrt(t)
      svg('ellipse',{cx:r*Math.cos(a),cy:r*Math.sin(a),rx:1.92,ry:2.46,fill:pine},g)
    }
  }
  function serrated(x,y,a,k,color,vein){
    const g=group(art,'translate('+x+' '+y+') rotate('+a+') scale('+k+')')
    path(g,'M0 0L-27 -27L-14 -30L-42 -51L-28 -52L-49 -86L-36 -81L-49 -123L-32 -114L-30 -157L-14 -148L1 -189L14 -151L30 -161L28 -121L45 -132L30 -88L49 -97L26 -57L39 -57L17 -29L24 -29Z',color)
    path(g,'M-2 0L1 -175L4 0Z',vein)
    for(const dir of [-1,1])for(let t=0;t<7;t++){
      const dy=-12-t*18
      path(g,'M0 '+dy+'L'+(dir*(13+18*Math.sin(t*.52)))+' '+(dy-29)+'L0 '+(dy-4)+'Z',vein)
    }
  }
  function seedhead(x,y,k){
    const g=group(art,'translate('+x+' '+y+') scale('+k+')')
    for(let t=0;t<47;t++){
      if(t===9||t===11||t===12)continue
      const length=108+Math.sin(t*23)*17+8*Math.cos(t*2.9)
      const ray=group(g,'rotate('+(t*360/47)+') translate(0 '+(-length)+')')
      path(ray,'M0 '+length+'Q-6 '+(length*.62)+' 0 0','none',blue,1.4)
      for(let j=-3;j<=3;j++)path(ray,'M0 0Q'+(j*2)+' -18 '+(j*8)+' '+(-46+2.2*j*j),'none',blue,1.73)
      svg('circle',{r:2.4,fill:blue},ray)
    }
    svg('circle',{r:28,fill:blue},g)
    for(let j=0;j<32;j++)svg('circle',{cx:3.85*Math.sqrt(j)*Math.cos(j*2.4),cy:3.85*Math.sqrt(j)*Math.sin(j*2.4),r:1.7,fill:white},g)
  }
  if(!i){
    leafFan(310,333,27,1.26,leaf,pine)
    leafFan(165,434,-28,1.42,pine,light)
    leafFan(349,573,62,.94,blue,light)
  }else if(i===1){
    path(art,'M122 609Q254 498 192 306M198 505Q265 419 377 421','none',leaf,11)
    serrated(140,602,-30,1.35,light,pine)
    serrated(169,598,33,1.05,leaf,pine)
    serrated(200,513,50,1.35,light,pine)
    serrated(154,595,71,1.66,leaf,pine)
    flower(186,325,1.19,7)
    flower(371,460,.58,28)
  }else{
    path(art,'M172 616Q126 492 206 349','none',blue,7)
    serrated(184,616,-47,1.3,leaf,pine)
    serrated(161,615,46,1.42,blue,white)
    serrated(132,612,-23,.64,pine,leaf)
    seedhead(201,339,1.08)
    for(const [x,y,a] of [[370,199,24],[344,258,64],[395,309,113]]){
      const g=group(art,'translate('+x+' '+y+') rotate('+a+')')
      path(g,'M0 48Q6 10 0 0','none',blue,1.6)
      for(let j=-4;j<=4;j++)path(g,'M0 0Q'+(j*1.5)+' -10 '+(j*5)+' '+(-34+j*j),'none',blue,1.15)
    }
  }
  const type=group(art,'translate(29 0)')
  function heading(line,y,max){
    const value=String(p.title?.[line]||meta.defaults.title[line])
    svg('text',{x:0,y,fill:ink,'font-size':58,'font-family':p.font,'font-weight':710,'letter-spacing':-2.85,
      textLength:Math.min(max,value.length*42),lengthAdjust:'spacingAndGlyphs'},type,value)
  }
  heading(0,77,239);heading(1,131,362)
  const flowerMark=group(type,'translate(335 54) scale(.575)')
  for(let turn=0;turn<6;turn++)path(group(flowerMark,'rotate('+(turn*60)+')'),'M0 -2C-14 -10 -19 -37 0 -48C19 -37 14 -10 0 -2Z',ink)
  return art
}

// Two half sheets nest with their unprinted sides touching. The outer spread
// has the cover on the right, and the inner spread accepts two impressions.
function sheet(api,p,face,plant,imprint){
  const {svg}=api
  const page=svg('svg',{viewBox:'0 0 840 1188',width:'210mm',height:'297mm',
    'font-family':'Arial, sans-serif',fill:p.ink,role:'img','aria-label':plant+' pocket herbarium. Cut across the centre and fold along the dotted guides.'})
  svg('title',{},page,imprint+' · '+plant)
  svg('rect',{width:840,height:1188,fill:'white'},page)
  const front=face.cloneNode(true)
  front.setAttribute('x',420);front.setAttribute('width',420);front.setAttribute('height',594)
  page.appendChild(front)
  function write(x,y,copy,size,width,weight=400,font='Arial, sans-serif'){
    svg('text',{x,y,'font-family':font,'font-size':size,'font-weight':weight,
      textLength:width,lengthAdjust:width?'spacingAndGlyphs':null},page,copy)
  }
  // The loose SVG may be opened without the display font. Keep the advance in the file.
  let size=63,width=346
  if(imprint!==meta.brand){
    const ruler=api.el('canvas').getContext('2d')
    ruler.font='770 63px '+p.font
    const natural=Math.max(1,ruler.measureText(imprint).width)
    width=Math.min(width,natural)
    size*=Math.min(1,1.08*width/natural)
  }
  write(34,84,imprint,size,width,770,p.font)
  write(38,121,p.date+'  /  '+p.venue,21,Math.min(338,(String(p.date).length+String(p.venue).length+4)*10.4),600)
  write(38,214,'This field book belongs to',21,null,600)
  svg('path',{d:'M38 278H376',stroke:p.ink,'stroke-width':1.4},page)
  write(38,355,'Leaf relief',31,null,700)
  for(const [j,line] of ['Roll a little ink over the raised veins','of a fallen leaf. Press it onto a page,','then lift the stalk. Leave the book','open until the print is dry.'].entries())write(38,396+26*j,line,19)
  write(38,554,plant,17,Math.min(320,plant.length*10.8),600)
  for(const x of [0,420]){
    write(x+38,654,'Place',17,null,600)
    write(x+38,1130,'Plant',17,null,600)
    write(x+257,1130,'Date',17,null,600)
    svg('path',{d:'M'+(x+94)+' 655h289M'+(x+94)+' 1131h146m66 0h77',stroke:p.ink,'stroke-width':1.1},page)
  }
  svg('path',{d:'M420 18V1170',stroke:p.ink,'stroke-width':1.1,'stroke-dasharray':'5 6'},page)
  for(const y of [83,297,511,677,891,1105])svg('circle',{cx:420,cy:y,r:4.7,fill:p.ink,stroke:'white','stroke-width':1.7},page)
  svg('path',{d:'M0 594H840',stroke:p.ink,'stroke-width':1.5},page)
  return page
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const imprint=p.name===meta.defaults.name?brandName:String(p.name??brandName)
  const slug=imprint.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,'-')
  const fileStem=Array.from(slug).slice(0,48).join('').replace(/^-+|-+$/g,'')||'field-book'
  api.css(`
    .bindery{position:relative;width:100%;height:100%;--desk:var(--accent);background:var(--desk);--space:17%;overflow:hidden}
    .turn{position:absolute;inset:0 0 var(--space)}
    .table,.lesson{background:var(--desk);position:relative;width:100%;height:100%;overflow:hidden}
    .bindery button,.bindery a{appearance:none;cursor:pointer;background:none;border:0;padding:0;text-decoration:none;color:var(--ink)}
    .table{--format:min(36cqw,45cqh);isolation:isolate}
    .book{display:block;position:absolute;left:var(--x);top:var(--y);width:var(--format);aspect-ratio:420/594;
      transform:translate(-50%,-50%) rotate(var(--angle)) scale(var(--size));transform-origin:50% 50%;
      box-shadow:0 .24cqmin 0 #fdfded,0 .39cqmin 0 #18251c,.03cqmin .62cqmin 0 #fffef1,0 .8cqmin 0 #122318,
        .15cqmin 1.4cqmin 1.2cqmin #11261555,.65cqmin 2.6cqmin 2.9cqmin #0339204d;isolation:isolate}
    .book:focus-visible{outline:3px solid var(--ink);outline-offset:.95cqmin}
    .book>svg{display:block;position:absolute;inset:0;pointer-events:none}
    .book::before,.book::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none}
    .book::after{background:linear-gradient(90deg,#172e167a,transparent 1.1%,#fdfde435 2.5%,#0b2f1822 4.4%,transparent 6%,transparent 97%,#12270a0a);
      box-shadow:inset 0 0 0 .11cqmin #061b112b}
    .book::before{background:repeating-linear-gradient(134deg,#ffffff06 1px,#060c0b08 1.6px,transparent 2.2px);mix-blend-mode:overlay}
    .sew{position:absolute;left:.6%;top:13%;height:74%;width:.5%;background:#fffae5;
      box-shadow:1px 0 1px #0f201888;z-index:2;pointer-events:none}
    .sew::before,.sew::after{content:'';position:absolute;left:-100%;width:300%;height:1.9%;background:#18261aff;border-radius:50%}
    .sew::before{top:-1%}.sew::after{bottom:-1%}
    .lesson{display:flex;justify-content:center;align-items:center;gap:8cqw;padding:4cqh 6cqw 2cqh}
    .paper{height:min(68cqh,53cqw);flex:none;aspect-ratio:210/297;background:#fff;rotate:-5deg;
      box-shadow:.4cqmin .47cqmin .74cqmin #0f201846,1.3cqmin 2cqmin 2.8cqmin #14412d4d}
    .paper>svg{display:block;width:100%;height:100%}
    .lesson article{width:min(48%,74cqh);max-height:100%;overflow:auto;scrollbar-width:thin;padding:.4em 0;overflow-wrap:anywhere}
    .lesson strong{display:block;line-height:1.02;letter-spacing:-.062em;font-size:min(5.3cqw,9.3cqh);font-weight:710}
    .lesson p{font-family:'DM Sans',Arial,sans-serif;font-size:clamp(15px,min(2.12cqw,3.8cqh),48px);font-weight:500;
      letter-spacing:-.031em;line-height:1.24;max-width:33ch;margin:.75em 0 0;text-wrap:pretty}
    .twine{display:block;width:76%;height:auto;margin:1.8cqh 0 0}
    .tools{position:absolute;bottom:0;left:0;width:100%;height:var(--space);display:grid;align-items:center;
      padding:0 4.4cqw 3.2cqh;grid-template-columns:1fr minmax(0,auto) 1fr;gap:3.3cqw;font-family:'DM Sans',Arial,sans-serif;
      font-size:clamp(17px,min(2.1cqw,3.7cqh),45px);font-weight:660;letter-spacing:-.045em}
    .tools a,.tools button,.choose{display:flex;align-items:center;gap:.45em;min-height:44px;letter-spacing:inherit}
    .choose{justify-content:center;gap:1cqw}
    .choose span{font-family:var(--font);font-size:.87em;text-align:center;max-width:25cqw;overflow-wrap:anywhere}
    .choose button{justify-content:center;min-width:44px}
    .tools a{justify-self:end}
    .guide{justify-self:start}
    .tools a:hover,.guide:hover{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:.07em}
    .tools svg{width:1.74em;height:auto;flex:none;transition:transform 240ms ease-out}
    .tools .file{width:1.18em}
    .choose button:hover svg{transform:translateX(.14em)}
    .choose button:first-child svg{rotate:180deg}
    .tools a:hover svg{transform:translateY(.11em)}
    @container(max-aspect-ratio: 1/1){
      .bindery{--space:23%}
      .table{--format:min(69cqw,41cqh)}
      .tools{grid-template-columns:1fr 1fr;gap:.7cqh 2cqw;padding:0 4.8cqw 2.5cqh;font-size:clamp(16px,min(4.88cqw,3.25cqh),31px)}
      .choose{grid-column:1/-1;grid-row:1;gap:4cqw;font-size:1.17em}
      .choose span{max-width:58cqw}
      .lesson{flex-direction:column;gap:3cqh;padding:3.6cqh 6.5cqw 0}
      .paper{height:34cqh}
      .lesson article{width:100%;padding:0 0 .15em}
      .lesson strong{font-size:min(7.6cqw,5.6cqh)}
      .lesson p{font-size:clamp(14px,min(4.4cqw,2.52cqh),27px);margin-top:.55em;max-width:44ch}
      .twine{display:none}
    }
    @container(max-aspect-ratio: 7/12){
      .table{--format:min(72cqw,40cqh)}
      .tools .file{width:1.02em}
    }
    @container(min-aspect-ratio: 1/1) and (max-height:430px){
      .lesson p{font-size:14px}.tools{font-size:15px;gap:1cqw}.tools svg{width:1.45em}
    }
  `)
  const bindery=el('div',{class:'bindery'},root)
  const host=el('div',{class:'turn'},bindery)
  const table=el('div',{class:'table',role:'group','aria-label':'Choose a pocket herbarium cover'})
  const guide=el('div',{class:'lesson'})
  const paper=el('div',{class:'paper'},guide)
  const instructions=el('article',{},guide)
  el('strong',{},instructions,'Fold & stitch')
  el('p',{},instructions,'Join us at '+p.time+' or print the sheet on one side of A4 at home.')
  el('p',{},instructions,'Cut across the solid line. Fold both pieces along the dotted lines, then nest them with the blank sides touching.')
  el('p',{},instructions,'Sew through the three dots on the fold. Tie the ends together inside the book.')
  const twine=svg('svg',{class:'twine',viewBox:'0 0 420 55',fill:'none','aria-hidden':true},instructions)
  svg('path',{d:'M2 32C54 44 119 -11 136 18C154 49 80 46 107 21C138 -5 297 81 325 29Q328 22 316 25Q311 26 301 29',stroke:p.ink,'stroke-width':2.6},twine)
  svg('path',{d:'M315 30Q301 34 301 28Q300 22 315 22L419 6Z',fill:p.ink},twine)
  svg('path',{d:'M306 27L318 25',stroke:p.paper,'stroke-width':2.8,'stroke-linecap':'round'},twine)
  const flip=api.transition('vellum-dogear',host,table,guide,{ink:p.ink,paper:p.stock,accent:p.paper})
  const tools=el('div',{class:'tools'},bindery)
  const lesson=el('button',{class:'guide',type:'button'},tools,'How to bind')
  const choose=el('div',{class:'choose'},tools)
  function arrow(label){
    const button=el('button',{type:'button','aria-label':label},choose)
    const icon=svg('svg',{viewBox:'0 0 64 40',fill:'none','aria-hidden':true},button)
    svg('path',{d:'M1 20H59M40 2L59 20 40 38',stroke:'currentColor','stroke-width':5.4},icon)
    return button
  }
  const prev=arrow('Previous cover')
  const label=el('span',{'aria-live':'polite'},choose)
  const next=arrow('Next cover')
  const save=el('a',{},tools,'Save A4 sheet')
  const icon=svg('svg',{class:'file',viewBox:'0 0 40 46',fill:'none','aria-hidden':true},save)
  svg('path',{d:'M20 0V31M4 16L20 32L36 16M0 43H40',stroke:'currentColor','stroke-width':4.3},icon)
  const names=meta.defaults.plants.map((word,i)=>String(p.plants?.[i]||word))
  const urls=[],pages=[]
  const covers=names.map((name,i)=>{
    const book=el('button',{class:'book',type:'button'},table)
    const face=cover(api,p,i)
    book.appendChild(face)
    el('i',{class:'sew','aria-hidden':'true'},book)
    api.on(book,'click',()=>i===chosen?reveal(1,true):select(i))
    return {book,face}
  })
  let chosen=1,open=0,tall=false
  function select(index){
    chosen=(index+3)%3
    arrange(true)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:chosen},bubbles:true,composed:true}))
  }
  function arrange(animate){
    const name=names[chosen]
    label.textContent=name
    covers.forEach(({book},i)=>{
      const side=(i-chosen+4)%3-1
      const x=50+side*(tall?37:28.5)
      const y=tall?50+side*16:side?48:51
      const angle=side*(tall?14:11)+(side?0:-2.1)
      const scale=side?tall?.88:.93:1
      book.style.transition=animate&&!api.reduced?'left 520ms cubic-bezier(.2,.8,.24,1), top 470ms ease-out, transform 520ms cubic-bezier(.2,.8,.24,1)':'none'
      book.style.setProperty('--x',x+'%')
      book.style.setProperty('--y',y+'%')
      book.style.setProperty('--angle',angle+'deg')
      book.style.setProperty('--size',scale)
      book.style.zIndex=String(side?1:2)
      book.setAttribute('aria-pressed',String(!side))
      book.setAttribute('aria-label',side?'Select '+names[i]:'Open the binding guide for '+names[i])
    })
    if(!pages[chosen]){
      const page=sheet(api,p,covers[chosen].face,name,imprint)
      const source=new XMLSerializer().serializeToString(page)
      urls[chosen]=URL.createObjectURL(new Blob([source],{type:'image/svg+xml;charset=utf-8'}))
      pages[chosen]=page
    }
    paper.replaceChildren(pages[chosen])
    save.href=urls[chosen]
    save.download=fileStem+'-'+['ginkgo','wood-anemone','dandelion'][chosen]+'.svg'
    save.setAttribute('aria-label','Save the '+name+' herbarium as a printable A4 SVG')
  }
  api.resize((w,h)=>{tall=w<=h;arrange(false)})
  function seek(t){
    open=Math.max(0,Math.min(1,t))
    flip.seek(open)
    const shown=open>=.5
    lesson.textContent=shown?'View covers':'How to bind'
    lesson.setAttribute('aria-expanded',String(shown))
  }
  function reveal(target,moveFocus){
    const from=open
    if(moveFocus)lesson.focus({preventScroll:true})
    api.tween(p.duration*Math.abs(target-from),t=>seek(t===1?target:from+(target-from)*t))
  }
  api.on(prev,'click',()=>select(chosen-1))
  api.on(next,'click',()=>select(chosen+1))
  api.on(lesson,'click',()=>reveal(open>=.5?0:1,false))
  api.on(bindery,'keydown',e=>{
    if(e.key==='Escape'&&open>0){e.preventDefault();reveal(0,true);return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    select(chosen+(e.key==='ArrowRight'?1:-1))
    if(table.contains(e.target))covers[chosen].book.focus({preventScroll:true})
  })
  seek(0)
  return {seek,play:()=>reveal(open>=.5?0:1,false),destroy(){for(const url of urls)if(url)URL.revokeObjectURL(url)}}
}
