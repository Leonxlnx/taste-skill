export const meta={
  id:'split-hare',title:'Split hare',kind:'component',ratio:1.88,
  tags:['athletics','pace','calculator','insignia'],
  use:'Estimate a finish time from a runner’s pace. The club hare stretches into a full sprint as the pace quickens.',
  interaction:'Scrub across the track, or use the arrow keys to change pace in five-second increments. Home and End take the extremes.',
  defaults:{paper:'#073a32',ink:'#faffed',accent:'#dcff50',font:'Barlow Condensed, Impact, sans-serif',distance:10,unit:'/km',duration:1800}
}
export function mount(root,p,api){
  api.css(`
  .course{position:absolute;inset:0;touch-action:pan-y;cursor:ew-resize;user-select:none;outline-offset:-5px}
  .course svg{display:block;width:100%;height:100%;overflow:visible}
  .course:focus-visible{outline:2px solid var(--accent)}
  `)
  const dist=Math.min(1000,Math.max(.1,Number(p.distance)||10))
  const track=api.el('div',{class:'course',tabindex:0,role:'slider','aria-label':'Running speed','aria-valuemin':0,'aria-valuemax':54},root)
  const svg=api.svg('svg',{'aria-hidden':'true'},track),ink='var(--ink)',acid='var(--accent)',bg='var(--paper)'
  const g=parent=>api.svg('g',{},parent),set=(n,s)=>n.setAttribute('transform',s)
  const mark=g(svg),trail=g(mark),back=g(mark),rear=g(mark),front=g(mark),rib=g(mark),head=g(mark)
  const cut=(n,d,fill=ink)=>api.svg('path',{d,fill},n)
  for(let i=0;i<4;i++){
    const x=14-i*49,y=120+i*25
    cut(trail,'M'+(x-620)+' '+(y+11)+' L'+(x+405)+' '+(y-3)+' l-19 18Z',acid)
  }
  cut(back,'M335 136 L217 204 L108 212 L62 246 L220 235 Q330 214 418 184Z',acid)
  cut(back,'M585 152 Q676 167 729 207 L787 215 L843 243 L733 237 L555 203Z',acid)
  cut(rear,'M441 148 C414 247 293 249 239 223 L129 269 L54 273 L93 250 L116 249 L229 177 L333 109Z')
  cut(rear,'M238 190L150 247L237 211 Q283 227 332 209 Q274 218 238 190Z',bg)
  cut(front,'M546 159 Q600 195 667 209 L806 185 Q857 176 921 198 L852 207 L810 204 L669 249 L520 231Z')
  cut(front,'M604 211 L667 222 L789 203 L667 238Z',bg)
  cut(rib,'M261 123 Q195 115 189 68 Q228 94 280 86 C415 -40 549 117 659 106 L697 167 C593 265 530 222 435 201 Q393 185 330 211 L340 190 Q250 193 225 173Z')
  cut(rib,'M209 152 Q369 -4 509 106 Q365 44 266 153Z',acid)
  cut(rib,'M225 172 Q324 73 408 91 C330 94 286 177 234 183Z M376 190 Q441 153 505 194 Q444 136 376 190Z M561 202 L647 147 Q630 181 561 202Z',bg)
  const ears=g(head)
  cut(ears,'M740 113 Q677 74 573 59 L409 -2 Q549 -1 627 46Z')
  cut(ears,'M738 112 Q633 111 495 36 Q628 37 719 85Z',acid)
  cut(ears,'M694 95L560 56L653 76Z',bg)
  cut(head,'M596 137 Q653 130 691 92 C722 62 784 87 802 121 L851 149 Q843 173 784 170 L700 168 Q636 217 570 197Z')
  cut(head,'M738 115 L792 129 Q756 146 738 115Z M825 140 L856 146 L845 158Z M765 158 L845 155 L833 162Z',bg)
  cut(head,'M759 123 L772 127 L763 131Z',acid)
  const rail=g(svg)
  for(let i=0;i<=54;i++){
    const x=i*16,h=i%6===0?22:i%3===0?15:9
    api.svg('path',{d:'M'+x+' 0v'+h,stroke:ink,'stroke-width':i%6?1.5:2,opacity:i%6?.6:1},rail)
  }
  const done=api.svg('path',{stroke:acid,'stroke-width':4},rail)
  const pin=cut(rail,'M-4 -5H9L2 36H-11Z',acid)
  const left=g(svg),right=g(svg)
  const write=(n,x,y,size,fill,txt,anchor='start')=>api.svg('text',{x,y,fill,'font-size':size,'font-weight':700,'letter-spacing':'-.04em','text-anchor':anchor,style:'font-variant-numeric:tabular-nums'},n,txt)
  const split=write(left,0,0,84,ink,'')
  split.setAttribute('textLength',172)
  split.setAttribute('lengthAdjust','spacingAndGlyphs')
  write(left,187,-2,31,acid,String(p.unit).slice(0,10))
  const clock=write(right,0,0,84,acid,'','end')
  const race=write(right,0,-2,31,ink,dist+' km','end')
  let span=864,from=48,totalWidth=960,idx=21,drag=null,announced=21
  api.resize((w,h)=>{
    const tall=w/h<1.17
    totalWidth=tall?595:960
    const H=tall?710:510
    svg.setAttribute('viewBox','0 0 '+totalWidth+' '+H)
    set(mark,tall?'translate(-7 104) scale(.645)':'translate(6 80) scale(1 .73)')
    set(rail,tall?'translate(51 336) scale(.57 1)':'translate(48 353)')
    set(left,tall?'translate(49 480) scale(1.16)':'translate(46 471)')
    set(right,tall?'translate(547 610) scale(1.16)':'translate(914 471)')
    from=tall?51:48
    span=tall?492.48:864
  })
  const pad=x=>String(x).padStart(2,'0'),mins=x=>pad(Math.floor(x/60))+':'+pad(x%60)
  function pose(i){
    idx=Math.max(0,Math.min(54,i))
    const speed=idx/54,step=Math.round(idx),pulse=Math.sin(speed*Math.PI*4),spread=1-speed
    set(head,'translate('+(-55*spread)+' '+(-30*spread)+') rotate('+(-12*spread)+' 700 151)')
    set(ears,'rotate('+(16*spread-3*pulse)+' 718 106)')
    set(rear,'rotate('+(-18*spread-4*pulse)+' 361 169)')
    set(front,'rotate('+(18*spread-4*pulse)+' 556 199)')
    set(rib,'translate(0 '+(-12*spread)+') scale(1 '+(1+.12*spread)+')')
    set(back,'translate('+(-13*pulse)+' '+(-15*spread)+')')
    set(trail,'translate('+(-120*spread)+' 0)')
    done.setAttribute('d','M0 0H'+idx*16)
    set(pin,'translate('+idx*16+' 0)')
    const secs=450-5*step,finish=Math.round(dist*secs)
    split.textContent=mins(secs)
    const result=(finish>=3600?Math.floor(finish/3600)+':':'')+mins(finish%3600)
    clock.textContent=result
    clock.setAttribute('font-size',Math.min(84,708/result.length))
    const length=Math.min(298,35*result.length)
    clock.setAttribute('textLength',length)
    clock.setAttribute('lengthAdjust','spacingAndGlyphs')
    race.setAttribute('x',-length-16)
    track.setAttribute('aria-valuenow',step)
    track.setAttribute('aria-valuetext',mins(secs)+' per kilometre, '+dist+' kilometres in '+result)
  }
  function select(step){
    step=Math.max(0,Math.min(54,Math.round(step)))
    const start=idx
    if(step!==announced){
      announced=step
      root.dispatchEvent(new CustomEvent('select',{detail:{index:step,secondsPerKilometre:450-5*step},bubbles:true,composed:true}))
    }
    api.tween(p.duration*.25,t=>pose(start+(step-start)*(1-(1-t)**3)))
  }
  function locate(e){
    const box=svg.getBoundingClientRect(),width=Math.min(box.width,box.height*totalWidth/(totalWidth===960?510:710))
    return ((e.clientX-box.left-(box.width-width)/2)*totalWidth/Math.max(1,width)-from)*54/span
  }
  api.on(track,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag=e.pointerId;track.setPointerCapture(drag);pose(locate(e))
  })
  api.on(track,'pointermove',e=>{if(e.pointerId===drag)pose(locate(e))})
  api.on(track,'pointerup',e=>{if(e.pointerId===drag){drag=null;select(locate(e))}})
  api.on(track,'pointercancel',()=>{drag=null;pose(announced)})
  api.on(track,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowDown:-1,ArrowUp:1,PageUp:6,PageDown:-6,Home:-54,End:54}[e.key]
    if(d){e.preventDefault();select(announced+d)}
  })
  function seek(t){pose(21+30*t);announced=Math.round(idx)}
  seek(0)
  return{seek,play(){api.tween(p.duration,t=>seek(t*t*(3-2*t)))}}
}
