export const meta={
  id:'ridge-survey',title:'Ridge survey',kind:'component',ratio:1.65,
  tags:['terrain','elevation','contours','geography'],
  use:'Cut an illustrative relief model at a chosen elevation to compare its summits and saddles.',
  interaction:'Drag sideways through the model or use arrow keys to move the cut. Home and End reach the base and peak.',
  defaults:{height:1660,summit:2600,unit:'m',paper:'#ebece1',ink:'#1a3e34',accent:'#e5492e',font:'Space Grotesk, sans-serif',duration:2650}
}

export function mount(root,p,api){
  api.css('.relief{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-4px}.relief svg{display:block;width:100%;height:100%}.relief:focus-visible{outline:2px solid var(--accent)}')
  const summit=Math.max(1,Math.round(Number(p.summit)||1))
  const clamp=k=>Math.min(1,Math.max(0,k))
  const start=clamp((Number(p.height)||0)/summit)
  const unit=String(p.unit??'')
  const view=api.el('div',{class:'relief',tabindex:0,role:'slider','aria-label':'Illustrative terrain cut elevation','aria-valuemin':0,'aria-valuemax':summit},root)
  const svg=api.svg('svg',{'aria-hidden':'true'},view)
  const strata=api.svg('g',{stroke:'var(--ink)','stroke-linejoin':'round',fill:'var(--paper)'},svg)
  const face=api.svg('path',{stroke:'var(--accent)',fill:'var(--accent)'},strata)
  const thread=api.svg('path',{stroke:'var(--accent)',fill:'none'},svg)
  const pin=api.svg('circle',{fill:'var(--paper)',stroke:'var(--accent)'},svg)
  const note=api.svg('text',{x:948,'text-anchor':'end',fill:'var(--ink)','letter-spacing':'-.055em',style:'font-variant-numeric:tabular-nums'},svg)
  const num=api.svg('tspan',{},note)
  const suffix=api.svg('tspan',{dx:7},note,unit)
  // The relief is a normalized synthetic ridge. Intersect each transverse
  // profile with a horizontal plane, keeping disconnected summits separate.
  const cuts=69, n=216
  const rows=Array.from({length:cuts},(_,i)=>({z:i/cuts,path:api.svg('path',{},strata)}))
  const profile=[]
  let peak=0
  for(let i=0;i<=n;i++){
    const x=i/n
    const gaussian=(mean,width)=>Math.exp(-((x-mean)**2)/(width**2))
    const outline=Math.sin(x*Math.PI)**.49
    const h=outline*(.315+.47*gaussian(.195,.082)+.24*gaussian(.327,.07)+.69*gaussian(.468,.083)
      +.35*gaussian(.615,.076)+.54*gaussian(.761,.089)+.037*Math.sin(48*x)+.016*Math.sin(102*x+1.6)+.012*Math.cos(183*x))
    peak=Math.max(peak,h)
    profile.push({x,h,center:.14*Math.sin(8*x-.1)-.047*Math.sin(21*x)+.016*Math.sin(81*x),radius:outline*(.79+.092*Math.cos(26*x)+.05*Math.cos(49*x)+.019*Math.sin(119*x))})
  }
  profile.forEach(q=>q.h/=peak)
  let H=600,spread=0,lift=0,base=0,gap=0,z=start,font=40
  const fmt=v=>Math.round(v*10)/10
  function section(c) {
    let path='',far=-1,side=0
    const forward=[],reverse=[]
    function point(x,y) {
      const px=62+663*x+34*y
      const py=spread*(y+(x-.5)*.24)
      if(px>far){far=px;side=py}
      return fmt(px)+','+fmt(py)
    }
    function close(){
      if(forward.length>1)path+='M'+forward.join('L')+'L'+reverse.reverse().join('L')+'Z'
      forward.length=0;reverse.length=0
    }
    for(let i=0;i<profile.length;i++){
      const q=profile[i],prev=profile[i-1]
      if(prev&&(q.h>=c)!==(prev.h>=c)) {
        const a=(c-prev.h)/(q.h-prev.h)
        const x=prev.x+(q.x-prev.x)*a
        const join=point(x,prev.center+(q.center-prev.center)*a+.075*Math.cos(29*x))
        forward.push(join);reverse.push(join)
        if(q.h<c)close()
      }
      if(q.h<c)continue
      const f=1-c/Math.max(.00001,q.h)
      const width=q.radius*f**.72
      const center=q.center+.075*(1-f)*Math.cos(29*q.x)
      forward.push(point(q.x,center-width*(.85+.11*Math.cos(32*q.x))))
      reverse.push(point(q.x,center+width))
    }
    close()
    return {path,far,side}
  }
  let previous=-1,reported=-1
  function draw(value){
    const altitude=Math.round(clamp(value)*summit)
    z=altitude/summit
    const cut=Math.min(.99999,z)
    const here=section(cut)
    const index=Math.min(cuts-1,Math.floor(cut*cuts))
    if(previous!==index){
      strata.insertBefore(face,rows[index+1]?.path||null)
      previous=index
    }
    rows.forEach(({z:layer,path})=>{
      const rise=clamp((layer-z)*cuts)
      const offset=base-layer*lift-gap*rise
      path.setAttribute('transform','translate(0 '+fmt(offset)+')')
    })
    const dy=base-lift*cut
    face.setAttribute('d',here.path)
    face.setAttribute('transform','translate(0 '+fmt(dy)+')')
    const y=here.side+dy
    const pointY=Math.min(H-32,Math.max(font+32,y))
    thread.setAttribute('d','M'+here.far+','+y+' L755,'+pointY+' H948')
    pin.setAttribute('cx',here.far)
    pin.setAttribute('cy',y)
    note.setAttribute('y',pointY-13)
    const scale=Math.min(font,185/(.56*String(altitude).length+.33*unit.length+.4))
    note.setAttribute('font-size',scale)
    suffix.setAttribute('font-size',scale*.59)
    num.textContent=String(altitude)
    view.setAttribute('aria-valuenow',altitude)
    view.setAttribute('aria-valuetext',altitude+' '+unit)
    if(reported!==altitude){
      reported=altitude
      const islands=z>=1?0:(here.path.match(/M/g)||[]).length
      root.dispatchEvent(new CustomEvent('ridge-change',{detail:{height:altitude,summit,islands},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    H=Math.max(415,Math.min(1330,1000*h/Math.max(1,w)))
    svg.setAttribute('viewBox','0 0 1000 '+H)
    spread=H*.21
    gap=H*.072
    lift=H*.575
    base=H*.741
    font=Math.min(62,Math.max(40,H*.07))
    const sw=Math.min(2.2,Math.max(1,H/525))
    strata.setAttribute('stroke-width',sw)
    pin.setAttribute('stroke-width',sw*1.6)
    pin.setAttribute('r',sw*3.25)
    thread.setAttribute('stroke-width',sw*1.4)
    for(const row of rows)row.path.setAttribute('d',section(row.z).path)
    draw(z)
  })
  let held=null
  function locate(e){
    const box=view.getBoundingClientRect()
    return clamp((e.clientX-box.left)/Math.max(1,box.width)*1.12-.06)
  }
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    held=e.pointerId
    view.setPointerCapture(held)
    const a=z,b=locate(e)
    api.tween(310,t=>draw(a+(b-a)*(1-(1-t)**3)))
  })
  api.on(view,'pointermove',e=>{if(held===e.pointerId){api.stop();draw(locate(e))}})
  api.on(view,'lostpointercapture',()=>{held=null})
  api.on(view,'keydown',e=>{
    const jump=Math.max(1,Math.round(summit/100))*(e.shiftKey?10:1)/summit
    const next={Home:0,End:1,ArrowRight:z+jump,ArrowUp:z+jump,ArrowDown:z-jump,ArrowLeft:z-jump}[e.key]
    if(next!==undefined){e.preventDefault();api.stop();draw(next)}
  })
  function seek(t){draw((1-t)*(.105+.86*Math.sin(t*2.7)**2)+t*start+.2*Math.sin(Math.PI*t)**2)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
