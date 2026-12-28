export const meta={
  id:'gill-impression',title:'A print from the gills',kind:'component',
  tags:['mycology','pattern','natural history'],
  use:'Compare the branching gills under a mushroom cap with the pattern of a spore print.',
  interaction:'Hold to set the cap down, then release to lift it. Tap, Space and Enter also make a print.',
  ratio:1.75,
  defaults:{paper:'#f3dab6',ink:'#502348',accent:'#d64120',rim:'#ffae59',gills:54,duration:2200}
}
export function mount(root,p,api){
  const n=p.ink,c=p.accent,h=p.rim,w='#fff1d2'
  api.css('button{all:unset;display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}button:active{cursor:grabbing}button:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}svg{display:block;width:100%;height:100%;user-select:none}')
  const v=api.svg,button=api.el('button',{type:'button','aria-label':'Press and lift the cap to see a new spore print'},root)
  const svg=v('svg',{'aria-hidden':true},button),defs=v('defs',{},svg)
  const g=(parent,transform)=>v('g',{transform},parent)
  const path=(parent,d,fill,stroke,width)=>v('path',{d,fill,stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'},parent)
  const tx=(el,d)=>el.setAttribute('transform',d)
  const set=(el,d)=>el.setAttribute('d',d)
  const base=Math.min(88,Math.max(28,Math.round(Number(p.gills)||54)))
  const counts=[base,Math.max(22,Math.round(base*.58)),Math.min(110,Math.round(base*1.52))]
  const tau=Math.PI*2
  function polar(a,r){return (r*Math.cos(a)).toFixed(1)+' '+(r*Math.sin(a)).toFixed(1)}
  // The ink and the underside use the same lamellae, including their short branches.
  function lamellae(count){
    let edge='',long='',forks='',breaks='',wash=''
    for(let i=0;i<count;i++){
      const delta=tau/count,a=delta*i,outer=167+6*Math.sin(a*3)+5*Math.sin(a*7)+3*Math.cos(a*11)
      const inner=35+6*Math.sin(a*6)+3*Math.cos(i*13)
      const b=a+delta*.22*Math.cos(a*3)
      const q=delta*(.13+.05*Math.sin(i*1.9))
      edge+=(i===0?'M':'L')+polar(a,outer+4)
      long+='M'+polar(a,inner)+'Q'+polar(b-q,94)+' '+polar(a-q,outer-6)+'L'+polar(a,outer)+'Q'+polar(b+q*1.9,113)+' '+polar(a+q,inner+4)+'Z'
      const split=i%3===0?70:108+13*Math.cos(i*3)
      forks+='M'+polar(a+q,split)+'Q'+polar(b+delta*.5,134)+' '+polar(a+delta*.37,outer-2)+'L'+polar(a+delta*.57,outer-7)+'Q'+polar(b+delta*.65,126)+' '+polar(a+delta*.24,split)+'Z'
      breaks+='M'+polar(a,outer-23)+'L'+polar(a,outer-9)+'L'+polar(a+q,outer-16)+'ZM'+polar(b,59)+'L'+polar(b+q,83)+'L'+polar(b-q*.5,71)+'Z'
      wash+='M'+polar(a-q,inner-5)+'L'+polar(a-delta*.22,outer+9)+'L'+polar(a+delta*.51,outer+6)+'L'+polar(a+2*q,inner)+'Z'
    }
    return {edge:edge+'Z',long,forks,breaks,wash}
  }
  const print=g(svg),shadow=v('ellipse',{rx:184,ry:125,fill:n,opacity:.19},svg)
  const cap=g(svg),under=g(cap)
  const patterns=counts.map(count=>{
    const d=lamellae(count),paper=g(print),ribs=g(under)
    path(paper,d.wash,n).setAttribute('opacity','.19')
    path(paper,d.long,n)
    path(paper,d.forks,n).setAttribute('opacity','.83')
    path(paper,d.breaks,p.paper)
    path(ribs,d.edge,w,n,5)
    path(ribs,d.long,n)
    path(ribs,d.forks,c)
    path(ribs,d.breaks,h)
    return {paper,ribs}
  })
  const scar='M-39 6Q-45 -22 -23 -29Q-4 -46 15 -31Q37 -36 38 -9Q55 6 29 22Q18 41 -8 35Q-35 42 -39 6Z'
  path(under,scar,h,n,5)
  path(under,'M-27 4Q-31 -28 6 -21Q31 -19 20 9Q14 26 -6 22Q-27 17 -16 -3Q-10 -16 6 -8Q-21 -10 -10 14Q13 23 14 0Q13 -21 -7 -16Q-23 -12 -27 4Z',n)
  const dome=path(cap,'',c,n,5)
  const clip=v('clipPath',{id:'gill-crown'},defs),boundary=path(clip,'','black')
  const marks=v('g',{'clip-path':'url(#gill-crown)'},cap)
  const blocks=v('pattern',{id:'gill-screen',width:16,height:15,patternUnits:'userSpaceOnUse',patternTransform:'rotate(-28)'},defs)
  path(blocks,'M0 1L12 0L6 3ZM6 7L16 6L10 9ZM1 9L5 10L0 12Z',n)
  path(marks,'M-210 -207H210V208H-210Z','url(#gill-screen)').setAttribute('opacity','.38')
  const scales=g(marks)
  for(const [x,y,size,angle] of [
    [-98,-112,1.1,-28],[-43,-149,.9,-11],[32,-148,1.23,9],[96,-109,1.04,31],[-133,-76,.64,-52],
    [-65,-91,.63,-21],[10,-105,.73,9],[54,-71,.89,32],[130,-51,.65,21],[-150,-21,.84,-67],
    [-71,-29,1,16],[11,-42,.6,-23],[97,-4,.8,13],[-121,45,.8,44],[-39,29,.81,32],[26,22,1.29,-4],
    [139,38,.68,19],[72,75,.9,-24],[-40,89,.63,22],[-86,115,1,-17],[8,133,1,3],[119,95,.7,36]
  ]){
    const patch=g(scales,'translate('+x+' '+y+') rotate('+angle+') scale('+size+')')
    path(patch,'M-24 5L-9 -11L6 -16L22 -8L25 6L5 15L-17 12Z',w)
    path(patch,'M-21 6L1 8L20 -3L10 12L-11 13Z',h)
  }
  const rim=path(cap,'','none',h,10)
  const rimLine=path(cap,'','none',n,3.8)
  const ridges=g(cap)
  path(ridges,'M-137 -45L-108 -103L-127 -43ZM-110 -58L-85 -98L-102 -55ZM137 -37L111 -94L125 -33Z',n)
  let tall=false,q=0,index=0,stamped=0,held=false
  const ease=x=>x*x*(3-2*x)
  function pose(amount,source,impression){
    q=amount;index=source;stamped=impression
    const a=ease(amount),inPlane=Math.sin(a*Math.PI)
    const x=tall?231+26*inPlane:215+a*407,z=tall?227+394*a:255-63*inPlane
    const tilt=(tall?19:-23)*(1-a)+12*inPlane
    tx(print,tall?'translate(231 621)':'translate(622 255)')
    tx(shadow,'translate('+(x+14*(1-a))+' '+(z+58*(1-a))+') rotate('+tilt+') scale('+(.87+.13*a)+' '+(.59+.75*a)+')')
    shadow.style.opacity=String(.12+.26*a)
    tx(cap,'translate('+x+' '+z+') rotate('+tilt+')')
    const visible=Math.max(0,1-a*2.35)
    tx(under,'scale(1 '+(.54*visible+.001)+')')
    const bottom=-125+359*a
    const line='M-177 0C-175 '+bottom+' 174 '+bottom+' 177 0'
    const contour=line+'C173 -106 113 -177 -5 -176C-116 -176 -178 -101 -177 0Z'
    set(dome,contour);set(boundary,contour);set(rim,line);set(rimLine,line)
    tx(scales,'translate(0 '+(a*7)+')')
    ridges.style.opacity=String(1-a)
    patterns.forEach(({paper,ribs},i)=>{
      paper.style.display=i===impression?'':'none'
      ribs.style.display=i===source?'':'none'
    })
  }
  api.resize((width,height)=>{
    tall=width<height
    svg.setAttribute('viewBox',tall?'0 0 462 843':'0 0 842 480')
    pose(q,index,stamped)
  })
  function signal(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function press(){
    if(held)return
    held=true
    const start=q,source=index,previous=stamped
    api.tween(p.duration*.38,t=>pose(start+(1-start)*t,source,t===1?source:previous))
  }
  function release(){
    if(!held)return
    held=false
    const start=q,source=index,previous=stamped,next=(index+1)%patterns.length
    const drop=.37*(1-start)
    api.tween(p.duration*(.51+drop),t=>{
      if(t<drop)pose(start+(1-start)*t/drop,source,previous)
      else pose(1-(t-drop)/(1-drop),next,next)
      if(t===1)signal()
    })
  }
  api.on(button,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    button.setPointerCapture(e.pointerId);press()
  })
  api.on(button,'pointerup',e=>{if(e.isPrimary)release()})
  api.on(button,'pointercancel',release)
  api.on(button,'click',e=>{if(!e.detail){press();release()}})
  function seek(t){
    const target=t<.51?0:1
    pose(t<.44?t/.44:t<.56?1:(1-t)/.44,target,target)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
