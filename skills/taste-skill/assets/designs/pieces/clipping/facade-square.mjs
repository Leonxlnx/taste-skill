export const meta={
  id:'facade-square',title:'Facade square',kind:'component',ratio:1.41,
  tags:['perspective','architecture','photography','keystone'],
  use:'Adjust vertical perspective on an architectural photograph with a projective transform and an upright comparison grid.',
  interaction:'Pull either pair of corner marks sideways. Left and Right adjust the convergence. Press Home to restore parallel sides.',
  defaults:{paper:'#24242a',ink:'#ffffff',accent:'#d9ff43',images:['@city/0'],convergence:16,font:'IBM Plex Mono, monospace',duration:3000}
}
export function mount(root,p,api){
  api.css('.bench{position:absolute;left:50%;top:50%;width:min(100cqw,140.187cqh);aspect-ratio:600/428;transform:translate(-50%,-50%);user-select:none}.bench img{position:absolute;left:15%;top:12.61682%;width:70%;height:70.09346%;transform-origin:0 0;object-fit:cover;pointer-events:none}.bench svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;outline:none}.grab{cursor:ew-resize;touch-action:none}.grab:hover .mark,svg:focus-visible .mark{stroke-width:6}.bench:active .pointer{display:none}')
  const frame=api.el('div',{class:'bench'},root)
  const photo=api.el('img',{src:p.images?.[0],alt:'',draggable:false},frame)
  const svg=api.svg('svg',{viewBox:'0 0 600 428',tabindex:0,role:'slider','aria-label':'Vertical perspective','aria-valuemin':-23,'aria-valuemax':23},frame)
  const stage=api.svg('g',{transform:'translate(90 54)'},svg)
  const W=420,H=300,ink='var(--ink)',acid='var(--accent)'
  const path=(g,d,stroke,w)=>api.svg('path',{d,stroke,'stroke-width':w,fill:'none'},g)
  path(stage,'M0 -25V325M420 -25V325',ink,1.3).setAttribute('stroke-dasharray','3 5')
  const grid=path(stage,'',ink,1.1);grid.setAttribute('opacity',.72)
  const outside=path(stage,'',acid,1.8)
  const corners=[]
  for(const x of [-1,1])for(const y of [-1,1]){
    const g=api.svg('g',{class:'grab'},stage)
    api.svg('rect',{x:-26,y:-29,width:52,height:58,fill:'transparent'},g)
    const mark=path(g,'M'+(-x*24)+' 0H0V'+(-y*24),acid,4)
    mark.setAttribute('class','mark')
    api.svg('rect',{x:-4.5,y:-4.5,width:9,height:9,fill:'var(--paper)',stroke:acid,'stroke-width':2},g)
    path(g,'M-17 '+(15*y)+'h34m-29 -5 -5 5 5 5m24 -10 5 5 -5 5',acid,1.75)
    corners.push({g,x,y})
  }
  const pointer=api.svg('g',{class:'pointer','pointer-events':'none'},stage)
  api.svg('path',{d:'M0 0 3 28 10 21 15 33 21 30 15 18 25 18Z',fill:'#15151a',stroke:'#fff','stroke-width':2.4,'stroke-linejoin':'round'},pointer)
  const scale=api.svg('g',{transform:'translate(210 348)'},stage)
  for(let i=-23;i<=23;i++)path(scale,'M'+i*7+' 0v'+(i%5===0?10:4),ink,1.5).setAttribute('opacity',.57)
  const thumb=api.svg('g',{},scale)
  api.svg('path',{d:'M-28 -27H28V-5H5L0 0 -5 -5H-28Z',fill:acid},thumb)
  const label=api.svg('text',{fill:'var(--paper)','font-weight':600,'font-size':15,y:-11,'text-anchor':'middle'},thumb)
  let value=0,drag=null
  function render(v){
    value=Math.round(Math.max(-23,Math.min(23,v)))
    const top=1-value/100,bottom=1+value/100
    // Homogeneous vertical denominator is shared by the photograph and every guide.
    const k=top/bottom,d=(k-1)/H
    const width=photo.clientWidth||W,height=photo.clientHeight||H
    photo.style.transform='matrix3d('+[top,0,0,0,width*(k-1)/(2*height),k,0,(k-1)/height,0,0,1,0,width*(1-top)/2,0,0,1].join(',')+')'
    function project(x,y){
      const divisor=1+d*y
      return [W/2+(x-W/2)*top/divisor,k*y/divisor]
    }
    let lines=''
    for(let i=1;i<5;i++){
      lines+='M'+project(W*i/5,0)+'L'+project(W*i/5,H)
      lines+='M'+project(0,H*i/5)+'L'+project(W,H*i/5)
    }
    grid.setAttribute('d',lines)
    outside.setAttribute('d','M'+project(0,0)+'L'+project(W,0)+'L'+project(W,H)+'L'+project(0,H)+'Z')
    for(const {g,x,y} of corners){
      const [a,b]=project(x===1?W:0,y===1?H:0)
      g.setAttribute('transform','translate('+a+' '+b+')')
      if(x===1&&y===-1)pointer.setAttribute('transform','translate('+(a+3)+' '+(b+3)+')')
    }
    thumb.setAttribute('transform','translate('+value*7+' 0)')
    label.textContent=(value>0?'+':'')+value+'%'
    svg.setAttribute('aria-valuenow',value);svg.setAttribute('aria-valuetext',value+' percent')
  }
  for(const {g,x,y} of corners){
    api.on(g,'pointerdown',e=>{
      if(drag||e.button!==0)return
      api.stop();drag={id:e.pointerId,x:e.clientX,from:value};g.setPointerCapture(e.pointerId)
    })
    api.on(g,'pointermove',e=>{
      if(drag?.id!==e.pointerId)return
      render(drag.from+x*y*(e.clientX-drag.x)*200/Math.max(1,frame.getBoundingClientRect().width*.7))
    })
    api.on(g,'lostpointercapture',()=>{drag=null})
  }
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
    if(!d&&e.key!=='Home')return
    api.stop();e.preventDefault();render(d?value+d*(e.shiftKey?5:1):0)
  })
  const start=Math.min(23,Math.max(-23,Number(p.convergence)||0))
  function seek(t){render(t<.55?start-(start+12)*(.5-.5*Math.cos(Math.PI*t/.55)):-6-6*Math.cos(Math.PI*(t-.55)/.45))}
  render(start)
  api.resize(()=>render(value))
  return {seek,play(){api.tween(p.duration,seek)}}
}
