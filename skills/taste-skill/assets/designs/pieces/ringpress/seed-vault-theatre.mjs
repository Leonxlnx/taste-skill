export const meta={
  id:'seed-vault-theatre',title:'Seed vault theatre',kind:'component',
  tags:['botanical','tunnel book','parallax','paper'],
  use:'Travel into a cut-paper tunnel of close-up botanical photographs.',
  interaction:'Move across the paper to look inside. Tap to go deeper, drag sideways to leaf through the scenes, or use the arrow keys.',
  ratio:1.54,
  defaults:{
    paper:'#19281F',ink:'#04140B',accent:'#DEEDB3',
    images:[3,7,0,9,2,8,1,6,5,4].map(i=>'@garden/'+i),duration:3050
  }
}

export function mount(root,p,api){
  api.css(`
    .theatre{position:absolute;inset:0;cursor:zoom-in;touch-action:pan-y pinch-zoom;outline:none;user-select:none;-webkit-tap-highlight-color:transparent}
    .theatre:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .theatre:active{cursor:grabbing}
    .theatre svg{display:block;width:100%;height:100%;pointer-events:none}
    .theatre .cut{fill:none;stroke:var(--accent);vector-effect:non-scaling-stroke;stroke-opacity:.55}
  `)
  const stage=api.el('div',{class:'theatre',tabindex:'0',role:'region','aria-label':'Botanical tunnel book. '+meta.interaction},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},stage)
  const defs=api.svg('defs',{},svg)
  const deck=api.svg('g',{},svg)
  const src=p.images?.length?p.images:[]
  const mod=(a,n)=>((a%n)+n)%n
  const clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
  const ease=t=>t*t*t*(10+t*(-15+6*t))
  const slots=6

  // Catmull–Rom handles give each impression a continuous, die-cut edge.
  function aperture(index){
    const n=28, points=[]
    const phase=index*2.399963
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n
      const r=1+.088*Math.sin(3*a+phase)+.062*Math.cos(5*a-.74*phase)+.022*Math.cos(8*a+phase)
      const x=r*Math.cos(a)-.064*Math.sin(2*a+phase)
      const y=r*Math.sin(a)-.105*Math.cos(a)
      points.push([x,y])
    }
    let path='M'+points[0].join(' ')
    for(let i=0;i<n;i++){
      const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n],d=points[(i+2)%n]
      const first=b.map((v,k)=>v+(c[k]-a[k])/6)
      const last=c.map((v,k)=>v+(b[k]-d[k])/6)
      path+='C'+[...first,...last,...c].map(v=>v.toFixed(5)).join(' ')
    }
    return path+'Z'
  }
  const layers=Array.from({length:slots},(_,i)=>{
    const key='garden-window-'+i
    const clip=api.svg('clipPath',{id:key,clipPathUnits:'userSpaceOnUse'},defs)
    const mask=api.svg('path',{'clip-rule':'evenodd','fill-rule':'evenodd'},clip)
    const sheet=api.svg('g',{},deck)
    const paper=api.svg('g',{'clip-path':'url(#'+key+')'},sheet)
    const frame=api.svg('rect',{fill:'var(--paper)'},paper)
    const photo=api.svg('image',{preserveAspectRatio:'xMidYMid slice'},paper)
    const wash=api.svg('rect',{fill:'var(--ink)'},paper)
    const lip=api.svg('path',{class:'cut'},sheet)
    return {sheet,photo,frame,wash,lip,mask,index:null}
  })
  let w=1,h=1,pos=0,front=null,x=0,y=0,hand=null,busy=false
  function arrange(first){
    for(let i=first+slots-1;i>=first;i--){
      const plate=layers[mod(i,slots)]
      const index=mod(i,src.length||1)
      if(plate.index!==index){
        plate.index=index
        if(src.length)plate.photo.setAttribute('href',src[index])
        const path=aperture(index)
        plate.mask.setAttribute('d','M-10000 -10000H10000V10000H-10000Z'+path)
        plate.lip.setAttribute('d',path)
      }
      deck.appendChild(plate.sheet)
    }
    front=first
  }
  function draw(){
    const first=Math.floor(pos)
    if(front!==first)arrange(first)
    for(let i=first;i<first+slots;i++){
      const plate=layers[mod(i,slots)],d=i-pos,phase=plate.index*2.399963
      const back=clamp(d/4,0,1)
      const parallax=.052-.083*back
      const cx=w*(.5+x*parallax+.027*Math.sin(phase+.25*d))
      const cy=h*(.5+y*parallax+.029*Math.cos(phase-.2*d))
      const open=1-ease(clamp(d-3,0,1))
      const zoom=Math.pow(.751,d)*(1+1.01*Math.min(0,d)**2)
      const radius=Math.max(.001,zoom*open)
      const transform=`translate(${cx} ${cy}) scale(${radius*w*.422} ${radius*h*.433})`
      plate.mask.setAttribute('transform',transform)
      plate.lip.setAttribute('transform',transform)
      plate.lip.setAttribute('opacity',open)
      plate.wash.setAttribute('opacity',.055+.21*Math.sin((1-back)*Math.PI)+.09*(1-back))
      const scale=1.09+.30*(1-back)+.46*Math.min(0,d)**2
      plate.photo.setAttribute('transform',`translate(${w*((1-scale)/2+x*parallax*.48)} ${h*((1-scale)/2+y*parallax*.48)}) scale(${scale})`)
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width)
    h=Math.max(1,height)
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    const unit=Math.min(w,h)
    for(const plate of layers){
      for(const item of [plate.frame,plate.photo,plate.wash]){
        item.setAttribute('width',w)
        item.setAttribute('height',h)
      }
      plate.lip.setAttribute('stroke-width',Math.max(.5,unit*.0018))
      plate.sheet.style.filter=`drop-shadow(${unit*.007}px ${unit*.019}px ${unit*.020}px rgba(0,8,3,.75))`
    }
    draw()
  })

  function travel(to,ms){
    api.stop()
    const start=pos,px=x,py=y
    busy=true
    api.tween(ms,t=>{
      pos=start+(to-start)*ease(t)
      x=px*(1-t)**3
      y=py*(1-t)**3
      if(t===1){pos=to;busy=false}
      draw()
    })
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop()
    busy=false
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,px:x,py:y,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(!e.isPrimary)return
    if(!hand){
      if(busy||api.reduced||e.pointerType!=='mouse')return
      const b=stage.getBoundingClientRect()
      x=2*(e.clientX-b.left)/b.width-1
      y=2*(e.clientY-b.top)/b.height-1
    }else{
      if(hand.id!==e.pointerId)return
      const dx=e.clientX-hand.x,dy=e.clientY-hand.y
      if(!hand.moved&&Math.hypot(dx,dy)<5)return
      hand.moved=true
      pos=hand.start-dx*1.72/w
      if(!api.reduced){
        x=clamp(hand.px+dx/w,-1,1)
        y=clamp(hand.py+dy/h,-1,1)
      }
    }
    draw()
  })
  api.on(stage,'pointerleave',()=>{
    if(!hand&&!busy&&(x||y))travel(pos,420)
  })
  function release(e){
    if(!hand||hand.id!==e.pointerId)return
    const tap=!hand.moved&&e.type==='pointerup'
    hand=null
    travel(Math.round(pos)+(tap?1:0),tap?1050:545)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,release)
  api.on(stage,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault()
    travel(Math.round(pos)+(e.key==='ArrowLeft'?-1:1),960)
  })
  function seek(t){
    pos=ease(Math.min(1,2.1*t))+ease(clamp(2.1*t-1.10,0,1))
    x=api.reduced?0:.73*Math.sin(2*Math.PI*t)
    y=api.reduced?0:-.6*Math.sin(Math.PI*t)
    draw()
  }
  function play(){
    busy=true
    api.tween(p.duration,t=>{seek(t);if(t===1)busy=false})
  }
  return {seek,play}
}
