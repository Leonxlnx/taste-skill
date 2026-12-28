export const meta={
  id:'night-herbarium',title:'Night herbarium',kind:'component',
  tags:['botanical','aperture','photography','lettering'],
  use:'Set a two-part botanical verse around a petalled window onto a macro photograph.',
  interaction:'Press and hold to let the bloom open, then release to close. A tap latches it open. Use the up or down arrows to choose a state.',
  ratio:1.32,
  defaults:{
    paper:'#291129',ink:'#FBE2DC',accent:'#DE8465',font:'"Bodoni Moda", Georgia, serif',
    images:['@garden/3'],lines:['The garden sleeps','one eye at a time.'],duration:1250
  }
}

export function mount(root,p,api){
  api.css(`
    .plant {position:absolute;inset:0;display:block;overflow:hidden;border:0;padding:0;width:100%;height:100%;
      background:var(--paper);color:var(--ink);touch-action:manipulation;cursor:zoom-in;
      user-select:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
    .plant[aria-pressed=true] {cursor:zoom-out}
    .plant:focus-visible {outline:max(2px,.46cqmin) solid var(--ink);outline-offset:-1cqmin}
    .plant span,.plant svg {display:block;position:absolute;inset:0;pointer-events:none}
    .plant .underprint {background:var(--accent)}
    .plant .sample {overflow:hidden;background:var(--paper)}
    .plant img {display:block;position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
    .plant .sample::after {content:"";position:absolute;inset:0;
      background:linear-gradient(to bottom,var(--paper),transparent 30%,transparent 70%,var(--paper));opacity:var(--dim)}
    .plant svg {width:100%;height:100%;overflow:visible}
    .plant text {font-family:var(--font);font-weight:500;letter-spacing:-.043em;fill:var(--ink)}
  `)
  const lines=meta.defaults.lines.map((s,i)=>String(p.lines?.[i]??s))
  const stage=api.el('button',{class:'plant',type:'button','aria-label':lines.join(' ')+' Open the bloom'},root)
  const underprint=api.el('span',{class:'underprint','aria-hidden':true},stage)
  const sample=api.el('span',{class:'sample','aria-hidden':true},stage)
  const photo=api.el('img',{src:p.images?.[0]||null,alt:'',draggable:false},sample)
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  const defs=api.svg('defs',{},svg)
  const letters=lines.map((s,i)=>{
    const id='night-herbarium-curve-'+i
    const path=api.svg('path',{id},defs)
    const text=api.svg('text',{'text-anchor':'middle'},svg)
    api.svg('textPath',{href:'#'+id,startOffset:'50%'},text,s)
    return {path,text}
  })
  const shell=Array.from({length:192},(_,i)=>{
    const a=2*Math.PI*i/192
    return [Math.cos(a),Math.sin(a),Math.cos(8*a),Math.sin(8*a)]
  })
  let t=0,w=1,h=1,hold=null,open=null
  function draw(value){
    t=Math.min(1,Math.max(0,value))
    const v=t*t*(3-2*t)
    const r=Math.min(w,h)
    const rx=.374*r/w*100,ry=.334*r/h*100
    const wave=2.2*v
    const xRadius=rx+(73-rx)*Math.pow(v,1.35)
    const yRadius=ry+(73-ry)*Math.pow(v,1.35)
    const rim=[],edge=[]
    const c=Math.cos(wave),s=Math.sin(wave)
    for(const [x,y,a,b] of shell){
      const factor=1-(.113*(1-v))*(1+a*c-b*s)
      const contour=factor+.015*(1-v)
      edge.push((50+xRadius*x*factor).toFixed(2)+'% '+(50+yRadius*y*factor).toFixed(2)+'%')
      rim.push((50+xRadius*x*contour).toFixed(2)+'% '+(50+yRadius*y*contour+.6*(1-v)).toFixed(2)+'%')
    }
    sample.style.clipPath='polygon('+edge.join(',')+')'
    underprint.style.clipPath='polygon('+rim.join(',')+')'
    photo.style.transform='scale('+(1.11-.11*v)+')'
    sample.style.setProperty('--dim',String(.83*v))
    // Two parabolic baselines flatten against the margins as the aperture widens.
    const half=Math.min(w*.49,r*.463+v*w*.16)
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1
      const baseline=h*.5+sign*((i===0 ? .382 : .431)*r*(1-v)+h*.38*v)
      const slope=sign*r*.305*(1-v)
      const y=baseline-slope
      const middle=baseline+slope
      const {path,text}=letters[i]
      path.setAttribute('d','M'+(w*.5-half)+' '+y+' Q'+(w*.5)+' '+middle+' '+(w*.5+half)+' '+y)
      const size=Math.min(.09*r,half*3.48/Math.max(1,lines[i].length))*(1-.39*v)
      text.setAttribute('font-size',String(size))
    }
    if(open!==(t>.5)){
      open=t>.5
      stage.setAttribute('aria-pressed',String(open))
      stage.setAttribute('aria-label',lines.join(' ')+(open?' Close the bloom':' Open the bloom'))
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    draw(t)
  })
  function bloom(goal){
    const from=t
    api.tween(Math.max(1,p.duration*Math.abs(goal-from)),v=>draw(from+(goal-from)*v))
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    hold={id:e.pointerId,at:e.timeStamp,origin:t>.5?1:0}
    stage.setPointerCapture(e.pointerId)
    bloom(1-hold.origin)
  })
  function release(e){
    if(e.pointerId!==hold?.id)return
    if(e.type==='pointercancel'||e.timeStamp-hold.at>420)bloom(hold.origin)
    hold=null
  }
  api.on(stage,'pointerup',release);api.on(stage,'pointercancel',release)
  api.on(stage,'click',e=>{if(!e.detail)bloom(open?0:1)})
  api.on(stage,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','Escape'].includes(e.key))return
    e.preventDefault();bloom(e.key==='ArrowUp'?1:0)
  })
  return {seek:draw,play(){bloom(open?0:1)}}
}
