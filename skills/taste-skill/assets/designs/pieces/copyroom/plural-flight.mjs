export const meta = {
  id:'plural-flight',title:'Plural flight',kind:'component',ratio:1.55,
  tags:['localization','plural forms','interactive illustration','Czech'],
  use:'Preview the inflections of a countable noun as the number of swallows changes. The locale determines the plural category.',
  interaction:'Pull the flock across the sky, use the minus and plus signs, or press an arrow key. Home and End take the count to one and nine.',
  defaults:{paper:'#dde9df',ink:'#142c33',accent:'#eb5533',font:'Fraunces, Georgia, serif',locale:'cs',forms:{one:'vlaštovka',few:'vlaštovky',other:'vlaštovek'},count:4,duration:5100}
}

export function mount(root,p,api){
  let rules
  try { rules=new Intl.PluralRules(p.locale) } catch { rules=new Intl.PluralRules('cs') }
  const noun=n=>p.forms?.[rules.select(n)]||p.forms?.other||meta.defaults.forms.other
  const clamp=x=>Math.max(1,Math.min(9,x))
  const initial=clamp(Math.round(Number(p.count)||4))
  api.css(`
    .flight{position:absolute;inset:0;display:grid;grid-template-rows:70% 30%;user-select:none}
    .sky{cursor:ew-resize;touch-action:pan-y;position:relative}
    .sky:focus-visible{outline-offset:-5px}
    svg{width:100%;height:100%;display:block}
    .sky>svg{position:absolute;inset:0}
    .count{display:flex;align-items:center;justify-content:space-between;padding:0 6% 3cqh}
    .word{font-size:min(12.4cqw,20cqh);font-weight:550;letter-spacing:-.06em;line-height:1;text-align:center;white-space:nowrap;max-width:76%;overflow:hidden;text-overflow:ellipsis;padding:0 .06em .1em}
    .word b{font-weight:inherit;margin-inline-end:.22em;font-variant-numeric:lining-nums}
    button{display:grid;place-items:center;cursor:pointer;width:min(10cqw,16cqh);height:min(10cqw,16cqh);padding:1.5cqw;border:0;background:transparent}
    button:hover{color:var(--accent)}
    button:disabled{opacity:.22;cursor:default}
    @container(max-aspect-ratio:1/1){.flight{grid-template-rows:73% 27%}.count{padding-bottom:8cqh}}
  `)
  const panel=api.el('div',{class:'flight'},root)
  const sky=api.el('div',{class:'sky',role:'slider',tabindex:0,'aria-label':'Swallow count','aria-valuemin':1,'aria-valuemax':9},panel)
  const scene=api.svg('svg',{viewBox:'0 0 1000 432','aria-hidden':true},sky)
  const sun=api.svg('circle',{cx:641,cy:222,r:196,fill:'var(--accent)'},scene)
  const cuts=api.svg('g',{stroke:'var(--paper)',fill:'none'},scene)
  for(let n=0;n<10;n++){
    api.svg('path',{d:'M403 '+(368+n*6)+'h480','stroke-width':.45+n*.48},cuts)
  }
  // Body, forked tail and swept primaries share a pivot just behind the throat.
  const poses=[
    [488,242,1.18,-21],[699,131,.73,12],[218,123,.79,-31],[790,321,.67,-5],
    [292,350,.55,-9],[864,204,.42,-27],[457,70,.46,15],[128,244,.41,-22],[612,376,.39,11]
  ]
  const flock=poses.map(([x,y,size,angle],i)=>{
    const bird=api.svg('g',{fill:'var(--ink)'},scene)
    const wing=api.svg('path',{d:'M-40 1Q-55-39-105-74Q-146-105-166-115Q-90-107-35-74Q4-47 21-4L-3 13Z'},bird)
    const far=api.svg('path',{d:'M-42 3C-53 40-94 78-148 102C-114 98-71 86-52 72C-25 72 3 36 17 10Z'},bird)
    api.svg('path',{d:'M-137-33Q-91-22-62-12Q-28-19-2-15Q13-14 24-19Q42-27 56-13L76-8L56-3Q50 7 28 9Q-14 23-62 7Q-100 20-141 28Q-89 7-78-3Z'},bird)
    api.svg('path',{d:'M-24-11Q-74-66-125-94Q-52-62-24-11M-33 10Q-72 60-110 79Q-70 54-33 10',fill:'var(--paper)',opacity:.77},wing.parentNode)
    api.svg('circle',{cx:43,cy:-12,r:2.1,fill:'var(--paper)'},bird)
    return {bird,wing,far,x,y,size,angle,i}
  })
  const line=api.el('div',{class:'count'},panel)
  function control(d){
    const button=api.el('button',{type:'button','aria-label':d===1?'Add a swallow':'Remove a swallow'},line)
    const icon=api.svg('svg',{viewBox:'0 0 38 38','aria-hidden':true},button)
    api.svg('path',{d:'M2 19H36'+(d===1?'M19 2V36':''),stroke:'currentColor','stroke-width':2.5},icon)
    api.on(button,'click',()=>go(target+d))
    return button
  }
  const minus=control(-1)
  const label=api.el('div',{class:'word',lang:p.locale},line)
  const digit=api.el('b',{},label)
  const subject=api.el('span',{},label)
  const plus=control(1)
  let current=initial,target=initial,count=0,tall=false
  const portrait=[[506,251],[716,75],[195,80],[808,364],[290,424],[900,195],[454,-23],[126,248],[630,481]]
  function draw(n,flap=0){
    current=n
    const rounded=clamp(Math.round(n))
    if(rounded!==count){
      const notify=count!==0
      count=rounded
      digit.textContent=count
      subject.textContent=noun(count)
      sky.setAttribute('aria-valuenow',count)
      sky.setAttribute('aria-valuetext',count+' '+noun(count))
      minus.disabled=count===1
      plus.disabled=count===9
      if(notify)root.dispatchEvent(new CustomEvent('input',{detail:{index:count-1},bubbles:true,composed:true}))
    }
    sun.setAttribute('cy',227-n*2.7)
    for(const {bird,wing,far,x,y,size,angle,i} of flock){
      const on=Math.min(1,Math.max(0,n-i))
      bird.style.display=on?'':'none'
      if(!on)continue
      const phase=i*2.4+n*2.8
      const beat=flap*Math.sin(phase)
      const [px,py]=tall?portrait[i]:[x,y]
      const dx=px-(1-on)**2*358+flap*Math.sin(phase*.4)*11
      const dy=py+(1-on)*74+beat*9
      bird.setAttribute('transform','translate('+dx+' '+dy+')rotate('+(angle+beat*4)+')scale('+size*on*(tall?1.12:1)+')')
      wing.setAttribute('transform','scale(1 '+(1+.12*beat)+')')
      far.setAttribute('transform','scale(1 '+(1-.12*beat)+')')
    }
  }
  function report(){root.dispatchEvent(new CustomEvent('select',{detail:{index:target-1},bubbles:true,composed:true}))}
  function go(to){
    target=clamp(to)
    const from=current
    api.tween(Math.min(970,p.duration*.1+Math.abs(from-target)*72),t=>draw(from+(target-from)*t*t*(3-2*t),Math.sin(t*Math.PI)))
    report()
  }
  api.on(panel,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,Home:-9,End:9,Escape:initial-target}[e.key]
    if(d==null)return
    e.preventDefault()
    go(target+d)
  })
  function drag(e){
    const r=sky.getBoundingClientRect()
    target=clamp(1+Math.floor((e.clientX-r.left)*9/r.width))
    draw(target)
  }
  api.on(sky,'pointerdown',e=>{
    if(e.button!==0)return
    api.stop()
    sky.setPointerCapture(e.pointerId)
    drag(e)
  })
  api.on(sky,'pointermove',e=>{if(sky.hasPointerCapture(e.pointerId))drag(e)})
  api.on(sky,'pointerup',report)
  function seek(t){
    const n=1+8*(t*t*(3-2*t))
    target=Math.round(n)
    draw(n,Math.sin(t*Math.PI))
  }
  api.resize((w,h)=>{
    tall=w<h
    scene.setAttribute('viewBox',tall?'0 -130 1000 690':'0 0 1000 432')
    sun.setAttribute('r',tall?268:196)
    cuts.setAttribute('transform',tall?'translate(0 72)':'translate(0 0)')
    draw(current)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
