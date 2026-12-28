export const meta={
  id:'crosswind-cloth',title:'Crosswind cloth',kind:'component',ratio:1.55,
  tags:['wind','weather','fabric','time study'],
  use:'A windsock for a series of sample crosswind speeds. Its horizontal reach is proportional to the reading, with full extension at the series maximum.',
  interaction:'Pull along the time scale, tap a reading, or use the arrow keys to visit neighboring observations.',
  defaults:{paper:'#a8d7f0',ink:'#152840',accent:'#e7412b',cloth:'#fffae7',font:'Archivo, Arial, sans-serif',
    unit:'m/s',label:'Crosswind',duration:6000,initial:4,
    readings:[['06:00',3.6],['08:00',5.2],['10:00',7.9],['12:00',11.2],['14:00',9.5],['16:00',5.6],['18:00',2.4]]}
}
export function mount(root,p,api){
  const values=(p.readings?.length?p.readings:meta.defaults.readings).slice(0,20).map(([time,v])=>[String(time),Math.max(0,+v||0)])
  const n=values.length,peak=Math.max(.001,...values.map(r=>r[1]))
  const clamp=x=>Math.max(0,Math.min(n-1,x))
  api.css(`
    .field{position:absolute;inset:0;touch-action:pan-y;cursor:ew-resize;user-select:none;outline-offset:-4px}
    .sock{position:absolute;left:0;top:2.5%;width:100%;height:78%;overflow:visible}
    .wind{position:absolute;bottom:19%;right:6%;text-align:right;font-size:min(17cqw,25cqh);font-weight:600;line-height:.95;letter-spacing:-.088em;pointer-events:none}
    .wind small{font-size:.3em;letter-spacing:-.045em;margin-left:.23em}
    .wind b{font-size:.19em;display:block;font-weight:500;line-height:1.45;letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:57cqw}
    .times{position:absolute;bottom:4%;left:5%;right:5%;height:11%;border-top:1.5px solid var(--ink);display:flex;justify-content:space-between}
    .times>div{flex:1;text-align:center;position:relative;padding-top:2.3cqh;font:500 var(--tick-size,13px)/1.18 'IBM Plex Mono',monospace;letter-spacing:-.03em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .times>div:before{content:"";position:absolute;top:0;left:50%;height:1.5cqh;width:1px;background:var(--ink)}
    .times .seen{font-weight:700}
    .cursor{position:absolute;bottom:100%;height:2.3cqh;width:2.7cqw;transform:translateX(-50%);background:var(--ink);clip-path:polygon(0 0,100% 0,50% 100%)}
    @container(aspect-ratio < 1){.sock{height:60%;top:6%}.wind{font-size:21cqw;bottom:18%}.wind b{font-size:.23em}.times{left:2%;right:2%;height:8%}}
  `)
  const field=api.el('div',{class:'field',tabindex:'0',role:'slider','aria-label':p.label+' by time','aria-valuemin':1,'aria-valuemax':n},root)
  const s=api.svg,svg=s('svg',{class:'sock',viewBox:'0 0 1000 500',preserveAspectRatio:'none','aria-hidden':true},field)
  s('path',{d:'M95 500L100 123H110L118 500Z',fill:p.ink},svg)
  s('path',{d:'M100 500L103 122H105V500Z',fill:p.cloth,opacity:.65},svg)
  s('path',{d:'M80 500H134M98 173H114',stroke:p.ink,'stroke-width':6},svg)
  s('circle',{cx:105,cy:102,r:18,fill:p.ink},svg)
  s('circle',{cx:105,cy:102,r:8,fill:p.cloth},svg)
  const cords=s('path',{fill:'none',stroke:p.ink,'stroke-width':2.6},svg)
  const cloth=s('g',{},svg)
  const bands=Array.from({length:7},(_,i)=>s('path',{fill:i%2?p.cloth:p.accent,stroke:i%2?p.cloth:p.accent,'stroke-width':1.2},cloth))
  const shade=s('path',{fill:p.ink,opacity:.14},cloth)
  const stitch=s('path',{fill:'none',stroke:p.ink,opacity:.29,'stroke-width':1.35,'stroke-dasharray':'5 4'},cloth)
  s('ellipse',{cx:268,cy:121,rx:22,ry:84,fill:p.ink},cloth)
  s('ellipse',{cx:269,cy:121,rx:15,ry:77,fill:p.accent},cloth)
  s('ellipse',{cx:271,cy:121,rx:11,ry:71,fill:p.ink,opacity:.68},cloth)
  const readout=api.el('div',{class:'wind','aria-hidden':true},field)
  const amount=api.el('span',{},readout)
  api.el('small',{},readout,p.unit)
  api.el('b',{},readout,p.label)
  const line=api.el('div',{class:'times','aria-hidden':true},field)
  const steps=values.map(([time])=>api.el('div',{},line,time))
  // Abbreviate only a whole-hour series. The slider still announces the full time.
  const hourly=values.every(([time])=>/^\d{1,2}:00$/.test(time))
  api.resize((w,h)=>{
    const tall=w<h,cell=w*(tall?.96:.9)/n
    const compact=hourly&&(w<480||cell<52)
    const preferred=tall?.031*w:Math.min(.0256*w,.042*h)
    const room=Math.max(0,((tall?.08:.11)-.023)*h-2)
    const size=Math.min(Math.max(13,preferred),room/1.18,cell/(compact?1.55:3.05))
    line.style.setProperty('--tick-size',size+'px')
    steps.forEach((step,i)=>{
      const time=values[i][0]
      step.textContent=compact?time.slice(0,-3).padStart(2,'0'):time
    })
  })
  const cursor=api.el('span',{class:'cursor'},line)
  let current=0
  function render(x){
    current=clamp(x)
    const i=Math.round(current),a=values[Math.floor(current)][1],b=values[Math.ceil(current)][1]
    const speed=a+(b-a)*(current%1),reach=speed/peak
    const position=(t,side)=>{
      const wave=Math.sin(t*8-current*2.7)*Math.sin(Math.PI*t)*22
      const center=121+300*(1-reach)*Math.pow(t,1.58)+wave*(.37+reach*.63)
      const thickness=(84-56*t)*(1+.045*Math.sin(t*16+current)*Math.sin(Math.PI*t))
      const turn=(1-reach)*t*Math.PI*.5
      return [268+646*reach*t+Math.sin(Math.PI*t)*78*reach*(1-reach)-side*thickness*Math.sin(turn),center+side*thickness*Math.cos(turn)]
    }
    const edge=(start,end,side)=>{
      let d=''
      for(let j=0;j<=8;j++){
        const point=position((start+(end-start)*j/8)/7,side)
        d+=(j?'L':'M')+point[0].toFixed(2)+' '+point[1].toFixed(2)
      }
      return d
    }
    bands.forEach((g,i)=>g.setAttribute('d',edge(i,i+1,-1)+edge(i+1,i,1).replace('M','L')+'Z'))
    let hem='',fold=''
    for(let i=0;i<7;i++){
      hem+=edge(i,i+1,.75).replace('M',i?'L':'M')
      fold+=edge(i,i+1,.34).replace('M',i?'L':'M')
    }
    for(let i=7;i>0;i--)fold+=edge(i,i-1,1).replace('M','L')
    shade.setAttribute('d',fold+'Z');stitch.setAttribute('d',hem)
    cords.setAttribute('d','M267 37L105 102 267 205M105 102L251 121')
    amount.textContent=speed.toFixed(1)
    cursor.style.left=(current+.5)*100/n+'%'
    steps.forEach((g,k)=>g.className=i===k?'seen':'')
    field.setAttribute('aria-valuenow',i+1)
    field.setAttribute('aria-valuetext',`${values[i][0]}, ${values[i][1]} ${p.unit}`)
  }
  function select(index){
    const from=current,to=clamp(index)
    api.tween(390,t=>render(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
  }
  const point=e=>{const r=line.getBoundingClientRect();return clamp(n*(e.clientX-r.left)/(r.width||1)-.5)}
  let down=null
  api.on(field,'pointerdown',e=>{if(e.isPrimary&&e.button===0){api.stop();field.setPointerCapture(e.pointerId);down=e.clientX}})
  api.on(field,'pointermove',e=>{if(field.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-down)>4)render(point(e))})
  api.on(field,'pointerup',e=>{if(field.hasPointerCapture(e.pointerId))select(Math.round(point(e)))})
  api.on(field,'pointercancel',()=>select(Math.round(current)))
  api.on(field,'keydown',e=>{
    const i=Math.round(current),k={ArrowRight:i+1,ArrowLeft:i-1,ArrowUp:i+1,ArrowDown:i-1,Home:0,End:n-1}[e.key]
    if(typeof k==='number'){e.preventDefault();select(k)}
  })
  render(Math.round(+p.initial||0))
  const seek=t=>render(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
