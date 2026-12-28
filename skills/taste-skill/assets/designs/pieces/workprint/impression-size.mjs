export const meta={
  id:'impression-size',title:'Impression size',kind:'component',
  tags:['preflight','resolution','printmaking','physical dimensions'],
  use:'Find the physical size of a loaded image at a chosen print resolution, using its intrinsic pixel dimensions.',
  interaction:'Pull the lower right corner to resize the print. Arrows adjust the long edge by one millimetre, Shift by ten. Set the target resolution or restore the last size.',
  ratio:1.43,defaults:{paper:'#e8e9e5',ink:'#1a2429',accent:'#ba3520',font:'Barlow Condensed, Impact, sans-serif',
    images:['@woodcut/3'],targetPpi:300,initialPpi:228,duration:2650}
}

export function mount(root,p,api){
  api.css(`
    .place{position:absolute;inset:7% 47% 7% 6%;display:grid;place-items:center}
    .extent{position:relative}
    .print{position:absolute;top:0;left:0;box-shadow:0 .6cqmin 1.8cqmin #21201b1c;background:white}
    .print img{width:100%;height:100%;display:block}
    .marks{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
    .handle{position:absolute;top:100%;left:100%;transform:translate(-50%,-50%);width:clamp(28px,6cqmin,55px);
      aspect-ratio:1;display:grid;place-items:center;cursor:nwse-resize;touch-action:none;color:var(--accent)}
    .handle:before{content:'';background:currentColor;width:42%;height:42%;outline:2px solid white}
    .handle:hover:before{width:55%;height:55%}
    .details{position:absolute;inset:0 6% 0 56%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
      font-size:min(2.15cqw,3.8cqh)}
    .source,.measure,button{font-family:'IBM Plex Mono',Consolas,monospace;font-size:.81em;letter-spacing:-.04em;
      display:flex;align-items:center;line-height:1.4;white-space:nowrap}
    .source{opacity:.72;font-size:.71em}
    .density{display:flex;align-items:baseline;line-height:.96;font-weight:600;letter-spacing:-.042em;
      font-size:9em;margin:.07em 0 .11em;font-variant-numeric:tabular-nums}
    .density small{font-size:.175em;letter-spacing:.015em;margin-left:.23em;font-weight:500}
    button{border:0;background:none;color:var(--accent);gap:.65em;padding:.6em 0;margin-top:1.7em;
      cursor:pointer;font-weight:600;line-height:1;border-bottom:1px solid currentColor}
    button svg{width:1em;height:1em}
    button:hover{color:var(--ink)}
    @container (aspect-ratio < 11/10){
      .place{inset:6% 9% 37%}
      .details{inset:68% 7% 3%;display:grid;grid-template-columns:48% 52%;grid-template-rows:30% 30% 40%;
        font-size:min(4cqw,3.5cqh);align-items:center}
      .source,.measure,button{grid-column:2;justify-self:start}
      .density{grid-column:1;grid-row:1/4;font-size:5.7em;margin:0}
      .density small{font-size:.19em}
      button{margin:0}
    }
  `)
  const target=Math.min(999,Math.max(30,Math.round(Number(p.targetPpi)||300)))
  const minScale=.37,fit=.625
  const limit=s=>Math.min(1,Math.max(minScale,s))
  const initial=limit(target*fit/Math.max(1,Number(p.initialPpi)||target))
  let scale=initial,before=null,drag=null,extW=0,extH=0
  const place=api.el('div',{class:'place'},root)
  const extent=api.el('div',{class:'extent'},place)
  const print=api.el('div',{class:'print'},extent)
  const image=api.el('img',{src:p.images?.[0],alt:'Print at selected size',draggable:false},print)
  const marks=api.svg('svg',{class:'marks','aria-hidden':true},print)
  const trim=api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':1},marks)
  const handle=api.el('div',{class:'handle',role:'slider',tabindex:0,'aria-label':'Long edge in millimetres'},print)
  const panel=api.el('div',{class:'details'},root)
  const pixels=api.el('div',{class:'source'},panel)
  const density=api.el('div',{class:'density'},panel)
  const ppi=api.el('span',{},density)
  api.el('small',{},density,'PPI')
  const measure=api.el('div',{class:'measure'},panel)
  const set=api.el('button',{type:'button'},panel)
  const icon=api.svg('svg',{viewBox:'0 0 18 18','aria-hidden':true},set)
  api.svg('path',{d:'M15 15 3 3M3 13V3H13',stroke:'currentColor','stroke-width':1.7,fill:'none'},icon)
  const action=api.el('span',{},set)
  const longEdge=()=>Math.max(image.naturalWidth,image.naturalHeight)*25.4/(target*fit)
  function dimensions(){
    const resolution=target*fit/scale
    return {ppi:resolution,widthMM:image.naturalWidth*25.4/resolution,heightMM:image.naturalHeight*25.4/resolution}
  }
  function draw(s){
    scale=limit(s)
    const w=extW*scale,h=extH*scale,a=Math.min(extW,extH)*.04,b=a*.35
    Object.assign(print.style,{width:w+'px',height:h+'px'})
    const corner=(x,y,sx,sy)=>'M'+(x+sx*b)+' '+y+'H'+(x+sx*a)+'M'+x+' '+(y+sy*b)+'V'+(y+sy*a)
    trim.setAttribute('d',corner(0,0,-1,-1)+corner(w,0,1,-1)+corner(0,h,-1,1))
    const {ppi:r,widthMM:X,heightMM:Y}=dimensions()
    const ready=!!image.naturalWidth
    ppi.textContent=ready?Math.round(r):'—'
    density.style.fontSize=r>=999.5?'min(15cqw,21cqh)':''
    measure.textContent=ready?X.toFixed(1)+' × '+Y.toFixed(1)+' mm':''
    set.disabled=!ready
    action.textContent=before!==null?'Restore size':'Set to '+target+' ppi'
    icon.style.transform=before!==null||scale<fit?'rotate(180deg)':'none'
    handle.setAttribute('aria-valuenow',(scale*longEdge()).toFixed(1))
    handle.setAttribute('aria-valuetext',measure.textContent+' at '+ppi.textContent+' pixels per inch')
  }
  function resize(){
    const w=image.naturalWidth,h=image.naturalHeight
    const a=w/h||.75
    extW=Math.min(place.clientWidth,place.clientHeight*a)
    extH=extW/a
    Object.assign(extent.style,{width:extW+'px',height:extH+'px'})
    pixels.textContent=w?w+' × '+h+' px':''
    handle.setAttribute('aria-valuemin',(longEdge()*minScale).toFixed(1))
    handle.setAttribute('aria-valuemax',longEdge().toFixed(1))
    draw(scale)
  }
  api.on(image,'load',resize)
  api.resize(resize)
  function emit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:0,...dimensions()},bubbles:true,composed:true}))
  }
  function animate(dest){
    const from=scale
    api.tween(390,t=>{draw(from+(dest-from)*(1-(1-t)**3));if(t===1)emit()})
  }
  api.on(set,'click',()=>{
    const dest=before??fit
    before=before===null?scale:null
    animate(dest)
  })
  api.on(handle,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||!image.naturalWidth)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,scale,before}
    handle.setPointerCapture(e.pointerId)
  })
  api.on(handle,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const {width:w,height:h}=extent.getBoundingClientRect()
    before=null
    draw(drag.scale+((e.clientX-drag.x)*w+(e.clientY-drag.y)*h)/(w*w+h*h))
  })
  api.on(handle,'pointerup',e=>{if(drag?.id===e.pointerId){drag=null;emit()}})
  api.on(handle,'pointercancel',e=>{if(drag?.id===e.pointerId){before=drag.before;draw(drag.scale);drag=null}})
  api.on(handle,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1}[e.key]
    const dest=d?scale+d*(e.shiftKey?10:1)/longEdge():{Home:minScale,End:1,Escape:initial}[e.key]
    if(dest==null||!image.naturalWidth)return
    e.preventDefault();api.stop();before=null;draw(dest);emit()
  })
  function seek(t){
    before=t>=.5?initial:null
    const a=t<.5?initial:1,b=t<.5?1:fit
    draw(a+(b-a)*(.5-.5*Math.cos(Math.PI*(t<.5?t*2:t*2-1))))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
