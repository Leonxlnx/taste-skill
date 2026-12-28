export const meta={
  id:'inherited-zest',title:'Inherited zest',kind:'component',ratio:1.55,
  tags:['symbols','linked instances','pattern','illustration'],
  use:'Open up the segments of a citrus symbol and propagate the edit to every rotated instance in the textile.',
  interaction:'Pull outward from the middle orange to separate the segments. Arrow keys change the spacing. Home closes the fruit.',
  defaults:{paper:'#9edaca',ink:'#083f39',accent:'#fa492e',pith:'#fff5d5',separation:10,duration:2800}
}
export function mount(root,p,api){
  api.css('svg{display:block;width:100%;height:100%;user-select:none;outline:none}.master{cursor:ns-resize;touch-action:none}.master:active .cursor{visibility:hidden}svg:focus-visible .selected{stroke-width:4}')
  const svg=api.svg('svg',{viewBox:'-340 -215 680 430',preserveAspectRatio:'xMidYMid slice',tabindex:0,role:'slider','aria-label':'Citrus segment spacing','aria-valuemin':0,'aria-valuemax':26},root)
  const ink='var(--ink)',red='var(--accent)',pith=p.pith,purple='#612ada'
  const defs=api.svg('defs',{},svg)
  const draw=(g,d,fill,stroke='none',w=1)=>api.svg('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},g)
  const use=(g,name,transform)=>api.svg('use',{href:'#zest-'+name,transform},g)
  const section=api.svg('g',{id:'zest-segment'},defs)
  draw(section,'M0 -3L-24 -59A64 64 0 0 1 24 -59Z',pith,red,3)
  draw(section,'M0 -11Q-4 -14 -18 -51Q-20 -56 -14 -57Q-1 -61 14 -57Q20 -56 18 -50L4 -16Q2 -11 0 -11Z',red)
  draw(section,'M0 -22Q-7 -26 -3 -37Q2 -32 0 -22Z',pith)
  draw(section,'M-12 -52L-10 -45M10 -49L7 -41M-4 -54L-3 -50', 'none',pith,1.5)
  const fruit=api.svg('g',{id:'zest-fruit'},defs)
  const leaf=api.svg('g',{id:'zest-leaf'},defs)
  draw(leaf,'M0 0C1 -33 29 -41 63 -39C49 -14 29 6 0 0Z',ink)
  draw(leaf,'M1 0Q15 -16 49 -32M13 -10L19 -27M23 -17L42 -19','none','var(--paper)',2)
  use(fruit,'leaf','translate(28 -44) rotate(-8)')
  use(fruit,'leaf','translate(48 -30) rotate(36) scale(.77)')
  draw(fruit,'M37 -31Q50 -55 46 -81','none',ink,4)
  const segments=[]
  for(let i=0;i<8;i++){
    const g=api.svg('g',{transform:'rotate('+(i*45)+')'},fruit)
    segments.push(use(g,'segment'))
  }
  const cloth=api.svg('g',{},svg)
  const master=api.svg('g',{class:'master'},svg)
  use(master,'fruit')
  api.svg('circle',{r:102,fill:'transparent'},master)
  const selection=api.svg('g',{},master)
  const outline=draw(selection,'M0 -3L-24 -59A64 64 0 0 1 24 -59Z','none',purple,2.2)
  outline.setAttribute('class','selected')
  draw(selection,'M-32 -68H32V4H-32Z','none',purple,1.5)
  for(const x of [-32,32])for(const y of [-68,4])api.svg('rect',{x:x-3.5,y:y-3.5,width:7,height:7,fill:'white',stroke:purple,'stroke-width':1.4},selection)
  draw(selection,'M0 -74L6 -68 0 -62 -6 -68Z',purple,'#fff',1.8)
  const cursor=api.svg('g',{class:'cursor',transform:'translate(4 -66) rotate(9)'},selection)
  draw(cursor,'M0 0 3 30 10 23 16 35 23 31 16 20 27 19Z','#181724','#fff',2.8)
  draw(cursor,'M28 34V51M23 39L28 34 33 39M23 46L28 51 33 46','none',purple,2.7)
  const mark=api.svg('g',{transform:'translate(-65 62)'},master)
  draw(mark,'M-16 0L-9 -7 -2 0 -9 7ZM-7 -9L0 -16 7 -9 0 -2ZM2 0L9 -7 16 0 9 7ZM-7 9L0 2 7 9 0 16Z',purple,'#fff',1.6)
  // Use one editable master even as extra rows appear on tall or wide canvases.
  let previous=''
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const ww=Math.max(305,Math.min(1320,430*ratio)),hh=Math.max(255,Math.min(1060,ww/Math.max(.1,ratio)))
    svg.setAttribute('viewBox',[-ww/2,-hh/2,ww,hh].join(' '))
    const cols=Math.ceil(ww/433),rows=Math.ceil(hh/368)
    const key=cols+','+rows
    if(previous===key)return
    previous=key;cloth.replaceChildren()
    for(let j=-rows;j<=rows;j++)for(let i=-cols-1;i<=cols;i++){
      if(i===0&&j===0)continue
      const x=i*218+Math.abs(j%2)*109,y=j*184
      const angle=((i*3+j*5)%8)*45+17
      use(cloth,'fruit','translate('+x+' '+y+') rotate('+angle+')')
    }
  })
  let gap=0,drag=null
  function spread(n){
    gap=Math.round(Math.max(0,Math.min(26,n))*10)/10
    for(const piece of segments)piece.setAttribute('transform','translate(0 '+(-gap)+')')
    selection.setAttribute('transform','translate(0 '+(-gap)+')')
    svg.setAttribute('aria-valuenow',gap)
  }
  function distance(e){
    const pt=svg.createSVGPoint()
    pt.x=e.clientX;pt.y=e.clientY
    const a=pt.matrixTransform(master.getScreenCTM().inverse())
    return Math.hypot(a.x,a.y)
  }
  api.on(master,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();drag={id:e.pointerId,from:gap,r:distance(e)};master.setPointerCapture(e.pointerId)
  })
  api.on(master,'pointermove',e=>{
    if(drag?.id===e.pointerId)spread(drag.from+distance(e)-drag.r)
  })
  api.on(master,'lostpointercapture',()=>{drag=null})
  api.on(svg,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1}[e.key]
    if(!d&&!['Home','End'].includes(e.key))return
    api.stop();e.preventDefault();spread(d?gap+d*(e.shiftKey?5:1):e.key==='Home'?0:26)
  })
  const start=Math.min(26,Math.max(0,Number(p.separation)||0))
  function seek(t){
    const stops=[start,26,0,start],i=Math.min(2,Math.floor(t*3))
    spread(stops[i]+(stops[i+1]-stops[i])*(.5-.5*Math.cos(Math.PI*(t*3-i))))
  }
  spread(start)
  return {seek,play(){api.tween(p.duration,seek)}}
}
