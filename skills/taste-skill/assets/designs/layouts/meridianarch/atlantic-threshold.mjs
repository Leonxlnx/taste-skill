export const meta={
  id:'atlantic-threshold',title:'The last window',kind:'layout',brand:'Marés',role:'ending',
  parts:['opal-transom'],ratio:1.6,tags:['ocean','wordmark','window','residence'],
  use:'Close the visit to Casa da Bruma with a window cut into the atelier’s signature. Open the glazing to see the sea beyond it.',
  interaction:'Press the wordmark or the window control to open and close the view. Drag across the image to pause between the panes. Up and Down choose a position.',
  defaults:{brandName:'Marés',paper:'#fafaf7',ink:'#222628',accent:'#123d93',font:'Newsreader, Georgia, serif',
    images:['@coast/2','@coast/0'],closed:'We left the last room empty.',open:'The sea fills it.',duration:1980}
}

function imprint(api,host,brandName,stencil) {
  const mark=stencil||api.svg('svg',{class:'imprint',viewBox:'0 0 310 90',role:'img','aria-label':brandName,fill:'currentColor'},host)
  if(brandName!==meta.brand){
    // Leave the original cut lettering untouched. The substitute uses the
    // same 310 × 90 field, with a second line for longer studio names.
    const probe=api.el('canvas').getContext('2d')
    probe.font='850 100px Archivo,Arial,sans-serif'
    const words=brandName.split(/\s+/)
    let rows=[brandName],best=probe.measureText(brandName).width
    if(best>735){
      for(let i=1;i<words.length;i++){
        const pair=[words.slice(0,i).join(' '),words.slice(i).join(' ')]
        const width=Math.max(...pair.map(line=>probe.measureText(line).width))
        if(width<best){rows=pair;best=width}
      }
    }
    const letters=rows.map(line=>api.svg('text',{x:155,'text-anchor':'middle','font-family':'Archivo,Arial,sans-serif',
      'font-weight':850,'letter-spacing':'-.043em'},mark,line))
    function fitName(){
      const metrics=rows.map(line=>probe.measureText(line))
      const ascent=Math.max(...metrics.map(m=>m.actualBoundingBoxAscent||74))
      const descent=Math.max(...metrics.map(m=>m.actualBoundingBoxDescent??21))
      const height=ascent+descent+100*(rows.length-1)
      const scale=Math.min(1.09,84/height,300/Math.max(1,...metrics.map(m=>m.width)))
      letters.forEach((letter,i)=>{
        letter.setAttribute('font-size',100*scale)
        letter.setAttribute('y',45+scale*(ascent-height/2+100*i))
      })
    }
    fitName()
    mark.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
    return mark
  }
  const glyph=d=>api.svg('path',{d,'fill-rule':'evenodd'},mark)
  glyph('M0 88V10H20L44 55 68 10H88V88H69V41L44 86 19 41V88Z')
  glyph('M94 49C96 35 108 29 122 29C139 29 150 37 150 52V88H133V81C129 87 121 90 112 90C100 90 92 83 92 73C92 60 102 56 115 54L129 52Q133 51 132 48C132 44 128 42 122 42Q112 42 111 49ZM132 62L120 64Q110 65 110 71Q110 77 118 77C126 77 132 72 132 65Z')
  glyph('M155 88V31H173V41Q178 29 194 29V47C180 46 174 51 174 65V88Z')
  glyph('M254 64H211Q213 76 225 76Q233 76 236 70H253Q248 90 224 90C205 90 193 77 193 60C193 42 206 29 224 29C245 29 255 43 254 64ZM211 53H236C235 40 214 39 211 53ZM211 23L228 2H251L225 23Z')
  glyph('M255 70H272Q273 77 283 77Q292 77 292 72C292 63 257 71 257 47Q257 29 283 29Q306 29 309 48H292Q291 42 282 42Q274 42 274 47C274 55 310 49 310 71Q310 90 283 90Q257 90 255 70Z')
  return mark
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .window{--sea:var(--accent);--chalk:var(--paper);--lead:var(--ink);--hand:var(--font);position:absolute;inset:0;cursor:pointer;touch-action:pan-y;user-select:none}
    .pane{--ink:var(--lead);--paper:var(--chalk);--accent:var(--sea);font-family:var(--hand);display:block;width:100%;height:100%;position:relative;overflow:hidden;background:var(--accent);color:var(--paper)}
    .stencil{position:absolute;width:min(93cqw,176cqh);aspect-ratio:310/90;left:50%;top:50%;transform:translate(-50%,-50%);background:var(--paper);clip-path:url(#mares-window)}
    .pane img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .stencil img{opacity:.83;filter:saturate(.67) brightness(1.12);object-position:50% 49%}
    .pane h2{position:absolute;top:7%;left:5%;width:90%;height:15%;display:grid;place-items:center;margin:0;font-size:min(6.7cqw,10cqh);letter-spacing:-.06em;line-height:1;font-weight:345;text-align:center;text-wrap:balance}
    .open h2{font-size:min(8.15cqw,12.4cqh);color:var(--ink);font-weight:365}
    .open img{filter:saturate(.72)}
    .open h2,.open .imprint{z-index:2}
    .open::before{content:'';position:absolute;z-index:1;inset:0;background:linear-gradient(to bottom,var(--paper),transparent 40%,transparent 55%,var(--ink));opacity:.85}
    .open .imprint{position:absolute;left:50%;bottom:18%;transform:translateX(-50%);width:min(17cqw,32cqh)}
    .open .imprint.long{width:min(26cqw,42cqh)}
    .latch{position:absolute;bottom:6%;left:50%;transform:translateX(-50%);min-height:44px;background:transparent;color:var(--paper);cursor:pointer;border:none;padding:.25em 0;display:flex;align-items:center;gap:.85em;font:450 min(1.55cqw,2.52cqh)/1.3 'Archivo',Arial,sans-serif;letter-spacing:-.025em;white-space:nowrap}
    .latch span{padding-block:.18em;border-bottom:1px solid currentColor}
    .latch svg{display:block;width:1.34em;height:1.42em;transition:scale .3s ease}
    @media (hover:hover){.window:hover+.latch svg,.latch:hover svg{scale:1.13}}
    @container (aspect-ratio < 11/10) {
      .stencil{width:89%;height:48%;aspect-ratio:auto}
      .pane h2{top:4.85%;font-size:min(11.25cqw,7.8cqh);line-height:.98;height:17%}
      .open h2{width:84%;left:8%;font-size:min(13.65cqw,8cqh);top:8%;height:22%}
      .latch{bottom:8%;font-size:min(4.5cqw,2.9cqh)}
      .open .imprint{width:39cqw;bottom:21.5%}
      .open .imprint.long{width:min(55cqw,53cqh)}
    }
  `)
  const defs=api.svg('svg',{width:0,height:0,'aria-hidden':true},root)
  const clip=api.svg('clipPath',{id:'mares-window',clipPathUnits:'objectBoundingBox'},api.svg('defs',{},defs))
  const top=api.svg('rect',{x:0,y:0,width:1,height:0},clip)
  const bottom=api.svg('rect',{x:0,y:1,width:1,height:0},clip)
  imprint(api,null,brandName,clip)
  const letters=Array.from(clip.children).slice(2)
  const viewport=api.el('div',{class:'window'},root)
  const closed=api.el('div',{class:'pane'})
  const cut=api.el('div',{class:'stencil',role:'img','aria-label':brandName+' cut from the surf'},closed)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},cut)
  const first=api.el('h2',{},closed,p.closed)
  const open=api.el('div',{class:'pane open'})
  api.el('img',{src:p.images?.[1%p.images.length],alt:'A wave breaking near the shore',draggable:false},open)
  const last=api.el('h2',{},open,p.open)
  const identity=imprint(api,open,brandName)
  if(brandName!==meta.brand&&brandName.length>8)identity.classList.add('long')
  const glass=api.transition('opal-transom',viewport,closed,open,{paper:p.ink,ink:p.accent,accent:p.paper,font:p.font,duration:p.duration})
  const control=api.el('button',{class:'latch',type:'button'},root)
  const sash=api.svg('svg',{viewBox:'0 0 32 34',fill:'none',stroke:'currentColor','stroke-width':1.5,'aria-hidden':true},control)
  api.svg('path',{d:'M2 32V2H30V32ZM0 32H32'},sash)
  const leaf=api.svg('path',{},sash)
  const label=api.el('span',{},control)
  function fit(w,h){
    if(!w||!h)return
    const ratio=w/h,scale=ratio<1.1?Math.min(1,.89*ratio*90/(310*.48)):1
    const margin=(1-scale)/2
    for(const dir of [top,bottom])dir.setAttribute('height',Math.max(0,margin-.025))
    bottom.setAttribute('y',1-margin+.025)
    for(const glyph of letters)glyph.setAttribute('transform','translate(0 '+margin+') scale('+1/310+' '+scale/90+')')
    for(const heading of [first,last]){
      heading.style.fontSize=''
      const original=parseFloat(root.ownerDocument.defaultView.getComputedStyle(heading).fontSize)
      for(let j=1;j<=6&&heading.scrollHeight>heading.clientHeight+1;j++)heading.style.fontSize=original*Math.pow(.9,j)+'px'
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)})
  let aim=0,position=0,lastState=-1,drag
  function pose(t){
    position=t
    glass.seek(t)
    const reveal=Math.max(0,Math.min(1,(t-.19)/.63))
    last.style.transform='translateY('+76*Math.pow(1-reveal,1.66)+'%)'
    leaf.setAttribute('d','M2 '+(24-14*t)+'H30m-28 3H30M13 '+(21-14*t)+'H19')
    const state=Number(t>=.48)
    if(lastState===state)return
    lastState=state
    label.textContent=state?'Close the window':'Open the window'
    control.setAttribute('aria-expanded',String(!!state))
  }
  function change(target){
    const from=position
    aim=target
    api.tween(p.duration*Math.abs(target-from),t=>pose(from+(target-from)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(control,'click',()=>change(1-aim))
  api.on(control,'keydown',e=>{
    const value=({ArrowUp:1,ArrowRight:1,ArrowDown:0,ArrowLeft:0,Home:0,End:1})[e.key]
    if(value===undefined)return
    e.preventDefault();change(value)
  })
  api.on(viewport,'pointerdown',e=>{
    if(e.button||!e.isPrimary||drag)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:position,width:viewport.getBoundingClientRect().width,moved:false}
    viewport.setPointerCapture(e.pointerId)
  })
  api.on(viewport,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(!drag.moved&&Math.abs(dx)<6)return
    drag.moved=true
    pose(Math.min(1,Math.max(0,drag.from+dx/(drag.width*.65))))
  })
  api.on(viewport,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const tap=!drag.moved
    drag=null
    if(tap)change(1-aim)
    else aim=Number(position>=.48)
  })
  api.on(viewport,'lostpointercapture',()=>{if(drag){drag=null;aim=Number(position>=.48)}})
  const seek=t=>{aim=Number(t>=.48);pose(t)}
  pose(0)
  return {seek,play(){aim=1;api.tween(p.duration,pose)}}
}
