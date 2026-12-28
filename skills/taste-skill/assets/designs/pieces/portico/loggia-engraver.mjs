export const meta={
  id:'loggia-engraver',title:'Loggia engraver',kind:'component',ratio:1.75,
  tags:['elevation','architecture','engraving','geometry','lens'],
  use:'Examine an engraved arcade alongside the compass lines that set out its voussoirs, pediment and tracery.',
  interaction:'Slide the circular study across the elevation. Use the arrow keys to inspect details and Space to switch scale.',
  defaults:{paper:'#eef2dc',ink:'#173f43',accent:'#bf371a',magnification:1.7,radius:156,duration:5400}
}

export function mount(root,p,api){
  api.css(`
    .survey{display:block;width:100%;height:100%;outline:0;touch-action:pan-y;cursor:crosshair;user-select:none}
    .survey:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .survey *{pointer-events:none}
  `)
  const {svg}=api,{paper,ink,accent}=p
  const scene=svg('svg',{class:'survey',role:'application','aria-label':'Loggia elevation. Arrow keys move the study lens, Space changes scale.',tabindex:0},root)
  const defs=svg('defs',{},scene)
  const path=(g,d,fill='none',sw=1,opacity=1,stroke='currentColor')=>svg('path',{d,fill,stroke,'stroke-width':sw,opacity},g)
  const group=(g,transform,id,attrs={})=>svg('g',{transform,id,...attrs},g)
  const use=(g,id,x=0,y=0,transform)=>svg('use',{href:'#lg-'+id,x,y,transform},g)
  const ring=(g,cx,cy,r,fill='none',sw=1)=>svg('circle',{cx,cy,r,fill,stroke:'currentColor','stroke-width':sw},g)
  const hatch=(name,w,tilt,sw)=>{
    const g=svg('pattern',{id:name,width:w,height:w,patternUnits:'userSpaceOnUse',patternTransform:'rotate('+tilt+')'},defs)
    svg('path',{d:'M0 0V'+w,stroke:ink,'stroke-width':sw},g)
    return 'url(#'+name+')'
  }
  const shade=hatch('lg-rake',3.2,38,1.65), fine=hatch('lg-fine',3.5,-25,.8), pale=hatch('lg-pale',5,0,.7)
  const dark='currentColor', pi=Math.PI
  const polar=(t,r,c=0)=>[Math.cos(t)*r,c-Math.sin(t)*r]
  const arch=(R,Y=365,b=536)=>`M${-R} ${b}V${Y}A${R} ${R} 0 0 1 ${R} ${Y}V${b}Z`
  const petal=group(defs,null,'lg-petal')
  path(petal,'M0 -3C-6 -9 -6 -15 0 -19C6 -15 6 -9 0 -3Z',fine,.8)
  path(petal,'M0 -2V-16',dark,.7)
  const rosette=group(defs,null,'lg-flower')
  ring(rosette,0,0,23,paper,1.5);ring(rosette,0,0,21,paper,.8)
  for(let i=0;i<12;i++)use(rosette,'petal',0,0,'rotate('+30*i+')')
  ring(rosette,0,0,4,dark)
  const spindle=group(defs,null,'lg-vase')
  path(spindle,'M-4 0H4L2 4Q5 7 3 10T3 16H5V19H-5V16H-3Q-1 13 -3 10T-2 4Z',paper,.85)
  path(spindle,'M0 0H3L1 4Q5 6 2 10L1 16H0ZM-4 4H4M-4 16H4',dark,.55)
  const pier=group(defs,null,'lg-pier')
  path(pier,'M-12 380H12L14 519H-14Z',paper,1.55)
  for(let j=-4;j<=4;j++)path(pier,`M${j*2.52} 383l${j*.45} 133`,'none',j>0?1.13:.64)
  path(pier,'M-14 515H14V519H16V523H19V534H-19V523H-16V519H-14Z',paper,1.4)
  path(pier,'M-19 524H19M-16 520H16M-14 517H14M-19 530H19',dark,.85)
  path(pier,'M-10 380Q-13 368 -18 367V360H18V367Q13 368 10 380Z',shade,1.6)
  for(const s of [-1,1]){
    const curl=group(pier,'scale('+s+' 1)')
    path(curl,'M3 377Q4 364 13 364Q20 364 18 372Q12 379 9 371Q9 367 14 368Q17 370 14 372',paper,1.3)
    path(curl,'M1 377Q1 369 6 367L10 365M5 377Q6 374 9 373',paper,.7)
  }
  path(pier,'M-20 354H20V359H17V363H-17V359H-20Z M-13 378H13V382H-13Z',paper,1.4)
  path(pier,'M-20 357H20M-17 360H17M-12 380H12','none',.75)
  const bay=group(defs,null,'lg-bay')
  path(bay,'M-92 255H92V532H-92Z',paper,1.5)
  for(let j=0;j<20;j++){
    const y=263+j*13.8
    path(bay,`M-92 ${y}H92M-92 ${y+2}H92M${j%2?-75:-60} ${y+2}v11M${j%2?70:60} ${y+2}v11`,'none',.67)
  }
  path(bay,arch(78),paper,1.6)
  for(let j=0;j<=18;j++){
    const t=j*pi/18
    path(bay,`M${polar(t,59,365)}L${polar(t,78,365)}`,'none',1.25)
    if(j%2===0)path(bay,`M${polar(t+.018,60,365)}L${polar(t+.018,77,365)}`,'none',.55)
  }
  path(bay,arch(69),fine,1.1);path(bay,arch(65),paper,1.1)
  path(bay,arch(61),shade,2);path(bay,arch(54),dark,1.5)
  path(bay,arch(49,366),pale,1)
  for (let j=0;j<=10;j++)path(bay,`M0 365L${polar(j*pi/10,51,365)}`,'none',1.7,1,paper)
  for(const R of [11,33,49])path(bay,`M${-R} 365a${R} ${R} 0 0 1 ${2*R} 0`,'none',1.4,1,paper)
  path(bay,'M-52 366H52V372H-52Z',paper,1.5)
  for(let i=0;i<4;i++){
    const a=group(bay,`translate(${i*24-47} 375)`)
    path(a,'M0 0H22V156H0Z',paper,.95)
    for(const y of [3,52,101]){
      path(a,`M3 ${y}h16v45H3Z`,fine,.85)
      path(a,`M4 ${y+43}v-42h14l-2 3H7v36Z`,dark,.6)
    }
  }
  path(bay,'M-12 282L-7 307H7L12 282Z',paper,1.6)
  path(bay,'M-6 285L-4 304H4L6 285Z',shade,.8)
  for(const s of [-1,1])use(bay,'flower',s*65,294,'translate('+s*11.7+' 53) scale(.82)')
  for(const y of [366,386,407,428,449,470,491,512])path(bay,`M-77 ${y}h13M64 ${y}h13`,'none',1.4)
  path(bay,'M-76 514H-60V530H-76ZM60 514H76V530H60Z',shade,1.25)
  use(bay,'pier',-92);use(bay,'pier',92)
  // Architrave, mutules, frieze and the perforated parapet.
  path(bay,'M-92 204H92V259H-92Z',paper,1.5)
  path(bay,'M-92 209H92V214H-92Z M-92 250H92V256H-92Z',shade,.85)
  for(const y of [206,216,225,228,246,248,255])path(bay,`M-92 ${y}H92`,'none',1.15)
  for(let x=-90;x<=88;x+=8)path(bay,`M${x} 216h4v6h-4Z`,dark,.55)
  for(let j=-2;j<=2;j++){
    const x=j*40
    path(bay,`M${x-6} 229h12v16h-12ZM${x-2} 229v16m4-16v16`,pale,1)
    if(j<2)use(bay,'flower',0,0,`translate(${x+20} 237) scale(.31)`)
  }
  for(let j=-7;j<=7;j++)use(bay,'vase',j*11,184)
  path(bay,'M-92 179H92V184H-92ZM-92 180H-80V204H-92ZM80 180H92V204H80Z',paper,1.25)
  const stone=group(defs,null,'lg-stone',{'stroke-linejoin':'round'})
  for(let i=-3;i<=3;i++)use(stone,'bay',i*184)
  for(let j=0;j<5;j++)path(stone,`M-680 ${534+j*7}h1360v${j%2?2:4}H-680Z`,j%2?dark:fine,.8)
  path(stone,'M-295 200L0 55L295 200V215H-295Z',paper,2.2)
  path(stone,'M-294 202L0 60L294 202L285 204L0 68L-285 204Z',shade,1)
  path(stone,'M-267 202L0 75L267 202Z',pale,1.8)
  path(stone,'M-241 197L0 84L241 197Z',paper,1.2)
  path(stone,'M-211 194L0 94L211 194Z',fine,1.2)
  for(const sign of [-1,1]){
    const flank=group(stone,'scale('+sign+' 1)')
    for(let i=0;i<24;i++)path(flank,'M0 0h5v5h-5Z',dark,.3,1,dark).setAttribute('transform',`translate(${i*11.5} ${69+i*5.49}) rotate(25.5)`)
    path(flank,'M58 179Q89 136 120 161T169 179Q148 172 126 186Q110 194 94 174T58 179Z',paper,1.6)
    path(flank,'M60 177Q90 148 116 171T166 179M70 181Q91 160 110 175Q112 189 98 184','none',1.4)
    for(let j=0;j<3;j++)use(flank,'flower',0,0,`translate(${318+j*184} 154) scale(.96)`)
  }
  for(const r of [49,45,43,38])ring(stone,0,146,r,r===45?shade:paper,1.3)
  use(stone,'flower',0,0,'translate(0 146) scale(1.59)')
  path(stone,'M-17 61V53H-12V45H12V53H17V61Z',paper,1.4)
  use(stone,'flower',0,0,'translate(0 31) scale(.7)')
  const trace=group(defs,null,'lg-trace',{'stroke-width':.8,color:accent})
  for(let i=-3;i<=3;i++){
    const t=group(trace,`translate(${184*i} 365)`)
    for(const r of [59,78,97])ring(t,0,0,r,'none',.8)
    for(let k=0;k<19;k++)path(t,`M0 0L${polar(k*pi/18,118)}`,'none',k%3===0?1.25:.58)
    path(t,'M0 -344V187M-92 -190V187M-130 0H130M-92 -110H92L0 0Z','none',1).setAttribute('stroke-dasharray','7 3')
    ring(t,0,0,4,accent)
    path(t,'M-82 155L0 0L82 155','none',1.2)
  }
  path(trace,'M-424 260L0 55L424 260M-300 203L0 146L300 203M-330 146H330','none',1.1)
  for(const r of [52,91,117])ring(trace,0,146,r)
  use(group(scene,null,null,{color:ink}),'stone')
  const clip=svg('clipPath',{id:'lg-observer'},defs)
  const aperture=svg('circle',{},clip)
  const lens=group(scene,null,null,{'clip-path':'url(#lg-observer)'})
  svg('rect',{x:-1500,y:-800,width:3000,height:2000,fill:'#fffdf3'},lens)
  const lookup=group(lens,null,null,{color:ink})
  use(lookup,'stone').setAttribute('opacity',.77);use(lookup,'trace')
  const rim=group(scene,null,null,{color:accent})
  const border=ring(rim,0,0,0,'none',2.4), hair=ring(rim,0,0,0,'none',.75)
  const ticks=path(rim,'','none',1.65)
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)), zoom=clamp(+p.magnification||1.7,1.15,3)
  let W=1060,H=600,x=142,y=308,z=zoom,R=150,id=null
  function move(X,Y,Z=z){
    x=clamp(X,-W*.5+R*.48,W*.5-R*.48)
    y=clamp(Y,300-H*.5+R*.48,300+H*.5-R*.48)
    z=Z
    aperture.setAttribute('cx',x);aperture.setAttribute('cy',y)
    rim.setAttribute('transform',`translate(${x} ${y})`)
    lookup.setAttribute('transform',`translate(${x} ${y}) scale(${z}) translate(${-x} ${-y})`)
  }
  api.resize((w,h)=>{
    const a=w/Math.max(1,h)
    W=clamp(a*608,355,1240);H=W/Math.max(a,.2)
    R=Math.min(clamp(Number(p.radius)||156,85,220),W*.335,H*.4)
    scene.setAttribute('viewBox',`${-W/2} ${300-H/2} ${W} ${H}`)
    aperture.setAttribute('r',R);border.setAttribute('r',R);hair.setAttribute('r',R+4)
    ticks.setAttribute('d',Array.from({length:4},(_,i)=>`M${polar(i*pi*.5,R-10)}L${polar(i*pi*.5,R+11)}`).join(''))
    move(x,y)
  })
  function follow(e){
    const m=scene.getScreenCTM()
    if(m){api.stop();move((e.clientX-m.e)/m.a,(e.clientY-m.f)/m.d)}
  }
  api.on(scene,'pointerdown',e=>{if(e.button!==0||id!=null)return;id=e.pointerId;scene.setPointerCapture(id);follow(e)})
  api.on(scene,'pointermove',e=>{if(e.pointerId===id||e.pointerType==='mouse'&&id==null)follow(e)})
  api.on(scene,'lostpointercapture',()=>{id=null})
  api.on(scene,'keydown',e=>{
    const d=e.shiftKey?46:17
    const to={ArrowLeft:[x-d,y],ArrowRight:[x+d,y],ArrowDown:[x,y+d],ArrowUp:[x,y-d],' ':[x,y,z>1.01?1:zoom],Home:[0,146]}[e.key]
    if(!Array.isArray(to))return
    api.stop();e.preventDefault();move(...to)
  })
  function seek(t){
    const q=(1-Math.cos(t*pi))*.5
    move(Math.min(W*.24,231)*Math.cos(1.2*pi*q),312-158*Math.sin(pi*q)+49*q,zoom+.27*Math.sin(pi*q))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
