export const meta={
  id:'signal-palette',title:'Signal palette',kind:'component',tags:['contrast','colour selection','typography','wayfinding'],
  use:'Choose a sign colour against a fixed stock. The contour marks the requested contrast ratio between the two sRGB colours.',
  interaction:'Pull the marker in two dimensions or use either pair of arrow keys. Shift takes finer steps. Snap finds a nearby colour at the target contrast. Swap reverses the sign.',
  ratio:1.55,
  defaults:{paper:'#fffde8',ink:'#101329',accent:'#1145f8',font:'Archivo, system-ui, sans-serif',
    text:'Exit',destination:'Platforms 4–6',mix:[.85,.32],target:4.5,duration:2900}
}
export function mount(root,p,api){
  api.css(`
    .tool{position:absolute;inset:0;display:grid;grid-template-columns:47% 53%;font-size:min(1.86cqw,3.8cqh);user-select:none;--ui:var(--ink);--size:min(1cqw,1.58cqh)}
    .picker{position:relative;cursor:crosshair;touch-action:none;outline-offset:-4px;overflow:hidden;background:linear-gradient(to bottom,transparent,var(--ink)),linear-gradient(90deg,#fff,var(--accent))}
    .picker:focus-visible{outline-color:white}
    .contour{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
    .cursor{position:absolute;transform:translate(-50%,-50%);width:calc(4.05 * var(--size));aspect-ratio:1;border:calc(.37 * var(--size)) solid white;border-radius:50%;box-shadow:0 0 0 1px #0006,0 .16em .5em #0003,inset 0 0 0 1px #0004;pointer-events:none}
    .cursor:after{content:'';position:absolute;inset:45%;background:white;box-shadow:0 0 0 1px #0005;border-radius:50%}
    .right{position:relative;display:grid;grid-template-rows:69% 31%;min-width:0}
    .sign{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:calc(2.5 * var(--size));padding:0 10%;overflow:hidden}
    .big{display:flex;gap:.22em;align-items:center;font-size:calc(14 * var(--size));line-height:.98;font-weight:780;letter-spacing:-.08em;width:100%}
    .big svg{flex:none;width:.74em}
    .big span,.direction{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
    .direction{font-size:calc(3.55 * var(--size));font-weight:550;letter-spacing:-.043em;width:100%}
    .compare{display:grid;grid-template-columns:auto auto;align-content:center;justify-content:space-between;align-items:center;gap:.7em 1em;color:var(--ui);background:var(--paper);padding:0 10%;border-top:1px solid color-mix(in srgb,var(--ui) 18%,transparent)}
    .hex{font:500 1.05em 'IBM Plex Mono',monospace;letter-spacing:-.05em;user-select:text}
    .value{font-size:1.65em;letter-spacing:-.05em;font-weight:570;white-space:nowrap;font-variant-numeric:tabular-nums}
    button{display:inline-flex;align-items:center;justify-content:center;justify-self:end;gap:.55em;background:none;padding:.35em 0;cursor:pointer;border:none;font-weight:550;letter-spacing:-.02em;white-space:nowrap}
    button svg{width:1.15em}
    .snap{border:1px solid color-mix(in srgb,var(--ui) 55%,transparent);border-radius:1.5em;padding:.6em .99em}
    button:enabled:hover{text-decoration:underline;text-underline-offset:.2em}
    button:disabled{opacity:.55;cursor:default}
    @container(max-aspect-ratio:1.15){
      .tool{grid-template-columns:100%;grid-template-rows:43% 57%;font-size:min(3.4cqw,3.05cqh);--size:min(1.72cqw,1.24cqh)}
      .right{grid-template-rows:64% 36%}
      .sign,.compare{padding:0 7.5%}
      .sign{gap:.65em}
      .compare{gap:.12em .65em}
      .big{font-size:calc(12.5 * var(--size))}
      .cursor{width:calc(5 * var(--size))}
    }
  `)
  const canvas=api.el('canvas',{width:1,height:1})
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const channels=color=>{
    ctx.clearRect(0,0,1,1);ctx.fillStyle=color;ctx.fillRect(0,0,1,1)
    return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3)
  }
  const dark=channels(p.ink),pure=channels(p.accent),paper=channels(p.paper)
  const target=Math.min(21,Math.max(1,Number(p.target)||4.5))
  const clamp=x=>Math.max(0,Math.min(1,x))
  const luminance=rgb=>rgb.reduce((l,c,i)=>{
    const x=c/255
    return l+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  },0)
  const base=luminance(paper)
  const contrast=rgb=>{
    const v=luminance(rgb)
    return (Math.max(base,v)+.05)/(Math.min(base,v)+.05)
  }
  const color=(x,y)=>pure.map((c,i)=>Math.round((255+(c-255)*x)*(1-y)+dark[i]*y))
  const value=(x,y)=>contrast(color(x,y))-target
  const toHex=rgb=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
  const tool=api.el('div',{class:'tool'},root)
  if(contrast(dark)<3)tool.style.setProperty('--ui',base>.18?'#101010':'#ffffff')
  const field=api.el('div',{class:'picker',role:'slider',tabindex:'0','aria-label':'Sign colour. Left and right change tint. Up and down change shade.','aria-valuemin':0,'aria-valuemax':100},tool)
  const contour=api.svg('svg',{class:'contour',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':true},field)
  const marker=api.el('div',{class:'cursor'},field)
  const right=api.el('div',{class:'right'},tool)
  const sign=api.el('div',{class:'sign'},right)
  const headline=api.el('div',{class:'big'},sign)
  api.el('span',{},headline,p.text)
  const arrow=api.svg('svg',{viewBox:'0 0 80 80','aria-hidden':true},headline)
  api.svg('path',{d:'M7 64 54 17H16V2H78V64H63V27L18 74Z',fill:'currentColor'},arrow)
  api.el('div',{class:'direction'},sign,p.destination)
  const row=api.el('div',{class:'compare'},right)
  const hex=api.el('span',{class:'hex'},row)
  const swap=api.el('button',{type:'button','aria-pressed':false,'aria-label':'Swap foreground and background'},row)
  const icon=api.svg('svg',{viewBox:'0 0 24 20','aria-hidden':true},swap)
  api.svg('path',{d:'M2 5h19l-4-4M22 15H3l4 4',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'},icon)
  api.el('span',{},swap,'Swap')
  const ratio=api.el('output',{class:'value','aria-live':'off'},row)
  const snap=api.el('button',{class:'snap',type:'button'},row,'Snap '+target+':1')

  // Trace the threshold across both dark-on-light and light-on-dark regions.
  const boundary=[],grid=72
  const points=Array.from({length:grid+1},(_,i)=>Array.from({length:grid+1},(_,j)=>value(i/grid,j/grid)))
  let d=''
  for(let i=0;i<grid;i++)for(let j=0;j<grid;j++){
    const corners=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],cross=[]
    for(let k=0;k<4;k++){
      const [x,y]=corners[k],[u,v]=corners[(k+1)%4]
      const a=points[x][y],b=points[u][v]
      if((a>=0)===(b>=0))continue
      const t=a/(a-b)
      const point=[(x+(u-x)*t)/grid,(y+(v-y)*t)/grid]
      cross.push(point)
      const passing=a>=0?[x/grid,y/grid]:[u/grid,v/grid]
      const failing=a<0?[x/grid,y/grid]:[u/grid,v/grid]
      for(let n=0;n<9;n++){
        const mid=passing.map((z,k)=>(z+failing[k])/2)
        const dest=value(...mid)>=0?passing:failing
        dest[0]=mid[0];dest[1]=mid[1]
      }
      boundary.push(passing)
    }
    cross.forEach(([x,y],k)=>d+=(k%2?'L':'M')+(x*100).toFixed(3)+' '+(y*100).toFixed(3))
  }
  for(const [stroke,width,opacity] of [['#121628',3,.26],['white',1.45,.93]])api.svg('path',{d,stroke,fill:'none','stroke-width':width,'vector-effect':'non-scaling-stroke',opacity},contour)
  if(!boundary.length){snap.disabled=true;snap.textContent=value(0,0)<0?'Out of range':'Above target'}
  const start=[clamp(Number(p.mix?.[0]??.85)),clamp(Number(p.mix?.[1]??.32))]
  let current=start,reverse=false,drag=null
  function draw(point){
    current=point.map(clamp)
    const [x,y]=current,c=color(x,y),code=toHex(c),v=contrast(c).toFixed(2)+':1'
    marker.style.left=x*100+'%';marker.style.top=y*100+'%';marker.style.background=code
    sign.style.color=reverse?p.paper:code;sign.style.backgroundColor=reverse?code:p.paper
    hex.textContent=code
    ratio.textContent=v
    field.setAttribute('aria-valuenow',Math.round(x*100))
    field.setAttribute('aria-valuetext',code+', shade '+Math.round(y*100)+' percent, contrast '+v)
    swap.setAttribute('aria-pressed',String(reverse))
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:parseInt(hex.textContent.slice(1),16),color:hex.textContent,reversed:reverse},bubbles:true,composed:true}))}
  const nearest=([x,y])=>{
    const scale=field.clientWidth/(field.clientHeight||1)
    const distance=([u,v])=>((x-u)*scale)**2+(y-v)**2
    return boundary.reduce((a,b)=>distance(a)<distance(b)?a:b)
  }
  const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t)
  api.on(swap,'click',()=>{api.stop();reverse=!reverse;draw(current);notify()})
  api.on(snap,'click',()=>{
    if(!boundary.length)return
    const a=current,b=nearest(a)
    api.tween(390,t=>{draw(mix(a,b,1-(1-t)**3));if(t===1)notify()})
  })
  api.on(field,'keydown',e=>{
    const [x,y]=current,k=e.shiftKey?.005:.025
    const next={ArrowLeft:[x-k,y],ArrowRight:[x+k,y],ArrowDown:[x,y+k],ArrowUp:[x,y-k],Home:[x,0],End:[x,1],Escape:start}[e.key]
    if(!next)return
    e.preventDefault();api.stop();draw(next);notify()
  })
  const pick=e=>{
    if(drag?.id!==e.pointerId)return
    const r=field.getBoundingClientRect()
    draw([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height])
  }
  api.on(field,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,from:current};field.setPointerCapture(e.pointerId);pick(e)
  })
  api.on(field,'pointermove',pick)
  function end(e){
    if(drag?.id!==e.pointerId)return
    if(e.type==='pointercancel')draw(drag.from)
    drag=null;notify()
  }
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])api.on(field,ev,end)
  const mid=[.4,.15],finish=boundary.length?nearest(mid):[.8,.74]
  function seek(t){
    reverse=false
    const u=.5-.5*Math.cos(Math.PI*clamp(t<.5?t*2:(t-.5)*2))
    draw(t<.5?mix(start,mid,u):mix(mid,finish,u))
  }
  draw(start)
  return {seek,play(){api.tween(p.duration,seek)}}
}
