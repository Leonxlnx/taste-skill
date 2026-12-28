export const meta={
  id:'distance-in-red',title:'Distance in red',kind:'component',ratio:1.75,
  tags:['documentary','field notes','crop','photography','hiking'],
  use:'Read a landscape at two scales. Each caption stores the centre of its detail as fractions of the original photograph and a relative enlargement.',
  interaction:'Move the frame across the wide print or drag inside the enlargement. Choose another caption with the arrows. On the print, arrow keys move the frame and Enter restores the saved crop.',
  defaults:{font:'Newsreader, Georgia, serif',paper:'#f4f6fb',ink:'#14253d',accent:'#df332a',images:['@alpine/2'],alt:'A winter crossing on foot',
    details:[
      {text:'A scrap of red gives the slope its scale.',x:.401,y:.575,zoom:2.86},
      {text:'The tracks are easier to read in shadow.',x:.276,y:.76,zoom:3.47},
      {text:'Further out, the ridges run together.',x:.689,y:.454,zoom:2.35}
    ],duration:2800}
}
export function mount(root,p,api){
  api.css(`
    .diptych{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) 19%}
    .pictures{display:grid;grid-template-columns:65% 1fr;gap:.45cqmin;position:relative;min-height:0}
    .wide,.detail{position:relative;overflow:hidden;touch-action:pan-y;cursor:crosshair;outline-offset:-4px;user-select:none;min-height:0;min-width:0}
    .detail{cursor:grab}
    .detail:active{cursor:grabbing}
    img{display:block;position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;max-width:none;will-change:transform}
    .pick{position:absolute;top:0;left:0;border:max(1.3px,.41cqmin) solid var(--accent);box-shadow:0 0 0 170cqmax #09192733;pointer-events:none}
    .wide:focus-visible{outline:2px solid var(--paper)}
    .note{display:flex;align-items:center;gap:3%;padding:0 4%}
    .copy{display:-webkit-box;flex:1;font-size:min(3.9cqw,6.6cqh);letter-spacing:-.03em;line-height:1.12;overflow-wrap:anywhere;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    button{display:grid;place-items:center;cursor:pointer;background:transparent;border:0;padding:0;width:max(28px,6cqw);min-width:0;height:80%}
    button:hover{color:var(--accent)}
    button svg{width:93%;height:auto}
    @container(aspect-ratio < 11/10){
      .pictures{grid-template-columns:minmax(0,1fr);grid-template-rows:62% 1fr}
      .copy{font-size:min(5.3cqw,4.1cqh);-webkit-line-clamp:3}
      button{width:9cqw}
    }
  `)
  const data=Array.isArray(p.details)&&p.details.length?p.details:meta.defaults.details
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0))
  const stages=data.map(point=>({
    x:clamp(point?.x??.5,0,1),y:clamp(point?.y??.5,0,1),z:clamp(point?.zoom??2.5,1.3,8),text:String(point?.text||p.alt)
  }))
  const album=api.el('div',{class:'diptych'},root)
  const pictures=api.el('div',{class:'pictures'},album)
  const wide=api.el('div',{class:'wide',tabindex:0,role:'button','aria-label':'Move the crop with the arrow keys. Press Enter to restore the saved crop.'},pictures)
  const photo=api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false},wide)
  const frame=api.el('div',{class:'pick'},wide)
  const detail=api.el('div',{class:'detail','aria-hidden':true},pictures)
  const close=api.el('img',{src:p.images?.[0],alt:'',draggable:false},detail)
  const note=api.el('div',{class:'note'},album)
  const copy=api.el('div',{class:'copy'},note)
  let current=0,focus=stages[0],geometry,drag=null
  for(const direction of [-1,1]){
    const button=api.el('button',{type:'button','aria-label':direction<0?'Previous detail':'Next detail'},note)
    const icon=api.svg('svg',{viewBox:'0 0 60 32','aria-hidden':true},button)
    api.svg('path',{d:'M2 16H57M42 2L57 16L42 30',stroke:'currentColor',fill:'none','stroke-width':2.4,transform:direction===-1?'rotate(180 30 16)':null},icon)
    api.on(button,'click',()=>go(current+direction))
  }
  function fit(){
    const a=wide.clientWidth,b=wide.clientHeight,u=detail.clientWidth,v=detail.clientHeight
    if(!a||!b||!u||!v)return
    const ratio=photo.naturalWidth?photo.naturalWidth/photo.naturalHeight:1.5
    const w=Math.max(a,b*ratio),h=w/ratio
    // Insets of the context print in source space, shared by both views.
    const left=(w-a)/2,top=(h-b)/2
    geometry={a,b,u,v,w,h,left,top}
    for(const img of [photo,close]){
      img.style.width=w+'px';img.style.height=h+'px'
    }
    photo.style.transform='translate('+(-left)+'px,'+(-top)+'px)'
    render(focus,current)
  }
  function render(point,index,opacity=1){
    current=index;focus=point
    copy.textContent=stages[index].text;copy.title=copy.textContent
    copy.style.opacity=opacity
    if(!geometry)return
    const {w,h,u,v,a,b,left,top}=geometry
    const z=Math.max(point.z,u/a,v/b)
    const rw=u/z,rh=v/z
    const x=clamp(w*point.x-left-rw*.5,0,a-rw),y=clamp(h*point.y-top-rh*.5,0,b-rh)
    focus={x:(x+left+rw*.5)/w,y:(y+top+rh*.5)/h,z}
    frame.style.width=rw+'px';frame.style.height=rh+'px'
    frame.style.transform='translate('+x+'px,'+y+'px)'
    close.style.transform='scale('+z+') translate('+(-x-left)+'px,'+(-y-top)+'px)'
  }
  function travel(from,to,s,i,j){
    const t=.5-.5*Math.cos(Math.PI*s)
    render({x:from.x+(to.x-from.x)*t,y:from.y+(to.y-from.y)*t,z:from.z+(to.z-from.z)*t-.22*Math.sin(t*Math.PI)},t<.5?i:j,i===j?1:.24+.76*Math.abs(2*t-1))
  }
  function go(to){
    const j=(to+stages.length)%stages.length,from=focus,i=current
    api.tween(p.duration*.32,t=>travel(from,stages[j],t,i,j))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:j},bubbles:true,composed:true}))
  }
  function track(e){
    if(!geometry||!drag||e.pointerId!==drag.id)return
    const {w,h,left,top}=geometry
    const {target,point,x,y}=drag
    const r=wide.getBoundingClientRect()
    render(target===wide?{x:(e.clientX-r.left+left)/w,y:(e.clientY-r.top+top)/h,z:point.z}
      :{x:point.x-(e.clientX-x)/(point.z*w),y:point.y-(e.clientY-y)/(point.z*h),z:point.z},current)
  }
  for(const target of [wide,detail]){
    api.on(target,'pointerdown',e=>{
      if(e.button||drag)return
      api.stop();drag={target,point:focus,x:e.clientX,y:e.clientY,id:e.pointerId}
      target.setPointerCapture(e.pointerId);track(e)
    })
    api.on(target,'pointermove',track)
    api.on(target,'lostpointercapture',()=>{drag=null})
  }
  api.on(wide,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();go(current);return}
    const d=e.shiftKey?.07:.012
    const axis={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key]
    if(!axis)return
    e.preventDefault();api.stop()
    render({...focus,x:focus.x+axis[0],y:focus.y+axis[1]},current)
  })
  api.resize(fit);api.on(photo,'load',fit)
  render(focus,current)
  function seek(t){
    if(stages.length===1){render({...stages[0],z:stages[0].z*(1+.34*t)},0);return}
    const f=t*(stages.length-1),i=Math.min(stages.length-2,Math.floor(f))
    travel(stages[i],stages[i+1],f-i,i,i+1)
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
