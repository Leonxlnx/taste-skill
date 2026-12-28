export const meta={
  id:'cotton-rim',title:'Cotton rim',kind:'component',ratio:1.47,
  tags:['basketball','illustration','court','simulation'],
  use:'Follow the flight of a basketball through a knotted net and inspect the way it pulls the cord.',
  interaction:'Tap for a shot, drag sideways to move through the flight or step through with the arrow keys.',
  defaults:{paper:'#2349a5',ink:'#161d33',accent:'#ff683f',font:'Archivo, sans-serif',text:'FLEET',duration:1980}
}
export function mount(root,p,api){
  api.css(`.court{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none}
    .court:active{cursor:grabbing}.court:focus-visible{outline:3px solid white;outline-offset:-6px}
    svg{display:block;width:100%;height:100%;pointer-events:none}`)
  const court=api.el('div',{class:'court',role:'slider',tabindex:0,'aria-label':'Basketball flight','aria-valuemin':0,'aria-valuemax':100},root)
  const s=api.svg,pic=s('svg',{'aria-hidden':true},court),defs=s('defs',{},pic)
  const leather=s('pattern',{id:'cotton-leather',patternUnits:'userSpaceOnUse',width:10,height:9,patternTransform:'rotate(24)'},defs)
  for(const [x,y] of [[2.3,2],[7.3,6.6]]){
    s('circle',{cx:x,cy:y,r:2.1,fill:p.ink,opacity:.27},leather)
    s('circle',{cx:x+.4,cy:y-.8,r:1.7,fill:'#fff',opacity:.21},leather)
  }
  const shade=s('radialGradient',{id:'cotton-shade',cx:'.28',cy:'.27',r:'.78'},defs)
  for(const [offset,color,opacity] of [[0,'#fff5b4',.49],[.43,p.accent,0],[.7,'#94160d',.25],[.92,'#310b14',.74],[1,'#ffb068',.39]])s('stop',{offset,'stop-color':color,'stop-opacity':opacity},shade)
  const field=s('g',{},pic)
  s('path',{d:'M-900 584L2300 513V1900H-900Z',fill:'#e5bfc4'},field)
  s('path',{d:'M-900 625L2300 534',fill:'none',stroke:'#fff8e4','stroke-width':12},field)
  s('ellipse',{cx:1039,cy:634,rx:656,ry:68,stroke:'#fff8e4','stroke-width':12,fill:'none'},field)
  const stand=s('g',{},field)
  s('path',{d:'M960 -570H1420V351H895Z',fill:'#f7f5e1',stroke:p.ink,'stroke-width':9},stand)
  s('path',{d:'M1005 -70L972 290H1260',fill:'none',stroke:p.accent,'stroke-width':32},stand)
  s('path',{d:'M903 199H940V277H897Z',fill:p.ink},stand)
  s('path',{d:'M761 249H915V270H806L902 327H861L757 266Z',fill:p.accent,stroke:p.ink,'stroke-width':5},stand)
  const center=625,rim=251
  const hoop='M465 251A160 22 0 0 1 785 251'
  for(const [w,color] of [[21,p.ink],[14,p.accent],[3,'#ffbba0']])s('path',{d:hoop,fill:'none',stroke:color,'stroke-width':w},field)
  function cord(w,color,target){
    return s('path',{stroke:color,fill:'none','stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},target)
  }
  const back=cord(4.5,'#abc3d0',field)
  const ballShadow=s('ellipse',{cx:0,cy:642,ry:16,fill:p.ink,opacity:.42},field)
  const sphere=s('g',{},field),cover=s('g',{},sphere)
  s('circle',{r:92,fill:p.accent,stroke:p.ink,'stroke-width':5},cover)
  s('circle',{r:92,fill:'url(#cotton-leather)'},cover)
  const seam='M-92 0C-35 22 47 22 92 0M-8 -91C-41 -48 -42 56 -8 91M-73 -55C-65 -5 -57 27 -77 51M63 -68C15 -57 10 66 64 66'
  for(const [w,color] of [[7,'#ffa675'],[5,p.ink]])s('path',{d:seam,fill:'none',stroke:color,'stroke-width':w},cover)
  if(p.text===meta.defaults.text||p.text==='BANK'){
    s('text',{x:0,y:-17,'font-size':26,'font-weight':900,'text-anchor':'middle',fill:p.ink,transform:'rotate(14)',textLength:86,lengthAdjust:'spacingAndGlyphs',stroke:p.accent,'stroke-width':6,'paint-order':'stroke'},cover,String(p.text))
  }else{
    // Fit the natural letter widths in the original printing area, following its local angle.
    const label=String(p.text??'')
    const chars=Array.from(label)
    const gaps=Array.from(label.matchAll(/\s+/gu),m=>m.index)
    const mid=label.length/2
    const gap=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):0
    const cut=chars.length>8&&gap?gap:chars.length>15?chars.slice(0,Math.ceil(chars.length/2)).join('').length:0
    const rows=(cut?[label.slice(0,cut),label.slice(cut)]:[label]).map(line=>
      s('text',{x:0,y:0,'font-size':100,'text-anchor':'middle','font-weight':900,fill:p.ink,transform:'rotate(14)',stroke:p.accent,'paint-order':'stroke'},cover,line))
    const width=Math.max(1,...rows.map(row=>row.getComputedTextLength?.()||Array.from(row.textContent).length*76))
    const size=Math.min(27/rows.length,8600/width)
    rows.forEach((row,i)=>{
      row.setAttribute('font-size',size)
      row.setAttribute('y',-26+(i-(rows.length-1)/2+.33)*size)
      row.setAttribute('stroke-width',size*0.18)
    })
  }
  s('circle',{r:92,fill:'url(#cotton-shade)'},sphere)
  const netShade=cord(7,p.ink,field),net=cord(5,'#fff7dd',field)
  netShade.setAttribute('opacity',.58)
  const bar='M465 251A160 22 0 0 0 785 251'
  for(const [w,color] of [[23,p.ink],[16,p.accent],[3,'#ffc399']])s('path',{d:bar,fill:'none',stroke:color,'stroke-width':w,'stroke-linecap':'round'},field)
  let t=0,grab=null,compact=false
  function pose(v){
    t=Math.min(1,Math.max(0,v))
    const u=t/.46
    const origin=compact?306:156
    let x,y,squash=0
    if(u<=1){
      x=origin+(center-origin)*u
      y=365-918*u+804*u*u
    }else if(t<=.68){
      const f=(t-.46)/.22
      x=center+42*f
      y=rim+226*f+74*f*f
    }else{
      const f=(t-.68)/.32
      x=center+42+f*113
      y=551-(f<.72?106*Math.sin(f/.72*Math.PI):21*Math.sin((f-.72)/.28*Math.PI))
    }
    for(const impact of [.68,.9104])squash+=.14*Math.exp(-((t-impact)**2)/.00023)
    sphere.setAttribute('transform',`translate(${x} ${y+90*squash}) scale(${1+.69*squash} ${1-squash})`)
    cover.setAttribute('transform',`rotate(${-33+418*t})`)
    ballShadow.setAttribute('cx',x+35*(1-y/551))
    ballShadow.setAttribute('rx',66+32*y/551)
    ballShadow.setAttribute('opacity',.09+.39*y/551)
    const sweep=Math.exp(-((t-.623)**2)/.0038)
    const sway=t>.61?Math.sin((t-.61)*31)*Math.exp(-8*(t-.61)):0
    for(const side of [-1,1]){
      const knot=(i,j)=>{
        const h=j/7,a=(i+(j%2)*.5)*Math.PI/10
        const base=rim+223*h+sweep*42*h*h
        const dist=Math.abs(y-base)
        const added=t>.39&&t<.69?Math.max(0,97-dist)*h*.38:0
        const width=160-85*Math.sin(h*Math.PI*.56)+added
        const dx=(sweep*48+sway*66)*h*h
        return [(center+dx-width*Math.cos(a)).toFixed(1),(base+side*22*Math.sin(a)).toFixed(1)].join(' ')
      }
      let path=''
      for(let j=0;j<7;j++){
        for(let i=0;i<10;i++){
          const a=j%2?i+1:i
          path+='M'+knot(i,j)+'L'+knot(a,j+1)+'L'+knot(i+1,j)
        }
      }
      if(side===-1)back.setAttribute('d',path)
      else{net.setAttribute('d',path);netShade.setAttribute('d',path)}
    }
    court.setAttribute('aria-valuenow',Math.round(100*t))
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    compact=ratio<1.1
    const width=compact?751:Math.max(1000,ratio*696)
    const height=width/Math.max(.26,ratio)
    const left=compact?185:500-width/2
    pic.setAttribute('viewBox',`${left} ${333-height/2} ${width} ${height}`)
    pose(t)
  })
  const play=()=>api.tween(p.duration,pose)
  api.on(court,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,from:t};court.setPointerCapture(e.pointerId)
  })
  api.on(court,'pointermove',e=>{
    if(e.pointerId===grab?.id)pose(grab.from+(e.clientX-grab.x)/Math.max(1,court.clientWidth*.68))
  })
  api.on(court,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(Math.abs(e.clientX-grab.x)<4)play()
    grab=null
  })
  api.on(court,'lostpointercapture',()=>grab=null)
  api.on(court,'keydown',e=>{
    if([' ','Enter'].includes(e.key)){e.preventDefault();play();return}
    const value={ArrowLeft:t-.025,ArrowDown:t-.025,ArrowRight:t+.025,ArrowUp:t+.025,Home:0,End:1}[e.key]
    if(value!=null){e.preventDefault();api.stop();pose(value)}
  })
  pose(.097)
  return {seek:pose,play}
}
