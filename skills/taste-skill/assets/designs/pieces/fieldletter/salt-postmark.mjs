export const meta={
  id:'salt-postmark',title:'Salt postmark',kind:'component',
  tags:['postcard','paper','coast','letter'],
  use:'Send a two-sided picture postcard with a short message and an illustrated postage stamp.',
  interaction:'Tap the postcard or turn it over by dragging across the long edge. Left and right arrows show the front and back.',
  ratio:1.55,
  defaults:{
    paper:'#F9F4DD',ink:'#113B50',accent:'#BA3521',font:'"Fraunces", Georgia, serif',
    images:['@coast/3','@garden/0'],
    text:'Dear Pacific,',
    note:'You sound just the same through the wall of the tent. All night I could hear you turning over in your sleep.',
    signature:'Love, Kit',recipient:'The Pacific Ocean\nWest of the last house\nOregon',
    town:'ASTORIA',date:'16 JUN',duration:1010
  }
}

export function mount(root,p,api){
  api.css(`
    .desk {position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;
      perspective:210cqmin;background:var(--ink);color:var(--ink)}
    .letter {position:relative;display:block;padding:0;border:0;appearance:none;background:none;cursor:grab;
      width:min(84cqw,129cqh);aspect-ratio:1.56;transform-style:preserve-3d;touch-action:pan-y;
      user-select:none;-webkit-tap-highlight-color:transparent;outline:0}
    .letter:active {cursor:grabbing}
    .face {position:absolute;display:block;inset:0;background:var(--paper);backface-visibility:hidden;
      box-shadow:0 .25cqmin .4cqmin #0517273b,0 1.55cqmin 2.5cqmin #031A3057;
      overflow:hidden;container-type:size;text-align:left;pointer-events:none}
    .letter:focus-visible .face {outline:.42cqmin solid var(--paper);outline-offset:.95cqmin}
    .obverse {transform:translateZ(.2px)}
    .obverse img {position:absolute;top:3%;left:2%;width:96%;height:94%;object-fit:cover}
    .obverse::after {content:"";position:absolute;inset:3% 2%;
      background:linear-gradient(180deg,transparent 35%,color-mix(in srgb,var(--ink) 49%,transparent))}
    .salute {position:absolute;left:6.25%;bottom:10%;color:var(--paper);font:italic 600 12.6cqw/1 var(--font);
      letter-spacing:-.061em;text-shadow:.15cqw .47cqw 0 var(--accent),0 0 1cqw #071B2E32;
      z-index:1;transform-origin:0 100%;transform:rotate(-5deg);white-space:nowrap;display:block}
    .reverse {transform:rotateY(180deg) translateZ(.2px)}
    .reverse::before {content:"";position:absolute;top:10%;bottom:10%;left:53%;
      width:max(1px,.1cqw);background:var(--accent);opacity:.63}
    .letter .body {position:absolute;top:14%;left:5.7%;width:40.7%;display:block;
      font:400 3.24cqw/1.26 var(--font);letter-spacing:-.027em;text-wrap:pretty;overflow-wrap:anywhere}
    .signed {display:block;margin-top:1.28em;color:var(--accent);font-style:italic}
    .address {position:absolute;left:58.3%;bottom:14%;width:35%;display:block;
      font:500 2.3cqw/2.5 "DM Sans",Arial,sans-serif;white-space:pre-line;overflow-wrap:anywhere;
      background:repeating-linear-gradient(transparent 0 calc(2.5em - .125cqw),color-mix(in srgb,var(--ink) 43%,transparent) 0 2.5em)}
    .stamp {position:absolute;top:7.3%;right:5.2%;width:15.5%;height:29%;
      display:block;transform:rotate(3deg);padding:1.1%;background:var(--accent);
      mask:radial-gradient(circle at center,transparent .36cqw,#000 .41cqw) -.66cqw -.66cqw/1.3cqw 1.3cqw,
        linear-gradient(black,black) center/94% 95% no-repeat}
    .stamp img {width:100%;height:100%;display:block;object-fit:cover;filter:saturate(.77)}
    .cancel {position:absolute;width:37%;height:auto;top:9%;left:58%;opacity:.88;transform:rotate(-11deg)}
  `)
  const desk=api.el('div',{class:'desk'},root)
  const card=api.el('button',{class:'letter',type:'button'},desk)
  const a=api.el('span',{class:'face obverse','aria-hidden':true},card)
  const b=api.el('span',{class:'face reverse','aria-hidden':true},card)
  api.el('img',{src:p.images?.[0]||null,alt:'',draggable:false},a)
  const title=api.el('span',{class:'salute'},a,p.text)
  title.style.fontSize=Math.min(13.45,141/Math.max(1,p.text.length))+'cqw'
  const body=api.el('span',{class:'body'},b,p.note)
  api.el('span',{class:'signed'},body,p.signature)
  body.style.fontSize=3.24*Math.min(1,Math.sqrt(133/Math.max(1,p.note.length+p.signature.length)))+'cqw'
  const recipient=api.el('span',{class:'address'},b,p.recipient)
  recipient.style.fontSize=Math.min(2.3,56/Math.max(1,...p.recipient.split('\n').map(s=>s.length)),8.7/Math.max(1,p.recipient.split('\n').length))+'cqw'
  const stamp=api.el('span',{class:'stamp'},b)
  api.el('img',{src:p.images?.[1%p.images.length]||null,alt:'',draggable:false},stamp)
  const seal=api.svg('svg',{class:'cancel',viewBox:'0 0 240 120',fill:'none',stroke:'currentColor','stroke-width':2.7},b)
  for(const r of [49,43])api.svg('circle',{cx:54,cy:60,r},seal)
  for(let i=0;i<4;i++)api.svg('path',{d:'M109 '+(40+i*14)+' q16 -9 32 0 t32 0 t32 0 t32 0'},seal)
  api.svg('path',{d:'M21 57 H87'},seal)
  for(const [value,y] of [[p.town,50],[p.date,76]]){
    api.svg('text',{x:54,y,fill:'currentColor',stroke:'none','text-anchor':'middle',
      'font-family':'"IBM Plex Mono",monospace','font-weight':'600',
      'font-size':Math.min(16,101/Math.max(1,value.length))},seal,value)
  }
  const front=p.text+' Turn the postcard over to read.'
  const reverse=[p.note,p.signature,p.recipient,'Turn the postcard over.'].join(' ')
  let t=0,start=null,moved=false,visible=null
  function draw(q){
    t=Math.min(1,Math.max(0,q))
    const lift=Math.sin(t*Math.PI)
    const angle=t+.125*lift
    card.style.transform='translateZ('+(6.5*lift)+'cqmin) rotateZ('+(-4+7*t)+'deg) rotateX('+(-7*lift)+'deg) rotateY('+(-180*angle)+'deg)'
    if(visible!==(angle<.5)){
      visible=angle<.5
      card.setAttribute('aria-label',visible?front:reverse)
      card.setAttribute('aria-pressed',String(!visible))
    }
  }
  function turn(target){
    const from=t
    api.tween(Math.max(1,p.duration*Math.abs(target-from)),x=>draw(from+(target-from)*x*x*(3-2*x)))
  }
  api.on(card,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();moved=false;start={x:e.clientX,from:t,front:visible,id:e.pointerId,width:Math.max(1,card.clientWidth)}
    card.setPointerCapture(e.pointerId)
  })
  api.on(card,'pointermove',e=>{
    if(e.pointerId!==start?.id)return
    const dx=Math.abs(e.clientX-start.x)
    if(dx<4&&!moved)return
    moved=true
    draw(start.from+(start.front?1:-1)*dx/(start.width*.56))
  })
  function settle(e){
    if(e.pointerId!==start?.id)return
    start=null
    if(moved||e.type==='pointercancel')turn(visible?0:1)
  }
  api.on(card,'pointerup',settle);api.on(card,'pointercancel',settle)
  api.on(card,'click',e=>{if(!moved||!e.detail)turn(visible?1:0);moved=false})
  api.on(card,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();turn(e.key==='ArrowLeft'?0:1)
  })
  draw(0)
  return {seek:draw,play:()=>turn(visible?1:0)}
}
