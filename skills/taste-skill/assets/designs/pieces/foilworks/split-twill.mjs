export const meta={
  id:'split-twill',title:'Split twill',kind:'component',ratio:1.55,
  tags:['campaign','zipper','woven type','photography'],
  use:'Open an oversized wordmark at the fastening to show a campaign photograph underneath.',
  interaction:'Pull the metal zip to the right or tap the fabric. Arrow keys move the slider. Home and End take it to either stop.',
  defaults:{paper:'#a71935',ink:'#ffeed3',accent:'#23171f',font:'Anton, Impact, sans-serif',text:'FALKE',images:['@fashion/4'],alt:'Portrait in white sunglasses',duration:2200}
}

export function mount(root,p,api){
  api.css(`
    .zip{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y}
    .zip:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .flap{filter:drop-shadow(1px 5px 8px #15061180)}
    .pull{filter:drop-shadow(2px 6px 3px #1606129c)}
    text{font-weight:400;letter-spacing:-.018em}
  `)
  const pad=api.el('div',{class:'zip',tabindex:0,role:'slider','aria-label':p.text+' — open zip to reveal '+p.alt,'aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':true},pad),defs=s('defs',{},svg)
  const path=(g,d,fill,atts={})=>s('path',{d,fill,...atts},g)
  const tone=s('linearGradient',{id:'tw-metal',x1:'0%',y1:'35%',x2:'100%',y2:'57%'},defs)
  for(const [offset,c] of [[0,'#68666a'],[.09,'#f9f8f6'],[.27,'#aba8a6'],[.4,'#e0dbd9'],[.52,'#fff9e9'],[.68,'#928e8d'],[.92,'#efe9e8'],[1,'#737078']])s('stop',{offset,'stop-color':c},tone)
  const steel='url(#tw-metal)'
  const weave=s('pattern',{id:'tw-weave',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(29)'},defs)
  path(weave,'M0 0h3v7H0zM3 0h4v3H3z','#14041224')
  path(weave,'M0 1h2v5H0zM3 4h3v2H3z','#ffffff1b')
  const lining=s('rect',{fill:'var(--accent)'},svg)
  const photo=s('image',{href:p.images?.[0]||null,preserveAspectRatio:'xMidYMid slice'},svg)
  const garment=s('g',{transform:'rotate(-5 500 0)'},svg)
  let H=640,t=.12
  const sides=[-1,1].map(sign=>{
    const id=sign===1?'tw-lower':'tw-upper'
    const edge=path(s('clipPath',{id},defs),'','black')
    const cloth=s('g',{'clip-path':'url(#'+id+')'},s('g',{class:'flap'},garment))
    const panel=s('rect',{x:-400,width:1800,fill:'var(--paper)'},cloth)
    const baseline=path(defs,'','none',{id:id+'-base'})
    const size=Math.max(110,Math.min(295,2100/Math.max(1,p.text.length)))
    const title=s('text',{'font-size':size,'text-anchor':'middle',fill:'var(--ink)'},cloth)
    s('textPath',{href:'#'+id+'-base',startOffset:'50%',textLength:Math.min(775,190*p.text.length),lengthAdjust:'spacingAndGlyphs'},title,p.text)
    const shade=path(cloth,'','none',{stroke:'var(--accent)','stroke-width':98,opacity:.2})
    const stitch=path(cloth,'','none',{stroke:'var(--paper)','stroke-width':90})
    const rib=path(cloth,'','none',{stroke:'#1304124a','stroke-width':67})
    const yarn=path(cloth,'','none',{stroke:'#fff8e56e','stroke-width':69,'stroke-dasharray':'4 7'})
    const texture=s('rect',{x:-400,width:1800,fill:'url(#tw-weave)'},cloth)
    const track=path(garment,'','none',{stroke:'var(--accent)','stroke-width':27})
    const chain=path(garment,'','none',{stroke:steel,'stroke-width':22,'stroke-dasharray':'10 5'})
    const seam=path(garment,'','none',{stroke:'#fff9e5b3','stroke-width':2,'stroke-dasharray':'5 3'})
    return (at,gap)=>{
      const points=[],letters=[]
      for(let x=-280;x<=1280;x+=15){
        const away=Math.max(0,(at-x)/890)
        const y=sign*gap*away**1.3
        points.push([x,y+sign*7]);letters.push([x,y+size*.39])
      }
      const d='M'+points.join('L')
      edge.setAttribute('d',d+'L1300 '+(sign*(H+800))+'H-280Z')
      baseline.setAttribute('d','M'+letters.join('L'))
      for(const el of [shade,stitch,rib,yarn,track,chain,seam])el.setAttribute('d',d)
      for(const el of [panel,texture]){el.setAttribute('height',2*H+1600);el.setAttribute('y',-H-800)}
    }
  })
  const runner=s('g',{class:'pull',stroke:'#3a3532','stroke-width':2.2},garment)
  path(runner,'M-41 -37 Q-24 -44 -3 -28 L34 -23 Q52 -15 45 14 L34 23 L-3 28 Q-24 44 -41 37 Q-55 0 -41 -37Z',steel)
  path(runner,'M-25 -18 L24 -12 L24 12 L-25 18 Q-40 0 -25 -18Z','#5d5857')
  const tab=s('g',{},runner)
  path(tab,'M-19 6 Q-21 -10 1 -11 Q21 -10 20 6 L25 115 Q27 138 0 139 Q-27 138 -25 115Z M-11 60 L-13 111 Q0 125 13 111 L11 60 Q0 53 -11 60Z',steel,{'fill-rule':'evenodd'})
  s('rect',{x:-10,y:-7,width:20,height:37,rx:9,fill:steel},runner)
  function pose(value){
    t=Math.min(1,Math.max(0,value))
    const at=104+t*794,gap=Math.min(520,H*.53)
    for(const side of sides)side(at,gap)
    runner.setAttribute('transform','translate('+at+' 0)')
    tab.setAttribute('transform','rotate('+(28-44*t)+')')
    pad.setAttribute('aria-valuenow',Math.round(t*100))
  }
  api.resize((w,h)=>{
    H=Math.max(10,1000*h/Math.max(1,w))
    svg.setAttribute('viewBox','0 '+(-H/2)+' 1000 '+H)
    for(const node of [lining,photo]){
      node.setAttribute('x',0);node.setAttribute('width',1000)
      node.setAttribute('y',-H/2);node.setAttribute('height',H)
    }
    photo.setAttribute('x',-75)
    pose(t)
  })
  let drag
  const glide=end=>{
    const from=t
    api.tween(p.duration*.43,a=>pose(from+(end-from)*(.5-.5*Math.cos(a*Math.PI))))
  }
  api.on(pad,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,t};pad.setPointerCapture(e.pointerId)
  })
  api.on(pad,'pointermove',e=>{
    if(drag?.id===e.pointerId)pose(drag.t+(e.clientX-drag.x)/Math.max(1,pad.clientWidth*.794))
  })
  api.on(pad,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)<5)glide(t<.5?1:0)
    drag=null
  })
  api.on(pad,'lostpointercapture',()=>{drag=null})
  api.on(pad,'keydown',e=>{
    if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' '||e.key==='Enter')glide(t<.5?1:0)
    else pose(e.key==='Home'?0:e.key==='End'?1:t+(['ArrowLeft','ArrowDown'].includes(e.key)?-.08:.08))
  })
  function seek(a){pose(.12+.88*(.5-.5*Math.cos(a*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
