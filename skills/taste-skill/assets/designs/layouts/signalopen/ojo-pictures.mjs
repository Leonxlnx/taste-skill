export const meta={
  id:'ojo-pictures',title:'Ojo Pictures',brand:'Ojo Pictures',kind:'layout',role:'opening',
  parts:['rising-reel','anamorphic-chase'],tags:['film studio','photography','showreel','motion'],ratio:1.75,
  use:'Turn a spiral of portraits, street photographs and landscapes, then watch a silent montage of eleven shots.',
  interaction:'Pull the spiral, tap a still or use the arrow keys to turn it. Press the Ojo mark to screen the cut. Drag the film or use the arrows to scrub, Space to pause and Escape to return.',
  defaults:{
    brandName:'Ojo Pictures',
    paper:'#030303',ink:'#FAF9F4',accent:'#FF4931',font:'Archivo, Arial, sans-serif',
    images:['@fashion/2','@city/8','@fashion/7','@coast/8','@motion/9','@city/9','@fashion/0','@coast/4',
      '@fashion/4','@motion/2','@city/6','@fashion/6','@alpine/4','@fashion/9','@motion/7','@coast/7',
      '@fashion/1','@city/2','@motion/6','@city/1','@fashion/5','@motion/3','@city/3','@fashion/8','@motion/1'],
    alts:[
      'The sun shines between the chin and shoulder of a woman in a peaked cap.',
      'Curving floors surround an open shaft in Edmonton.',
      'A seated couple in a dark suit and white lace wedding dress rest their hands on their knees.',
      'Deep blue water curls into white foam at Heceta Beach, Oregon.',
      'A skateboarder jumps above concrete steps against a row of palm trees.',
      'Repeated arches frame a figure at the far end of an alley in Yazd.',
      'A woman with curly hair stands in front of leaves and red berries.',
      'A surfer seen from above in a broad blue wave off Malé.',
      'Tall windows reflect in a woman’s round sunglasses in a black-and-white portrait.',
      'Water splashes around a runner’s legs.',
      'A sideways view of window bays in Copenhagen forms rows of dark rectangles.',
      'A woman in a white dress steps across a yellow line on the pavement.',
      'Ridges of ice cover the Morteratsch Glacier in Switzerland.',
      'A man wears round sunglasses, a brown leather jacket and a blue shirt.',
      'A cyclist bends low over the handlebars beside a stone wall in Cambridge.',
      'A flock of birds crosses a pale sky above breaking waves.',
      'A man wearing a fedora adjusts a patterned cuff in a monochrome portrait.',
      'Two metal walls meet in a point against the sky at Imperial War Museum North.',
      'Players on tennis courts in a tree-lined Chicago park.',
      'The corner of a building on rue Montmartre in Paris, seen from below.',
      'A hand holds a folded amber clutch against a silver blouse.',
      'Palm trees and basketball hoops at sunset on Venice Beach.',
      'A spiral stair narrows toward its centre in Stockholm.',
      'A woman in an orange blazer stands between Manhattan towers.',
      'A runner crosses a snowy Ottawa street in black and white.'
    ],
    cut:[0,24,17,14,2,8,7,5,20,13,0],
    focus:[[50,45],[50,45],[50,29],[55,65],[41,40],[52,55],[44,40],[58,52],[50,28],[50,50],
      [50,50],[52,57],[50,50],[48,28],[53,44],[50,32],[38,27],[56,8],[50,51],[50,18],
      [65,52],[52,48],[55,49],[42,40],[54,48]],
    duration:4200,screening:12800
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const files=(p.images||[]).filter(Boolean)
  const alts=files.map((_,i)=>String(p.alts?.[i]||'Photograph '+(i+1)))
  const order=(p.cut?.length?p.cut:meta.defaults.cut).map(i=>Math.abs(Math.trunc(+i)||0)%Math.max(1,files.length))
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ms=Math.max(1,+p.screening||12800)
  api.css(`
    .change,.cover,.cinema{position:absolute;inset:0;width:100%;height:100%;background:var(--paper);overflow:hidden;isolation:isolate;user-select:none}
    .spiral{position:absolute;width:117%;height:134%;left:-8.5%;top:-12%;transform:rotate(-5deg)}
    .spiral:focus-within{outline:2px solid var(--ink)}
    .shade{position:absolute;inset:0;pointer-events:none;background:
      radial-gradient(ellipse 29% 21% at 51% 38%,var(--paper) 3%,color-mix(in srgb,var(--paper) 68%,transparent) 36%,transparent 100%),
      linear-gradient(180deg,var(--paper) -9%,transparent 21% 85%,color-mix(in srgb,var(--paper) 32%,transparent))}
    button{border:0;background:transparent;color:var(--ink);padding:0;cursor:pointer;line-height:1;letter-spacing:-.025em;font-weight:600;touch-action:manipulation}
    button:focus-visible,input:focus-visible{outline:2px solid var(--ink);outline-offset:7px}
    .mark{position:absolute;left:51.4%;top:37.5%;width:min(27cqw,43cqh);transform:translate(-50%,-50%);display:block;
      filter:drop-shadow(0 .28cqmin 1.15cqmin #0006)}
    .title{display:block;width:100%;overflow:visible}
    .iris{fill:var(--paper)}
    .spark{fill:var(--accent);transform-origin:153px 16px;transition:transform .28s}
    .mark:is(:hover,:focus-visible) .spark{transform:scale(1.3)}
    .screen{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y pinch-zoom;cursor:ew-resize}
    .screen:focus-visible{outline-offset:-6px}
    .screen img{position:absolute;inset:0;width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}
    .cinema:after{content:'';position:absolute;inset:66% 0 0;pointer-events:none;background:linear-gradient(transparent,#000b)}
    .rail{position:absolute;z-index:1;bottom:4.7%;width:67%;left:16.5%;display:flex;align-items:center;gap:2.1cqw;font-size:clamp(14px,2.1cqmin,28px)}
    .rail button{height:max(44px,6cqh);flex:none;display:flex;align-items:center;gap:.45em}
    .rail svg{display:block;width:1em;fill:currentColor}
    .transport{justify-content:center;min-width:40px}
    .rail input{display:block;width:100%;min-width:0;height:40px;appearance:none;cursor:ew-resize;margin:0;
      background:linear-gradient(90deg,var(--ink) var(--time),#fff6 var(--time)) 50% 50% / 100% 2px no-repeat}
    .rail input::-webkit-slider-thumb{appearance:none;width:4px;height:20px;background:var(--accent);border:0}
    .rail input::-moz-range-thumb{width:4px;height:20px;background:var(--accent);border:0;border-radius:0}
    .rail button:is(:hover,:focus-visible){color:var(--accent)}
    .cover:has(.spiral:focus-visible):after,.cover:has(.spiral:focus-within):after{content:'';position:absolute;inset:4px;pointer-events:none;outline:2px solid var(--accent)}
    @container(aspect-ratio < 1 / 1){
      .spiral{width:145%;height:120%;left:-22.5%;top:-10%;transform:rotate(-9deg)}
      .mark{width:min(49cqw,37cqh);left:51%;top:39.5%}
      .shade{background:radial-gradient(ellipse 49% 15% at 51% 39%,var(--paper),transparent 90%),linear-gradient(180deg,#0006,transparent 19% 84%,#0007)}
      .rail{left:5%;width:90%;bottom:3.3%;gap:3.4cqw;font-size:clamp(14px,4cqw,24px)}
    }
    @container(aspect-ratio < 3 / 5){
      .spiral{width:167%;left:-33.5%;transform:rotate(-13deg)}
      .mark{top:40%;left:49%;width:55cqw}
    }
  `)
  const host=api.el('div',{class:'change'},root)
  const cover=api.el('div',{class:'cover',role:'group','aria-label':brandName})
  const cinema=api.el('div',{class:'cinema',role:'region','aria-label':brandName+', silent showreel'})
  const gate=api.transition('anamorphic-chase',host,cover,cinema,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const spiral=api.el('div',{class:'spiral'},cover)
  const reel=api.part('rising-reel',spiral,{images:files,alts,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration})
  api.el('div',{class:'shade'},cover)
  const mark=api.el('button',{class:'mark',type:'button','aria-label':brandName+' — play the showreel'},cover)
  const logo=api.svg('svg',{class:'title',viewBox:'0 0 310 143',fill:'currentColor','aria-hidden':true},mark)
  // Detach the two moving eyes from the original monogram on a renamed reel.
  const custom=brandName!==meta.brand
  const optics=custom?api.svg('g',{transform:'translate(76 0) scale(.51)'},logo):logo
  const eyes=[66,244].map(cx=>{
    api.svg('ellipse',{cx,cy:75,rx:65,ry:45},optics)
    return api.svg('ellipse',{class:'iris',cx,cy:75,rx:25.5,ry:31.7},optics)
  })
  if(!custom)api.svg('path',{d:'M136 32H174V103Q174 142 122 142H97L102 127H111Q136 127 136 106Z'},logo)
  api.svg('path',{class:'spark',d:'M139 1Q139 -1 142 0L175 12Q180 14 175 16L142 28Q139 29 139 26Z'},optics)
  if(!custom){
    const films=api.svg('text',{x:176,y:141,'font-family':'var(--font)','font-size':16,'font-weight':640,'letter-spacing':3,textLength:104,lengthAdjust:'spacingAndGlyphs'},logo,'PICTURES')
    films.style.fontFamily='var(--font)'
  }else{
    const chars=Array.from(brandName.normalize()),mid=chars.length/2
    const breakAt=chars.reduce((at,c,i)=>/\s/.test(c)&&Math.abs(i-mid)<Math.abs(at-mid)?i:at,-1)
    const rows=chars.length>13&&breakAt>0
      ?[chars.slice(0,breakAt).join('').trim(),chars.slice(breakAt).join('').trim()]:[brandName]
    rows.forEach((row,i)=>{
      const name=api.svg('text',{'font-family':p.font,'font-size':85,'font-weight':850,'letter-spacing':-4},logo,row)
      function fit(){
        const b=name.getBBox()
        if(!b.width||!b.height)return
        const sy=Math.min((rows.length>1?33:61)/b.height,440/b.width)
        const sx=Math.min(304/b.width,sy*1.22)
        const x=155-(b.x+b.width*.5)*sx,y=(rows.length>1?86+i*38:102)-(b.y+b.height*.5)*sy
        name.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')')
      }
      fit()
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
    })
  }
  function look(x,y,s=1){
    eyes.forEach((iris,i)=>iris.setAttribute('transform','translate('+(x*19+(i?-1:1)*1.3)+' '+(75*(1-s)+y*6)+') scale(1 '+s+')'))
  }
  let lookX=.27,lookY=-.23,returning
  if(!api.reduced){
    api.on(cover,'pointermove',e=>{
      if(!e.isPrimary)return
      returning?.()
      const box=cover.getBoundingClientRect()
      lookX=2*(e.clientX-box.left)/Math.max(1,box.width)-1
      lookY=2*(e.clientY-box.top)/Math.max(1,box.height)-1
      look(lookX,lookY)
    })
    api.on(cover,'pointerleave',()=>{
      returning?.()
      let left=1
      returning=api.frame((_,dt)=>{
        left=Math.max(0,left-dt/390)
        look(.27+(lookX-.27)*left**3,-.23+(lookY+.23)*left**3)
        if(left===0)returning()
      })
    })
  }
  const screen=api.el('button',{class:'screen',type:'button','aria-label':'Pause the showreel'},cinema)
  const picture=api.el('img',{alt:'',draggable:false},screen)
  const rail=api.el('div',{class:'rail'},cinema)
  const transport=api.el('button',{class:'transport',type:'button','aria-label':'Pause'},rail)
  const symbol=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},transport)
  const blade=api.svg('path',{},symbol)
  const slider=api.el('input',{type:'range',min:0,max:1000,step:1,value:0,'aria-label':'Showreel position'},rail)
  const back=api.el('button',{class:'back',type:'button','aria-label':'Return to the spiral'},rail)
  const x=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},back)
  api.svg('path',{d:'M1 1L19 19M19 1L1 19',stroke:'currentColor','stroke-width':2.5},x)
  api.el('span',{},back,'Close')
  let time=0,last=-1,playing=false,view=0,show=false,hand=null,dragged=false
  function state(run){
    playing=run
    const action=run?'Pause':time>=1?'Replay':'Play'
    screen.setAttribute('aria-label',action+' the showreel')
    transport.setAttribute('aria-label',action)
    blade.setAttribute('d',run?'M3 1H8V19H3ZM12 1H17V19H12Z':'M3 1L19 10L3 19Z')
  }
  function frame(t){
    time=clamp(t)
    const raw=time*order.length,j=Math.min(order.length-1,Math.floor(raw)),u=raw-j
    if(last!==j){
      last=j
      const i=order[j]
      if(files.length)picture.src=files[i]
      picture.alt=alts[i]||''
      screen.setAttribute('aria-description',picture.alt)
      slider.setAttribute('aria-valuetext','Shot '+(j+1)+' of '+order.length+'. '+picture.alt)
      const [x,y]=Array.isArray(p.focus?.[i])?p.focus[i]:[50,50]
      picture.style.objectPosition=clamp(x/100)*100+'% '+clamp(y/100)*100+'%'
    }
    if(!api.reduced){
      const pan=(j%2?1:-1)*(u-.5)*5
      picture.style.transform='scale('+(1.08+.12*(j%3?u:1-u))+') translate('+pan+'%,'+pan*.5+'%)'
      picture.style.filter='brightness('+(1+.25*Math.max(0,1-u*10))+')'
    }
    slider.value=String(Math.round(time*1000))
    slider.style.setProperty('--time',time*100+'%')
  }
  function pause(){
    api.stop();state(false)
  }
  function start(){
    if(view!==1)return
    if(api.reduced){frame(time>=1?0:Math.min(1,(last+1)/order.length));state(false);return}
    const from=time>=1?0:time
    state(true)
    api.tween((1-from)*ms,t=>{
      frame(from+(1-from)*t)
      if(t===1)state(false)
    })
  }
  function toggle(){if(view===1)playing?pause():start()}
  function project(open){
    show=open
    const origin=view
    reel.stop()
    pause()
    if(open)frame(0)
    api.tween(990*Math.abs(Number(open)-origin),t=>{
      view=origin+(Number(open)-origin)*t
      gate.seek(view)
      if(t===1){
        const next=open?transport:mark
        next.focus({preventScroll:true})
        if(open&&!api.reduced)start()
      }
    })
  }
  api.on(mark,'click',()=>project(true))
  api.on(back,'click',()=>project(false))
  api.on(transport,'click',toggle)
  api.on(slider,'input',()=>{pause();frame(+slider.value/1000);state(false)})
  api.on(screen,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||view!==1)return
    dragged=false
    hand={id:e.pointerId,x:e.clientX,time,w:Math.max(1,screen.getBoundingClientRect().width)}
    screen.setPointerCapture(e.pointerId)
  })
  api.on(screen,'pointermove',e=>{
    if(e.pointerId!==hand?.id)return
    const d=e.clientX-hand.x
    if(!dragged&&Math.abs(d)<4)return
    dragged=true;pause();frame(hand.time+d/hand.w)
  })
  api.on(screen,'click',e=>{if(!e.detail||!dragged)toggle()})
  for(const key of ['lostpointercapture','pointerup','pointercancel'])api.on(screen,key,e=>{if(hand?.id===e.pointerId)hand=null})
  api.on(root,'keydown',e=>{
    if(!show||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='Escape'){e.preventDefault();project(false);return}
    if(view!==1)return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();pause();frame((last+(e.key==='ArrowLeft'?-1:1))/order.length);state(false)
    }else if(e.key===' '&&e.target===slider){e.preventDefault();toggle()}
  })
  for(const key of ['pointerdown','keydown'])api.on(spiral,key,()=>{if(!view)api.stop()},{capture:true})
  function seek(t){
    if(show||view!==0){show=false;view=0;state(false);gate.seek(0)}
    returning?.()
    reel.seek(t)
    const f=Math.sin(2*Math.PI*t)
    look(.27-.79*f,-.23+.46*f,1-.93*Math.exp(-((t-.665)**2)/.00043))
  }
  state(false);seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
