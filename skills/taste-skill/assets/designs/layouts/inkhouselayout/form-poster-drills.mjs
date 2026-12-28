export const meta={
  id:'form-poster-drills',title:'Poster drills',brand:'Form',kind:'layout',role:'chooser',
  tags:['graphic design','drawing','workshop','timer'],parts:['workshop-lockup'],ratio:1.6,
  use:'Choose a timed paper exercise in folding, offsetting, rotating or masking. Each exercise has a different poster and a question for the critique.',
  interaction:'Pull the image across the initials or choose a word. Start the clock when ready. Switching exercises pauses the clock for that brief.',
  defaults:{brandName:'Form',paper:'#bdebd9',ink:'#101512',accent:'#264ac8',font:'Anton,Impact,sans-serif',
    images:['@prints/0','@prints/11','@prints/9','@prints/5'],seconds:[120,90,60,90],duration:3400}
}
function nameParts(name,threshold=0){
  const letters=Array.from(name)
  const gaps=Array.from(name.matchAll(/\s+/gu),m=>m.index)
  const mid=name.length/2
  if(letters.length<=threshold)return [name]
  const cut=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):letters.slice(0,Math.ceil(letters.length/2)).join('').length
  return cut<name.length?[name.slice(0,cut),name.slice(cut)]:[name]
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  const lessons=[
    ['Fold','Fold a sheet into thirds. Draw a building that changes shape as the sheet opens.','Which fold changes the silhouette most?'],
    ['Offset','Draw a solid shape. Trace it twice in different colours, shifting it each time.','Where do two colours begin to read as a new shape?'],
    ['Rotate','Draw a drumstick. Turn the page a little after every stroke. Make a rhythm.','Which gaps between the sticks feel like pauses?'],
    ['Mask','Cover one part of a bird at a time. Draw the smallest detail that still says bird.','Would the beak alone be enough?']
  ]
  const times=lessons.map((_,i)=>Math.min(599,Math.max(1,Math.round(Number(p.seconds?.[i])||meta.defaults.seconds[i])))*1000)
  const pending=times.slice()
  api.css(`
    .studio{position:absolute;inset:0;--body:"DM Sans",Arial,sans-serif}
    .board{position:absolute;inset:0 0 27%}
    .brief{position:absolute;inset:73% 2.55% 0;display:grid;grid-template-columns:16% 1fr 32%;gap:3.2cqw;align-items:center;font-family:var(--body);padding-bottom:1.1cqh}
    .press{display:grid;align-content:center;justify-items:center;gap:.45em;font-size:min(1.7cqw,3cqh);font-weight:750;line-height:1;letter-spacing:-.045em}
    .press svg{width:100%;height:auto;color:var(--accent)}
    .task{margin:0;font:550 min(2.31cqw,4.35cqh)/1.14 var(--body);letter-spacing:-.04em;text-wrap:pretty;overflow-wrap:anywhere}
    .clock{display:grid;grid-template-columns:minmax(0,1fr) 36%;gap:1cqw;align-items:center}
    .time{font:400 min(8.2cqw,15.2cqh)/1 var(--font);letter-spacing:-.028em;white-space:nowrap;font-variant-numeric:tabular-nums;text-align:center}
    .keys{display:flex;flex-direction:column;align-items:stretch}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.28em;color:var(--accent);border:0;background:none;font:700 min(2.08cqw,3.8cqh)/1 var(--body);letter-spacing:-.04em;cursor:pointer;padding:.4em 0;touch-action:manipulation}
    button svg{height:.82em;width:.8em}
    .reset{font-size:min(1.43cqw,2.52cqh);color:var(--ink);font-weight:550;padding:.5em 0}
    button:hover span,.reset:hover{text-decoration:underline;text-underline-offset:.18em}
    [hidden]{display:none}
    .run .time{color:var(--accent)}
    @container(max-aspect-ratio: 11/10){
      .board{inset:0 0 41%}
      .brief{inset:60.5% 5% 2%;padding:0;grid-template-columns:26% 1fr;grid-template-rows:49% 51%;gap:0 5cqw}
      .task{font-size:min(4.5cqw,2.98cqh)}
      .press{font-size:min(3.55cqw,2.1cqh);gap:.45em}
      .clock{grid-column:1/-1;grid-template-columns:59% 41%;gap:0}
      .time{font-size:min(23cqw,14.4cqh)}
      button{font-size:min(6.75cqw,4.1cqh);padding:.41em 0}
      .reset{font-size:min(4.3cqw,2.7cqh);min-height:min(41px,5.9cqh)}
    }
    @container(min-aspect-ratio: 3/4) and (max-aspect-ratio: 11/10){
      .board{bottom:33%}.brief{top:68%}
      .press{font-size:min(2.8cqw,2.2cqh)}
      .press svg{width:80%}
      .time{font-size:11.5cqh}.clock{padding:0 11%}
      button{font-size:3.3cqh}.reset{font-size:2.1cqh;min-height:4cqh}
    }
    @container(min-aspect-ratio: 2/1){.brief{grid-template-columns:15% 1fr 28%}.press svg{max-height:12cqh}}
  `)
  const studio=api.el('section',{class:'studio','aria-label':brandName+' poster drills'},root)
  const board=api.el('div',{class:'board'},studio)
  const deck=api.part('workshop-lockup',board,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,departments:lessons.map(row=>row[0]),duration:p.duration})
  const brief=api.el('div',{class:'brief'},studio)
  const mark=api.el('div',{class:'press'},brief)
  const brand=api.svg('svg',{viewBox:'0 0 240 64',role:'img','aria-label':brandName,fill:'currentColor'},mark)
  if(brandName===meta.brand){
    // F cut from three strips. O from a folded semicircle. R keeps its diagonal.
    api.svg('path',{d:'M0 2H56V18H20V26H47V42H20V62H0Z'},brand)
    api.svg('path',{d:'M89 1A31 31 0 1 1 89 63A31 31 0 1 1 89 1M89 18A14 14 0 1 0 89 46A14 14 0 1 0 89 18','fill-rule':'evenodd'},brand)
    api.svg('path',{d:'M122 2H154C183 2 185 34 167 41L181 62H159L142 33V62H122ZM142 17V31H151A7 7 0 0 0 151 17Z','fill-rule':'evenodd'},brand)
    api.svg('path',{d:'M181 62V2H198L210 25L222 2H240V62H222V36L210 57L199 36V62Z'},brand)
  }else{
    const lines=nameParts(brandName,13)
    lines.forEach((label,i)=>{
      const size=lines.length===1?73:34
      const type=api.svg('text',{x:120,y:lines.length===1?57:26+i*32,'font-size':size,'font-weight':950,'letter-spacing':'-.055em','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},brand,label)
      type.style.textTransform='uppercase'
      type.setAttribute('textLength',Math.min(235,type.getComputedTextLength?.()||Array.from(label).length*size*.66))
    })
  }
  api.el('span',{},mark,'Poster drills')
  const task=api.el('p',{class:'task','aria-live':'polite'},brief)
  const clock=api.el('div',{class:'clock'},brief)
  const time=api.el('div',{class:'time',role:'timer','aria-label':'Time left'},clock)
  const keys=api.el('div',{class:'keys'},clock)
  const action=api.el('button',{type:'button'},keys)
  const sign=api.svg('path',{},api.svg('svg',{viewBox:'0 0 20 24',fill:'currentColor','aria-hidden':true},action))
  const label=api.el('span',{},action)
  const reset=api.el('button',{class:'reset',type:'button'},keys,'Reset')
  let index=1,release,deadline=0
  function display(){
    const n=Math.ceil(pending[index]/1000)
    const value=Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
    if(time.textContent!==value)time.textContent=value
  }
  function update(){
    const running=Boolean(release),finished=pending[index]<=0
    const fresh=pending[index]===times[index]
    const line=lessons[index][finished?2:1]
    if(task.textContent!==line)task.textContent=line
    clock.classList.toggle('run',running)
    sign.setAttribute('d',running?'M2 2H8V22H2ZM12 2H18V22H12Z':'M2 0L20 12L2 24Z')
    label.textContent=running?'Pause':finished?'Again':fresh?'Start':'Resume'
    reset.hidden=finished||!running&&fresh
    display()
  }
  function pause(){
    if(!release)return
    release();release=null
    pending[index]=Math.max(0,Math.min(pending[index],deadline-Date.now()))
    update()
  }
  function choose(i){
    if(!Number.isInteger(i)||i<0||i>=lessons.length||i===index)return
    pause()
    index=i
    update()
  }
  api.on(action,'click',()=>{
    api.stop()
    if(release){pause();return}
    if(!pending[index])pending[index]=times[index]
    deadline=Date.now()+pending[index]
    release=api.frame(()=>{
      const previous=pending[index]
      const left=Math.max(0,Math.min(previous,deadline-Date.now()))
      pending[index]=left
      if(!left)pause()
      else if(Math.ceil(previous/1000)!==Math.ceil(left/1000))display()
    })
    update()
  })
  api.on(reset,'click',()=>{
    pause();pending[index]=times[index];update()
    action.focus({preventScroll:true})
  })
  api.on(board,'select',e=>{api.stop();choose(e.detail?.index)})
  for(const name of ['pointerdown','keydown','focusin'])api.on(board,name,()=>api.stop(),true)
  update()
  function seek(t){
    pause()
    deck.seek(t)
    const x=t*3,k=Math.floor(x)
    choose((k+1+Number((x-k-.08)*1.48>=.5))%4)
  }
  return {seek,play:()=>api.tween(p.duration,seek),destroy:()=>release?.()}
}
