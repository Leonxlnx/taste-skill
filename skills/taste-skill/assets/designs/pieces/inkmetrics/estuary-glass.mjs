export const meta={
  id:'estuary-glass',title:'Estuary glass',kind:'component',ratio:1.45,
  tags:['coast','waterline','photography','tide'],
  use:'A moving photographic reflection for an illustrative day of hourly water levels above a local datum. Sample values do not describe the pictured location.',
  interaction:'Scrub the shoreline along the day, or use arrow keys for quarter hours. Hold Shift to step an hour.',
  defaults:{paper:'#0d2933',ink:'#fffbf2',accent:'#fff2a1',font:'Bodoni Moda, Georgia, serif',images:['@coast/1'],unit:'m',duration:8200,
    label:'Water level',initialHour:8,levels:[1.4,.9,.7,.9,1.3,1.9,2.4,2.8,2.9,2.6,2.1,1.6,1.1,.7,.6,.8,1.2,1.8,2.4,2.9,3.2,3.1,2.7,2.1,1.6]}
}
export function mount(root,p,api){
  const levels=(p.levels?.length?p.levels:meta.defaults.levels).slice(0,25).map(x=>Number(x)||0)
  const hours=levels.length-1,high=Math.max(...levels),low=Math.min(...levels)
  const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  api.css(`
    .inlet{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-5px}
    .inlet img,.wash,.under,.glints{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .inlet img{height:76%;object-fit:cover;object-position:50% 70%;filter:saturate(.77)}
    .under{overflow:hidden;background:var(--paper)}
    .under img{transform-origin:50% 0;opacity:.72}
    .under:after{content:"";position:absolute;inset:0;height:var(--depth);background:linear-gradient(180deg,transparent 0%,color-mix(in srgb,var(--paper) 64%,transparent) 58%,var(--paper) 104%),repeating-linear-gradient(180deg,#fff1 0 1px,transparent 1px 5px)}
    .wash{background:linear-gradient(175deg,color-mix(in srgb,var(--paper) 76%,transparent),transparent 51%)}
    .level{position:absolute;left:5%;top:3.5%;font-size:min(19cqw,26cqh);line-height:1;font-weight:400;letter-spacing:-.025em;color:var(--ink);text-shadow:0 .03em .18em #0003;pointer-events:none}
    .level small{font-size:.41em;letter-spacing:-.04em;margin-left:.23em}
    .horizon{position:absolute;left:0;right:0;height:1.5px;background:var(--accent);box-shadow:0 1px 3px #0004}
    .ruler{position:absolute;left:8%;width:84%;height:4cqh;top:0;overflow:visible}
    .hour{position:absolute;top:5.7cqh;transform:translateX(-50%);color:var(--accent);font:500 min(4.5cqw,6.6cqh)/1 'IBM Plex Mono',monospace;letter-spacing:-.07em;text-shadow:0 1px .2em #0009;white-space:nowrap;pointer-events:none}
    .watername{display:block;font:500 min(3.1cqw,3.8cqh)/1.1 'DM Sans',sans-serif;letter-spacing:-.025em;margin:.4em 0 0 .4em;max-width:84cqw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    @container(aspect-ratio < 1){.level{font-size:min(26cqw,25cqh);top:6%}.watername{font-size:4.7cqw}.hour{font-size:5.5cqw}}
  `)
  const el=api.el,s=api.svg
  const scene=el('div',{class:'inlet',tabindex:'0',role:'slider','aria-label':p.label+' by time of day','aria-valuemin':0,'aria-valuemax':hours*60},root)
  const source=p.images?.[0]
  if(source)el('img',{src:source,alt:'',draggable:false},scene)
  el('div',{class:'wash'},scene)
  const water=el('div',{class:'under','aria-hidden':true},scene)
  const reflection=source?el('img',{src:source,alt:'',draggable:false},water):null
  const shine=s('svg',{class:'glints',viewBox:'0 0 800 500',preserveAspectRatio:'none','aria-hidden':true},water)
  const light=Array.from({length:7},(_,j)=>{
    let d=''
    for(let i=0;i<8;i++){
      const x=(j*237+i*177)%1000-110,y=j*11+i*23,w=20+(j*13+i*29)%82
      d+=`M${x} ${y}l${w} .7 -${w*.85} ${.65+(i%3)*.65}Z`
    }
    return s('path',{d,fill:p.ink,opacity:.08+j*.025},shine)
  })
  const value=el('div',{class:'level','aria-hidden':true},scene)
  const amount=el('span',{},value)
  el('small',{},value,p.unit)
  el('span',{class:'watername'},value,p.label)
  const line=el('div',{class:'horizon','aria-hidden':true},scene)
  const ruler=s('svg',{class:'ruler',viewBox:'0 0 1000 40',preserveAspectRatio:'none'},line)
  let d=''
  for(let i=0;i<=hours*4;i++)d+=`M${1000*i/(hours*4||1)} 0V${i%4?7:i%12?15:25}`
  s('path',{d,stroke:p.accent,'stroke-width':1.25,opacity:.85},ruler)
  const fiducial=s('path',{d:'M-10 -12H10L0 0ZM-1 0H1V40H-1Z',fill:p.accent},ruler)
  const time=el('div',{class:'hour'},line)
  let now=0
  function render(t){
    now=Math.round(Math.max(0,Math.min(hours*60,t)))
    const h=now/60,x=now/(hours*60||1)
    const v=levels[Math.floor(h)],w=levels[Math.ceil(h)]
    const level=v+(w-v)*(h%1)
    const fraction=high===low?.5:(level-low)/(high-low)
    const y=.727-.323*fraction
    amount.textContent=level.toFixed(2)
    line.style.top=100*y+'%'
    water.style.transform='translateY('+100*y+'%)'
    water.style.setProperty('--depth',(1-y)*100+'%')
    if(reflection)reflection.style.transform=`translateY(${Math.max(y,1-y)*100/.76}%) scaleY(-${Math.max(1,(1-y)/y)})`
    shine.style.height=(1-y)*100+'%'
    light.forEach((g,i)=>g.setAttribute('transform','translate('+Math.sin(x*17+i*3)*34+' 0)'))
    time.textContent=clock(now)
    time.style.left=(8+x*84)+'%'
    fiducial.setAttribute('transform','translate('+x*1000+' 0)')
    scene.setAttribute('aria-valuenow',now)
    scene.setAttribute('aria-valuetext',`${clock(now)}, ${level.toFixed(2)} ${p.unit}`)
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.floor(now/60),minute:now},bubbles:true,composed:true}))}
  function drag(e){
    const r=ruler.getBoundingClientRect()
    render(hours*60*(e.clientX-r.left)/(r.width||1))
  }
  api.on(scene,'pointerdown',e=>{if(e.isPrimary&&e.button===0){api.stop();scene.setPointerCapture(e.pointerId);drag(e)}})
  api.on(scene,'pointermove',e=>{if(scene.hasPointerCapture(e.pointerId))drag(e)})
  api.on(scene,'lostpointercapture',notify)
  api.on(scene,'keydown',e=>{
    const d=e.shiftKey?60:15
    const v={ArrowLeft:now-d,ArrowRight:now+d,ArrowUp:now+d,ArrowDown:now-d,Home:0,End:hours*60}[e.key]
    if(typeof v==='number'){e.preventDefault();api.stop();render(v);notify()}
  })
  render((Number(p.initialHour)||0)*60)
  const seek=t=>render(t*hours*60)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
