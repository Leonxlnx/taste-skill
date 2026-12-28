export const meta={
  id:'samara-repeat',title:'Samara repeat',kind:'component',ratio:1.63,
  tags:['botanical','fabric','surface design','identity'],
  use:'Set the repeat width of a fabric using a seed merchant’s winged maple emblem. The bolt shows a one-metre section.',
  interaction:'Spread the print sideways or drag the scale to change the repeat. Use the arrow keys to make adjustments in centimetres.',
  defaults:{paper:'#301c50',ink:'#f6ddcb',accent:'#f48576',font:'Fraunces, Georgia, serif',name:'Samara',unit:'cm',duration:1800}
}
export function mount(root,p,api){
  api.css(`
  .bolt{position:absolute;inset:0;display:grid;grid-template-columns:37% 63%;user-select:none;touch-action:pan-y}
  .maker{display:grid;place-items:center;align-content:center;gap:min(2.2cqw,3.8cqh)}
  .maker svg{width:77%;height:min(19cqw,34cqh);display:block;overflow:visible}
  .mill{font:500 min(7.5cqw,10cqh)/1 var(--font);letter-spacing:-.08em;max-width:95%;text-align:center;overflow-wrap:anywhere}
  .swatch{display:block;cursor:ew-resize;width:100%;height:100%;overflow:hidden}
  .gauge{display:grid;width:67%;row-gap:min(1.6cqw,2.4cqh);justify-items:center}
  .gauge output{font:450 min(2.6cqw,4.2cqh)/1 var(--font);font-variant-numeric:tabular-nums;letter-spacing:-.035em}
  .gauge input{display:block;margin:0;width:100%;height:min(2.2cqw,3cqh);background:none;cursor:ew-resize;appearance:none;color:var(--ink)}
  .gauge input::-webkit-slider-runnable-track{height:2px;background:var(--ink)}
  .gauge input::-webkit-slider-thumb{appearance:none;width:min(1.5cqw,2.5cqh);height:min(1.5cqw,2.5cqh);border:0;background:var(--accent);border-radius:100% 0 100% 100%;transform:translateY(-47%) rotate(-45deg)}
  .gauge input::-moz-range-track{height:2px;background:var(--ink)}
  .gauge input::-moz-range-thumb{width:1em;height:1em;border:0;background:var(--accent)}
  @container(max-aspect-ratio:1/1){
    .bolt{grid-template-columns:100%;grid-template-rows:33% 67%}
    .maker{grid-template-columns:43% 45%;grid-template-rows:43% 35%;justify-content:center;align-content:center}
    .maker svg{height:100%;grid-row:span 2;width:96%}
    .mill{font-size:min(10.3cqw,7.5cqh);align-self:end}
    .gauge{width:86%;gap:1cqh}.gauge output{font-size:min(4.4cqw,3.3cqh)}
    .gauge input::-webkit-slider-thumb{width:2.4cqw;height:2.4cqw}
  }
  `)
  const wrap=api.el('div',{class:'bolt'},root)
  const maker=api.el('div',{class:'maker'},wrap)
  const glyph=api.svg('svg',{viewBox:'-155 -114 310 216','aria-hidden':'true'},maker)
  const brand=api.el('div',{class:'mill'},maker,p.name)
  if(String(p.name).length>8)brand.style.fontSize='min('+(50/String(p.name).length)+'cqw,8cqh)'
  const gauge=api.el('label',{class:'gauge'},maker)
  const ruler=api.el('input',{type:'range',min:16,max:60,step:1,'aria-label':'Fabric repeat in centimetres'},gauge)
  const value=api.el('output',{'aria-live':'off'},gauge)
  const cloth=api.svg('svg',{class:'swatch','aria-hidden':'true'},wrap)
  const fig='var(--paper)',parchment='var(--ink)',pink='var(--accent)'
  const path=(g,d,fill)=>api.svg('path',{d,fill},g)
  const turn=(g,v)=>g.setAttribute('transform',v)
  function samara(parent,ink,paper,fire){
    const leaves=[]
    for(let i=0;i<2;i++){
      const branch=api.svg('g',{transform:i?'scale(-1 1)':null},parent)
      const seed=api.svg('g',{},branch)
      path(seed,'M-3 -17 C-46 -16 -37 39 -102 26 C-158 14 -164 -63 -111 -57 Q-82 -55 -78 -18 Q-47 -50 -3 -17Z',ink)
      path(seed,'M-12 -17 C-55 -16 -50 21 -94 19 C-139 19 -151 -48 -114 -50 Q-145 -34 -118 -2 Q-124 -15 -114 -33 Q-111 -3 -89 2 Q-58 7 -39 -16Z',paper)
      path(seed,'M-38 -16Q-101 -4 -97 -41Q-84 -13 -38 -16Z M-62 7Q-111 21 -125 -15Q-110 8 -62 7Z',paper)
      path(seed,'M-2 -18 C-33 -40 -64 -10 -40 8 Q-16 20 -2 -18Z',fire)
      path(seed,'M-11 -15Q-31 -26 -37 -5Q-25 -15 -11 -15Z',paper)
      path(seed,'M-11 -18Q-22 -80 -81 -78Q-62 -54 -40 -46L-52 -46Q-24 -35 -11 -18Z',ink)
      path(seed,'M-21 -31Q-43 -54 -69 -72Q-44 -61 -21 -31Z',paper)
      path(branch,'M-4 -17Q-5 30 -47 43Q-53 93 -14 89Q-22 70 -9 63Q-6 55 0 36Z',ink)
      path(branch,'M-5 20Q-11 60 -34 75Q-21 62 -22 45Z',paper)
      leaves.push(seed)
    }
    path(parent,'M-3 32C-13 -2 6 -29 -14 -69L0 -107L14 -69C-5 -23 14 -2 3 32Z',fire)
    path(parent,'M0 -91L3 -60L0 -45L-3 -60Z',paper)
    return leaves
  }
  const master=samara(glyph,parchment,fig,pink)
  const defs=api.svg('defs',{},cloth)
  const tile=api.svg('pattern',{id:'samara-print',patternUnits:'userSpaceOnUse',width:320,height:400},defs)
  api.svg('rect',{x:-1,y:-1,width:322,height:402,fill:parchment},tile)
  const engraved=api.svg('g',{id:'samara-print-block'},defs)
  const block=samara(engraved,fig,parchment,pink)
  for(const [x,y,a] of [[160,100,0],[0,300,180],[320,300,180],[160,500,0],[0,-100,180],[320,-100,180]]){
    api.svg('use',{href:'#samara-print-block',transform:'translate('+x+' '+y+') rotate('+a+')'},tile)
  }
  for(const x of [0,160,320]){
    const y=x===160?300:100
    const flower=api.svg('g',{transform:'translate('+x+' '+y+')'},tile)
    path(flower,'M-29 0Q-7 -4 0 -33Q8 -4 29 0Q7 6 0 33Q-7 6 -29 0Z',pink)
    api.svg('circle',{r:6,fill:fig},flower)
  }
  api.svg('rect',{x:-1000,y:-8000,width:2000,height:16000,fill:'url(#samara-print)'},cloth)
  let current=36,chosen=36,drag=null
  api.resize(()=>{
    const w=cloth.clientWidth||1,h=cloth.clientHeight||1
    const range=1000*h/w
    cloth.setAttribute('viewBox',[-500,-range/2,1000,range].join(' '))
  })
  function pose(x){
    current=Math.min(60,Math.max(16,x))
    const s=current/32
    tile.setAttribute('patternTransform','scale('+s+') translate(-160 -100)')
    const tilt=(current-36)*.43
    for(const n of [...master,...block])turn(n,'rotate('+tilt+' -11 -16)')
    ruler.value=Math.round(current)
    const display=ruler.value+' '+p.unit
    ruler.setAttribute('aria-valuetext',display)
    value.textContent=display
  }
  function commit(size){
    size=Math.max(16,Math.min(60,Math.round(size)))
    if(chosen===size)return
    chosen=size
    root.dispatchEvent(new CustomEvent('select',{detail:{index:size-16,width:size},bubbles:true,composed:true}))
  }
  api.on(ruler,'input',()=>{api.stop();pose(Number(ruler.value))})
  api.on(ruler,'change',()=>commit(Number(ruler.value)))
  api.on(cloth,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={x:e.clientX,id:e.pointerId,start:current};cloth.setPointerCapture(e.pointerId)
  })
  api.on(cloth,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    pose(drag.start+(e.clientX-drag.x)*65/Math.max(1,cloth.clientWidth))
  })
  api.on(cloth,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const start=current,end=Math.abs(drag.x-e.clientX)<4?(current>45?24:52):Math.round(current)
    drag=null;commit(end)
    api.tween(p.duration*.32,t=>pose(start+(end-start)*(1-(1-t)**3)))
  })
  api.on(cloth,'pointercancel',()=>{drag=null;pose(chosen)})
  function seek(t){pose(36+15*t-14*Math.sin(Math.PI*t));chosen=Math.round(current)}
  seek(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
