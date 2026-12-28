export const meta = {
  "id": "conserva-key",
  "title": "Conserva key",
  "kind": "component",
  "tags": [
    "packaging",
    "illustration",
    "food",
    "unroll"
  ],
  "use": "Preview a conservas label and roll the metal lid away to reveal the packed fish.",
  "interaction": "Drag the key across the tin. Use the left and right arrows to wind it, or Home and End to close and open.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#edb151",
    "ink": "#122d48",
    "accent": "#df3324",
    "font": "\"Anton\",Impact,sans-serif",
    "text": "SARDINES",
    "subtitle": "IN OLIVE OIL",
    "duration": 2500
  }
}

export function mount(root,p,api){
  api.css(`
    svg{width:100%;height:100%;display:block;cursor:ew-resize;user-select:none;touch-action:pan-y}
    svg:focus-visible{outline-offset:-6px}
    .name{letter-spacing:.014em}
    .medium{font-family:"Archivo",sans-serif;font-weight:800;letter-spacing:.19em}
  `)
  const s=api.svg,svg=s('svg',{viewBox:'0 -35 1000 710',role:'slider',tabindex:'0','aria-label':'Open the sardine tin','aria-valuemin':'0','aria-valuemax':'100'},root)
  const defs=s('defs',{},svg),ivory='#fff3cc'
  function grade(name,colors,attrs={}){
    const g=s('linearGradient',{id:'conserva-'+name,...attrs},defs)
    for(let i=0;i<colors.length;i++)s('stop',{offset:i/(colors.length-1),'stop-color':colors[i]},g)
    return `url(#conserva-${name})`
  }
  const steel=grade('steel',['#6e735d','#c2b9a2','#f8f2d5','#73746b','#aba48a','#fffce1','#8e8a73','#edebcf','#736f5e'],{x2:'.86',y2:'.54'})
  const foil=grade('foil',['#605f4c','#ece8cb','#878775','#c9cab3','#fffde8','#cccfba','#a8a593','#625e52'])
  const scales=grade('scales',['#182c35','#425352','#7b8d82','#d2cfaa','#f1e4c2','#fef1d4','#bfbb98','#71786c'])
  const inside=grade('oil',['#584722','#aa833c','#94732b','#584b26'],{x2:'.35',y2:'1'})
  const shadow=grade('shadow',['#2c221f','#49372900'])
  const rect=(parent,x,y,width,height,rx,fill,attrs={})=>s('rect',{x,y,width,height,rx,fill,...attrs},parent)
  const path=(parent,d,fill,stroke,width=1,opacity=1)=>s('path',{d,fill,stroke,'stroke-width':width,opacity},parent)
  const tin=s('g',{transform:'rotate(-7 500 334)'},svg)
  rect(tin,72,131,884,457,91,'#763b23',{opacity:.23,transform:'translate(4 27)'})
  rect(tin,61,124,878,449,88,'#52513d',{transform:'translate(1 19)'})
  rect(tin,59,118,882,449,87,steel,{transform:'translate(0 11)'})
  rect(tin,57,118,886,450,86,steel,{stroke:'#fffadb','stroke-width':3})
  rect(tin,65,125,870,435,81,'#7b7864',{stroke:'#6f6a58','stroke-width':3})
  rect(tin,70,130,860,425,76,steel,{stroke:'#ede5c9','stroke-width':3})
  rect(tin,79,139,842,407,68,inside,{stroke:'#4b493c','stroke-width':4})
  const clip=s('clipPath',{id:'conserva-inside'},defs)
  rect(clip,81,141,838,403,66,'white')
  const interior=s('g',{'clip-path':'url(#conserva-inside)'},tin)
  const body='M-11 -180Q-53 -134 -39 -37Q-30 47 -8 136L-36 185Q-14 186 1 159Q18 181 39 186L11 137Q38 44 43 -43Q49 -142 14 -180Q1 -196 -11 -180Z'
  const fish=s('g',{id:'conserva-sardine'},defs)
  path(fish,'M-27 4L-53 34L-19 31ZM27 -54L47 -7L23 2Z','#594f3b')
  path(fish,body,scales,'#504432',2)
  path(fish,'M-32 -134Q4 -96 34 -138Q18 -93 -32 -121M-8 128Q0 68 3 -8Q12 38 -8 128',ivory,'#626255',1,.67)
  path(fish,'M-33 -132Q1 -105 32 -135M-25 -166Q0 -151 23 -167','none','#4f564a',2)
  for(const [r,fill] of [[11,'#645f47'],[8,'#dedab9'],[5,'#232a29']])s('circle',{cx:-14,cy:-148,r,fill},fish)
  for(let j=0;j<20;j++){
    const y=-101+11*j
    const width=37-26*(j/20)**1.43
    let d=''
    for(let x=-width;x<width-7;x+=8)d+=`M${x} ${y}q3 10 8 0`
    path(fish,d,'none',j%3?'#172d33':ivory,1.18,.37)
  }
  path(fish,'M-28 -99L-12 -103L-29 -47Z','#293c39','#454b41',2,.77)
  for(let j=0;j<6;j++)path(fish,`M${j-3} 136L${-32+5*j} ${181-4*j}M${j-3} 136L${32-5*j} ${181-4*j}`,'none','#373d32',1.25,.72)
  for(let i=0;i<9;i++){
    const x=126+i*93
    const group=s('g',{transform:`translate(${x} ${341+8*Math.sin(i*2)}) rotate(${i%2?184:3})`},interior)
    path(group,body,'#1c1c18').setAttribute('transform','translate(5 4)')
    s('use',{href:'#conserva-sardine'},group)
    for(let j=0;j<6;j++){
      const v=-135+j*39
      path(group,`M${11-j} ${v}q5 10 0 28`,'none','#fff7cc',2.2,.65)
    }
  }
  rect(interior,70,118,860,450,70,'#ce9525',{opacity:.14})
  for(let i=0;i<41;i++){
    const angle=i*12.23
    s('ellipse',{cx:103+(i*91)%787,cy:343+182*Math.sin(angle),rx:3+(i%6),ry:2+i%4,fill:'none',stroke:'#fff5ba','stroke-width':1.4,opacity:.58},interior)
  }
  const lidMask=rect(s('clipPath',{id:'conserva-lid'},defs),0,100,1000,470,0,'white')
  const label=s('g',{'clip-path':'url(#conserva-lid)'},interior)
  rect(label,71,122,866,440,0,p.accent)
  rect(label,94,153,813,378,56,ivory)
  rect(label,103,163,794,357,47,'none',{stroke:p.accent,'stroke-width':3})
  for(let j=0;j<8;j++){
    const y=224+j*30
    path(label,`M107 ${y}h165`,'none',p.accent,11)
  }
  const middle=587
  const txt=(copy,attr)=>s('text',{'text-anchor':'middle',x:middle,lengthAdjust:'spacingAndGlyphs',...attr},label,copy)
  txt(String(p.text||'SARDINES').slice(0,40),{class:'name',y:311,textLength:532,'font-size':137,fill:p.accent})
  txt(String(p.subtitle||'IN OLIVE OIL').slice(0,65),{class:'medium',y:493,textLength:235,'font-size':25,fill:p.ink})
  path(label,'M333 482H437M741 482H843','none',p.ink,2.4)
  // Two-colour fish engraving printed on the paper label.
  const engraving=s('g',{transform:`translate(${middle} 393)`},label)
  const outline='M-178 -6C-38 -73 112 -79 267 -4Q211 21 181 26Q8 74 -178 7Q-216 41 -261 45Q-217 10 -214 -1Q-224 -18 -260 -52Q-223 -49 -178 -6Z'
  path(engraving,outline,p.ink,p.ink,2)
  path(engraving,'M-173 4Q-33 11 124 -31Q152 -20 143 21Q14 54 -173 4Z',ivory)
  path(engraving,'M153 -33Q123 -1 154 25M170 -28Q151 3 171 21M219 5L260 -3M-179 1Q-35 -13 138 -37','none',ivory,2.5)
  for(const [r,fill] of [[12,ivory],[7,p.ink],[2.5,ivory]])s('circle',{cx:204,cy:-11,r,fill},engraving)
  for(let j=0;j<25;j++){
    const x=-126+j*10
    path(engraving,`M${x} ${-11-j*.77}l-9 ${-8-10*Math.sin(j/25*Math.PI)}`,'none',ivory,1.7)
    if(j>=4)path(engraving,`M${x} ${6-j*.72}l-14 ${5+13*Math.sin(j/28*Math.PI)}`,'none',p.ink,2)
  }
  path(engraving,'M124 -8L65 3L92 15ZM-54 -38L-92 -61L-20 -50ZM45 37L9 64L77 36Z',p.ink)
  const key=s('g',{},tin)
  rect(key,8,145,55,390,2,shadow,{opacity:.43})
  rect(key,-7,84,15,486,6,foil,{stroke:'#655b46','stroke-width':1.6})
  const roller=rect(key,-19,122,38,435,6,foil,{stroke:'#757061','stroke-width':2})
  for(const y of [132,540])rect(key,-21,y,42,8,3,steel)
  const handle=s('g',{},key)
  const ring='M0 94Q-11 88 -36 84C-71 77 -68 35 -35 29Q0 20 35 29C68 35 71 77 36 84Q10 87 0 94Z'
  path(handle,ring,'none','#5a523e',16)
  path(handle,ring,'none',steel,13)
  path(handle,ring,'none','#f8edc8',2.5,.87)
  let value=.218
  function wind(t){
    value=Math.min(1,Math.max(0,t))
    const x=101+795*value
    lidMask.setAttribute('x',x)
    key.setAttribute('transform',`translate(${x} 0)`)
    roller.setAttribute('width',34+value*27)
    roller.setAttribute('x',-17-value*13.5)
    handle.setAttribute('transform',`scale(${.12+.88*Math.abs(Math.cos((value-.218)*Math.PI*5))} 1)`)
    svg.setAttribute('aria-valuenow',Math.round(100*value))
  }
  function pull(e){
    const matrix=tin.getScreenCTM()
    if(!matrix)return
    const point=svg.createSVGPoint()
    point.x=e.clientX;point.y=e.clientY
    wind((point.matrixTransform(matrix.inverse()).x-101)/795)
  }
  api.on(svg,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();svg.setPointerCapture(e.pointerId);pull(e)
  })
  api.on(svg,'pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))pull(e)})
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:value-.05,ArrowRight:value+.05,ArrowDown:value-.05,ArrowUp:value+.05,Home:0,End:1}
    if(Object.hasOwn(d,e.key)){e.preventDefault();api.stop();wind(d[e.key])}
  })
  wind(value)
  function seek(t){wind(.218+.782*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
