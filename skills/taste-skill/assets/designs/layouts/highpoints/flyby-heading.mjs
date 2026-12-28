export const meta={
  id:'flyby-heading',title:'Flying due north',kind:'layout',brand:'Flyby',role:'feature',ratio:1.55,
  parts:['crosswind-cloth','windbound-tern'],tags:['seabirds','wind','observation','flight','illustration'],
  use:'Explore why a bird passing a lookout can face northwest and still travel north. The windsock and tern use the same sample crosswind.',
  interaction:'Pull the wind through the day, choose a time below the sock or use the arrow keys. The bird turns into the wind to stay on course.',
  defaults:{paper:'#a8d7e8',ink:'#162954',accent:'#d04122',sun:'#e1fd57',wing:'#fffef2',
    font:'Barlow Condensed, Impact, sans-serif',title:'Due north',label:'Sample crosswind',direction:'Wind direction',airspeed:45,
    readings:[['06:00',5],['08:00',8],['10:00',13],['12:00',18],['14:00',23],['16:00',15],['18:00',7]],selected:4,duration:6700}
}

export function mount(root,p,api){
  const {el,svg,on}=api
  const speed=Math.max(2,Math.min(400,Math.round(Number(p.airspeed)||45)))
  const limit=Math.floor(speed*.87),peak=.79*limit
  const readings=(p.readings?.length?p.readings:meta.defaults.readings).slice(0,8).map(pair=>[String(pair?.[0]??''),Math.max(0,Math.round((Number(pair?.[1])||0)*10)/10)])
  const end=readings.length-1
  const bound=x=>Math.max(0,Math.min(end,x))
  const initial=bound(Math.round(Number(p.selected)||0))
  const words=String(p.title||meta.defaults.title).trim().toUpperCase().split(/\s+/)
  api.css('.sky{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-6px;overflow:hidden}'+
    '.sky>*{position:absolute;pointer-events:none}'+
    '.sun{width:min(43cqw,65cqh);aspect-ratio:1;border-radius:100%;left:69.5%;top:41.7%;transform:translate(-50%,-50%);background:var(--sun)}'+
    '.tern{width:min(61%,116cqh);height:96%;top:2%;left:69.5%;transform:translateX(-50%);mask-image:linear-gradient(90deg,transparent,#000 10%)}'+
    '.outside{display:none;left:69.5%;top:41.7%;transform:translate(-50%,-50%);width:35%;font-size:min(3.2cqw,5.6cqh);font-weight:620;letter-spacing:-.03em;line-height:1;text-align:center;text-wrap:balance}.sky[data-outside] .outside{display:block}.sky[data-outside] .tern{visibility:hidden}'+
    '.sock{width:42%;height:49%;bottom:3.6%;left:.5%}'+
    '.sock,.tern{container-type:size}.stream,.cloth{width:100%;height:100%}'+
    /* Both instruments supply a speed. Keep the arrow, and print one shared
       measurement beside the sock with enough space for a fractional reading. */
    '.stream{clip-path:polygon(0 0,100% 0,100% 86.7%,51% 86.7%,51% 100%,0 100%)}'+
    '.direction{position:absolute;left:73.4%;top:87.9%;transform:translateX(-50%);white-space:nowrap;max-width:49%;overflow:hidden;text-overflow:ellipsis;font:600 max(11px,min(3.7cqw,3.8cqh))/1.12 var(--font);color:var(--accent);letter-spacing:.015em}'+
    '.cloth{clip-path:polygon(0 0,100% 0,100% 55%,49% 55%,49% 82.4%,100% 82.4%,100% 100%,0 100%)}'+
    '.reading{position:absolute;right:6%;bottom:19.8%;text-align:right;font-size:min(15.8cqw,21cqh);font-weight:600;line-height:.96;letter-spacing:0;font-variant-numeric:tabular-nums;white-space:nowrap}'+
    '.reading b{font-weight:inherit}.reading small{font-size:.41em;letter-spacing:.01em;margin-left:.23em}.reading span{display:block;font:550 max(11px,min(3.5cqw,4.7cqh))/1.08 "DM Sans",Arial,sans-serif;margin-top:.25em;letter-spacing:-.01em;max-width:50cqw;overflow:hidden;text-overflow:ellipsis}'+
    '.title{width:min(34%,61cqh);height:37%;left:4.7%;top:5.7%;color:var(--ink);overflow:visible}'+
    '.title text,.short text{font-family:var(--font);font-weight:800;fill:currentColor;letter-spacing:-.016em}'+
    '.short{display:none}'+
    '.velocity{top:43.1%;left:5.25%;font:550 min(1.7cqw,3cqh)/1.15 "DM Sans",Arial,sans-serif;letter-spacing:-.014em;color:var(--ink);width:35%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.sky:focus-visible .sock{outline:2px solid currentColor;outline-offset:-.3cqw}'+
    '@container(aspect-ratio < 1){.title{display:none}.short{display:block;width:91%;left:4.5%;top:3.7%;height:8.6%;overflow:visible}.velocity{left:5%;width:90%;text-align:center;top:14.5%;font-size:min(4.4cqw,2.7cqh)}.tern{left:50%;top:18%;height:49%;width:min(100%,58cqh);mask-image:none}.outside{left:50%;top:38.3%;font-size:min(6cqw,4cqh);width:48%}.sun{left:50%;top:38.3%;width:min(75cqw,31.7cqh)}.sock{width:min(97%,57cqh);left:50%;transform:translateX(-50%);bottom:1.8%;height:30.3%}}'+
    '@container(aspect-ratio < .45){.sock{height:27%;bottom:4%}.tern{top:18%;height:49%}}')
  root.style.setProperty('--sun',p.sun)
  const field=el('div',{class:'sky',role:'slider',tabindex:0,'aria-label':'Sample watches. Change the crosswind for a tern flying north.',
    'aria-valuemin':1,'aria-valuemax':end+1},root)
  el('div',{class:'sun','aria-hidden':true},field)
  const compass=el('div',{class:'tern',inert:'','aria-hidden':true},field)
  const birdHost=el('div',{class:'stream'},compass)
  const direction=el('div',{class:'direction'},compass,p.direction)
  const instrument=el('div',{class:'sock',inert:'','aria-hidden':true},field)
  const windHost=el('div',{class:'cloth'},instrument)
  const reading=el('div',{class:'reading'},instrument)
  const amount=el('b',{},reading)
  el('small',{},reading,'km/h')
  el('span',{},reading,p.label)
  el('div',{class:'outside','aria-hidden':true},field,'Flight model limit '+limit+' km/h crosswind')
  const poster=svg('svg',{class:'title',viewBox:'0 0 310 233',preserveAspectRatio:'none','aria-hidden':true},field)
  const one=svg('svg',{class:'short',viewBox:'0 0 587 118',preserveAspectRatio:'none','aria-hidden':true},field)
  function word(host,text,x,y,w){
    svg('text',{x,y,textLength:w,lengthAdjust:'spacingAndGlyphs','font-size':155},host,text)
  }
  function north(host,x,y){
    svg('path',{d:'M50 0L100 105L50 81L0 105Z',transform:'translate('+x+' '+y+')',fill:'currentColor'},host)
    svg('path',{d:'M50 0L50 81L0 105Z',transform:'translate('+x+' '+y+')',fill:p.accent},host)
  }
  if(words.length>1){
    word(poster,words[0],0,108,193)
    north(poster,209,3)
    word(poster,words.slice(1).join(' '),0,222,308)
  }else{
    word(poster,words[0],0,170,308)
  }
  word(one,words.join(' '),0,109,470)
  north(one,485,3)
  el('div',{class:'velocity','aria-hidden':true},field,'Tern airspeed '+speed+' km/h')
  const sock=api.part('crosswind-cloth',windHost,{paper:'transparent',ink:p.ink,accent:p.accent,cloth:p.wing,unit:'',font:'Barlow Condensed, Impact, sans-serif',
    label:'',readings,initial})
  const tern=api.part('windbound-tern',birdHost,{paper:'transparent',ink:p.ink,accent:p.accent,wing:p.wing,font:p.font,
    airspeed:speed,crosswind:readings[initial][1]})
  let current=initial,grab=null,last=-1,upper=null
  function pose(x){
    current=bound(x)
    const i=Math.floor(current),f=current-i
    const v=readings[i][1]*(1-f)+readings[Math.ceil(current)][1]*f
    const display=String(+v.toFixed(1))
    amount.textContent=display
    reading.style.fontSize=display.length>4?'min(11.5cqw,17cqh)':''
    direction.textContent=Math.round(v)?p.direction:'Calm'
    sock.seek(current/(end||1))
    // Invert the tern's cosine sweep so the plotted speed agrees with the cloth.
    // The full instrument accepts a slightly larger range than its playback sweep.
    // Keep outlying measurements visible without claiming an unsupported heading.
    field.toggleAttribute('data-outside',v>limit)
    if(v<=peak){
      upper=null
      tern.seek(Math.acos(-Math.min(1,v/peak))/Math.PI)
    }else if(v<=limit&&upper!==Math.round(v)){
      upper=Math.round(v)
      tern.update({crosswind:upper})
    }
    const index=Math.round(current)
    if(last!==index){
      last=index
      const [when,wind]=readings[index]
      const heading=wind<=limit?(360-Math.round(Math.asin(Math.round(wind)/speed)*180/Math.PI))%360:null
      const course=heading===null?'Beyond the flight model limit of '+limit+' km/h.':'Heading '+heading+' degrees for a northbound track.'
      field.setAttribute('aria-valuenow',index+1)
      field.setAttribute('aria-valuetext',when+', '+wind+' km/h eastward. Airspeed '+speed+' km/h. '+course)
    }
  }
  function settle(to){
    const from=current,index=Math.round(bound(to))
    api.tween(360,t=>pose(from+(index-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index,wind:readings[index][1]},bubbles:true,composed:true}))
  }
  function at(e){
    if(!grab)return current
    return grab.direct?bound(((e.clientX-grab.left)/grab.width)*(end+1)-.5):bound(grab.at+(e.clientX-grab.x)*end/Math.max(1,field.clientWidth*.68))
  }
  on(field,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    field.setPointerCapture(e.pointerId)
    const r=windHost.getBoundingClientRect()
    const margin=r.width<r.height?.02:.05
    grab={x:e.clientX,at:current,direct:e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom,
      left:r.left+margin*r.width,width:Math.max(1,(1-2*margin)*r.width)}
    if(grab.direct)pose(at(e))
  })
  on(field,'pointermove',e=>{if(grab&&field.hasPointerCapture(e.pointerId))pose(at(e))})
  on(field,'pointerup',e=>{
    if(!grab||!field.hasPointerCapture(e.pointerId))return
    const to=!grab.direct&&Math.abs(grab.x-e.clientX)<4?(Math.round(current)+1)%(end+1):at(e)
    grab=null
    settle(to)
  })
  on(field,'lostpointercapture',()=>{if(grab){grab=null;settle(current)}})
  on(field,'keydown',e=>{
    const i=Math.round(current)
    const next={ArrowDown:i-1,ArrowLeft:i-1,ArrowUp:i+1,ArrowRight:i+1,Home:0,End:end,' ':(i+1)%(end+1)}[e.key]
    if(typeof next==='number'){e.preventDefault();settle(next)}
  })
  function seek(t){pose(end*(.5-.5*Math.cos(t*Math.PI)))}
  pose(initial)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
