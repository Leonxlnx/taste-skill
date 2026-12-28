export const meta={
  id:'foil-and-core', title:'Foil and core',kind:'component',ratio:1.55,
  tags:['material science','honeycomb','composites','cutaway'],
  use:'Pull apart the woven skins, adhesive film and folded foil core of a sandwich structure.',
  interaction:'Pull a skin away from the core, tap to separate or bond the stack, or use Up and Down.',
  defaults:{paper:'#ededf0',ink:'#222330',accent:'#df2936',font:'DM Sans, sans-serif',labels:['Face sheet','Honeycomb','Bond film','Backing'],opening:.73,duration:2700}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;user-select:none;cursor:pointer}svg:focus-visible{outline-offset:-4px}.plate{cursor:ns-resize;touch-action:none}text{font-family:var(--font);font-size:20px;letter-spacing:-.03em}')
  const svg=api.svg('svg',{role:'slider','aria-label':'Layer separation','aria-orientation':'vertical',tabindex:0,'aria-valuemin':0,'aria-valuemax':100},root)
  const s=(el,at,g=svg,text)=>api.svg(el,at,g,text)
  const d=pts=>'M'+pts.map(pt=>pt.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z'
  const path=(g,pts,fill,stroke,width=1,opacity=1)=>s('path',{d:d(pts),fill,stroke,'stroke-width':width,opacity,'stroke-linejoin':'round'},g)
  const defs=s('defs',{})
  function shine(id,colors){
    const paint=s('linearGradient',{id,x1:0,x2:1,y1:1,y2:.2},defs)
    colors.forEach((v,i)=>s('stop',{offset:i/(colors.length-1),'stop-color':v},paint))
    return 'url(#'+id+')'
  }
  const metals=[shine('core-bright',['#eeedef','#d2d3d5','#fcfcff']),shine('core-fold',['#646571','#b3b6be','#878995']),shine('core-dark',['#30323b','#575763','#353746'])]
  const lacquer=shine('core-face',[p.accent,'#ffffff',p.accent])
  const weave=s('pattern',{id:'core-weave',width:20,height:20,patternUnits:'userSpaceOnUse',patternTransform:'matrix(.91 .34 -.91 .34 0 0)'},defs)
  for(let i=0;i<4;i++){
    s('path',{d:'M'+i*5+' 0V20 M0 '+i*5+'H20',stroke:p.ink,'stroke-width':1.2,opacity:.46},weave)
    for(let j=0;j<4;j++)s('path',{d:(i+j)%4<2?'M'+(5*i+2.5)+' '+5*j+'v5':'M'+5*i+' '+(5*j+2.5)+'h5',stroke:'#fff','stroke-width':2,opacity:(i+j)%4<2?.11:.35},weave)
  }
  const outer=s('g',{})
  const shadow=s('g',{},outer)
  const backing=s('g',{class:'plate'},outer)
  const film=s('g',{},outer)
  const core=s('g',{},outer)
  const face=s('g',{class:'plate'},outer)
  const labels=s('g',{fill:p.ink,'pointer-events':'none'},outer)
  const r=26,dy=Math.sqrt(3)*r,w=17*r,h=6.5*dy
  const proj=([x,y],z=0)=>[(x-y-(w-h)/2)*.91,(x+y-(w+h)/2)*.34+z]
  const full=[[0,0],[w,0],[w,h],[0,h]]
  const cut=[[0,0],[w,0],[w,h*.64],[w-h*.36,h],[0,h]]
  const plane=(points,z)=>points.map(a=>proj(a,z))
  for(let i=0;i<7;i++)path(shadow,plane(full,6+i*1.6),p.ink,null,0,.022)
  function sheet(group,pts,z,thickness,color,pattern,hi){
    const top=plane(pts,z),below=plane(pts,z+thickness)
    for(let i=1;i<pts.length-1;i++){
      const side=[top[i],top[i+1],below[i+1],below[i]]
      path(group,side,color,p.ink,.75)
      path(group,side,p.ink,null,0,i===1?.4:.18)
    }
    path(group,top,color,p.ink,1)
    if(hi)path(group,top,hi,null,0,.21)
    if(pattern)path(group,top,'url(#core-weave)',null,0,.75)
    s('path',{d:d(top),stroke:'#ffffff','stroke-width':1,fill:'none',opacity:.68},group)
  }
  sheet(backing,full,38,10,p.ink,true,metals[1])
  sheet(film,full,31,3,'#cfb36e',false,metals[0])
  film.setAttribute('opacity',.78)
  sheet(face,cut,-40,9,p.accent,true,lacquer)
  // Sort vertical foil strips by depth so each open cell occludes the next.
  const sides=new Map(),edges=[]
  for(let i=0;i<11;i++)for(let j=0;j<6;j++){
    const cx=r+i*r*1.5,cy=dy*(j+.5+i%2*.5)
    let vertices=Array.from({length:6},(_,k)=>[cx+r*Math.cos(k*Math.PI/3),cy+r*Math.sin(k*Math.PI/3)])
    for(let k=0;k<6;k++){
      const a=vertices[k],b=vertices[(k+1)%6]
      const key=Math.round(a[0]+b[0])+','+Math.round(a[1]+b[1])
      if(!sides.has(key))sides.set(key,{a,b,tint:k%3,z:a[0]+b[0]+a[1]+b[1]})
    }
  }
  for(const {a,b,tint} of [...sides.values()].sort((a,b)=>a.z-b.z)){
    const T=proj(a,-30),U=proj(b,-30)
    path(core,[T,U,proj(b,30),proj(a,30)],metals[tint],p.ink,.7)
    edges.push('M'+T.join(' ')+'L'+U.join(' '))
  }
  s('path',{d:edges.join(''),stroke:'#fff','stroke-width':1.8,fill:'none'},core)
  const leaders=[[92,-119,369,-172],[-300,-6,-386,-43],[-211,78,-370,181],[169,101,365,220]].map(([x,y,a,b],i)=>{
    const g=s('g',{},labels)
    const t=s('text',{x:a,y:b,'text-anchor':a>0?'start':'end'},g,p.labels?.[i]??meta.defaults.labels[i])
    if(t.textContent.length>10){t.setAttribute('textLength',100);t.setAttribute('lengthAdjust','spacingAndGlyphs')}
    const line=s('path',{fill:'none',stroke:p.ink,'stroke-width':1.25},g)
    const dot=s('circle',{r:3.3,fill:p.ink,stroke:p.paper,'stroke-width':1.1},g)
    return {x,y,a,b,line,dot}
  })
  let value=0,compact=false
  const limit=x=>Math.max(0,Math.min(1,x))
  function separate(t){
    value=limit(t)
    const a=limit(value*1.12),b=limit(value*1.24-.24),c=limit(value*1.16-.16)
    const offsets=[[0,-136*a],[0,0],[0,55*b],[0,129*c]]
    ;[face,core,film,backing].forEach((layer,i)=>layer.setAttribute('transform','translate('+offsets[i].join(' ')+')'))
    shadow.setAttribute('transform','translate(5 '+(42+129*c)+')')
    labels.setAttribute('opacity',compact?0:limit(value*4-.48))
    leaders.forEach(({x,y,a,b,line,dot},i)=>{
      const xx=x+offsets[i][0],yy=y+offsets[i][1]
      const right=a>0?-1:1
      line.setAttribute('d','M'+xx+' '+yy+'L'+(a+right*42)+' '+(b-6)+'H'+(a+right*8))
      dot.setAttribute('cx',xx);dot.setAttribute('cy',yy)
    })
    svg.setAttribute('aria-valuenow',Math.round(value*100))
  }
  api.resize((w,h)=>{
    compact=w<530||w/h<1.38
    svg.setAttribute('viewBox',compact?'-372 -330 744 660':'-510 -324 1020 658')
    separate(value)
  })
  let drag
  api.on(svg,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,y:e.clientY,a:value,s:backing.contains(e.target)?1:-1,moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const diff=e.clientY-drag.y
    if(Math.abs(diff)<4&&!drag.moved)return
    drag.moved=true
    separate(drag.a+drag.s*diff/(154*svg.getScreenCTM().d))
  })
  function toggle(){
    const a=value,b=a>.5?0:1
    api.tween(.56*p.duration,t=>separate(a+(b-a)*t*t*(3-2*t)))
  }
  api.on(svg,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.moved)toggle()})
  api.on(svg,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle();return}
    const q={ArrowUp:value+.08,ArrowDown:value-.08,ArrowRight:value+.08,ArrowLeft:value-.08,Home:0,End:1}[e.key]
    if(q!=null){e.preventDefault();api.stop();separate(q)}
  })
  separate(Number(p.opening)||0)
  const seek=t=>separate(t*t*(3-2*t))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
