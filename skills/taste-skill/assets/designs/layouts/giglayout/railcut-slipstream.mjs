export const meta={
  id:'railcut-slipstream',title:'Slipstream on vinyl',kind:'layout',brand:'Railcut',role:'feature',ratio:1.55,
  parts:['express-register','risograph-drift'],tags:['record sleeve','vinyl','music','duotone','catalogue'],
  use:'Turn a duotone sleeve from a cyclist in motion to the running order on the reverse.',
  interaction:'Click the pressing or choose Track list. Drag across the sleeve to scrub the print change. Use the arrow keys to select a face.',
  defaults:{
    brandName:'Railcut',
    paper:'#dee3ed',ink:'#0929a8',accent:'#fff54a',font:'Anton, Impact, sans-serif',
    text:'SLIPSTREAM',artist:'Roue Libre',label:'Railcut',images:['@motion/7'],alt:'A cyclist leans over the handlebars as a stone wall streaks past.',duration:1510,
    tracks:[
      ['A','Out of the Gate','4.12'],['A','Slipstream','6.27'],['A','Crosswind','5.53'],
      ['B','False Flat','5.31'],['B','On the Rivet','7.04'],['B','Red Kite','3.46']
    ]
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const imprint=p.label===meta.defaults.label?brandName:String(p.label??brandName)
  const tracks=Array.isArray(p.tracks)&&p.tracks.length?p.tracks:meta.defaults.tracks
  api.css(`
    .pressing{width:100%;height:100%;background:var(--paper);position:relative;
      --size:min(51.5cqw,75.4cqh);--blue:var(--ink);--yellow:var(--accent);--type:var(--font);
      font-family:Archivo,Arial,sans-serif;color:var(--blue)}
    .pair,.colophon{width:calc(var(--size)*1.71);position:absolute;left:50%;transform:translateX(-50%)}
    .pair{height:var(--size);top:45.1%;transform:translate(-50%,-50%);isolation:isolate;user-select:none}
    .sleeve{width:var(--size);height:var(--size);position:absolute;top:0;left:0;z-index:2;
      box-shadow:0 2px 2px #09175833,.2cqw .38cqw .58cqw #0716422b,.54cqw 1cqw 2.4cqw #0e16402f;
      transform-origin:50% 52%}
    .sleeve:after{content:'';position:absolute;inset:0;pointer-events:none;z-index:4;
      background:linear-gradient(90deg,#00103d26,transparent .32%,#fff4 .55%,transparent .85%,transparent 99.3%,#01081725 100%);
      box-shadow:inset 0 1px 0 #ffffff66,inset 0 -1px 0 #00091d33}
    .face{position:relative;width:100%;height:100%;overflow:hidden;container-type:size;color:var(--blue);
      background:var(--yellow);font-family:Archivo,Arial,sans-serif}
    .title{position:absolute;inset:0 0 70%;z-index:1}
    .race{position:absolute;inset:30% 0 0;background:var(--blue);overflow:hidden}
    .print{position:absolute;inset:0;mix-blend-mode:screen;filter:grayscale(1) brightness(.77) contrast(2.15)}
    .race img,.reverse img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .race img{inset:-9.5% auto auto -5%;width:110%;height:110%}
    .wake{filter:url(#railcut-streak);mask-image:radial-gradient(ellipse 25% 53% at 51% 52%,transparent 64%,#000 98%)}
    .race:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,transparent 61%,#03145fbf 81%,#071d77eb)}
    .artist{position:absolute;left:5.25%;right:5.4%;bottom:4.6%;display:flex;align-items:end;justify-content:space-between;
      color:var(--yellow);font-size:8.6cqw;font-weight:840;letter-spacing:-.063em;line-height:.98;overflow-wrap:anywhere;gap:3cqw}
    .artist svg{width:19.8%;height:auto;flex:none}
    .reverse{background:var(--blue);color:var(--yellow)}
    .reverse .photo{position:absolute;inset:0 0 75%;background:var(--blue)}
    .reverse img{object-position:center 31%;mix-blend-mode:screen;filter:grayscale(1) contrast(1.48)}
    .tracks{position:absolute;inset:30% 5.7% 6%;display:flex;flex-direction:column;justify-content:space-between;gap:1.25cqh}
    .track{font-weight:690;font-size:6.12cqw;letter-spacing:-.053em;line-height:1.06;display:grid;grid-template-columns:16% minmax(0,1fr) auto;gap:2%;align-items:baseline}
    .track span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .track span:first-child,.track span:last-child{font-size:.77em;font-weight:510;letter-spacing:-.037em;font-variant-numeric:tabular-nums}
    .track.split{margin-top:5cqh}
    .record{position:absolute;width:calc(var(--size)*.981);height:calc(var(--size)*.981);right:0;top:.95%;
      border-radius:50%;isolation:isolate;overflow:hidden;container-type:size;
      box-shadow:0 1px 0 #0b174a,0 3px 4px #01073050,.2cqw .67cqw 1.35cqw #10234733;
      background:radial-gradient(circle,transparent 67.7%,#0d194355 68%,#fff3 68.5%,transparent 69%,#020d5a77 70%),
      conic-gradient(from 6deg,#020b4566,#fff2 10deg,#03165a55 27deg,#08165800 48deg,#fff1 60deg,#fff5 73deg,
        #fff1 76deg,#00062e66 95deg,#07195944 114deg,#fff1 127deg,#fff4 133deg,#040f4644 157deg,
        #01073466 178deg,#fff2 188deg,#02073177 210deg,transparent 228deg,#fff5 251deg,#fff2 257deg,#07195922 280deg,
        #02073455 293deg,#fff3 313deg,#fff1 316deg,#07185155 343deg,#020b4566),
      var(--blue)}
    .record:before,.record:after{content:'';position:absolute;inset:2.1%;border-radius:50%;pointer-events:none}
    .record:before{background:repeating-radial-gradient(circle at center,#05072736 0,#09104325 .48px,#ffffff35 1.19px,transparent 1.98px,#0d162d21 max(2.85px,.56cqw))}
    .record:after{background:radial-gradient(circle,transparent 23%,#040c4144 23.3%,transparent 24.7%,transparent 26%,#fff4 26.3%,#080e4580 26.5%,transparent 27.1%,
      transparent 42%,#04124255 42.2%,#fff5 42.64%,transparent 42.9%,transparent 56.15%,#04124266 56.44%,#fff4 56.9%,transparent 57.15%,
      transparent 69.5%,#00084240 70.2%,transparent 70.6%)}
    .label{position:absolute;z-index:2;inset:33.7%;border-radius:50%;background:var(--yellow);color:var(--blue);
      box-shadow:0 0 0 .11cqw #01061e66,inset 0 0 0 .3cqw #fff4;display:grid;place-items:center}
    .label svg{position:absolute;inset:0;width:100%;height:100%;font-size:11px;font-weight:780;letter-spacing:.018em;fill:currentColor}
    .label:before,.label:after{content:'';position:absolute;border-radius:50%}
    .label:before{inset:9%;border:.16cqw solid currentColor}
    .label:after{width:2.57cqw;height:2.57cqw;z-index:2;background:var(--paper);box-shadow:inset .2cqw .18cqw .34cqw #03104b66}
    .side{position:absolute;left:28%;top:50%;transform:translateY(-50%);font-family:var(--type);font-size:6.4cqw;line-height:1}
    .rpm{position:absolute;right:25%;top:50%;transform:translateY(-50%);font-size:2.16cqw;font-weight:760;letter-spacing:-.075em}
    .colophon{top:86%;bottom:1.6%;display:flex;justify-content:space-between;align-items:center;gap:2cqw}
    .logotype{display:flex;align-items:center;gap:.26em;font-size:clamp(23px,min(3.21cqw,5.25cqh),60px);letter-spacing:-.071em;
      font-weight:840;line-height:1}
    .logotype svg{width:1.46em;height:.88em;flex:none}
    .pressing button{appearance:none;padding:0;border:0;background:none;color:inherit;cursor:pointer}
    .pressing button:focus-visible{outline:3px solid var(--blue);outline-offset:6px}
    .pressing .touch{position:absolute;inset:0;z-index:4;display:block;width:100%;height:100%;
      touch-action:pan-y pinch-zoom;user-select:none;cursor:grab}
    .pressing .touch:active{cursor:grabbing}
    .flip{font-size:clamp(17px,min(2.07cqw,3.55cqh),44px);min-height:44px;font-weight:570;letter-spacing:-.045em;
      display:flex;align-items:center;gap:.52em;line-height:1}
    .flip svg{width:1.48em;height:1.4em;transition:transform 420ms ease}
    .flip:hover svg{transform:rotate(30deg)}
    .flip:hover span{text-decoration:underline;text-underline-offset:.2em}
    @container (max-aspect-ratio: 9/10){
      .pressing{--size:min(85cqw,46.6cqh)}
      .pair,.colophon{width:var(--size)}
      .pair{height:calc(var(--size)*1.71);top:44.9%}
      .sleeve{top:auto;bottom:0}
      .record{right:.95%;top:0}
      .logotype{font-size:clamp(20px,6.6cqw,40px)}
      .flip{font-size:clamp(15px,4.7cqw,28px)}
    }
    @container (min-aspect-ratio: 9/10) and (max-aspect-ratio: 6/5){
      .pair{top:46.5%}
      .colophon{top:78%;bottom:6%}
    }
  `)
  const stage=el('div',{class:'pressing'},root)
  const pair=el('div',{class:'pair'},stage)
  const record=el('div',{class:'record','aria-hidden':true},pair)
  const label=el('div',{class:'label'},record)
  const circle=svg('svg',{viewBox:'0 0 100 100'},label)
  svg('path',{id:'railcut-orbit',d:'M50 50m-28 0a28 28 0 1 1 56 0a28 28 0 1 1-56 0',fill:'none'},circle)
  const rim=svg('text',{'text-anchor':'middle'},circle)
  const lettering=svg('textPath',{href:'#railcut-orbit',startOffset:'25%'},rim,imprint.toUpperCase())
  if(imprint!==meta.brand){
    // Leave the bottom half of the 28-unit orbit to the album title.
    const ruler=api.el('canvas').getContext('2d')
    function fitOrbit(){
      ruler.font='780 11px Archivo,Arial,sans-serif'
      const text=lettering.textContent
      const advance=ruler.measureText(text).width+.2*Array.from(text).length
      lettering.setAttribute('font-size',11*Math.min(1,75/Math.max(1,advance)))
    }
    fitOrbit()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitOrbit()})
  }
  svg('textPath',{href:'#railcut-orbit',startOffset:'75%'},rim,String(p.text).toUpperCase())
  const side=el('span',{class:'side'},label,'A')
  el('span',{class:'rpm'},label,'33⅓')
  const sleeve=el('div',{class:'sleeve'},pair)
  const front=el('div',{class:'face'})
  const rear=el('div',{class:'face reverse'})
  const print=api.transition('risograph-drift',sleeve,front,rear,{paper:p.accent,ink:p.ink,accent:'#fa3550',turquoise:'#76efff'})
  const head=el('div',{class:'title'},front)
  const kinetic=api.part('express-register',head,{text:p.text,font:p.font,paper:p.accent,ink:p.ink,accent:'#ec4545'})
  const race=el('div',{class:'race'},front)
  const photo=el('div',{class:'photo'},rear)
  let wake
  if(p.images?.length){
    const src=p.images[0]
    const vector=svg('svg',{width:0,height:0,'aria-hidden':true},race)
    const filter=svg('filter',{id:'railcut-streak',primitiveUnits:'objectBoundingBox','color-interpolation-filters':'sRGB'},svg('defs',{},vector))
    svg('feGaussianBlur',{stdDeviation:'.047 0',edgeMode:'duplicate'},filter)
    const plate=el('div',{class:'print'},race)
    el('img',{src,alt:src?String(p.alt??''):'',draggable:false},plate)
    wake=el('img',{src,class:'wake',alt:'',draggable:false},plate)
    el('img',{src,alt:'',draggable:false},photo)
  }
  function rails(parent){
    const logo=svg('svg',{viewBox:'0 0 100 60',fill:'currentColor','aria-hidden':true},parent)
    for(let i=0;i<3;i++)svg('path',{d:'M0 60H20L44 0H24Z',transform:'translate('+(i*28)+' 0)'},logo)
  }
  const artist=el('div',{class:'artist'},front)
  el('span',{},artist,p.artist)
  rails(artist)
  const trackBox=el('div',{class:'tracks'},rear)
  const counts=new Map()
  for(const [i,track] of tracks.entries()){
    const [letter,name,length]=track
    counts.set(letter,(counts.get(letter)||0)+1)
    const split=i>0&&letter!==tracks[i-1][0]
    const row=el('div',{class:'track'+(split?' split':'')},trackBox)
    row.style.fontSize=Math.min(6.12,38/tracks.length)+'cqw'
    el('span',{},row,letter+counts.get(letter))
    el('span',{title:name},row,name)
    el('span',{},row,length)
  }
  const touch=el('button',{class:'touch',type:'button'},pair)
  const bar=el('div',{class:'colophon'},stage)
  const mark=el('div',{class:'logotype'},bar)
  rails(mark)
  const publisher=el('span',{},mark,imprint)
  const flip=el('button',{class:'flip',type:'button'},bar)
  const action=el('span',{},flip)
  const turn=svg('svg',{viewBox:'0 0 40 36',fill:'none','aria-hidden':true},flip)
  svg('path',{d:'M33 16A13.3 13.3 0 1 0 31.7 25M23.5 10.5L33.5 17 38.5 6',stroke:'currentColor','stroke-width':3},turn)
  if(imprint!==meta.brand){
    mark.style.flex=flip.style.flex='none'
    Object.assign(publisher.style,{lineHeight:'1.04',textWrap:'balance'})
  }
  function fitPublisher(){
    if(imprint===meta.brand||!bar.clientWidth)return
    const style=node=>root.ownerDocument.defaultView.getComputedStyle(node)
    Object.assign(mark.style,{fontSize:'',width:'max-content',whiteSpace:'nowrap'})
    const room=Math.max(1,Math.floor(bar.clientWidth-flip.offsetWidth-parseFloat(style(bar).columnGap)-2))
    const full=mark.scrollWidth
    if(full<=room)return
    const size=parseFloat(style(mark).fontSize)
    if(full>room*1.28&&/\s/u.test(imprint)){
      mark.style.width=room+'px'
      mark.style.whiteSpace='normal'
      for(const ratio of [1,.86,.75]){
        const em=ratio*size
        mark.style.fontSize=em+'px'
        if(mark.scrollWidth<=room&&mark.offsetHeight<=Math.min(bar.clientHeight,2.14*em))return
      }
    }
    Object.assign(mark.style,{width:'max-content',whiteSpace:'nowrap',fontSize:(size*room/full)+'px'})
  }
  let position=0,reverse=null,drag=null
  const clamp=x=>Math.max(0,Math.min(1,x))
  function seek(t){
    position=clamp(t)
    const q=position*position*(3-2*position)
    const rise=Math.sin(Math.PI*q)
    const vertical=root.clientWidth<root.clientHeight*.9
    sleeve.style.transform='translate('+(vertical?0:-3.8*rise)+'%,'+(vertical?3.8*rise:0)+'%) rotate('+(-3+4*q-1.6*rise)+'deg)'
    record.style.transform='translate('+(vertical?0:4.8*rise)+'%,'+(vertical?-4.8*rise:0)+'%)'
    label.style.transform='rotate('+(-13+385*q)+'deg)'
    if(wake)wake.style.transform='translateX('+(-3.2*rise)+'%)'
    kinetic.seek(.59-.36*Math.sin(Math.PI*clamp(position/.74)))
    print.seek(clamp((position-.065)/.89))
    const reading=position>=.53
    if(reverse!==reading){
      reverse=reading
      side.textContent=reading?'B':'A'
      action.textContent=reading?'Front cover':'Track list'
      fitPublisher()
      touch.setAttribute('aria-label',(reading?'Show the cover of ':'Show the track list for ')+p.text+' by '+p.artist)
    }
  }
  function move(target){
    const from=position
    api.tween(p.duration*Math.abs(target-from),t=>seek(from+(target-from)*t))
  }
  function toggle(){move(position>.5?0:1)}
  api.on(flip,'click',toggle)
  api.on(touch,'click',e=>{if(e.detail===0)toggle()})
  api.on(touch,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    touch.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:position,moved:false,width:Math.max(1,sleeve.getBoundingClientRect().width)}
  })
  api.on(touch,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)<5&&!drag.moved)return
    drag.moved=true
    seek(drag.from+(drag.from>.5?-1:1)*Math.abs(dx)/(drag.width*.58))
  })
  api.on(touch,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const moved=drag.moved
    drag=null
    if(moved)move(Math.round(position))
    else toggle()
  })
  api.on(touch,'lostpointercapture',e=>{
    if(drag?.id!==e.pointerId)return
    drag=null
    move(Math.round(position))
  })
  api.on(stage,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      move(e.key==='ArrowRight'?1:0)
    }
  })
  api.resize(()=>{seek(position);fitPublisher()})
  if(imprint!==meta.brand)root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitPublisher()})
  return {seek,play:toggle}
}
