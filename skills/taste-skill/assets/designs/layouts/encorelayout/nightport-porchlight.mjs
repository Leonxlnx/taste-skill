export const meta={
  id:'nightport-porchlight',title:'Porchlight',brand:'Nightport',role:'ending',kind:'layout',
  parts:['earthset-cinema'],ratio:1.75,tags:['film poem','credits','photograph','moon','cinema'],
  use:'Close a short film poem with a final shot and its photographic credit.',
  interaction:'Play or pause the ending, drag the horizon to scrub or use the timeline with the arrow keys. Replay returns to the full photograph.',
  defaults:{brandName:'Nightport',paper:'#05050a',ink:'#f7f6ec',accent:'#c9daff',font:'Instrument Serif, Georgia, serif',
    images:['@cosmos/9'],text:'Porchlight',verse:'A light left on for me\nin all that dark.',
    photograph:'Earthset behind the Moon from Orion',credit:'NASA, Artemis II crew, art002e021278',duration:12400}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .theatre{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--paper)}
    .screen{position:absolute;inset:0 0 12%;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;
      transform-origin:50% 50%;will-change:transform,clip-path}
    .film{position:absolute;inset:0;pointer-events:none}
    .matte{position:absolute;inset:47% 0 -1%;pointer-events:none;background:linear-gradient(transparent,var(--paper) 99%)}
    .credits{position:absolute;left:59%;width:36%;top:44%;text-align:center;pointer-events:none;overflow-wrap:anywhere}
    .credits h2,.credits p{padding:0;margin:0;font-weight:400;text-wrap:balance}
    .credits h2{font-size:min(7.4cqw,12.4cqh);letter-spacing:-.034em;line-height:1.05;
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    .credits .verse{font:500 min(1.38cqw,2.4cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.026em}
    .credits .work{font-size:min(3.35cqw,5.75cqh);line-height:1.02;letter-spacing:-.027em;margin:.31em 0;
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .crescent{display:block;color:var(--accent);height:min(2.5cqw,4.7cqh);width:100%;margin:4.4cqh auto 3cqh}
    .bar{position:absolute;left:5.2%;right:5.2%;bottom:4%;height:11%;display:grid;align-items:center;
      grid-template-columns:auto 1fr auto;gap:4.9cqw}
    .press{display:flex;align-items:center;gap:.22em;letter-spacing:-.055em;font-size:min(3.45cqw,6.6cqh)}
    .press svg{height:1.35em;width:1.5em}
    .play{font:500 min(1.68cqw,3cqh)/1.1 'DM Sans',Arial,sans-serif;letter-spacing:-.035em;cursor:pointer;min-width:8.6em;
      display:flex;align-items:center;justify-content:flex-start;gap:.8em;padding:.35em 0;background:none;color:var(--ink);border:0}
    .play svg{width:2.55em;height:2.55em;transition:transform .28s}
    .play:hover svg{transform:scale(1.085)}
    .play:hover{color:var(--accent)}
    .track{position:relative;min-width:0;height:min(60px,10cqh);display:flex;align-items:center;cursor:pointer}
    .track svg{position:absolute;width:100%;height:100%;overflow:visible}
    .track input{position:absolute;inset:0;margin:0;padding:0;width:100%;height:100%;opacity:0;cursor:ew-resize}
    .track:focus-within{outline:2px solid var(--accent);outline-offset:3px}
    .planet{position:absolute;transform:translate(-50%,-50%);border-radius:50%;width:max(11px,1.14cqw);aspect-ratio:1;
      background:var(--accent);pointer-events:none;box-shadow:inset -.3em -.1em .12em #0005}
    .access{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
    @container(max-aspect-ratio:1/1){
      .screen{bottom:17%}
      .bar{left:6.7%;right:6.7%;height:14%;grid-template-columns:1fr auto;grid-template-rows:35% 65%;gap:0}
      .press{font-size:min(8.7cqw,5.6cqh)}
      .track{grid-row:1;grid-column:span 2;height:100%}
      .planet{width:max(11px,3.8cqw)}
      .play{font-size:min(4.5cqw,3.25cqh);min-width:0}
      .credits{left:6%;width:88%;top:65%}
      .credits h2{font-size:min(12.5cqw,7.7cqh);line-height:1.09}
      .credits .verse{font-size:min(4.1cqw,2.45cqh)}
      .credits .work{font-size:min(7cqw,4.15cqh);margin:.21em 0}
      .crescent{height:min(6cqw,2.7cqh);margin:1.4cqh auto 1.2cqh}
    }
    @container(min-aspect-ratio:5/2){.credits h2{font-size:10cqh}.credits .work{font-size:5cqh}}
  `)
  const s=api.svg,el=api.el
  const room=el('div',{class:'theatre'},root)
  const frame=el('div',{class:'screen'},room)
  const photo=el('div',{class:'film',inert:'','aria-hidden':true},frame)
  const shot=api.part('earthset-cinema',photo,{images:p.images,font:p.font,paper:p.paper,ink:p.ink,
    accent:p.accent,text:String(p.text),line:String(p.verse)})
  const matte=el('div',{class:'matte'},frame)
  el('p',{class:'access'},room,p.text+' · '+p.verse)
  const credits=el('div',{class:'credits'},room)
  el('h2',{},credits,p.text)
  el('p',{class:'verse'},credits,brandName===meta.brand?'A Nightport film poem':'A film poem by '+brandName)
  const moon=s('svg',{class:'crescent',viewBox:'0 0 136 32','aria-hidden':true},credits)
  for(const [x,angle] of [[11,0],[125,180]]){
    s('path',{d:'M0 -10A10 10 0 1 0 0 10A14 14 0 0 1 0 -10',fill:'currentColor',
      transform:'translate('+x+' 16) rotate('+angle+')'},moon)
  }
  s('path',{d:'M36 4A12 12 0 0 0 36 28ZM100 4A12 12 0 0 1 100 28Z',fill:'currentColor'},moon)
  s('circle',{cx:68,cy:16,r:15,fill:'currentColor'},moon)
  el('p',{class:'verse'},credits,'Photograph')
  el('p',{class:'work'},credits,p.photograph)
  el('p',{class:'verse'},credits,p.credit)
  const bar=el('div',{class:'bar'},room)
  const brand=el('div',{class:'press'},bar)
  const seal=s('svg',{viewBox:'0 0 64 58','aria-hidden':true},brand)
  s('path',{d:'M8 45V28C8 2 48 -3 53 24Q44 8 33 12Q18 15 18 29V51L8 55Z',fill:'currentColor'},seal)
  s('path',{d:'M56 13V32C56 57 16 62 11 35Q20 51 31 47Q46 44 46 30V8L56 4Z',fill:'currentColor'},seal)
  s('path',{d:'M32 14Q33 28 44 29Q33 30 32 44Q31 30 20 29Q31 28 32 14',fill:'var(--accent)'},seal)
  const studio=el('span',{},brand,brandName)
  if(brandName!==meta.brand){
    const spaces=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
    const cut=spaces.sort((a,b)=>Math.abs(a-brandName.length/2)-Math.abs(b-brandName.length/2))[0]
    if(cut&&brandName.length>12)studio.textContent=brandName.slice(0,cut)+'\n'+brandName.slice(cut).trimStart()
    studio.style.whiteSpace='pre'
    brand.style.width='max-content'
    brand.style.lineHeight='.98'
    function fit(){
      brand.style.fontSize=''
      const tall=root.clientWidth<=root.clientHeight
      const size=seal.getBoundingClientRect().height/1.35
      const scale=Math.min(1,root.clientWidth*(tall?.49:.25)/Math.max(1,brand.scrollWidth),
        bar.clientHeight*(tall?.59:.9)/Math.max(1,brand.scrollHeight))
      if(size&&scale>0&&scale<1)brand.style.fontSize=size*scale+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const track=el('div',{class:'track'},bar)
  const orbit=s('svg',{viewBox:'0 0 1000 100',preserveAspectRatio:'none','aria-hidden':true},track)
  const arc={d:'M0 72 Q500 -15 1000 72',fill:'none',stroke:'currentColor','vector-effect':'non-scaling-stroke'}
  s('path',{...arc,opacity:.43},orbit)
  const path=s('path',{...arc,pathLength:1,'stroke-width':1.65},orbit)
  const planet=el('div',{class:'planet','aria-hidden':true},track)
  const dial=el('input',{type:'range',min:0,max:1000,step:5,value:0,'aria-label':'Film position'},track)
  const toggle=el('button',{type:'button',class:'play'},bar)
  const disc=s('svg',{viewBox:'0 0 48 48','aria-hidden':true},toggle)
  s('circle',{cx:24,cy:24,r:23,fill:'currentColor'},disc)
  const symbol=s('path',{fill:'var(--paper)'},disc)
  const label=el('span',{},toggle)
  const smooth=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
  const duration=Math.max(1500,Number(p.duration)||12400)
  let t=0,playing=false,tall=false,grab=null,last=''
  function draw(q){
    t=Math.min(1,Math.max(0,q))
    const fold=smooth((t-.53)/.36),reveal=smooth((t-.675)/.29)
    shot.seek(smooth(t/.515))
    frame.style.transform=tall?'translateY('+(-24*fold)+'%) scale('+(1-.46*fold)+')':
      'translateX('+(-20.5*fold)+'%) scale('+(1-.452*fold)+')'
    frame.style.clipPath='ellipse('+(94-44*fold)+'% '+(94-44*fold)+'% at 50% 50%)'
    matte.style.opacity=String(1-fold)
    credits.style.transform='translateY('+(-38-12*reveal)+'%)'
    credits.style.opacity=String(reveal)
    credits.setAttribute('aria-hidden',String(reveal<.3))
    dial.value=String(t*1000)
    dial.setAttribute('aria-valuetext',Math.round(t*duration/100)/10+' of '+duration/1000+' seconds')
    path.setAttribute('stroke-dasharray',t+' 1')
    planet.style.left=(100*t)+'%'
    planet.style.top=(72-174*t*(1-t))+'%'
    const text=playing?'Pause':t>=1?'Watch again':t===0?'Play ending':'Continue'
    if(text===last)return
    last=label.textContent=text
    symbol.setAttribute('d',playing?'M17 15H22V33H17ZM26 15H31V33H26Z':t>=1?
      'M15 22Q17 12 27 14Q38 17 33 29Q28 39 17 33L19 30Q28 34 31 25Q32 17 24 17Q19 17 18 22H23L16 29L10 22Z':'M18 13L35 24L18 35Z')
  }
  function seek(q){playing=false;draw(q)}
  function run(from){
    if(api.reduced){seek(1);return}
    playing=true
    api.tween(duration*(1-from),u=>{if(u===1)playing=false;draw(from+(1-from)*u)})
  }
  function togglePlay(){
    if(playing){api.stop();seek(t);return}
    if(api.reduced&&t===1){seek(0);return}
    run(t===1?0:t)
  }
  api.on(toggle,'click',togglePlay)
  api.on(dial,'input',()=>{api.stop();seek(+dial.value/1000)})
  api.on(dial,'keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)togglePlay()}})
  api.on(frame,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    grab={x:e.clientX,id:e.pointerId,from:t,running:playing}
    api.stop();seek(t);frame.setPointerCapture(e.pointerId)
  })
  api.on(frame,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3||grab.moved){
      grab.moved=true
      seek(grab.from+dx/Math.max(1,room.clientWidth*.68))
    }
  })
  api.on(frame,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const g=grab;grab=null
    if(!g.moved&&!g.running)togglePlay()
  })
  api.on(frame,'lostpointercapture',()=>{grab=null})
  api.resize((w,h)=>{tall=w<=h;draw(t)})
  return {seek,play:()=>run(0)}
}
