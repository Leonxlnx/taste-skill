export const meta={
  id:'calendar-seam',title:'Calendar seam',kind:'component',
  tags:['scheduling','availability','time','drag'],
  use:'Find a 45-minute opening in two calendars. Shared busy minutes count once, even when both people are booked.',
  interaction:'Pull the invitation along the time grid, tap a start time or use the arrow keys to step by 15 minutes. Find time picks the nearest opening. Undo returns to the previous slot.',
  ratio:1.55,
  defaults:{paper:'#f8fafc',ink:'#152541',accent:'#3c55dd',font:'DM Sans, system-ui, sans-serif',
    date:'Tue, 12 May',people:['Mina Wu','Theo Park'],event:'Art review',
    calendars:[[[0,45,'Dailies'],[165,195,'Studio call']],[[60,105,'Site visit'],[210,240,'Proofing']]],
    startHour:9,minutes:45,offset:30,duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .book{position:absolute;inset:5% 5.3% 6%;font-size:min(1.86cqw,3.55cqh);font-variant-numeric:tabular-nums;user-select:none;--faint:color-mix(in srgb,var(--ink) 12%,transparent);--soft:color-mix(in srgb,var(--ink) 62%,var(--paper))}
    header{position:absolute;inset:0 0 auto;display:flex;align-items:center;gap:1em;height:13%}
    h2{margin:0;font:650 1.64em/1.1 var(--font);letter-spacing:-.055em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    output{font-weight:550;margin-left:auto;white-space:nowrap;color:var(--soft)}
    .match{display:flex;align-items:center;gap:.55em;justify-content:center;flex:none;background:var(--ink);color:var(--paper);border:0;border-radius:2em;padding:.6em 1.05em;cursor:pointer;min-width:7.6em;font-weight:600;white-space:nowrap}
    .match:hover{background:var(--accent)}
    .match svg{width:1.2em}
    .names,.slots{position:absolute;left:11%;right:0}
    .names{top:16.5%;bottom:76%;display:grid;grid-template-columns:30% 30% 40%;align-items:center;font-weight:600;letter-spacing:-.02em}
    .names span{padding-inline:.7em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .names span:last-child{color:var(--accent)}
    .slots{top:25%;bottom:0;cursor:crosshair;touch-action:pan-y}
    .rule{position:absolute;inset-inline:0;height:1px;background:var(--faint)}
    .half{background:repeating-linear-gradient(90deg,var(--faint) 0 .24em,transparent .24em .55em)}
    time{position:absolute;right:101.8%;transform:translateY(-50%);color:var(--soft);font-size:.87em}
    .lane{position:absolute;top:0;bottom:0;width:30%;border-left:1px solid var(--faint)}
    .lane.invite{width:40%;background:color-mix(in srgb,var(--accent) 3%,transparent);border-right:1px solid var(--faint)}
    .busy{position:absolute;left:2%;width:96%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;border-radius:.45em;display:flex;align-items:center;font-weight:550;padding:0 .72em;background:color-mix(in srgb,var(--person) 16%,var(--paper));border-left:.21em solid var(--person);letter-spacing:-.02em}
    .band{position:absolute;left:0;right:0;pointer-events:none;background:color-mix(in srgb,var(--accent) 7%,transparent);border-block:1.5px solid var(--accent)}
    .hit{position:absolute;left:2%;width:96%;pointer-events:none;background:repeating-linear-gradient(-45deg,transparent 0 .27em,color-mix(in srgb,var(--accent) 24%,transparent) .27em .39em)}
    .event{position:absolute;width:40%;left:60%;transform:translateY(0);cursor:ns-resize;background:var(--accent);color:var(--paper);border-radius:.48em;box-shadow:0 .3em .6em #1b25531a;display:flex;align-items:center;gap:.8em;padding:0 1.05em;touch-action:none}
    .event::after{content:'';margin-left:auto;flex:none;background:radial-gradient(circle,currentColor .07em,transparent .09em) 0 0/.32em .32em;width:.64em;height:1.28em;opacity:.75}
    .event strong,.event small{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
    .event strong{font-size:1.09em;font-weight:600;letter-spacing:-.025em}
    .event small{font-size:.87em;margin-top:.14em;opacity:.9}
    .event div{min-width:0}
    .event:focus-visible{outline-color:var(--ink)}
    @container(max-aspect-ratio:1.15){
      .book{inset-inline:4%;font-size:min(3.12cqw,3.15cqh)}
      header{display:grid;grid-template-columns:1fr auto;grid-template-rows:1fr 1fr;gap:0 1em;height:15%}
      h2{align-self:end;font-size:1.7em}
      output{margin:0;grid-column:1;align-self:start;padding-top:.36em}
      .match{grid-column:2;grid-row:1/3;padding:.85em 1.04em}
      .names,.slots{left:12%}
      .names span{padding-inline:.34em}
      .busy{font-size:.92em;padding-inline:.35em}
      .event{padding-inline:.61em;gap:.18em}
      .event small{font-size:.81em}
    }
    @container(min-aspect-ratio:2/1){.book{font-size:3.05cqh}.event small{display:inline;margin-left:.72em}}
  `)
  const start=Math.max(0,Math.min(20,Math.round(Number(p.startHour)||0)))*60
  const length=Math.max(45,Math.min(120,Math.round((Number(p.minutes)||45)/15)*15))
  const snap=t=>Math.max(0,Math.min(240-length,Math.round(t/15)*15))
  const time=t=>{const m=Math.round(t)+start;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')}
  const percent=t=>t/2.4+'%'
  const init=snap(Number(p.offset)||0)
  const book=api.el('div',{class:'book'},root),head=api.el('header',{},book)
  api.el('h2',{},head,p.date)
  const status=api.el('output',{'aria-live':'off'},head)
  const match=api.el('button',{class:'match',type:'button'},head)
  const glyph=api.svg('svg',{viewBox:'0 0 20 20',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},match)
  const path=api.svg('path',{},glyph), word=api.el('span',{},match)
  const names=api.el('div',{class:'names'},book)
  for(const name of [p.people?.[0]||'A',p.people?.[1]||'B',length+' min'])api.el('span',{title:name},names,name)
  const slots=api.el('div',{class:'slots'},book)
  for(let m=0;m<=240;m+=30){
    const row=api.el('div',{class:m%60?'rule half':'rule'},slots)
    row.style.top=percent(m)
    if(!(m%60))api.el('time',{},row,time(m))
  }
  const busy=[], taken=new Uint8Array(240)
  for(let i=0;i<3;i++){
    const lane=api.el('div',{class:i===2?'lane invite':'lane'},slots)
    lane.style.left=i*30+'%'
    lane.style.setProperty('--person',i?'#107f76':'#9464be')
    if(i===2)break
    for(const entry of p.calendars?.[i]||[]){
      const [a,b,name]=entry
      const from=Math.max(0,Math.round(a)), to=Math.min(240,Math.round(b))
      if(!(to>from))continue
      taken.fill(1,from,to)
      const block=api.el('div',{class:'busy',title:time(from)+' – '+time(to)+' · '+name},lane)
      api.el('span',{style:'overflow:hidden;text-overflow:ellipsis'},block,name)
      block.style.top=percent(from);block.style.height='calc('+percent(to-from)+' - 1px)'
      busy.push({from,to,mark:api.el('div',{class:'hit'},lane)})
    }
  }
  const conflict=t=>taken.slice(Math.round(t),Math.round(t)+length).reduce((a,b)=>a+b,0)
  const choices=Array.from({length:1+(240-length)/15},(_,i)=>i*15)
  const best=t=>choices.slice().sort((a,b)=>conflict(a)-conflict(b)||Math.abs(a-t)-Math.abs(b-t)||a-b)[0]
  const band=api.el('div',{class:'band','aria-hidden':true},slots)
  const event=api.el('div',{class:'event',role:'slider',tabindex:'0','aria-label':p.event+' start','aria-orientation':'vertical','aria-valuemin':0,'aria-valuemax':240-length},slots)
  event.style.height=band.style.height=percent(length)
  const copy=api.el('div',{},event)
  api.el('strong',{},copy,p.event)
  const stamp=api.el('small',{},copy)
  let current=init, previous=null, drag=null
  function draw(t){
    current=t
    const m=Math.round(t), overlap=conflict(m)
    band.style.top=event.style.top=percent(t)
    stamp.textContent=time(t)+' – '+time(t+length)
    status.textContent=overlap?overlap+' min overlap':'Both free'
    event.setAttribute('aria-valuenow',m)
    event.setAttribute('aria-valuetext',stamp.textContent+', '+status.textContent)
    for(const {from,to,mark} of busy){
      const a=Math.max(from,t)
      mark.style.top=percent(a)
      mark.style.height=percent(Math.max(0,Math.min(to,t+length)-a))
    }
    const undo=previous!=null&&best(snap(t))===snap(t)&&previous!==t
    word.textContent=undo?'Undo':!overlap?'Next slot':'Find time'
    path.setAttribute('d',undo?'M8 3 3 8l5 5M3 8h9a5 5 0 0 1 0 10H9':'M2 10h15m-6-6 6 6-6 6')
    match.disabled=!undo&&!choices.some(v=>v!==snap(t)&&conflict(v)<=overlap)
    if(match.disabled)word.textContent=overlap?'Best fit':'Only slot'
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:snap(current)/15,minuteOfDay:start+snap(current),minutes:length},bubbles:true,composed:true}))}
  function go(to,undo=false){
    const from=current
    previous=undo?null:snap(from)
    api.tween(400,t=>{draw(from+(to-from)*(1-(1-t)**4));if(t===1)notify()})
  }
  api.on(match,'click',()=>{
    if(word.textContent==='Undo')go(previous,true)
    else {
      const t=snap(current), next=best(t)
      go(next===t?choices.find(v=>v>t&&conflict(v)<=conflict(t))??choices.find(v=>v!==t&&conflict(v)<=conflict(t))??next:next)
    }
  })
  api.on(event,'keydown',e=>{
    const v=snap(current)
    const to={ArrowDown:v+15,ArrowRight:v+15,ArrowUp:v-15,ArrowLeft:v-15,Home:0,End:240-length,Escape:init}[e.key]
    if(to==null)return
    e.preventDefault();api.stop();previous=v;draw(snap(to));notify()
  })
  api.on(slots,'click',e=>{
    if(event.contains(e.target))return
    const rect=slots.getBoundingClientRect()
    go(snap((e.clientY-rect.top)/rect.height*240))
  })
  api.on(event,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop()
    drag={id:e.pointerId,y:e.clientY,from:current}
    event.setPointerCapture(e.pointerId)
  })
  api.on(event,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const v=drag.from+(e.clientY-drag.y)*240/slots.getBoundingClientRect().height
    previous=snap(drag.from)
    draw(snap(v))
  })
  function end(e){
    if(e.pointerId!==drag?.id)return
    draw(snap(e.type==='pointercancel'?drag.from:current))
    drag=null
    notify()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(event,type,end)
  const target=best(init)
  function seek(t){
    const u=Math.max(0,Math.min(1,(t-.09)/.73))
    previous=init
    draw(init+(target-init)*(u*u*(3-2*u)))
  }
  draw(init)
  return {seek,play(){api.tween(p.duration,seek)}}
}
