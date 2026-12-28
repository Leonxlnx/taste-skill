export const meta={
  id:'pairfold-bedside',title:'Pairfold bedside cabinets',brand:'Pairfold',kind:'layout',role:'chooser',
  tags:['furniture','wood','cabinetry','finishes','comparison'],ratio:1.55,parts:['bookmatch-bureau'],
  use:'Choose two different door materials or build a matching pair. One lacquer runs through the handles and the drawer interiors of both pieces.',
  interaction:'Use the arrows on each material strip to change that cabinet. Pull the grain sideways to move its seam, or tap a door to open it. Pick a shared lacquer below.',
  defaults:{brandName:'Pairfold',paper:'#faf9f4',ink:'#22221f',accent:'#ba3326',font:'Manrope, Arial, sans-serif',
    images:['@material/9','@material/6','@material/8'],finishes:[['Wood',610],['Stone',820],['Metal',690]],
    walls:['#e4d9c6','#c9d5d9'],lacquers:[['Poppy'],['Pine','#144136'],['Cobalt','#23369e']],duration:4400}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,on,svg}=api
  api.css(`
    .pair{position:absolute;inset:0;display:grid;grid-template-rows:81% 19%;isolation:isolate}
    .rooms{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));min-height:0}
    .room{display:grid;grid-template-columns:23% 77%;min-height:0}
    .room:last-child{grid-template-columns:77% 23%}
    .room:last-child .sample{order:2}
    .sample{position:relative;display:grid;grid-template-rows:1fr max-content 1fr;justify-items:center;align-items:center;
      isolation:isolate;overflow:hidden;background:var(--ink);color:var(--paper)}
    .sample img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:-2}
    .sample:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#1214101c,#0d101241 22%,#08080582 50%,#0d101241 78%,#12141014)}
    button{display:flex;align-items:center;justify-content:center;cursor:pointer;background:none;padding:0;border:0;touch-action:manipulation}
    .skip{width:100%;height:100%;align-items:flex-end;padding-bottom:min(1.7cqw,3cqh)}
    .skip:last-child{align-items:flex-start;padding: min(1.7cqw,3cqh) 0 0}
    .skip svg{height:min(4.5cqw,7.3cqh);width:35%;transition:transform .28s ease}
    .skip:hover svg{transform:translateY(-.46cqh)}
    .skip:last-child:hover svg{transform:translateY(.46cqh)}
    .skip:focus-visible{outline-offset:-5px}
    .sample strong{font-size:min(2.28cqw,3.8cqh);line-height:1.22;letter-spacing:-.05em;max-width:95%;
      display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .piece{position:relative;min-width:0;min-height:0}
    .brand{position:absolute;top:3.1%;left:50%;transform:translateX(-50%);z-index:2;
      display:flex;align-items:center;gap:.19em;font-size:min(6.6cqw,9.2cqh);font-weight:800;
      line-height:1;letter-spacing:-.077em;pointer-events:none}
    .brand svg{height:.76em;width:auto}
    .hint{position:absolute;left:15%;width:70%;bottom:22.45%;pointer-events:none;margin:0;
      font-size:min(1.52cqw,2.38cqh);font-weight:550;letter-spacing:-.025em;text-align:center}
    .finish{display:flex;align-items:center;justify-content:space-between;padding-inline:11.5cqw;
      font-size:min(1.74cqw,2.8cqh);font-weight:650;line-height:1.18;letter-spacing:-.045em}
    .swatches{display:flex;align-items:center;gap:2.55cqw}
    .swatches button{position:relative;flex-direction:column;gap:.43em;font-size:.81em;font-weight:600;
      letter-spacing:-.026em;min-width:4.15em}
    .swatches button span{max-width:6em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .knobs{position:relative;display:block;width:min(4.3cqw,6.6cqh);aspect-ratio:1.08;transition:transform .26s ease}
    .knobs:before,.knobs:after{content:'';position:absolute;inset:0 52.3% 0 0;border-radius:100% 0 0 100%/50% 0 0 50%;
      background:linear-gradient(141deg,#fff3,transparent 45%,#0004),var(--lacquer);
      box-shadow:inset .09em .08em .12em #fff5,inset -.08em -.08em .09em #0005,.08em .14em .14em #0003}
    .knobs:after{inset:0 0 0 52.3%;border-radius:0 100% 100% 0/0 50% 50% 0}
    .swatches span{padding-bottom:.24em;border-bottom:.14em solid transparent}
    .swatches [aria-pressed=true] span{border-color:currentColor}
    .swatches button:hover .knobs{transform:translateY(-.4cqh)}
    .estimate{display:flex;align-items:center;gap:.76em}
    .estimate output{font-size:1.89em;font-weight:700;line-height:1;letter-spacing:-.075em;font-variant-numeric:tabular-nums}
    @container(aspect-ratio < 11/10){
      .pair{grid-template-rows:76% 24%}
      .rooms{grid-template-columns:1fr;grid-template-rows:repeat(2,minmax(0,1fr))}
      .room{grid-template-columns:25% 75%}
      .room:last-child{grid-template-columns:75% 25%}
      .sample strong{font-size:min(5.1cqw,3.1cqh)}
      .skip{padding-bottom:1.3cqh}.skip:last-child{padding-top:1.3cqh}
      .skip svg{width:32%;height:min(10.8cqw,6.6cqh)}
      .brand{top:78.3%;left:5cqw;transform:none;font-size:min(7.7cqw,4.7cqh)}
      .hint{bottom:1.45%;left:2%;width:96%;font-size:min(3.35cqw,1.9cqh)}
      .finish{position:relative;padding:0;display:block;font-size:min(4.1cqw,2.5cqh)}
      .estimate{position:absolute;right:5cqw;top:9.58%;flex-direction:row-reverse;gap:.46em;height:min(7.7cqw,4.7cqh)}
      .estimate output{font-size:1.56em}
      .swatches{position:absolute;inset:32% 5cqw 18%;gap:0;justify-content:space-between}
      .swatches button{font-size:.9em;gap:.39em}
      .knobs{width:min(10cqw,5.7cqh)}
    }
  `)
  const pair=el('div',{class:'pair'},root)
  const rooms=el('div',{class:'rooms'},pair)
  const brand=el('div',{class:'brand'},pair)
  const symbol=svg('svg',{viewBox:'0 0 112 77','aria-hidden':true},brand)
  svg('path',{d:'M52 0C22 0 0 9 0 38S22 76 52 76V53C35 53 24 51 24 38S35 23 52 23ZM60 0C90 0 112 9 112 38S90 76 60 76V53C77 53 88 51 88 38S77 23 60 23ZM42 30H70V46H42Z',fill:'currentColor'},symbol)
  el('span',{},brand,brandName)
  el('p',{class:'hint'},pair,'Slide the grain to set the match. Tap a door to open.')
  const foot=el('div',{class:'finish'},pair)
  const controls=el('div',{class:'swatches',role:'group','aria-label':'Handle and drawer lacquer'},foot)
  el('span',{},controls,'Lacquer')
  const estimate=el('div',{class:'estimate'},foot)
  el('span',{},estimate,'The pair')
  const price=el('output',{'aria-label':'Combined price'},estimate)
  function fitName(){
    if(brandName===meta.brand)return
    brand.style.width='max-content'
    brand.style.whiteSpace='nowrap'
    brand.style.fontSize=''
    brand.style.height=''
    const w=pair.clientWidth,narrow=w<1.1*pair.clientHeight
    const limit=narrow?w*.86-estimate.offsetWidth:w*.7
    const natural=brand.offsetWidth
    if(limit<=0||natural<=limit)return
    const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(brand).fontSize)
    brand.style.height=size+'px'
    brand.style.fontSize=size*limit/natural+'px'
  }
  const finishes=meta.defaults.finishes.map(([label,amount],i)=>[String(p.finishes?.[i]?.[0]||label),Math.max(1,Math.round(Number(p.finishes?.[i]?.[1])||amount))])
  const paints=meta.defaults.lacquers.map(([label,colour],i)=>[String(p.lacquers?.[i]?.[0]||label),i?p.lacquers?.[i]?.[1]||colour:p.accent])
  const photo=i=>p.images?.[i%(p.images?.length||1)]||null
  const states=[{index:0,grain:.25,anchor:.25},{index:1,grain:.53,anchor:.53}]
  let paint=0
  function settings(side){
    const state=states[side],image=photo(state.index)
    return {paper:p.walls?.[side]||meta.defaults.walls[side],ink:p.ink,accent:paints[paint][1],
      position:state.anchor,images:image?[image]:[],duration:p.duration}
  }
  const pieces=states.map((state,side)=>{
    const which=side?'Second':'First'
    const room=el('div',{class:'room',role:'group','aria-label':which+' bedside cabinet'},rooms)
    const bar=el('div',{class:'sample'},room)
    const image=el('img',{alt:'',draggable:false},bar)
    function arrow(dir){
      const button=el('button',{type:'button',class:'skip','aria-label':which+' cabinet, '+(dir<0?'previous':'next')+' material'},bar)
      const g=svg('svg',{viewBox:'0 0 44 66','aria-hidden':true},button)
      svg('path',{d:'M22 64V4M3 24L22 4L41 24',fill:'none',stroke:'currentColor','stroke-width':3,
        transform:dir<0?null:'translate(44 66) scale(-1)'},g)
      on(button,'click',()=>step(dir))
      on(button,'keydown',e=>{
        if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return
        e.preventDefault();step(e.key==='ArrowDown'?1:-1)
      })
    }
    arrow(-1)
    const label=el('strong',{'aria-live':'polite'},bar)
    arrow(1)
    const cabinet=el('div',{class:'piece'},room)
    const part=api.part('bookmatch-bureau',cabinet,settings(side))
    function render(){
      label.textContent=finishes[state.index][0]
      if(photo(state.index))image.src=photo(state.index)
    }
    function step(dir){
      api.stop();state.index=(state.index+dir+finishes.length)%finishes.length
      state.anchor=state.grain;part.update(settings(side));render();update()
    }
    on(cabinet,'pointerdown',api.stop,true);on(cabinet,'keydown',api.stop,true)
    on(cabinet,'select',e=>{
      if(!Number.isFinite(e.detail?.position))return
      e.stopPropagation();state.grain=e.detail.position;update()
    })
    render()
    return part
  })
  const swatches=paints.map(([name,color],i)=>{
    const b=el('button',{type:'button'},controls)
    const knob=el('i',{class:'knobs','aria-hidden':true},b)
    knob.style.setProperty('--lacquer',color)
    el('span',{},b,name)
    on(b,'click',()=>{
      if(paint===i)return
      api.stop();paint=i
      pieces.forEach((piece,side)=>{states[side].anchor=states[side].grain;piece.update(settings(side))})
      update()
    })
    return b
  })
  function update(announce=true){
    const total=states.reduce((sum,state)=>sum+finishes[state.index][1],0)
    price.textContent='£'+total.toLocaleString('en-GB')
    if(announce)fitName()
    swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===paint)))
    if(announce)root.dispatchEvent(new CustomEvent('select',{detail:{
      index:paint,finish:paints[paint][0],total,pair:states.map(s=>({material:finishes[s.index][0],position:s.grain}))
    },bubbles:true,composed:true}))
  }
  function seek(t){
    pieces.forEach((piece,i)=>{
      const u=Math.min(1,Math.max(0,(t-i*.22)/.78))
      piece.seek(u)
      const state=states[i],m=.5-.5*Math.cos(Math.min(1,u/.58)*Math.PI)
      state.grain=state.anchor+(.85-state.anchor)*m
    })
  }
  update(false)
  if(brandName!==meta.brand){
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
