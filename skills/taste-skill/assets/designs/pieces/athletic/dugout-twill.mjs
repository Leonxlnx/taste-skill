export const meta={
  id:'dugout-twill',title:'Dugout twill',kind:'component',ratio:1.28,
  tags:['sportswear','typography','uniform','personalization'],
  use:'Personalize the appliqué numerals on a pinstriped ball shirt, one patch at a time.',
  interaction:'Tap either number to advance it, use the arrows or type a pair of digits.',
  defaults:{paper:'#fff8e4',ink:'#19312d',accent:'#c23b30',font:'Barlow Condensed, Impact, sans-serif',text:'HARBOR',number:'24',duration:1100}
}
const glyphs=[
  'M32 0H147L179 32V246L147 278H32L0 246V32ZM62 49V229H117V49Z',
  'M35 42L80 0H126V230H161V278H25V230H64V72L35 91Z',
  'M0 32L32 0H147L179 32V122L63 217V230H124V202H179V278H0V191L115 96V49H62V92H0Z',
  'M0 32L32 0H147L179 32V112L151 139L179 166V246L147 278H32L0 246V196H62V230H116V165H63V113H116V49H62V82H0Z',
  'M0 143L82 0H152V148H180V199H152V278H94V199H0ZM54 148H94V75Z',
  'M0 0H178V49H62V99H147L179 130V246L147 278H32L0 246V197H62V230H117V148H0Z',
  'M0 32L32 0H150L179 29V76H117V49H62V108H147L179 140V246L147 278H32L0 246ZM62 156V230H117V156Z',
  'M0 0H179V60L88 278H21L113 50H56V85H0Z',
  'M32 0H147L179 32V115L154 139L179 164V246L147 278H32L0 246V164L25 139L0 115V32ZM62 49V115H117V49ZM62 163V230H117V163Z',
  'M32 0H147L179 32V246L147 278H32L0 246V206H62V230H117V169H32L0 137V32ZM62 49V121H117V49Z'
]
export function mount(root,p,api){
  api.css(`.shirt{display:block;width:100%;height:100%;user-select:none;pointer-events:none}
  .patch{border:0;position:absolute;inset:0 auto 0 0;width:50%;background:none;touch-action:manipulation;cursor:pointer}
  .patch+button{left:50%}.patch:focus-visible{outline:3px dashed var(--accent);outline-offset:-7px}`)
  const s=api.svg, pic=s('svg',{class:'shirt',viewBox:'0 0 850 640','aria-hidden':true},root),defs=s('defs',{},pic)
  const pin=s('pattern',{id:'dugout-pin',width:54,height:900,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M23 0Q15 200 27 430T23 900',stroke:p.ink,'stroke-width':3,opacity:.75,fill:'none'},pin)
  const twill=s('pattern',{id:'dugout-weft',width:7,height:8,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M0 3L3 1L7 3M0 7L3 5L7 7',stroke:'#424434',opacity:.22,'stroke-width':1.3,fill:'none'},twill)
  s('path',{d:'M0 5L3 3L7 5M0 9L3 7L7 9',stroke:'#fff',opacity:.25,'stroke-width':1.2,fill:'none'},twill)
  const folds=s('linearGradient',{id:'dugout-folds',x1:'0%',x2:'100%',y2:'8%'},defs)
  for(const [a,b] of [[0,.5],[.09,.15],[.14,.36],[.21,-.19],[.32,.08],[.38,-.1],[.5,.04],[.64,.18],[.69,-.12],[.8,.03],[.85,.3],[.91,-.12],[1,.44]])
    s('stop',{offset:a,'stop-color':b>0?'#372519':'#fff','stop-opacity':Math.abs(b)},folds)
  const neck=s('path',{id:'dugout-back',d:'M173 238Q425 60 677 238'},defs)
  const cloth=s('g',{},pic)
  const bounds={x:-700,y:-700,width:2300,height:2050}
  s('rect',{...bounds,fill:p.paper},cloth)
  s('rect',{...bounds,fill:'url(#dugout-pin)'},cloth)
  for(const side of [-1,1]){
    const shoulder=s('g',{transform:`translate(425 0) scale(${side} 1)`},cloth)
    const seam='M302 -140Q302 185 463 387L598 530'
    for(const [w,color] of [[68,p.ink],[18,p.paper],[10,p.accent]])s('path',{d:seam,stroke:color,'stroke-width':w,fill:'none'},shoulder)
    s('path',{d:seam,stroke:p.paper,'stroke-width':1.6,'stroke-dasharray':'5 3',opacity:.8,transform:'translate(-25 7)',fill:'none'},shoulder)
  }
  for(const [w,color] of [[61,p.ink],[42,p.accent],[30,p.paper],[22,p.ink]])
    s('ellipse',{cx:425,cy:-118,rx:184,ry:153,stroke:color,'stroke-width':w,fill:p.ink},cloth)
  const name=s('text',{fill:p.ink,'font-size':92,'font-weight':900,'letter-spacing':4,'text-anchor':'middle'},cloth)
  s('textPath',{href:'#dugout-back',startOffset:'50%',textLength:Math.min(460,Math.max(145,String(p.text).length*62)),lengthAdjust:'spacingAndGlyphs'},name,String(p.text).toUpperCase().slice(0,20))
  const initial=String(p.number).replace(/\D/g,'').padStart(2,'0').slice(-2).split('').map(Number)
  let current=[...initial],selected=Number(initial.join(''))
  const buttons=[],patches=[0,1].map(i=>{
    const g=s('g',{transform:`translate(${i?444:227} 250)`},cloth)
    const layers=[[27,p.ink,p.ink],[20,p.paper,p.paper],[11,p.accent,p.accent],[3,p.ink,p.ink],[1.7,p.paper,'none']]
      .map(([width,stroke,fill],j)=>s('path',{stroke,fill,'stroke-width':width,'fill-rule':'evenodd','stroke-dasharray':j===4?'4 3':null,'stroke-linejoin':'round',transform:j===0?'translate(1 5)':null},g))
    buttons.push(api.el('button',{class:'patch',type:'button'},root))
    return {g,layers}
  })
  s('rect',{...bounds,fill:'url(#dugout-weft)'},cloth)
  s('rect',{x:-90,y:-600,width:1030,height:1800,fill:'url(#dugout-folds)'},cloth)
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const width=Math.max(625,Math.min(1530,ratio*626))
    const height=width/Math.max(.35,ratio)
    pic.setAttribute('viewBox',`${425-width/2} ${302-height/2} ${width} ${height}`)
  })
  function render(pair,lift=[0,0]){
    current=pair.slice()
    patches.forEach(({g,layers},i)=>{
      const x=i?444:227, y=250-18*lift[i]
      g.setAttribute('transform',`translate(${x} ${y}) skewY(${(i?1:-1)*lift[i]*3})`)
      for(const path of layers)path.setAttribute('d',glyphs[pair[i]])
      buttons[i].setAttribute('aria-label',(i?'Ones':'Tens')+' digit '+pair[i]+'. Press to advance.')
    })
  }
  function change(index,n,focus){
    const from=current.slice(),to=from.slice()
    to[index]=(n+10)%10
    const next=Number(to.join(''))
    if(next!==selected){
      selected=next
      root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))
    }
    api.tween(p.duration*.31,t=>render(t<.35?from:to,[0,1].map(i=>index===i?Math.sin(t*Math.PI):0)))
    if(focus)buttons[1-index].focus({preventScroll:true})
  }
  buttons.forEach((b,i)=>{
    api.on(b,'click',()=>change(i,current[i]+1))
    api.on(b,'keydown',e=>{
      if(/^\d$/.test(e.key)){e.preventDefault();api.stop();render(String(selected).padStart(2,'0').split('').map(Number));change(i,Number(e.key),true)}
      if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();change(i,current[i]+(e.key==='ArrowUp'?1:-1))}
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();buttons[1-i].focus({preventScroll:true})}
    })
  })
  function seek(t){
    const ticks=[t,Math.max(0,(t-.15)/.85)]
    render(ticks.map((v,i)=>(initial[i]+Math.floor(v*(i?5:3)))%10),ticks.map(v=>Math.sin(v*Math.PI)**2))
  }
  render(initial)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
