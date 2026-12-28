export const meta={
  id:'alba-overlap',title:'Alba • Across time zones',kind:'layout',brand:'Alba',role:'chooser',ratio:1.55,
  parts:['calendar-seam'],tags:['calendar','appointment','time zones','availability'],
  use:'Choose a shared quarter-hour start for a review in London and read the local time at a second office.',
  interaction:'Move the blue invitation or press Find time to skip busy minutes. Choose another city by its name to check the meeting there. Use the arrow keys to fine-tune the start.',
  defaults:{brandName:'Alba',paper:'#fafcff',ink:'#182336',accent:'#2359da',font:'"DM Sans",system-ui,sans-serif',images:['@alpine/9'],
    date:'2026-05-12',people:['Mira Day','Lou Chen'],event:'Review',city:'New York',offset:30,minutes:45,duration:2800,
    calendars:[[[0,45,'Dailies'],[165,195,'Studio']],[[60,105,'Site visit'],[210,240,'Proofing']]]}
}

const offices=[
  ['New York','America/New_York'],['Berlin','Europe/Berlin'],['São Paulo','America/Sao_Paulo'],
  ['Los Angeles','America/Los_Angeles'],['Tokyo','Asia/Tokyo'],['Seoul','Asia/Seoul'],['Sydney','Australia/Sydney'],
  ['Mumbai','Asia/Kolkata'],['Singapore','Asia/Singapore'],['Cape Town','Africa/Johannesburg']
]
function clock(zone){
  const read=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
  return value=>{
    const f=Object.fromEntries(read.formatToParts(value).map(x=>[x.type,x.value]))
    return {day:f.day,h:+f.hour,m:+f.minute,time:f.hour+':'+f.minute}
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .air{position:absolute;inset:0;isolation:isolate;color:#fff;background:#445369;--s:min(1cqw,1.56cqh)}
    .hills,.air::before{position:absolute;inset:0;width:100%;height:100%;z-index:-2}
    .hills{object-fit:cover;object-position:42% 52%}
    .air::before{content:'';z-index:-1;background:linear-gradient(94deg,#09254972,transparent 77%),linear-gradient(180deg,#15315643 0%,#12264b20 52%,#09192566 100%)}
    .desk{position:absolute;top:11%;bottom:0;left:40%;right:4.7%;background:var(--paper);color:var(--ink);box-shadow:0 2cqh 7cqw #10264226;border-radius:calc(1.7 * var(--s)) calc(1.7 * var(--s)) 0 0}
    .brand{position:absolute;top:8%;left:6.4%;display:flex;align-items:center;font-size:calc(3.2 * var(--s));line-height:1;letter-spacing:-.068em;font-weight:690;gap:.19em}
    .brand svg{color:var(--accent);width:1.18em;height:1.07em}
    .origin{position:absolute;right:6.4%;top:8%;height:calc(3.2 * var(--s));display:flex;align-items:center;font-size:calc(1.15 * var(--s));letter-spacing:-.025em;font-weight:550;opacity:.72}
    .calendar{position:absolute;inset:19% 1.2% 5%}
    .clocks{position:absolute;inset:15% 61% 11% 6%;display:grid;grid-template-rows:1fr 1fr}
    .place{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:calc(.6 * var(--s));min-width:0}
    .where{display:flex;align-items:center;gap:.55em;font-weight:550;font-size:calc(1.75 * var(--s));letter-spacing:-.032em;line-height:1.1}
    .where>svg{width:1.33em;flex:none}
    label{display:flex;align-items:center;gap:.33em;position:relative;padding:.48em .5em .48em 0;cursor:pointer}
    label svg{width:.8em;height:.8em;opacity:.9}
    label:hover span{text-decoration:underline;text-underline-offset:.19em}
    label:focus-within{outline:2px solid currentColor;outline-offset:3px}
    select{position:absolute;inset:0;width:100%;height:100%;cursor:pointer;opacity:0}
    option{background:var(--paper);color:var(--ink)}
    .digits{position:relative;display:flex;align-items:flex-start;font-weight:400;font-variant-numeric:tabular-nums;font-size:calc(10.65 * var(--s));line-height:.98;letter-spacing:-.092em;margin-left:-.043em;white-space:nowrap}
    .digits small{font-size:.175em;letter-spacing:-.03em;line-height:2;font-weight:600;margin-left:.45em}
    @container(max-aspect-ratio:5/4){
      .desk{left:36%;right:3%}
      .clocks{left:4%;right:64%}
      .digits{font-size:10cqw}
      .brand{font-size:4.15cqw}
      .origin{font-size:1.55cqw;height:4.15cqw}
      .where{font-size:2cqw}
    }
    @container(max-aspect-ratio:1/1){
      .hills,.air::before{height:51%}
      .hills{object-position:center 73%}
      .air::before{background:linear-gradient(#19315373,#122b495c 45%,#10273e1c)}
      .clocks{inset:2% 6.4% 68%;display:flex;align-items:center;justify-content:space-between}
      .place{gap:1cqh;padding-bottom:1cqh}
      .where{font-size:min(3.95cqw,2.7cqh);min-height:2.05em}
      .digits{font-size:min(14.4cqw,10cqh)}
      .digits small{position:absolute;left:100%;font-size:.23em}
      .desk{inset:32% 0 0;border-radius:min(6cqw,4cqh) min(6cqw,4cqh) 0 0}
      .brand,.origin{top:6%;height:min(7.7cqw,4.6cqh)}
      .brand{font-size:min(7.7cqw,4.6cqh)}
      .origin{font-size:min(3.3cqw,2.1cqh)}
      .calendar{inset:14% 1.8% 2%}
    }
    @container(min-aspect-ratio:19/10){
      .desk{right:7%;left:43%}
      .clocks{left:10%}
      .digits{font-size:17cqh}
    }
  `)
  const day=Date.parse(String(p.date)+'T13:00:00Z')
  const base=Number.isFinite(day)?day:Date.parse(meta.defaults.date+'T13:00:00Z')
  const home=clock('Europe/London')
  const first=home(base),date=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',weekday:'short',day:'numeric',month:'short'}).format(base)
  const length=Math.min(120,Math.max(45,Math.round((Number(p.minutes)||45)/15)*15))
  const initial=Math.max(0,Math.min(240-length,Math.round((Number(p.offset)||0)/15)*15))
  const calendars=meta.defaults.calendars.map((fallback,i)=>Array.isArray(p.calendars?.[i])?
    p.calendars[i].filter(v=>Array.isArray(v)&&v.length>=3&&Number.isFinite(+v[0])&&Number.isFinite(+v[1])&&+v[1]>+v[0]):fallback)
  // Rank starts by the union of busy intervals, then by distance to the proposed start.
  const taken=new Uint8Array(240)
  for(const [a,b] of calendars.flat())taken.fill(1,Math.max(0,Math.round(a)),Math.max(0,Math.round(b)))
  const rank=v=>taken.slice(v,v+length).reduce((a,b)=>a+b,0)*241+Math.abs(v-initial)
  const best=Array.from({length:1+(240-length)/15},(_,i)=>i*15).sort((a,b)=>rank(a)-rank(b))[0]
  const air=api.el('div',{class:'air'},root)
  if(p.images?.[0])api.el('img',{src:p.images[0],alt:'',class:'hills',draggable:false},air)
  const clocks=api.el('div',{class:'clocks',role:'group','aria-label':'Local start times'},air)
  let city=Math.max(0,offices.findIndex(([name])=>name===p.city))
  let away=clock(offices[city][1]),now=initial
  const views=[0,1].map(i=>{
    const place=api.el('div',{class:'place'},clocks)
    const where=api.el('div',{class:'where'},place)
    const face=api.svg('svg',{viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':'1.55','stroke-linecap':'round','aria-hidden':true},where)
    api.svg('circle',{cx:16,cy:16,r:14},face)
    for(let n=0;n<12;n++)api.svg('path',{d:n%3?'M16 4v.25':'M16 4v1.4',transform:'rotate('+(n*30)+' 16 16)',opacity:n%3?.6:.95},face)
    const hour=api.svg('path',{d:'M16 16v-6','stroke-width':2.3},face)
    const minute=api.svg('path',{d:'M16 16V6.8'},face)
    if(i){
      const label=api.el('label',{},where)
      const name=api.el('span',{},label,offices[city][0])
      const more=api.svg('svg',{viewBox:'0 0 16 16','aria-hidden':true},label)
      api.svg('path',{d:'M3 6l5 5 5-5',fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'},more)
      const select=api.el('select',{'aria-label':'Second city'},label)
      offices.forEach(([text],k)=>api.el('option',{value:k},select,text))
      select.value=String(city)
      api.on(select,'change',()=>{
        city=Number(select.value)
        away=clock(offices[city][1])
        name.textContent=offices[city][0]
        display(now)
        root.dispatchEvent(new CustomEvent('select',{detail:{index:city,city:offices[city][0],time:away(base+now*60000).time},bubbles:true,composed:true}))
      })
    }else api.el('span',{},where,'London')
    const digits=api.el('div',{class:'digits'},place)
    const value=api.el('time',{},digits)
    const next=api.el('small',{},digits)
    return {hour,minute,value,next}
  })
  const paper=api.el('div',{class:'desk'},air)
  const brand=api.el('div',{class:'brand'},paper)
  const sun=api.svg('svg',{viewBox:'0 0 50 42','aria-hidden':true,fill:'currentColor'},brand)
  for(let n=-5;n<=5;n++)api.svg('path',{d:'M24 24 22.9 1h4.2L26 24Z',transform:'rotate('+(n*16)+' 25 25)'},sun)
  api.svg('path',{d:'M1 27h48l-4 4H5ZM9 34h32l-5 4H14Z'},sun)
  api.el('span',{},brand,brandName)
  const origin=api.el('span',{class:'origin'},paper,'London time')
  if(brandName!==meta.brand){
    brand.style.whiteSpace='nowrap'
    brand.style.width='max-content'
    function fitName(){
      brand.style.fontSize=''
      const limit=paper.clientWidth*.825-origin.offsetWidth
      const natural=brand.offsetWidth
      if(limit>0&&natural>limit){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(brand).fontSize)
        brand.style.fontSize=size*limit/natural+'px'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const box=api.el('div',{class:'calendar'},paper)
  const child=api.part('calendar-seam',box,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,startHour:first.h,
    date,people:p.people,event:p.event,minutes:length,offset:initial,calendars})
  function display(v){
    now=Math.round(v)
    const instant=base+now*60000
    const values=[home(instant),away(instant)]
    views.forEach(({hour,minute,value,next},i)=>{
      const {day,h,m,time}=values[i]
      hour.setAttribute('transform','rotate('+(h*30+m*.5)+' 16 16)')
      minute.setAttribute('transform','rotate('+(m*6)+' 16 16)')
      value.textContent=time
      next.textContent=day===first.day?'':'+1'
      value.setAttribute('aria-label',time+(day!==first.day?' next day':''))
    })
  }
  api.on(box,'select',e=>{
    if(Number.isFinite(e.detail?.minuteOfDay))display(e.detail.minuteOfDay-first.h*60)
  })
  for(const type of ['pointerdown','keydown'])api.on(box,type,api.stop)
  function seek(t){
    const u=Math.max(0,Math.min(1,(t-.09)/.73))
    child.seek(t)
    display(initial+(best-initial)*u*u*(3-2*u))
  }
  display(initial)
  return {seek,play(){api.tween(p.duration,seek)}}
}
