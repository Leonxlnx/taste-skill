export const meta={
  id:'brass-quarto',title:'Brass quarto',kind:'component',ratio:1.52,
  tags:['spiral binding','art','museum','book'],
  use:'Set paintings opposite their titles and makers in a wire-bound exhibition catalogue.',
  interaction:'Pull a page across the coil, tap either page or step through the plates with Left and Right.',
  defaults:{paper:'#375d47',ink:'#232925',accent:'#987539',font:'Instrument Serif, Georgia, serif',
    images:['@art/0','@art/7','@art/9','@art/8'],
    artists:['Vincent|van Gogh','Frédéric|Bazille','Claude|Monet','Claude|Monet'],
    works:['Adeline Ravoux','Portrait of Renoir','The Red Kerchief','Spring Flowers'],
    dates:['1890','1867','c. 1868–73','1864'],duration:3150}
}

export function mount(root,p,api){
  const artists=p.artists?.length?p.artists:meta.defaults.artists,n=artists.length
  const get=(values,i)=>String(values?.[i%(values?.length||1)]??'')
  const mod=i=>((i%n)+n)%n
  api.css(`
    .desk{position:absolute;inset:0;touch-action:pan-y;user-select:none;background:linear-gradient(125deg,#d9e8d319,transparent 58%,#15201936)}
    .spread{position:absolute;top:50%;left:50%;width:0;height:0}
    .cloth,.lay,.stack,.wire,.folds,.turn,.sliver,.surface,.hit{position:absolute}
    .cloth{width:912px;height:576px;left:-456px;top:-278px;border-radius:4px;
      background:repeating-linear-gradient(78deg,transparent 0 2px,#ffffff0d 2px 3px),var(--ink);
      box-shadow:1px 3px #1c211f,2px 8px 10px #10191480,12px 30px 34px #0e160f63}
    .stack{left:-445px;top:-272px;width:890px;height:562px;background:repeating-linear-gradient(0deg,#ada899,#f5f2e7 1px,#c7c3b9 2px,#f5f5ee 3px);border-radius:1px 1px 4px 4px;box-shadow:1px 3px 4px #0005}
    .stack:after{content:'';position:absolute;left:440px;top:0;width:10px;height:100%;background:#272722}
    .lay,.hit{width:440px;height:550px;top:-275px;left:-441px}
    .right{left:1px}
    .surface{width:440px;height:550px;left:0;top:0;background:#f8f6e9;overflow:hidden}
    .surface.art{background:#f4f1e4}
    .surface.art img{position:absolute;inset:37px 24px 37px 42px;width:374px;height:476px;object-fit:cover;box-shadow:0 0 0 1px #1111}
    .surface.words{padding:42px 44px 30px 34px}
    .words strong{display:block;font-weight:400;line-height:.96;letter-spacing:-.043em;white-space:nowrap;overflow:hidden}
    .words small,.words span{position:absolute;left:36px;width:343px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 24px/1.35 'Newsreader', Georgia, serif;bottom:55px;letter-spacing:-.032em}
    .words small{bottom:29px;font:400 15px/1.5 'IBM Plex Mono',monospace;letter-spacing:.027em}
    .words svg{position:absolute;top:299px;width:98px;height:98px;left:34px;color:var(--accent)}
    .surface:after{content:'';position:absolute;inset:0;
      background:linear-gradient(90deg,transparent 68%,#0001 92%,#0002 97%,#fff5 99%,#28221d47 100%);
      box-shadow:inset 0 1px #fff9,inset 0 -1px #0002}
    .art:after{transform:scaleX(-1)}
    .wire{top:-270px;left:-34px;width:68px;height:540px;pointer-events:none;z-index:4}
    .folds{width:880px;height:550px;left:-440px;top:-275px;perspective:2200px;pointer-events:none;z-index:3}
    .turn{inset:0;transform-style:preserve-3d}
    .sliver{top:0;left:440px;width:44.65px;height:550px;transform-origin:0 50%;transform-style:preserve-3d}
    .face{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;transform:translateZ(.2px)}
    .rear{transform:rotateY(180deg) translateZ(.2px)}
    .face:after{content:'';position:absolute;inset:0;background:#47301a;opacity:var(--tone)}
    .hit{z-index:5;padding:0;appearance:none;border:none;background:none;cursor:grab}
    .hit:active{cursor:grabbing}
    .hit:focus-visible{outline:4px solid #fff;outline-offset:10px}
    .fall{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#2c26177d,transparent);transform-origin:0 50%}
    .left .fall{transform-origin:100% 50%;background:linear-gradient(-90deg,#2c26177d,transparent)}
  `)
  const add=(parent,cl)=>api.el('div',{class:cl},parent)
  const desk=api.el('div',{class:'desk',role:'group','aria-label':'Illustrated catalogue'},root),spread=add(desk,'spread')
  add(spread,'cloth');add(spread,'stack')
  const left=add(spread,'lay left'),right=add(spread,'lay right'),turn=add(add(spread,'folds'),'turn')
  const wire=api.svg('svg',{class:'wire',viewBox:'0 0 68 540','aria-hidden':'true'},spread)
  for(let j=0;j<18;j++){
    const g=api.svg('g',{transform:'translate(0 '+(15+j*30)+')'},wire)
    for(const x of [12,56]){
      const y=x===12?3:-2
      api.svg('ellipse',{cx:x,cy:y+1,rx:6.1,ry:7,fill:'#fff'},g)
      api.svg('ellipse',{cx:x,cy:y,rx:5.7,ry:6.5,fill:'#211d18'},g)
    }
    const arc='M12 3 C 10 -12 54 -19 56 -2'
    for(const [color,w,dy] of [['#21170948',7.4,6],['#261d0f',6.3,1],['#765326',5.5,0],['currentColor',4.2,-.4],['#f5d992',2,-1],['#fff7e2',.7,-1.7]]){
      api.svg('path',{d:arc,stroke:color,fill:'none','stroke-width':w,'stroke-linecap':'round',transform:'translate(0 '+dy+')'},g)
    }
    api.svg('path',{d:'M23 -7 Q28 -9 33 -9',stroke:'#fff8d8','stroke-width':3,fill:'none',opacity:.63},g)
  }
  wire.style.color='var(--accent)'
  const make=(i,art)=>{
    const sheet=api.el('div',{class:'surface '+(art?'art':'words')})
    if(art){
      if(p.images?.length)api.el('img',{src:get(p.images,i),alt:'',draggable:false},sheet)
    }else{
      const names=get(artists,i).split('|').slice(0,2)
      const sz=Math.min(111,760/Math.max(1,...names.map(a=>a.length)))
      for(const line of names)api.el('strong',{},sheet,line.slice(0,30)).style.fontSize=Math.max(22,sz)+'px'
      const mark=api.svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true'},sheet)
      for(let j=0;j<9;j++)api.svg('ellipse',{cx:50,cy:50,rx:13+i%4*2,ry:47,fill:'none',stroke:'currentColor','stroke-width':1.3,transform:'rotate('+(20*j+i*11)+' 50 50)'},mark)
      api.el('span',{},sheet,get(p.works,i))
      api.el('small',{},sheet,get(p.dates,i))
    }
    return sheet
  }
  const prev=api.el('button',{class:'hit',type:'button'},spread)
  const next=api.el('button',{class:'hit right',type:'button'},spread)
  const strips=Array.from({length:10},()=>{
    const strip=add(turn,'sliver')
    return {strip,front:add(strip,'face'),back:add(strip,'face rear')}
  })
  let current=0,plate=NaN,fold=NaN,scale=1,selected=0,grip,ls,rs
  function redraw(v){
    current=v
    const i=Math.floor(v),t=v-i,swung=t>.0001&&t<.9999
    const side=mod(Math.round(v))
    desk.setAttribute('aria-label',get(artists,side).replace('|',' ')+' · '+get(p.works,side))
    prev.setAttribute('aria-label','Previous painting. '+get(p.works,mod(side-1)))
    next.setAttribute('aria-label','Next painting. '+get(p.works,mod(side+1)))
    const key=swung?i+.5:Math.round(v)
    if(plate!==key){
      plate=key
      left.replaceChildren(make(mod(Math.floor(key)),false));ls=add(left,'fall')
      right.replaceChildren(make(mod(Math.ceil(key)),true));rs=add(right,'fall')
    }
    turn.style.display=swung?'block':'none'
    if(!swung){ls.style.opacity=rs.style.opacity='0';return}
    if(fold!==i){
      fold=i
      const a=make(mod(i),true),b=make(mod(i+1),false)
      strips.forEach(({front,back},k)=>{
        const x=a.cloneNode(true),y=b.cloneNode(true)
        x.style.left=(-k*44)+'px';y.style.left=((k-9)*44)+'px'
        front.replaceChildren(x);back.replaceChildren(y)
      })
    }
    let x=0,z=2
    const wave=Math.sin(t*Math.PI)
    strips.forEach(({strip},k)=>{
      const theta=t*Math.PI+(.59-k*.113)*wave
      strip.style.transform='translate3d('+x+'px,0,'+z+'px) rotateY('+-theta+'rad)'
      strip.style.setProperty('--tone',wave*(.17+.115*Math.cos(3*theta)))
      x+=44*Math.cos(theta);z+=44*Math.sin(theta)
    })
    ls.style.opacity=wave*t;rs.style.opacity=wave*(1-t)
    ls.style.transform='scaleX('+(.25+t*.75)+')'
    rs.style.transform='scaleX('+(1-.75*t)+')'
  }
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function commit(){
    const index=mod(Math.round(current))
    if(index===selected)return
    selected=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function change(goal){
    const from=current
    api.tween(p.duration*.32,t=>{redraw(from+(goal-from)*ease(t));if(t===1)commit()})
  }
  api.resize((w,h)=>{
    scale=Math.min(w/1040,h/709)
    spread.style.transform='scale('+scale+') rotate(-3deg)'
  })
  ;[prev,next].forEach((btn,i)=>{
    const d=i*2-1
    api.on(btn,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();btn.setPointerCapture(e.pointerId)
      grip={x:e.clientX,id:e.pointerId,v:current,drag:false}
    })
    api.on(btn,'pointermove',e=>{
      if(!grip||grip.id!==e.pointerId)return
      const dx=grip.x-e.clientX
      if(Math.abs(dx)>4)grip.drag=true
      if(grip.drag)redraw(grip.v+Math.max(-1,Math.min(1,dx/(640*scale||1))))
    })
    const release=e=>{
      if(!grip||grip.id!==e.pointerId)return
      const step=e.type==='pointerup'&&!grip.drag?d:0
      grip=null;change(Math.round(current)+step)
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(btn,name,release)
    api.on(btn,'click',e=>{if(!e.detail)change(Math.round(current)+d)})
  })
  api.on(desk,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();change(Math.round(current)+(e.key==='ArrowRight'?1:-1))
  })
  redraw(0)
  function seek(t){
    const v=t*Math.min(n-1,2),i=Math.floor(v)
    redraw(i+ease(v-i))
  }
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
