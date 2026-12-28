export const meta={
  id:'lacquer-signet',title:'Lacquer signet',kind:'component',ratio:1.45,
  tags:['stationery','monogram','wax seal','embossing'],
  use:'Try monograms in relief on a ribbon-bound letter.',
  interaction:'Press the wax or use Left and Right to set a different die. Type a letter to stamp a personal initial.',
  defaults:{paper:'#cec8d6',ink:'#49375b',accent:'#932432',font:'Bodoni Moda, Georgia, serif',marks:['R','É','K','W'],duration:1750}
}

export function mount(root,p,api){
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:transparent;
      cursor:pointer;user-select:none;touch-action:manipulation}
    button:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    .flap{filter:drop-shadow(1px 5px 3px #20152a58)}
    .cord{filter:drop-shadow(1px 3px 1.5px #20152a69)}
    .wax{filter:drop-shadow(2px 6px 2px #280c1b7a) drop-shadow(4px 11px 6px #260b1c3d)}
    .stamp{filter:drop-shadow(17px 37px 16px #28132a65)}
  `)
  const marks=(p.marks?.length?p.marks:meta.defaults.marks).map(m=>String(m))
  const pad=api.el('button',{type:'button'},root)
  const s=api.svg,svg=s('svg',{viewBox:'-396 -268 792 536','aria-hidden':true},pad),defs=s('defs',{},svg)
  const path=(g,d,fill,attrs={})=>s('path',{d,fill,...attrs},g)
  const circle=(g,r,fill,stroke,width)=>s('circle',{r,fill,stroke,'stroke-width':width},g)
  const gradient=(id,attr,stops)=>{
    const g=s(attr.cx?'radialGradient':'linearGradient',{id,...attr},defs)
    for(const [offset,c,v=1] of stops)s('stop',{offset,'stop-color':c,'stop-opacity':v},g)
    return 'url(#'+id+')'
  }
  const corner=gradient('lacquer-flap',{x1:0,y1:1,x2:.71,y2:0},[[0,'#fff',.25],[.51,'#fff',.03],[1,'#130d20',.15]])
  const rim=gradient('lacquer-wax',{x1:0,y1:0,x2:.68,y2:.93},[[0,'#ffecdb',.78],[.12,'#fc9680',.27],[.23,'#681726',.06],[.44,'#1f090f',.36],[.8,'#210312',.1],[1,'#2d0715',.61]])
  const pool=gradient('lacquer-pool',{cx:.76,cy:.84,r:.83},[[0,'#ffcaba',.16],[.58,'#310b14',.11],[.84,'#250810',.21],[1,'#260612',.68]])
  const brass=gradient('lacquer-die',{x1:.08,y1:.18,x2:.84,y2:.78},[[0,'#705131'],[.11,'#ebc276'],[.23,'#fff0bb'],[.49,'#99652c'],[.78,'#f9d999'],[1,'#8e6232']])
  const wood=gradient('lacquer-knob',{cx:.27,cy:.22,r:.85},[[0,'#ac6544'],[.11,'#8f5036'],[.39,'#552416'],[.64,'#3b1a14'],[.9,'#1d1011'],[1,'#562314']])
  const paper='var(--paper)',ink='var(--ink)',wax='var(--accent)'
  const envelope=s('g',{transform:'rotate(-7)'},svg)
  path(envelope,'M-1800 750 L0 -76 1800 750Z',corner,{stroke:'#fff8','stroke-width':3})
  const flap=s('g',{class:'flap'},envelope)
  const edge='M-1850 -1000 L-1850 -855 L-32 19 Q0 35 32 19 L1850 -855 L1850 -1000Z'
  path(flap,edge,paper);path(flap,edge,corner,{stroke:'#fffa','stroke-width':2})
  const texture=s('pattern',{id:'lacquer-cotton',width:5,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(6)'},defs)
  path(texture,'M0 0h5v1H0ZM0 0h1v7H0Z','#1d10200e')
  path(texture,'M1 3h4v1H1Z','#fff2')
  s('rect',{x:-1800,y:-1000,width:3600,height:2000,fill:'url(#lacquer-cotton)'},envelope)
  const ties=s('g',{class:'cord'},envelope)
  for(const a of [-4,1]){
    const g=s('g',{transform:'rotate('+a+')'},ties)
    const d='M-1700 0 Q-74 -13 0 0 T1700 -3'
    path(g,d,'none',{stroke:ink,'stroke-width':13})
    path(g,d,'none',{stroke:'#140e1b4a','stroke-width':12,'stroke-dasharray':'4 4'})
    path(g,d,'none',{stroke:'#f9e3ca77','stroke-width':4,'stroke-dasharray':'5 3',transform:'translate(0 -3)'})
  }
  // Periodic lobes keep the lip irregular while the polished die remains round.
  const contour=(r,phase)=>{
    const points=[]
    for(let i=0;i<80;i++){
      const a=i/40*Math.PI,b=a+phase
      const R=r+7*Math.sin(5*b)+3*Math.cos(9*b)+6*Math.sin(4*b)-4*Math.cos(3*b)+2*Math.cos(17*b)
      points.push([R*Math.cos(a)*1.038,R*Math.sin(a)])
    }
    const mid=i=>points[i].map((x,j)=>(x+points[(i+1)%80][j])/2)
    return 'M'+mid(79)+points.map((v,i)=>'Q'+v+' '+mid(i)).join('')+'Z'
  }
  const blob=s('g',{class:'wax'},svg)
  const outline=contour(153,.36)
  path(blob,outline,wax,{stroke:'#330c20b5','stroke-width':4,transform:'translate(0 3)'})
  path(blob,outline,rim)
  path(blob,outline,'none',{stroke:'#fff1d945','stroke-width':3,transform:'scale(.978)'})
  path(blob,'M-151 -12 Q-150 -78 -93 -122 Q-116 -88 -128 -50 Q-136 -24 -151 -12 M52 -143 Q90 -143 112 -114 Q87 -130 52 -143','#ffe6d752')
  const mark=s('g',{},blob)
  circle(mark,123,wax,'#ffeecc38',4);circle(mark,122,pool)
  const matrix=s('g',{id:'lacquer-intaglio'},defs)
  circle(matrix,107,'none','currentColor',4)
  circle(matrix,99,'none','currentColor',4).setAttribute('stroke-dasharray','2.3 7.72')
  const label=s('text',{x:0,y:45,'font-weight':600,'font-size':132,'text-anchor':'middle',fill:'currentColor',lengthAdjust:'spacingAndGlyphs'},matrix)
  for(const [x,y,c] of [[2.3,3.8,'#290515b5'],[-2,-2.4,'#ffdfb985'],[0,0,wax]])s('use',{href:'#lacquer-intaglio',x,y,color:c},mark)
  const stamp=s('g',{class:'stamp'},svg)
  circle(stamp,125,brass,'#50331f',3)
  circle(stamp,114,'none','#50331f88',2)
  circle(stamp,91,brass,'#31211880',6)
  circle(stamp,76,wood,'#190f0c',4)
  for(let i=0;i<9;i++)circle(stamp,31+i*4.4,'none','#3618092c',1.3)
  path(stamp,'M-62 -14 Q-53 -59 -8 -65 Q-47 -50 -62 -14','#ffeccd73')
  let selected=0,displayed=''
  function setText(value){
    if(value===displayed)return
    displayed=value
    label.textContent=value
    label.setAttribute('textLength',Math.min(142,Array.from(value).length*100))
    pad.setAttribute('aria-label','Wax seal '+value+' — press to change or type an initial')
  }
  const smooth=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function strike(from,to,t){
    const lift=1-smooth(t/.38)+smooth((t-.58)/.42)
    const contact=Math.max(0,1-Math.abs(t-.49)*6)
    stamp.style.display=lift>.995?'none':''
    stamp.setAttribute('transform','translate('+(lift*646)+' '+(-lift*490)+') scale('+(1+.42*lift)+')')
    blob.setAttribute('transform','rotate(-8) scale('+(1+.048*contact)+')')
    mark.setAttribute('opacity',1-contact)
    setText(t<.49?from:to)
  }
  function press(value,index){
    const from=displayed,changed=selected!==index||displayed!==value
    selected=index
    api.tween(p.duration*.82,t=>strike(from,value,t))
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:index<0?marks.length:index,value},bubbles:true,composed:true}))
  }
  function step(dir){
    const index=((selected<0?(dir<0?0:-1):selected)+dir+marks.length)%marks.length
    press(marks[index],index)
  }
  api.on(pad,'click',()=>step(1))
  api.on(pad,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1)
    }else if(/^\p{L}$/u.test(e.key)){
      e.preventDefault()
      const key=e.key.toUpperCase();press(key,marks.indexOf(key))
    }
  })
  function seek(t){selected=t<.49?0:1%marks.length;strike(marks[0],marks[1%marks.length],t)}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
