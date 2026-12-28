export const meta={
  id:'slackline-cinema',title:'Slackline cinema',kind:'component',
  tags:['film','photography','gravity','scrubber'],
  use:'Review a sequence of documentary frames on a loop of perforated film.',
  interaction:'Pull the film along its length or tap a frame to centre it. Tug up and down as you drag to vary the tension. Arrow keys move one exposure.',
  ratio:1.75,
  defaults:{
    paper:'#761D43',ink:'#160C0D',accent:'#DB8245',
    images:[0,1,6,9,4,8,2,7,5,3].map(i=>'@people/'+i),duration:2920
  }
}

export function mount(root,p,api){
  api.css(`
    .cinema{position:absolute;inset:0;cursor:grab;outline:none;touch-action:pan-y pinch-zoom;user-select:none;-webkit-tap-highlight-color:transparent;background:radial-gradient(ellipse at 62% 0%,color-mix(in srgb,var(--paper),white 10%),var(--paper) 74%)}
    .cinema:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .cinema:active{cursor:grabbing}
    .cinema svg{display:block;width:100%;height:100%;pointer-events:none}
    .emulsion{mix-blend-mode:screen;opacity:.28;pointer-events:none}
  `)
  const scene=api.el('div',{class:'cinema',role:'region',tabindex:'0','aria-label':'Filmstrip. '+meta.interaction},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},scene)
  const defs=api.svg('defs',{},svg)
  const sheen=api.svg('linearGradient',{id:'film-reflex',x1:'0%',x2:'100%',y1:'0%',y2:'20%'},defs)
  for(const [offset,alpha] of [[0,.09],[.21,.38],[.26,.1],[.57,.04],[.78,.65],[.91,.1],[1,.12]]){
    api.svg('stop',{offset,'stop-color':'var(--accent)','stop-opacity':alpha},sheen)
  }
  const stock=api.svg('g',{},svg)
  const base=api.svg('path',{'fill-rule':'evenodd',fill:'var(--ink)'},stock)
  const rail=api.svg('path',{fill:'none',stroke:'var(--accent)','stroke-opacity':'.48'},stock)
  const views=api.svg('g',{},stock)
  const varnish=api.svg('path',{class:'emulsion','fill-rule':'evenodd',fill:'url(#film-reflex)'},stock)
  const pictures=p.images?.length?p.images:[]
  const mod=(a,n)=>((a%n)+n)%n
  const clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
  const frames=[]
  function makeFrame(id){
    const key='frame-gate-'+id
    const mask=api.svg('clipPath',{id:key,clipPathUnits:'userSpaceOnUse'},defs)
    const shape=api.svg('path',{},mask)
    const holder=api.svg('g',{'clip-path':'url(#'+key+')'},views)
    const photo=api.svg('image',{preserveAspectRatio:'xMidYMid slice'},holder)
    return {shape,photo,holder,index:null}
  }
  let w=1,h=1,film=1,pitch=1,place=0,pull=0,roll=0,hand=null
  let radius=1,cx=0,cy=0,bank=0
  // Distances are measured along the film at its neutral axis. Both rails,
  // the gate and the perforations use this same surface, including during recoil.
  const round=v=>Math.round(v*100)/100
  function point(s,dy){
    const a=bank+s/radius,r=radius+dy
    return [round(cx+r*Math.sin(a)),round(cy+r*Math.cos(a))]
  }
  function arc(from,to,off){
    const r=round(radius+off)
    return 'M'+point(from,off)+'A'+r+' '+r+' 0 0 0 '+point(to,off)
  }
  function gate(lo,hi,half){
    const r=round(radius+half)
    return arc(lo,hi,-half)+'L'+point(hi,half)+'A'+r+' '+r+' 0 0 1 '+point(lo,half)+'Z'
  }
  function hole(s,y){
    const a=bank+s/radius,c=Math.cos(a),d=Math.sin(a)
    const [x0,y0]=point(s,y)
    const xy=(u,v)=>[round(x0+film*(u*c+v*d)),round(y0+film*(-u*d+v*c))]
    return 'M'+xy(-.022,-.026)+'L'+xy(.022,-.026)+'Q'+xy(.032,-.026)+' '+xy(.032,-.016)+
      'L'+xy(.032,.016)+'Q'+xy(.032,.026)+' '+xy(.022,.026)+'L'+xy(-.022,.026)+
      'Q'+xy(-.032,.026)+' '+xy(-.032,.016)+'L'+xy(-.032,-.016)+'Q'+xy(-.032,-.026)+' '+xy(-.022,-.026)+'Z'
  }
  function draw(){
    radius=w*(1.015-.29*pull)
    bank=.061+roll
    cx=w*.5-Math.sin(bank)*radius
    cy=h*.58+film*.24*pull-Math.cos(bank)*radius
    const limit=radius*1.44
    const reach=Math.ceil(.91*w/pitch)
    const start=Math.round(place)-reach,end=Math.round(place)+reach
    const total=2*reach+1
    while(frames.length<total)frames.push(makeFrame(frames.length))
    let outline=gate(-limit,limit,.5*film)
    for(let i=start;i<=end;i++){
      const s=(i-place)*pitch
      for(let j=0;j<8;j++){
        const loc=s+pitch*((j+.5)/8-.5)
        if(Math.abs(loc)+.047*film>=limit)continue
        outline+=hole(loc,.415*film)+hole(loc,-.415*film)
      }
      const frame=frames[mod(i,total)],index=mod(i,pictures.length||1)
      if(frame.index!==index){
        if(pictures.length)frame.photo.setAttribute('href',pictures[index])
        frame.index=index
      }
      const left=Math.max(-limit,s-.511*film),right=Math.min(limit,s+.511*film)
      frame.holder.style.display=left<right?'':'none'
      frame.shape.setAttribute('d',left<right?gate(left,right,.343*film):'')
      const a=bank+s/radius,[x,y]=point(s,0)
      const extra=.511*film/radius
      const width=2*Math.sin(extra)*(radius+.343*film)+1
      const top=(radius-.343*film)*Math.cos(extra)-radius
      frame.photo.setAttribute('transform',`translate(${x} ${y}) rotate(${-a*180/Math.PI})`)
      frame.photo.setAttribute('x',-width/2)
      frame.photo.setAttribute('y',top-.5)
      frame.photo.setAttribute('width',width)
      frame.photo.setAttribute('height',.343*film-top+1)
    }
    for(let i=total;i<frames.length;i++)frames[i].holder.style.display='none'
    base.setAttribute('d',outline)
    varnish.setAttribute('d',outline)
    rail.setAttribute('d',arc(-limit,limit,-.485*film)+arc(-limit,limit,.485*film))
  }
  api.resize((width,height)=>{
    w=Math.max(1,width)
    h=Math.max(1,height)
    film=Math.max(w*.068,Math.min(w*.38,h*.56))
    pitch=film*1.088
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    stock.style.filter=`drop-shadow(${film*.025}px ${film*.092}px ${film*.083}px rgba(24,0,9,.49))`
    rail.setAttribute('stroke-width',Math.max(.5,film*.003))
    draw()
  })
  function settle(target,ms){
    api.stop()
    const was=place,weight=pull,tilt=roll
    api.tween(ms,t=>{
      const release=(1-t)**3*Math.cos(8.7*t)
      pull=weight*release
      roll=tilt*release+(target-was)*.024*Math.sin(t*Math.PI)*(1-t)
      place=was+(target-was)*(1-(1-t)**3)
      draw()
    })
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const rect=scene.getBoundingClientRect()
    const x=(e.clientX-rect.left)*w/rect.width,y=(e.clientY-rect.top)*h/rect.height
    const pick=Math.atan2(x-cx,y-cy)-bank
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,v:0,place,pull,moved:false,
      choice:Math.round(place+pick*radius/pitch)}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(!hand||hand.id!==e.pointerId)return
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y
    if(!hand.moved&&Math.hypot(dx,dy)<4)return
    hand.moved=true
    const dt=Math.max(6,e.timeStamp-hand.time)
    hand.v=clamp(.42*hand.v+.58*(hand.last-e.clientX)*1000/(pitch*dt),-9,9)
    hand.last=e.clientX
    hand.time=e.timeStamp
    place=hand.place-dx/pitch
    if(!api.reduced){
      pull=clamp(hand.pull+dy*2/film,-.95,.73)
      roll=.008*hand.v
    }
    draw()
  })
  function release(e){
    if(!hand||hand.id!==e.pointerId)return
    const d=hand
    hand=null
    if(!d.moved&&e.type==='pointerup'){
      settle(d.choice===Math.round(place)?d.choice+1:d.choice,740)
      return
    }
    const v=e.type==='pointerup'&&!api.reduced?d.v*Math.exp(-Math.max(0,e.timeStamp-d.time-20)/79):0
    const ms=770+Math.abs(v)*65
    settle(Math.round(place+v*ms/3000),ms)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(scene,name,release)
  api.on(scene,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return
    e.preventDefault()
    settle(e.key==='Home'?0:Math.round(place)+(e.key==='ArrowRight'?1:-1),770)
  })
  function seek(t){
    place=3*(1-(1+4*t)*(1-t)**4)
    pull=api.reduced?0:Math.sin(3*Math.PI*t)*Math.sin(Math.PI*t)*.76
    roll=api.reduced?0:.056*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t)
    draw()
  }
  function play(){api.tween(p.duration,seek)}
  return {seek,play}
}
