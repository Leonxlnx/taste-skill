export const meta={
  id:'fourfold-purchase',title:'Fourfold purchase',kind:'component',ratio:1.36,
  tags:['mechanical advantage','block and tackle','rigging','motion'],
  use:'Trace a single flecked rope through four sheaves and compare the travel of its free end and load.',
  interaction:'Pull the knotted end down or lift the block itself. Up and Down move the load.',
  defaults:{paper:'#fed940',ink:'#182341',accent:'#cf332a',font:'Archivo, sans-serif',distance:280,unit:'mm',duration:3500}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;touch-action:pan-y;user-select:none;cursor:pointer}svg:focus-visible{outline-offset:-4px}.movable{touch-action:none;cursor:ns-resize}text{font-family:var(--font);font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.04em}')
  const svg=api.svg('svg',{viewBox:'0 0 914 660',role:'slider',tabindex:0,'aria-label':'Height of the moving block','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':100},root)
  const s=(el,at,g=svg,text)=>api.svg(el,at,g,text)
  const path=(g,d,fill,stroke,width=1,extra={})=>s('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round',...extra},g)
  const circle=(g,x,y,r,fill,stroke,width=1)=>s('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':width},g)
  const group=(x,y,g=svg)=>s('g',{transform:'translate('+x+' '+y+')'},g)
  const R=70,ceiling=135,drop=415,std=238
  const ink=p.ink,bright=p.paper,red=p.accent,white='#faf7ec'
  const defs=s('defs',{})
  const hatch=s('pattern',{id:'purchase-stripes',width:10,height:10,patternUnits:'userSpaceOnUse',patternTransform:'rotate(34)'},defs)
  path(hatch,'M2 0V10','none',ink,4)
  const rail=s('g',{})
  path(rail,'M94 0H746V45H94Z','url(#purchase-stripes)',ink,3)
  path(rail,'M85 38H755V54H85Z',ink)
  for(const x of [154,364,644]){
    const g=group(x,54,rail)
    path(g,'M-27 0L-18 77A18 18 0 0 0 18 77L27 0Z',red,ink,4)
    circle(g,0,14,7,white,ink,3)
  }
  const moving=s('g',{class:'movable'})
  path(moving,'M211 -6L194 54Q190 72 178 79L158 93H570L550 79Q538 72 534 54L517 -6H486L462 57H266L242 -6Z',red,ink,4)
  path(moving,'M173 82H556L582 104V160H146V104Z',ink,ink,3)
  path(moving,'M158 110H570V148H158Z','none',bright,1.8)
  for(let i=0;i<5;i++){
    const x=169+18*i
    path(moving,'M'+x+' 141l13 -24 M'+(711-x)+' 141l13 -24','none',bright,5)
  }
  const load=s('text',{x:364,y:140,fill:white,'text-anchor':'middle','font-size':32},moving)
  const twine=['#182341',white,red].map((col,i)=>path(svg,'','none',i?col:ink,[21,15,12][i],i===2?{'stroke-dasharray':'4 16'}:{}))
  const pulleys=[]
  for(let j=0;j<4;j++){
    const fixed=j%2===1,x=224+j*140
    const g=group(x,fixed?ceiling:0,fixed?svg:moving)
    circle(g,0,0,R-7,bright,ink,5)
    circle(g,0,0,53,ink,ink)
    const disk=s('g',{},g)
    for(let i=0;i<5;i++){
      const blade=s('g',{transform:'rotate('+(72*i)+')'},disk)
      path(blade,'M-12 -20L-18 -39Q0 -49 18 -39L12 -20Q0 -27 -12 -20Z',i===0?red:white)
    }
    const mount=s('g',{transform:'rotate('+(fixed?180:0)+')'},g)
    path(mount,'M-15 76L-22 4A22 22 0 0 1 22 4L15 76Z',red,ink,3)
    circle(mount,0,0,12,white,ink,3)
    path(mount,'M-6 4L6 -4','none',ink,3)
    pulleys.push(disk)
  }
  circle(svg,154,133,18,ink)
  circle(svg,154,133,9,white)
  const handle=s('g',{class:'movable'})
  s('rect',{x:-48,y:-41,width:96,height:137,fill:'transparent'},handle)
  path(handle,'M-9 10V47L-24 78H24L9 47V10Z',white,ink,4)
  for(let i=-2;i<=2;i++)path(handle,'M'+(3*i)+' 46L'+(8*i)+' 76','none',red,3)
  for(let j=0;j<3;j++){
    const loop=s('g',{transform:'translate(0 '+(j*13)+') rotate(-14)'},handle)
    s('rect',{x:-25,y:-11,width:50,height:22,rx:11,fill:white,stroke:ink,'stroke-width':4},loop)
    path(loop,'M-11 -9L-17 8M2 -9L-4 9M15 -8L9 9','none',red,4)
  }
  const measure=group(0,0)
  const leader=path(measure,'','none',ink,2.5)
  const end=s('text',{x:806,y:0,fill:ink,'text-anchor':'middle','font-size':28},measure)
  path(measure,'M750 238H832 M797 238V518','none',ink,1.4)
  for(let i=0;i<=28;i++)path(measure,'M797 '+(238+i*10)+'h'+(i%7===0?23:9),'none',ink,i%7===0?2.8:1)
  path(measure,'M102 345H66V415H102 M83 345V415','none',ink,1.6)
  const indicator=path(measure,'',red,ink,2)
  const clamp=v=>Math.min(1,Math.max(0,v))
  let v=.66
  function pose(a){
    v=clamp(a)
    const y=drop-70*v,endY=std+280*v
    moving.setAttribute('transform','translate(0 '+y+')')
    handle.setAttribute('transform','translate(714 '+endY+')')
    indicator.setAttribute('d','M123 '+y+'l-31 -11v22Z')
    const line='M154 133V'+y+'a70 70 0 0 0 140 0V135a70 70 0 0 1 140 0V'+y+'a70 70 0 0 0 140 0V135a70 70 0 0 1 140 0V'+endY
    twine.forEach(node=>node.setAttribute('d',line))
    pulleys.forEach((disk,i)=>disk.setAttribute('transform','rotate('+(180/Math.PI*v*(i+1)*(i%2?1:-1))+')'))
    leader.setAttribute('d','M745 '+endY+'H832')
    const distance=Math.max(1,Number(p.distance)||280),unit=String(p.unit??'').slice(0,5)
    const label=z=>Number(z.toFixed(1))+' '+unit
    load.textContent=label(distance*v/4)
    end.textContent=label(distance*v)
    end.setAttribute('y',206)
    if(end.textContent.length>9){end.setAttribute('textLength',144);end.setAttribute('lengthAdjust','spacingAndGlyphs')}
    else end.removeAttribute('textLength')
    svg.setAttribute('aria-valuenow',Math.round(v*100))
    svg.setAttribute('aria-valuetext','Lifted '+load.textContent+', rope pulled '+end.textContent)
  }
  let drag
  api.on(svg,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,v,y:e.clientY,factor:moving.contains(e.target)?-70:280,moved:false}
    svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const d=e.clientY-drag.y
    if(!drag.moved&&Math.abs(d)<4)return
    drag.moved=true
    pose(drag.v+d/(drag.factor*svg.getScreenCTM().d))
  })
  function stroke(to){
    const from=v
    api.tween(.56*p.duration,t=>pose(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
  }
  api.on(svg,'pointerup',e=>{if(e.pointerId===drag?.id&&!drag.moved)stroke(v>.87?0:1)})
  api.on(svg,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const a={ArrowUp:v+.06,ArrowDown:v-.06,ArrowRight:v+.06,ArrowLeft:v-.06,Home:0,End:1,' ':v>.5?0:1}[e.key]
    if(a!=null){e.preventDefault();api.stop();pose(a)}
  })
  pose(v)
  const seek=t=>pose(.5-.5*Math.cos(t*Math.PI))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
