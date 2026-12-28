export const meta={
  id:'thrush-script',title:'Thrush script',kind:'component',
  tags:['melody','ornithology','wood engraving'],
  use:'Sketch five pitches of a birdsong on a curved stave.',
  interaction:'Pull a note up or down to transpose it. The arrow keys change pitch or move to the next syllable. Tap the bird to trace the whole call.',
  ratio:1.67,
  defaults:{paper:'#cedf96',ink:'#152c21',accent:'#e65314',font:'Fraunces, Georgia, serif',
    pitches:[1,5,2,7,4],syllables:['tu','ri','lo','wi','li'],duration:2400}
}
export function mount(root,p,api){
  api.css(`
    .thrush{position:absolute;inset:0;width:100%;height:100%;user-select:none;overflow:hidden}
    .thrush .pitch{touch-action:none;cursor:ns-resize}
    .thrush .singer{cursor:pointer;touch-action:manipulation}
    .thrush .pitch:focus-visible,.thrush .singer:focus-visible{outline:none}
    .thrush .singer:focus-visible .eye-ring,.thrush .singer:hover .eye-ring{stroke-width:11}
    .thrush .pitch:focus-visible .head,.thrush .pitch:hover .head{stroke:var(--ink);stroke-width:4;paint-order:stroke}
    .thrush text{font-family:var(--font);font-weight:560;font-style:italic;letter-spacing:-.065em}
    .thrush .syllable{pointer-events:none}
  `)
  const {ink,paper,accent}=p
  const page=api.svg('svg',{class:'thrush',viewBox:'0 0 1260 760',preserveAspectRatio:'none'},root)
  const group=(parent,attrs={})=>api.svg('g',attrs,parent)
  const path=(parent,d,fill,attrs={})=>api.svg('path',{d,fill,...attrs},parent)
  const trans=(node,v)=>node.setAttribute('transform',v)
  const g=group(page,{class:'singer',tabindex:'0',role:'button','aria-label':'Trace the birdsong'})
  // A blackbird cropped at the shoulder. The small gouges follow the
  // direction of the cheek coverts, breast feathers and folded primaries.
  const mandible=group(g)
  path(mandible,'M386 219Q500 217 589 175L622 155Q573 220 466 255L410 258Z',accent)
  path(mandible,'M416 230Q492 228 579 188Q534 219 435 243Z',ink)
  path(mandible,'M413 218Q468 198 527 201L444 230Z',accent)
  path(g,'M394 159Q448 118 501 112Q563 103 627 108Q595 131 527 148L433 202Z',accent)
  path(g,'M473 142Q528 117 603 114Q552 117 512 130Z',paper)
  path(g,'M446 159Q470 140 488 146Q467 155 446 159Z',ink)
  path(g,'M406 205Q507 141 607 121Q552 144 445 211Z',ink)
  path(g,'M-180 519Q-9 400 112 292Q156 256 178 189Q215 51 324 49Q409 43 448 122L463 159Q437 176 435 213L457 255Q437 293 460 352Q501 409 498 494Q500 665 399 792H-180Z',ink)
  path(g,'M96 313L168 209L147 258L200 155L146 289Z M190 165Q230 67 310 53L239 91L218 143Z',ink)
  path(g,'M442 247L459 295L447 283L471 349L440 319Z',ink)
  const cuts=group(g,{fill:paper})
  const point=(x,y)=>x.toFixed(1)+' '+y.toFixed(1)
  let etch=''
  for(let i=0;i<34;i++){
    const t=-2.64+i*.133
    const radius=60+5*Math.sin(3.2*i)
    const length=12+19*(.5+.5*Math.cos(5.1*i))
    const x=345+Math.cos(t)*radius,y=153+Math.sin(t)*radius*.85
    const ex=x+Math.cos(t)*length,ey=y+Math.sin(t)*length*.73
    etch+='M'+point(x,y)+'Q'+point(x+(ex-x)*.24-3,y+(ey-y)*.34+2)+' '+point(ex,ey)+'L'+point(x+2,y+2)+'Z'
  }
  for(let i=0;i<17;i++){
    const t=i/16,x=219+182*t,y=180+60*Math.sin(t*2.7)+14*Math.cos(i*3.47)
    const l=20+17*(1+Math.sin(i*1.63))
    etch+='M'+point(x,y)+'q-4 18 '+point(-l,l*.71)+'q'+point(l*.74,-l*.66)+' '+point(l, -l*.71)+'Z'
  }
  for(let j=0;j<7;j++){
    for(let i=0;i<6;i++){
      const x=301+23*i+25*Math.sin(j*.38)+7*Math.cos(j*2.8),y=338+j*47+i*3+9*Math.sin(i*9+j*2)
      const l=18+11*(1+Math.sin(i+j*3))
      etch+='M'+point(x,y)+'q9 7 11 2q-2 '+l+' -16 '+(l+9)+'Q'+point(x+4,y+l*.71)+' '+point(x,y)+'Z'
    }
  }
  path(cuts,etch,paper)
  path(cuts,'M260 128Q284 84 350 83Q301 84 260 128Z M300 220Q347 212 401 192Q365 219 300 220Z M431 212Q415 243 380 256L420 247Z',paper)
  const eye=(r,fill,attrs={})=>api.svg('circle',{cx:349,cy:150,r,fill,...attrs},g)
  eye(35,ink,{class:'eye-ring',stroke:accent,'stroke-width':6})
  eye(24,accent)
  eye(20,ink)
  eye(6,paper,{cx:340,cy:141})
  eye(2.8,paper,{cx:356,cy:158})
  path(g,'M-195 617Q30 387 179 355Q306 336 291 483Q259 626 -13 815H-195Z',ink)
  path(g,'M-120 561Q259 249 285 456Q267 287 -120 561Z',paper)
  let feathers=''
  for(let i=0;i<13;i++){
    const x=101+14*i,y=395+4*i+1.12*i*i
    feathers+='M'+point(x,y)+'Q'+point(x-41,y+89-i*2)+' '+point(x-302,y+235-i*1.5)+
      'Q'+point(x-75,y+85-i)+' '+point(x,y)+'Z'
  }
  path(g,feathers,paper)
  path(g,'M117 365Q255 281 274 419Q222 349 143 402Q164 379 209 363Q172 356 117 365Z',paper)
  const calls=group(g,{fill:'none',stroke:accent,'stroke-width':5,'stroke-linecap':'round'})
  for(let j=0;j<3;j++)path(calls,'M'+(641+j*18)+' '+(101-j*9)+'q12 '+(22+j*8)+' 6 '+(46+j*17),'none')
  const staff=group(page,{'pointer-events':'none'})
  const rules=Array.from({length:5},()=>path(staff,'','none',{stroke:ink,'stroke-width':1.65}))
  const tune=meta.defaults.pitches.map((v,i)=>Number.isInteger(p.pitches?.[i])?Math.max(-2,Math.min(10,p.pitches[i])):v)
  const tones=['C','D','E','F','G','A','B']
  const notes=tune.map((v,i)=>{
    const node=group(page,{class:'pitch',role:'slider',tabindex:'0','aria-valuemin':-2,'aria-valuemax':10,
      'aria-label':'Pitch of syllable '+(i+1),'aria-orientation':'vertical'})
    const stem=path(node,'','currentColor')
    const ledger=path(node,'','none',{stroke:ink,'stroke-width':2})
    const head=api.svg('ellipse',{class:'head',rx:29,ry:19,transform:'rotate(-24)',fill:'currentColor'},node)
    const word=String(p.syllables?.[i]||meta.defaults.syllables[i])
    const label=api.svg('text',{class:'syllable','text-anchor':'middle',fill:'currentColor',
      'font-size':Math.max(14,Math.min(77,154/Math.max(1,word.length)))},node,word)
    const target=api.svg('rect',{x:-55,y:-135,width:110,height:270,fill:'transparent'},node)
    api.on(node,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();drag={id:e.pointerId,i,y:e.clientY,origin:tune[i]}
      node.setPointerCapture(e.pointerId)
      paint(i,.75)
    })
    api.on(node,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      const dv=Math.round((drag.y-e.clientY)*H/Math.max(1,page.clientHeight)*2/gap)
      tune[i]=Math.max(-2,Math.min(10,drag.origin+dv))
      paint(i,.75)
    })
    api.on(node,'lostpointercapture',()=>{if(drag?.i===i){drag=null;sing(i)}})
    api.on(node,'keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();notes[(i+(e.key==='ArrowRight'?1:4))%5].node.focus({preventScroll:true})
      }else{
        const next={ArrowUp:tune[i]+1,ArrowDown:tune[i]-1,Home:-2,End:10,Enter:tune[i],' ':tune[i]}[e.key]
        if(typeof next!=='number')return
        e.preventDefault();tune[i]=Math.max(-2,Math.min(10,next));sing(i)
      }
    })
    return {node,stem,ledger,head,label,target}
  })
  let H=760,gap=32,start=607,end=1290,portrait=false,current=2,power=.3,drag=null
  function mid(t){return portrait?H*(.245-.063*Math.sin((t+.1)*Math.PI*1.4)):H*(.46+.085*Math.sin((t-.18)*Math.PI*1.55))}
  function paint(index,force){
    current=index;power=force
    trans(mandible,'rotate('+(force*8)+' 417 224)')
    calls.setAttribute('opacity',.35+.65*force)
    notes.forEach(({node,stem,ledger,head,label},i)=>{
      const t=(i+.56)/5.63
      const x=start+(end-start)*t,y=mid(t)+(4-tune[i])*gap*.5
      const scale=gap/36
      trans(node,'translate('+x+' '+y+') scale('+scale+')')
      const sel=index===i
      node.setAttribute('color',sel?accent:ink)
      trans(head,'rotate(-24) scale('+(sel?1+force*.23:1)+')')
      const up=tune[i]<5
      stem.setAttribute('d','M23 0H28V-108Q29 -86 55 -75Q73 -59 53 -33Q65 -64 28 -71V0Z')
      trans(stem,up?'rotate(0)':'rotate(180)')
      ledger.setAttribute('d',(tune[i]<=-2||tune[i]>=10)?'M-40 0H40':'')
      label.setAttribute('y',(mid(t)-y)/scale+218)
      node.setAttribute('aria-valuenow',tune[i])
      node.setAttribute('aria-valuetext',tones[(tune[i]+2)%7]+(5+Math.floor((tune[i]+2)/7)))
    })
  }
  function sing(i){
    api.tween(440,t=>paint(i,Math.sin(Math.PI*t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,pitch:tune[i]},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    H=Math.max(560,Math.min(2620,1260*h/Math.max(1,w)))
    portrait=h>w*.92
    page.setAttribute('viewBox','0 0 1260 '+H)
    const k=portrait?Math.max(1.61,H*.00091):Math.max(.88,H/702)
    const x=portrait?1045:493,y=H*(portrait ? .57 : .218)
    trans(g,'translate('+(x-627*k)+' '+(y-108*k)+') scale('+k+')')
    gap=portrait?Math.min(62,H/23):Math.min(38,H/19)
    start=portrait?-16:565;end=portrait?1300:1310
    rules.forEach((rule,j)=>{
      let d=''
      for(let k=0;k<=60;k++){
        const t=k/60
        d+=(k?'L':'M')+point(start+(end-start)*t,mid(t)+(j-2)*gap)
      }
      rule.setAttribute('d',d)
    })
    paint(current,power)
  })
  function seek(t){const u=Math.min(5,t*5);paint(Math.min(4,Math.floor(u)),Math.sin(Math.PI*(u%1)))}
  function play(){api.tween(p.duration,seek)}
  api.on(g,'click',play)
  api.on(g,'keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}})
  return {seek,play}
}
