export const meta={
  id:'eccentric-triad',title:'Eccentric triad',kind:'component',ratio:1.42,
  tags:['hue rotation','op art','identity','palette'],
  use:'Rotate three linked HSL colours through a kinetic mark. The centre carries the resulting sRGB hex values.',
  interaction:'Turn the outer discs, then pull inward to narrow the hue spacing. Left and right change hue. Up and down change spacing. Escape restores the original palette.',
  defaults:{paper:'#f4f3ed',ink:'#101014',accent:'#5142ee',font:'Space Mono, Consolas, monospace',spread:119,duration:3900}
}
export function mount(root,p,api){
  api.css(`
    .motor{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-5px}
    .motor:active{cursor:grabbing}.motor:focus-visible{outline:3px solid var(--ink)}
    .motor svg{display:block;width:100%;height:100%;position:absolute;inset:0;pointer-events:none}
    .values{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;flex-direction:column;justify-content:center;align-items:center;width:34cqmin;aspect-ratio:1;border-radius:50%;background:var(--ink);color:var(--paper);font:400 3.08cqmin/1.53 var(--font);letter-spacing:-.036em}
    .readout{display:flex;align-items:center;gap:.55em;white-space:nowrap;user-select:all;cursor:text}
    .readout::before{content:'';display:block;width:.81em;height:.81em;transform:skew(-22deg);background:var(--tone)}
    .values:focus-visible{outline:2px solid var(--accent)}
    @container(max-aspect-ratio:1){.motor{touch-action:pan-y}}
  `)
  const plate=api.el('div',{class:'motor',role:'slider',tabindex:0,'aria-label':'Hue. Up and down adjust the separation.','aria-valuemin':0,'aria-valuemax':359},root)
  const art=api.svg('svg',{'aria-hidden':true},plate)
  const list=api.el('div',{class:'values'},root)
  const codes=Array.from({length:3},()=>api.el('span',{class:'readout'},list))
  const wheel=api.svg('g',{},art)
  const discs=Array.from({length:27},(_,i)=>api.svg('ellipse',{stroke:'var(--paper)','stroke-width':i%3===0?2.45:.62},wheel))
  const ctx=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
  ctx.fillStyle=p.accent;ctx.fillRect(0,0,1,1)
  const [r,g,b]=Array.from(ctx.getImageData(0,0,1,1).data,v=>v/255)
  const high=Math.max(r,g,b),low=Math.min(r,g,b),chroma=high-low
  const wrap=h=>(h%360+360)%360
  const hue=chroma===0?0:wrap(60*(r===high?(g-b)/chroma:g===high?2+(b-r)/chroma:4+(r-g)/chroma))
  const clamp=x=>Math.max(14,Math.min(166,x))
  const space=clamp(Number(p.spread)||119)
  const light=(high+low)*.5
  const amp=chroma*.5
  function tint(degree){
    const channel=n=>{
      const k=(n+degree/30)%12
      const x=light-amp*Math.max(-1,Math.min(k-3,9-k,1))
      return Math.round(255*Math.max(0,Math.min(1,x))).toString(16).padStart(2,'0')
    }
    return ('#'+channel(0)+channel(8)+channel(4)).toUpperCase()
  }
  let angle=hue,interval=space,grab,outer=840,tones=[]
  function turn(a,s){
    angle=wrap(a);interval=clamp(s)
    tones=[angle,angle+interval,angle-interval].map(v=>tint(wrap(v)))
    for(let i=0;i<3;i++){
      codes[i].textContent=tones[i]
      codes[i].style.setProperty('--tone',tones[i])
    }
    wheel.setAttribute('transform','rotate('+(angle-hue-34)+')')
    discs.forEach((ellipse,i)=>{
      const q=i/(discs.length-1)
      const theta=(interval+75)*q
      const radius=217+(outer-217)*(1-q)**1.39
      const eccentricity=.49+.29*q
      ellipse.setAttribute('fill',tones[i%3])
      ellipse.setAttribute('rx',radius)
      ellipse.setAttribute('ry',Math.max(173,radius*eccentricity))
      ellipse.setAttribute('cx',.125*radius*(1-q))
      ellipse.setAttribute('transform','rotate('+theta+')')
    })
    plate.setAttribute('aria-valuenow',Math.floor(angle))
    plate.setAttribute('aria-valuetext','Hue '+Math.floor(angle)+' degrees, separation '+Math.round(interval)+' degrees, '+tones.join(', '))
  }
  api.resize((w,h)=>{
    const min=Math.max(1,Math.min(w,h))
    const x=500*w/min,y=500*h/min
    art.setAttribute('viewBox',[-x,-y,x*2,y*2].join(' '))
    outer=Math.max(736,Math.max(x,y)*1.12)
    turn(angle,interval)
  })
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.floor(angle),colors:tones.slice(),spread:Math.round(interval)},bubbles:true,composed:true}))
  }
  function polar(e){
    const rect=plate.getBoundingClientRect()
    const x=e.clientX-rect.left-rect.width*.5,y=e.clientY-rect.top-rect.height*.5
    return {a:Math.atan2(y,x)*180/Math.PI,r:Math.hypot(x,y)/Math.max(1,Math.min(rect.width,rect.height))}
  }
  api.on(plate,'pointerdown',e=>{
    if(e.button||grab)return
    api.stop();grab={id:e.pointerId,start:polar(e),a:angle,s:interval,moved:false}
    plate.setPointerCapture(e.pointerId)
  })
  api.on(plate,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const {a,r}=polar(e)
    const delta=wrap(a-grab.start.a+180)-180,diff=r-grab.start.r
    if(Math.abs(delta)>1||Math.abs(diff)>.009)grab.moved=true
    if(grab.moved)turn(r>.09?grab.a+delta:angle,grab.s+300*diff)
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(plate,name,e=>{
    if(grab?.id!==e.pointerId)return
    const {a,s,start,moved}=grab
    grab=null
    if(name!=='pointerup')turn(a,s)
    else if(moved)commit()
    else{
      const delta=wrap(start.a+90-a+180)-180
      api.tween(500,t=>{turn(a+delta*(1-(1-t)**3),s);if(t===1)commit()})
    }
  })
  api.on(plate,'keydown',e=>{
    const d=e.shiftKey?1:6
    const state={ArrowRight:[angle+d,interval],ArrowLeft:[angle-d,interval],ArrowUp:[angle,interval+d],ArrowDown:[angle,interval-d],Home:[0,interval],End:[359,interval],Escape:[hue,space]}[e.key]
    if(!state)return
    e.preventDefault();api.stop();turn(...state);commit()
  })
  function seek(t){
    const q=.5-.5*Math.cos(t*Math.PI)
    turn(hue+166*q,space*(1-q)+94*q-57*Math.sin(t*Math.PI)**2)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
