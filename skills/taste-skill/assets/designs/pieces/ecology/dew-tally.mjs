export const meta = {
  id:'dew-tally', title:'Dew tally', kind:'component',
  tags:['proportion','garden','photography','radial'],
  use:'Show an editable count as a share of a sample over a full-bleed photograph.',
  interaction:'Sweep the rim or use arrow keys to count. Press the center to switch between counts and percentages.',
  ratio:1.18,
  defaults:{paper:'#102519',ink:'#fffdf6',accent:'#f2f438',font:'DM Sans, sans-serif',images:['@garden/2'],count:7,total:10,joiner:'in',label:'Sample share',duration:1500}
}

export function mount(root,p,api) {
  api.css('\
    .grove,.grove img,.grove::after,.wheel{position:absolute;inset:0;width:100%;height:100%}\
    .grove{background:var(--paper);overflow:hidden;pointer-events:none}\
    .grove img{object-fit:cover;opacity:.81;filter:brightness(.81) saturate(.9)}\
    .grove::after{content:"";background:radial-gradient(closest-side,rgba(0,0,0,.2),rgba(0,0,0,.06))}\
    .wheel{cursor:crosshair;outline:none;touch-action:pan-y;user-select:none;-webkit-tap-highlight-color:transparent}\
    .wheel svg{display:block;width:100%;height:100%;filter:drop-shadow(0 1px 3px #001c0b35);pointer-events:none}\
    .count{display:flex;align-items:center;justify-content:center;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:0;border-radius:20cqmin;max-width:48cqmin;min-width:12.8cqmin;min-height:7cqmin;padding:1.35cqmin 2.15cqmin;background:var(--accent);color:var(--paper);font:600 2.95cqmin/1.03 var(--font);letter-spacing:-.04em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;cursor:pointer}\
    .wheel:focus-visible+.count,.count:focus-visible{outline:2px solid var(--ink);outline-offset:4px}\
    .count:active{transform:translate(-50%,-50%) scale(.96)}\
  ')
  const total = Math.min(96,Math.max(1,Math.round(Number(p.total)||1)))
  const clamp = n => Math.min(total,Math.max(0,n))
  const initial = clamp(Math.round(Number(p.count)||0))
  const label = String(p.label||'Sample share')
  const grove = api.el('div',{class:'grove','aria-hidden':'true'},root)
  const photo = p.images?.[0] && api.el('img',{src:p.images[0],alt:'',draggable:false},grove)
  if(photo) api.on(photo,'error',()=>{photo.hidden=true})
  const wheel = api.el('div',{class:'wheel',role:'slider',tabindex:0,'aria-label':label,'aria-valuemin':0,'aria-valuemax':total},root)
  const svg = api.svg('svg',{viewBox:'-500 -500 1000 1000','aria-hidden':true},wheel)
  const lines=api.svg('g',{stroke:'var(--ink)','stroke-linecap':'round','stroke-width':total>40?1.15:1.75,opacity:0.91},svg)
  const pearls=api.svg('g',{stroke:'var(--ink)','stroke-width':total>40?1.4:2.1},svg)
  const hub=api.el('button',{class:'count',type:'button'},root)
  hub.style.minHeight='clamp(7cqmin,29px,11cqmin)'
  const turn=Math.PI*2
  const rad=399
  const r=Math.min(21.3,790/total)
  api.svg('circle',{r:rad,fill:'none',stroke:'transparent','stroke-width':120,'pointer-events':'stroke',style:'touch-action:none'},svg)
  const nodes=Array.from({length:total},(_,i)=>{
    const x=rad*Math.sin(turn*i/total), y=-rad*Math.cos(turn*i/total)
    const line=api.svg('line',{x1:0,y1:0,x2:x,y2:y,pathLength:1,'stroke-dasharray':'1 1'},lines)
    const point=api.svg('circle',{cx:x,cy:y,r,fill:'var(--ink)'},pearls)
    return {line,point,state:-1}
  })
  let progress=initial, count=initial, percent=false, lastText='', highlight=-1, reported=initial
  function report() {
    const fraction = [count,String(p.joiner??'in').trim(),total].filter(x=>x!=='').join(' ')
    const pc=Number((count*100/total).toFixed(1))+'%'
    const text=percent?pc:fraction
    if(text===lastText)return
    lastText=text
    hub.textContent=text
    const em=Math.max(1.9,Math.min(2.95,29/text.length))
    hub.style.fontSize='clamp('+em+'cqmin,11px,'+(em*1.27)+'cqmin)'
    hub.setAttribute('aria-label',label+', '+text+'. Show '+(percent?'count':'percentage'))
    wheel.setAttribute('aria-valuenow',count)
    wheel.setAttribute('aria-valuetext',fraction+', '+pc)
    if(reported!==count){
      reported=count
      root.dispatchEvent(new CustomEvent('dew-change',{detail:{count,total},bubbles:true,composed:true}))
    }
  }
  function draw(q) {
    progress=clamp(q)
    count=Math.round(progress)
    nodes.forEach(({line,point,state},i)=>{
      const f=Math.min(1,Math.max(0,progress-i))
      if(state===f)return
      nodes[i].state=f
      line.setAttribute('stroke-dashoffset',1-f)
      line.setAttribute('visibility',f?'visible':'hidden')
      point.setAttribute('fill-opacity',f)
    })
    report()
  }
  const ease=t=>1-(1-t)**3
  function adjust(v,drag=false) {
    api.stop()
    const to=clamp(v),from=progress
    if(drag||api.reduced||Math.abs(to-from)<.005)draw(to)
    else api.tween(115+185*Math.abs(to-from)/total,t=>draw(from+(to-from)*ease(t)))
  }
  function lit(i) {
    if(i===highlight)return
    if(highlight>=0)nodes[highlight].point.setAttribute('r',r)
    highlight=i
    if(i>=0)nodes[i].point.setAttribute('r',r*1.22)
  }
  function position(e) {
    const b=wheel.getBoundingClientRect()
    const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
    if(Math.hypot(x,y)<.13*Math.min(b.width,b.height))return -1
    return (Math.round(Math.atan2(x,-y)*total/turn)+total)%total
  }
  let held=null,down=-1
  api.on(wheel,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    const i=position(e)
    if(i<0)return
    held=e.pointerId
    wheel.setPointerCapture(held)
    down=i
    lit(i)
    adjust(i+1===count?i:i+1)
  })
  api.on(wheel,'pointermove',e=>{
    if(held!==null&&e.pointerId!==held)return
    const i=position(e)
    lit(i)
    if(held!==null&&i>=0&&i!==down){down=i;adjust(i+1,true)}
  })
  api.on(wheel,'lostpointercapture',()=>{held=null;down=-1;lit(-1)})
  api.on(wheel,'pointerleave',()=>{if(held===null)lit(-1)})
  api.on(wheel,'keydown',e=>{
    const v={ArrowRight:count+1,ArrowUp:count+1,ArrowLeft:count-1,ArrowDown:count-1,Home:0,End:total}[e.key]
    if(v!==undefined){e.preventDefault();adjust(v,true)}
  })
  api.on(hub,'click',()=>{percent=!percent;report()})
  function seek(t) {
    const k=1-(1-t)**2
    draw(initial?initial*k:Math.sin(Math.PI*t)*total*.55)
    if(photo)photo.style.transform='scale('+(1+.067*(1-k))+')'
  }
  draw(initial)
  return {seek,play(){api.tween(p.duration,seek)}}
}
