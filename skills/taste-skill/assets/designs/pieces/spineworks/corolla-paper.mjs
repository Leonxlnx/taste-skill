export const meta={
  id:'corolla-paper',title:'Corolla paper',kind:'component',ratio:1.55,
  tags:['paper engineering','botany','pop-up','book'],
  use:'Show three different flower structures as a folded botanical book with a changing paper sculpture.',
  interaction:'Pull outward from the crease to unfold the flower. Tap or use Left and Right for the other plates. Up opens the book and Down folds it.',
  defaults:{paper:'#9dab88',ink:'#234836',accent:'#bc302d',font:'Instrument Serif, Georgia, serif',
    names:['Anemone','Poppy','Dahlia'],species:['Anemone coronaria','Papaver rhoeas','Dahlia pinnata'],
    petals:['#b34578','#e5884b'],duration:3820}
}
export function mount(root,p,api){
  api.css(`
    .garden{position:absolute;inset:0;display:block;width:100%;height:100%;margin:0;padding:0;appearance:none;border:0;
      background:linear-gradient(125deg,#fff3,transparent 58%,#152a1c26);touch-action:pan-y;cursor:grab;user-select:none;text-align:left}
    .garden:active{cursor:grabbing}
    .garden:focus-visible{outline:3px solid var(--ink);outline-offset:-6px}
    .camera,.book,.bed{display:block;position:absolute;left:50%;top:50%;width:0;height:0;perspective:2160px;transform-style:preserve-3d;pointer-events:none}
    .book,.bed{perspective:none}
    .leaf,.card,.block,.board,.crease,.shadow,.blade,.bloom,.pistil,.stem{position:absolute;display:block}
    .leaf{width:412px;height:497px;top:-248px;left:-412px;transform-origin:100% 50%;transform-style:preserve-3d}
    .leaf.east{left:0;transform-origin:0 50%}
    .board{inset:-9px -1px -11px -10px;background:var(--ink);border-radius:4px;
      box-shadow:inset 1px 1px #fff3,0 4px #172f24,1px 7px 6px #101f144f;transform:translateZ(-18px)}
    .east .board{inset:-9px -10px -11px -1px}
    .block{inset:0 0 -12px -1px;background:repeating-linear-gradient(#eee5c8 0 1.2px,#b6a885 1.4px 2px,#e6d9bb 2px 3px);
      border-radius:0 0 3px 3px;box-shadow:0 3px 5px #17241938;transform:translateZ(-6px)}
    .card{inset:0;background:#f8f2d9;overflow:hidden;box-shadow:inset 0 1px #fff,inset 0 -1px #2019094a}
    .card:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent 40%,#ae9a6d24 84%,#6c634a36 97%,#46391969),
      repeating-linear-gradient(5deg,transparent 0 2px,#3c351307 2px 3px)}
    .east .card:before{transform:scaleX(-1)}
    .card strong,.card small{position:absolute;left:25px;bottom:15px;display:block;width:340px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.1;letter-spacing:-.042em;font-weight:400}
    .card small{font:500 16px/1.2 'Newsreader', Georgia, serif;bottom:27px;left:auto;right:26px;text-align:right;letter-spacing:0}
    .card .sprig{position:absolute;left:15px;top:10px;width:365px;height:395px}
    .east .sprig{transform:rotate(180deg);left:40px}
    .crease{width:12px;left:-5px;top:-249px;height:499px;background:linear-gradient(90deg,transparent,#59421e88 39%,#d1b480 50%,transparent 100%);transform:translateZ(1px)}
    .shadow{left:-419px;top:-240px;width:842px;height:503px;transform-origin:50% 50%;filter:blur(19px);background:#201a0b79}
    .bed{transform:translate3d(0,6px,9px)}
    .petal,.blade{position:absolute;display:block;transform-origin:50% 100%;overflow:visible}
    .bloom{width:513px;height:374px;left:-240px;top:-147px;border-radius:50%;filter:blur(20px);
      background:radial-gradient(ellipse,#44341091 16%,#32140035 52%,transparent 72%)}
    .pistil{width:72px;height:72px;top:-36px;left:-36px;border-radius:50%;transform:translateZ(52px);
      background:repeating-radial-gradient(circle,#3c271c 0 2px,#211c12 2.5px 4px);box-shadow:inset -5px -5px 9px #0e150dbb,inset 4px 3px 5px #ffe69945,1px 3px 4px #19160c94}
    .pistil:after{content:'';position:absolute;inset:5px;border:6px dotted #f2bf57;border-radius:50%;box-shadow:0 2px 1px #1117}
    .stem{width:2.4px;height:60px;background:#a86f2c;top:-60px;left:-1.2px;transform-origin:50% 100%}
    .stem:before{content:'';display:block;position:absolute;top:-4px;left:-3px;width:8px;height:13px;border-radius:50%;background:#fdc14b;box-shadow:inset -2px -2px #bf7324,1px 1px 1px #28190582}
  `)
  const add=(parent,cl)=>api.el('span',{class:cl},parent)
  const garden=api.el('button',{class:'garden',type:'button'},root),camera=add(garden,'camera'),book=add(camera,'book'),shadow=add(book,'shadow')
  const path=(svg,d,fill,attrs={})=>api.svg('path',{d,fill,...attrs},svg)
  const line=(svg,d,stroke,width=1,opacity=1)=>path(svg,d,'none',{stroke,'stroke-width':width,opacity})
  let title,species
  const leaves=[0,1].map(side=>{
    const leaf=add(book,side?'leaf east':'leaf')
    add(leaf,'board');add(leaf,'block')
    const card=add(leaf,'card')
    const pattern=api.svg('svg',{class:'sprig',viewBox:'0 0 365 395','aria-hidden':'true'},card)
    line(pattern,'M351 277 Q157 294 61 54','currentColor',1.8,.64)
    for(let i=0;i<8;i++){
      const t=(i+1)*.106
      const x=351*(1-t)**2+314*t*(1-t)+61*t*t,y=277*(1-t)**2+588*t*(1-t)+54*t*t
      const angle=-84+61*t
      for(const s of [-1,1]){
        const g=api.svg('g',{transform:'translate('+x+' '+y+') rotate('+(angle+s*42)+') scale('+(1-.32*t)+')',opacity:.68},pattern)
        line(g,'M0 0 Q-31 -21 0 -81 Q23 -20 0 0Z','currentColor',1.2)
        line(g,'M0 0 Q-4 -36 0 -80','currentColor',1)
        line(g,Array.from({length:6},(_,j)=>'M-2 '+(-7-j*8)+'l'+(s*8)+' -10').join(' '),'currentColor',.8)
      }
    }
    if(side)species=api.el('small',{},card)
    else title=api.el('strong',{},card)
    return leaf
  })
  add(book,'crease')
  const bed=add(book,'bed')
  let figure=-1,raised=.91,scale=1,selected=0,grip,parts=[],cast,threads,pistil
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=t=>.5-.5*Math.cos(clamp(t)*Math.PI)
  function leafShape(k,layer,n,size,wide,color,form){
    const green=layer===-1
    const node=api.svg('svg',{class:green?'blade':'petal',viewBox:'-80 -200 160 200',preserveAspectRatio:'none','aria-hidden':'true'},bed)
    Object.assign(node.style,{left:(-wide/2)+'px',top:(-size)+'px',width:wide+'px',height:size+'px',color})
    const left=green?'M0 0 C-35 -51 -70 -121 0 -198 L0 0Z':
      form===2?'M0 0 C-60 -41 -93 -133 0 -198 L0 0Z':
      'M0 0 C-38 -73 -79 -99 -70 -153 Q-61 -209 -16 -184 L0 -191 L0 0Z'
    const right=green?'M0 0 C40 -48 66 -116 0 -198 L0 0Z':
      form===2?'M0 0 C66 -40 95 -132 0 -198 L0 0Z':
      'M0 0 C45 -70 81 -101 70 -155 Q60 -202 26 -187 L0 -191 L0 0Z'
    path(node,left,'currentColor');path(node,right,'currentColor')
    path(node,left,'#fff6db',{opacity:green?.13:.18+.04*(k%3)})
    path(node,right,'#2b1110',{opacity:.09+.05*(k%4)})
    line(node,'M0 -1L0 -189','#ffe6ab',1.2,.6)
    if(green){
      const detail=[]
      for(let j=0;j<9;j++)for(const s of [-1,1]){
        const y=-15-j*17,extent=Math.sin(Math.PI*(j+1)/11)*31
        detail.push('M0 '+y+'l'+s*extent+' -35')
      }
      line(node,detail.join(' '),'#fbf3c7',.8,.5)
    }else{
      const detail=[]
      for(let j=-4;j<=4;j++){
        const end=(form===2?10:13)*j
        detail.push('M0 -4 Q'+.69*end+' -87 '+end+' '+(-181+Math.abs(j)*(form===2?18:4)))
      }
      line(node,detail.join(' '),'#fff5ce',.9,.26)
      path(node,'M0 0L-17 -46L0 -35L15 -53Z','#330f12',{opacity:.36})
    }
    parts.push({node,azimuth:k*360/n+layer*31+(k%2?3:-3),tilt:green?7:layer===1?42:19+(k%3)*6,layer})
  }
  function build(i){
    figure=i;bed.replaceChildren();parts=[]
    const name=String(p.names?.[i]??meta.defaults.names[i])
    title.textContent=name;title.style.fontSize=Math.min(77,670/Math.max(1,name.length))+'px'
    species.textContent=p.species?.[i]??meta.defaults.species[i]
    garden.setAttribute('aria-label',name+', '+species.textContent+'. Next flower')
    cast=add(bed,'bloom')
    const color=i===0?'var(--accent)':p.petals?.[i-1]||meta.defaults.petals[i-1]
    for(let j=0;j<6;j++)leafShape(j,-1,6,j%2?258:236,89,'var(--ink)',i)
    const total=[8,5,14][i]
    for(let j=0;j<total;j++)leafShape(j,0,total,201+(j%3)*8,[156,207,88][i],color,i)
    const inside=[5,4,10][i]
    for(let j=0;j<inside;j++)leafShape(j,1,inside,137+(j%3)*6,[121,163,75][i],color,i)
    threads=Array.from({length:24},()=>add(bed,'stem'))
    pistil=add(bed,'pistil')
  }
  function draw(v,i){
    raised=clamp(v)
    if(figure!==i)build(i)
    const closed=1-raised
    const elevation=5+66*closed
    camera.style.transform='scale('+(scale*(1-.028*closed))+')'
    book.style.transform='rotateZ(-6deg) translateY('+(40+104*closed)+'px) rotateX(32deg)'
    leaves.forEach((leaf,j)=>{leaf.style.transform='rotateY('+(j?-1:1)*elevation+'deg)'})
    shadow.style.transform='translate3d(8px,20px,-33px) scaleX('+Math.cos(elevation*Math.PI/180)+')'
    cast.style.transform='scaleX('+(.25+raised*.75)+')'
    cast.style.opacity=String(raised)
    for(const {node,azimuth,tilt,layer} of parts){
      const offset=layer===-1?2:layer===0?10:22
      const tip=tilt+(79-tilt)*closed
      node.style.transform='translateZ('+offset+'px) rotateZ('+(azimuth+closed*11)+'deg) rotateX('+-tip+'deg) scaleX('+(1-.67*closed)+')'
    }
    threads.forEach((el,j)=>{
      el.style.transform='translateZ(32px) rotateZ('+j*15+'deg) rotateX('+(-24-closed*47-j%3*7)+'deg)'
    })
    pistil.style.transform='translateZ(54px) scale('+(1-.42*closed)+')'
  }
  function commit(){
    if(selected===figure)return
    selected=figure;root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
  }
  function set(i,v){
    const old=figure,a=raised
    api.tween(p.duration*(i===old?.25:.63),t=>{
      if(i===old)draw(a+(v-a)*ease(t),old)
      else if(t<.44)draw(a*(1-ease(t/.44)),old)
      else draw(v*ease((t-.44)/.56),i)
      if(t===1)commit()
    })
  }
  api.resize((w,h)=>{scale=Math.min(w/1040,h/682);draw(raised,Math.max(0,figure))})
  api.on(garden,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();garden.setPointerCapture(e.pointerId)
    const rect=garden.getBoundingClientRect()
    grip={id:e.pointerId,x:e.clientX,dir:e.clientX>rect.x+rect.width/2?1:-1,start:raised,moved:false}
  })
  api.on(garden,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    const d=(e.clientX-grip.x)*grip.dir
    if(Math.abs(d)>4)grip.moved=true
    if(grip.moved)draw(grip.start+d/(290*scale||1),figure)
  })
  const end=e=>{
    if(!grip||grip.id!==e.pointerId)return
    if(!grip.moved&&e.type==='pointerup')set((figure+1)%3,1)
    else set(figure,raised<.38?0:1)
    grip=null
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(garden,name,end)
  api.on(garden,'click',e=>{if(!e.detail)set((figure+1)%3,1)})
  api.on(garden,'keydown',e=>{
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
    e.preventDefault()
    if(/Up|Down/.test(e.key))set(figure,Number(e.key==='ArrowUp'))
    else set((figure+(e.key==='ArrowRight'?1:2))%3,1)
  })
  function seek(t){draw(t<.42?1-ease(t/.42):ease((t-.42)/.58),t<.42?0:2)}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
