export const meta={
  id:'flyby-waterline',title:'Birds past the stack',kind:'layout',brand:'Flyby',role:'story',ratio:1.55,
  parts:['estuary-glass'],tags:['tide','bird count','coast','fieldwork','photography'],
  use:'Compare the number of birds crossing a sea stack in equal ten-minute watches with a model tide. Each little bird is one crossing. All observations are illustrative.',
  interaction:'Choose a flock to see its watch. Drag the waterline or use the arrow keys to visit other times. A dash means no watch was recorded.',
  defaults:{paper:'#162954',ink:'#f1f8db',accent:'#e1fd57',font:'Barlow Condensed, Impact, sans-serif',
    images:['@coast/1'],tide:'Sample tide',caption:'Past the stack in 10 min',unobserved:'No watch at this time',unit:'birds',
    levels:[1.6,1.1,.8,.7,1,1.4,1.9,2.4,2.6,2.5,2.2,1.8,1.3,.8,.5,.4,.7,1.1,1.7,2.1,2.5,2.7,2.6,2.3,1.9],
    watches:[[6,5],[8,11],[10,9],[12,7],[14,15],[16,12],[18,4]],selected:4,duration:7400}
}
export function mount(root,p,api){
  const {el,svg,on}=api
  const levels=(p.levels?.length>1?p.levels:meta.defaults.levels).slice(0,25).map(x=>Number(x)||0)
  const span=(levels.length-1)*60
  const safe=x=>Math.max(0,Math.min(span,Math.round(Number(x)*60)||0))
  const times=new Map()
  for(const entry of (p.watches?.length?p.watches:meta.defaults.watches).slice(0,8)){
    times.set(safe(entry?.[0]),Math.max(0,Math.min(999,Math.round(+entry?.[1])||0)))
  }
  const watches=Array.from(times,([minute,count])=>({minute,count})).sort((a,b)=>a.minute-b.minute)
  const size=watches.length
  const largest=Math.max(1,...watches.map(w=>w.count))
  const initial=Math.max(0,Math.min(size-1,Math.round(Number(p.selected)||0)))
  const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  api.css('.ocean{position:absolute;inset:0 0 25%}'+
    '.sightings{position:absolute;right:5%;top:2.625%;text-align:right;color:var(--ink);font-weight:400;font-size:min(19cqw,19.5cqh);line-height:1;letter-spacing:-.025em;pointer-events:none;max-width:44%;text-shadow:0 .03em .18em #0003}'+
    '.sightings b{font-weight:400;color:var(--accent)}.sightings small{font-size:.41em;letter-spacing:-.04em;margin-left:.23em}'+
    '.measure{display:block;font:500 min(2.16cqw,2.85cqh)/1.1 "DM Sans",Arial,sans-serif;letter-spacing:-.035em;margin:.42em .12em 0 0;text-wrap:balance;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}'+
    '.sightings[data-empty] b{color:inherit}.sightings[data-empty] small{display:none}'+
    '.record{position:absolute;inset:75.5% 3% 3%;display:flex;align-items:stretch;justify-content:center;gap:.45%;font-family:"DM Sans",Arial,sans-serif}'+
    '.record button{position:relative;cursor:pointer;flex:1 1 0;max-width:27%;min-width:0;padding:0 0 .4cqh;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;justify-content:end;align-items:center;font-size:min(2.1cqw,3.8cqh);line-height:1.07;font-weight:510;letter-spacing:-.06em;font-variant-numeric:tabular-nums;transition:color .15s ease}'+
    '.record button svg{display:block;position:absolute;bottom:30%;height:65%;width:92%;overflow:visible;transform-origin:50% 100%;transition:transform 300ms cubic-bezier(.15,.55,.3,1)}'+
    '.record button:hover svg,.record button:focus-visible svg{transform:translateY(-.74cqh)}'+
    '.record button[aria-pressed=true],.record button:hover{color:var(--accent)}'+
    '.record button[aria-pressed=true] span{text-decoration:underline;text-underline-offset:.24em;text-decoration-thickness:.09em}'+
    '.record button:focus-visible{outline-offset:0}'+
    '@container(aspect-ratio < 1){.ocean{bottom:29%}.sightings{top:4.26%;font-size:min(26cqw,17.75cqh)}.measure{font-size:4.1cqw;line-height:1.12}.record{inset:72% 2.7% 3%;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,minmax(0,1fr));gap:4% 1.5%}.record button{max-width:none;font-size:min(4.2cqw,2.6cqh)}.record button svg{width:93%;height:62%;bottom:32%}}'+
    '@container(aspect-ratio < .74){.sightings{font-size:23cqw}.measure{margin-top:1.15em}}'+
    '@container(aspect-ratio > 2.1){.record button{font-size:3.3cqh}.record button svg{width:66%}}')
  const box=el('div',{class:'ocean'},root)
  const tide=api.part('estuary-glass',box,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,
    label:p.tide,levels,initialHour:watches[initial].minute/60})
  const label=el('div',{class:'sightings'},root)
  const number=el('b',{},label)
  const noun=el('small',{},label,p.unit)
  const measure=el('span',{class:'measure'},label)
  const strip=el('div',{class:'record',role:'group','aria-label':'Ten-minute sample counts. Select a watch to compare its tide.'},root)
  // Each small formation grows upwards from the time of its watch.
  const columns=Math.max(1,Math.ceil(Math.sqrt(Math.min(64,largest)*.85)))
  const rows=Math.ceil(Math.min(64,largest)/columns)
  const buttons=watches.map(({minute,count},i)=>{
    const text=clock(minute)
    const button=el('button',{type:'button','aria-label':text+', '+count+' '+p.unit+' in ten minutes'},strip)
    const W=columns*32+12,H=rows*20+7
    const group=svg('svg',{viewBox:'0 0 '+W+' '+H,preserveAspectRatio:'xMidYMax meet','aria-hidden':true,fill:'currentColor'},button)
    if(count>64){
      svg('text',{x:W*.5,y:H*.9,'text-anchor':'middle','font-size':H*.8},group,count)
    }else if(!count){
      svg('circle',{cx:W*.5,cy:H-9,r:5,stroke:'currentColor','stroke-width':2,fill:'none'},group)
    }else{
      for(let j=0;j<count;j++){
        const row=Math.floor(j/columns),column=j%columns,across=Math.min(columns,count-row*columns)
        const x=W/2+(column-(across-1)*.5)*32+Math.sin(row*5+i)*4
        const y=H-row*20-10+Math.sin(j*31+i)*2
        svg('path',{d:j%3?'M-15 -6Q-5 -7 0 0Q6 -8 15 -7Q7 -4 1 5L-1 5Q-4 -1 -15 -6Z':'M-15 -2Q-8 -6 0 -1Q6 -7 15 -5Q6 -2 1 4L-1 4Q-4 -1 -15 -2Z',
          transform:'translate('+x+' '+y+') rotate('+(Math.sin(j*2.7+i)*16)+')'},group)
      }
    }
    el('span',{},button,text)
    on(button,'click',()=>go(i))
    on(button,'keydown',e=>{
      const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:size-1}[e.key]
      if(to==null)return
      e.preventDefault()
      const k=(to+size)%size
      buttons[k].focus()
      go(k)
    })
    return button
  })
  function arrange(w,h){
    const tall=w<h
    if(!tall){strip.style.gridTemplateColumns='';strip.style.gridTemplateRows='';return}
    const cols=size>4?Math.ceil(size/2):Math.min(4,size)
    strip.style.gridTemplateColumns='repeat('+2*cols+',minmax(0,1fr))'
    strip.style.gridTemplateRows=size>4?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)'
    buttons.forEach((b,i)=>{b.style.gridColumn=(1+2*(i%cols)+(i>=cols?cols*2-size:0))+' / span 2'})
  }
  api.resize(arrange)
  let minute=watches[initial].minute,current=-2
  function report(at){
    minute=Math.round(at)
    const i=watches.findIndex(r=>minute>=r.minute&&minute<r.minute+10)
    if(i===current)return
    current=i
    label.toggleAttribute('data-empty',i<0)
    number.textContent=i<0?'—':watches[i].count
    noun.textContent=i>=0&&watches[i].count===1&&p.unit==='birds'?'bird':p.unit
    measure.textContent=i<0?p.unobserved:p.caption
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  }
  const render=m=>{tide.seek(m/span);report(m)}
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function go(i){
    const from=minute,to=watches[i].minute
    api.tween(Math.min(860,260+Math.abs(to-from)),t=>render(from+(to-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,minute:to,count:watches[i].count},bubbles:true,composed:true}))
  }
  on(box,'select',e=>{
    if(!Number.isFinite(e.detail?.minute))return
    api.stop()
    report(e.detail.minute)
  })
  on(box,'keydown',()=>api.stop(),true)
  let dragging=false
  function sync(e){
    const rect=box.getBoundingClientRect()
    report(span*Math.max(0,Math.min(1,((e.clientX-rect.left)/Math.max(1,rect.width)-.08)/.84)))
  }
  on(box,'pointerdown',e=>{if(e.isPrimary&&e.button===0){api.stop();dragging=true;sync(e)}},true)
  on(box,'pointermove',e=>{if(dragging&&e.isPrimary)sync(e)},true)
  on(box,'lostpointercapture',()=>{dragging=false},true)
  function seek(t){
    const u=t*(size-1),k=Math.floor(u),a=watches[k].minute,b=watches[Math.ceil(u)].minute
    render(a+(b-a)*ease(Math.max(0,Math.min(1,(u-k-.46)/.54))))
  }
  report(minute)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
