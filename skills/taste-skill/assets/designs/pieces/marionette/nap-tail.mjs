export const meta={
  id:'nap-tail',title:'Nap tail',kind:'component',ratio:1.6,
  tags:['countdown','cat','time','illustration'],
  use:'Set and run a quiet countdown inside a curled studio cat. The tail unwinds with the minutes remaining.',
  interaction:'Pull the tail sideways or use Left and Right on the clock to set minutes. Start or pause with Space and use Reset to restore the selected duration.',
  defaults:{paper:'#231924',ink:'#fde6ed',accent:'#e79864',font:'DM Sans, Arial, sans-serif',minutes:25,actions:['Start','Pause','Reset','Resume'],duration:1900}
}
export function mount(root,p,api){
  api.css(`
  .nap{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:2.9cqh;padding:4cqh 0 6cqh;align-content:center;user-select:none}
  .nap svg{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
  .nap svg:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
  .nap nav{display:flex;align-items:center;justify-content:center;gap:min(9cqw,14cqh)}
  .nap button{border:0;background:none;color:var(--ink);font:500 min(3.2cqw,5.1cqh)/1 var(--font);letter-spacing:-.05em;cursor:pointer;padding:0 0 .22em;display:inline-flex;align-items:center;gap:.45em;overflow-wrap:anywhere;max-width:39%}
  .nap button:first-child::before{content:'';border-block:.31em solid transparent;border-left:.48em solid var(--accent)}
  .nap button[data-active=true]::before{height:.63em;width:.22em;border-block:0;border-left:.15em solid var(--accent);border-right:.15em solid var(--accent)}
  .nap button+button{opacity:.79}
  @container(max-aspect-ratio:1/1){
    .nap{padding:10cqh 0 13cqh}.nap nav{gap:16cqw}
    .nap button{font-size:min(7cqw,5.5cqh)}
  }
  `)
  const shell=api.el('div',{class:'nap'},root)
  const svg=api.svg('svg',{viewBox:'0 0 820 505',role:'slider',tabindex:0,'aria-label':'Countdown in minutes','aria-valuemin':1,'aria-valuemax':60},shell)
  const nav=api.el('nav',{'aria-label':'Countdown'},shell)
  const controls=[0,1,2,3].map(i=>p.actions?.[i]||meta.defaults.actions[i])
  const action=api.el('button',{type:'button'},nav,controls[0])
  const reset=api.el('button',{type:'button'},nav,controls[2])
  const bg='var(--paper)',white='var(--ink)',amber='var(--accent)'
  const path=(n,d,fill=white,stroke='none',w=1)=>api.svg('path',{d,fill,stroke,'stroke-width':w,'stroke-linecap':'round'},n)
  const group=n=>api.svg('g',{},n)
  const set=(n,t)=>n.setAttribute('transform',t)
  const torso=group(svg)
  path(torso,'M239 185C294 41 456 -14 604 55C782 139 768 393 555 418L388 436L266 399C543 409 633 371 619 265C604 155 381 137 239 223Z')
  path(torso,'M424 49Q452 28 486 35L454 115Z M487 32L534 36L505 103Z M545 40L593 54L550 116Z M626 72L667 108L594 149Z',amber)
  path(torso,'M531 120Q689 160 659 287Q675 179 531 120Z',bg)
  path(torso,'M633 331C632 203 738 214 715 325Q710 362 656 374Q610 367 633 331Z',white,bg,6)
  path(torso,'M652 370Q649 353 671 346M677 367Q671 353 693 338','none',bg,4)
  const head=group(svg)
  path(head,'M116 71L188 114Q243 94 283 102L344 34L350 163C383 230 333 313 242 314Q107 311 111 210Z',white,bg,6)
  path(head,'M132 100L169 129L126 168Z M331 65L300 111L337 137Z M192 116L213 168L222 105L241 156L260 104Z',amber)
  const eyes=[],pupils=[]
  for(let i=0;i<2;i++){
    const half=group(head)
    if(i)set(half,'translate(464 0) scale(-1 1)')
    eyes.push(path(half,'','none',bg,7))
    path(half,'M231 246 Q210 274 184 249','none',bg,5)
    pupils.push(api.svg('circle',{cx:168,cy:187,r:6,fill:bg},half))
    path(half,i?'M162 239L105 221 M159 251L101 262 M168 260L116 289':'M162 239L68 221 M159 251L60 267 M168 260L88 297','none',amber,4)
    for(let j=0;j<3;j++)api.svg('circle',{cx:182+13*j,cy:231+(j%2)*6,r:2.4,fill:bg},half)
  }
  path(head,'M213 228Q232 219 251 228L232 250Z',bg)
  const pad=group(svg)
  path(pad,'M144 285Q188 310 255 290C342 260 360 364 275 365L143 360Q85 345 144 285Z',white,bg,7)
  path(pad,'M299 350Q304 331 286 320M276 362Q279 337 267 331','none',bg,5)
  const tail=path(svg,'M626 345C501 450 203 342 133 390C63 438 168 479 291 461C384 465 468 450 574 465','none',white,46)
  tail.setAttribute('pathLength','1')
  const tip=path(svg,tail.getAttribute('d'),'none',amber,47)
  tip.setAttribute('pathLength','1')
  const clock=api.svg('text',{x:486,y:302,'text-anchor':'middle','font-size':92,'font-weight':500,'letter-spacing':'-.065em',fill:white,textLength:203,lengthAdjust:'spacingAndGlyphs',style:'font-variant-numeric:tabular-nums'},svg)
  const limit=n=>Math.min(60,Math.max(1,Math.round(n)))
  let total=limit(Number(p.minutes)||25),left=total*60,running=false,deadline=0,dispose=null,drag=null,stamped=total
  function pose(seconds,stretch=0){
    left=Math.min(total*60,Math.max(0,seconds))
    const remain=Math.ceil(left)
    const length=.42+.56*left/3600
    tail.setAttribute('stroke-dasharray',length+' 2')
    tip.setAttribute('stroke-dasharray','.1 2')
    tip.setAttribute('stroke-dashoffset',.1-length)
    const open=left===0?1:Math.abs(stretch)*.7
    set(head,'rotate('+(-8+stretch*7+open*6)+' 214 204) translate(0 '+(-14*open)+')')
    set(pad,'translate('+(-13*stretch)+' 0)')
    set(torso,'translate(0 '+(6*stretch)+')')
    for(const eye of eyes)eye.setAttribute('d','M139 194 Q164 '+(221-open*56)+' 198 193 Q164 '+(221-open*13)+' 139 194Z')
    for(const pupil of pupils)pupil.setAttribute('opacity',Math.max(0,2.4*open-1))
    clock.textContent=String(Math.floor(remain/60)).padStart(2,'0')+':'+String(remain%60).padStart(2,'0')
    svg.setAttribute('aria-valuenow',total)
    svg.setAttribute('aria-valuetext',clock.textContent+' remaining')
    action.textContent=running?controls[1]:left>0&&left<total*60?controls[3]:controls[0]
    action.setAttribute('data-active',String(running))
  }
  function stop(){
    dispose?.();dispose=null;running=false
  }
  function toggle(){
    api.stop()
    if(running){
      stop();pose((deadline-Date.now())/1000);return
    }
    if(!left)left=total*60
    deadline=Date.now()+left*1000
    running=true;pose(left)
    dispose=api.frame(()=>{
      const now=Math.max(0,(deadline-Date.now())/1000)
      if(!now){stop();pose(0)}
      else if(Math.ceil(now)!==Math.ceil(left))pose(now)
    })
  }
  function announce(){
    if(stamped===total)return
    stamped=total
    root.dispatchEvent(new CustomEvent('select',{detail:{index:total-1,minutes:total},bubbles:true,composed:true}))
  }
  function choose(n){
    stop();api.stop()
    total=limit(n);pose(total*60)
  }
  api.on(action,'click',toggle)
  api.on(reset,'click',()=>choose(total))
  api.on(svg,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle();return}
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1,PageDown:-5,PageUp:5,Home:-60,End:60}[e.key]
    if(d){e.preventDefault();choose(total+d);announce()}
  })
  api.on(svg,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    drag={id:e.pointerId,x:e.clientX,minutes:total,moved:false};svg.setPointerCapture(e.pointerId)
  })
  api.on(svg,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>5)drag.moved=true
    if(drag.moved)choose(drag.minutes+dx*90/Math.max(1,svg.clientWidth))
  })
  api.on(svg,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved)toggle()
    else announce()
    drag=null
  })
  api.on(svg,'pointercancel',()=>{if(drag?.moved)choose(drag.minutes);drag=null})
  const start=total
  function seek(t){
    stop();stamped=total=limit(start+(start<40?54-start:12-start)*t)
    pose(total*60,Math.sin(t*Math.PI))
  }
  seek(0)
  return{seek,play(){stop();api.tween(p.duration,t=>seek(t*t*(3-2*t)))},destroy:stop}
}
