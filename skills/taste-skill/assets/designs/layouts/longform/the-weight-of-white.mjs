export const meta={
  id:'the-weight-of-white',title:'The weight of white',kind:'layout',brand:'Longhand',role:'story',
  parts:['northlight-lapse'],ratio:1.55,tags:['visual essay','woodblock','Hiroshige','snow','reading'],
  use:'Follow the snowfall down through a print by Hiroshige, from the branches to the crown of the bridge.',
  interaction:'Scroll the text to bring the crossing into focus, or press the illustration to jump between the two passages.',
  defaults:{
    paper:'#f4f6f5',ink:'#162530',accent:'#234e7c',font:'Newsreader, Georgia, serif',
    images:['@woodcut/5'],title:'The weight of white',actions:['Down to the bridge','Back to the trees'],
    details:['Pale flakes against a blue sky above the snow on a forked branch.','Two walkers at the top of a single arch. Blue water passes beneath them.'],
    credit:'Utagawa Hiroshige, Meguro Drum Bridge and Sunset Hill, 1857. Details from a woodblock print in the Cleveland Museum of Art.',
    branches:[
      'How much can a twig hold?',
      'On the left of Hiroshige’s print of Meguro, a branch divides and divides again. At the end of each division a few black strokes stick out from a load of snow. I keep expecting a piece to fall.',
      'There is plenty on the way down already. Up in the dark part of the sky the flakes are small and angular, like the crumbs left on the board after you cut a loaf. A little further down I lose them in the trees.',
      'There is a second fall of snow on the hillside. Or so I think. The little wedges there are dark against the white, and they stand up in rows. Some grow tall enough to reach the sky. I have been reading the trees upside down.',
      'I try to find the point at which the falling snow comes to rest. On the very end of a branch there ought to be a last flake, still recognisable, just touching the others. All I can see is the weight of them together.'
    ],
    crossing:[
      'On the bridge I lose the feet.',
      'I can follow the person in purple as far as the hem. A little way behind, below a dark blue coat, two thin legs fade into the white of the path. I look for a mark where the last step went in.',
      'The bridge is full of marks. Little dark flecks run along the parapet between the posts. There are longer strokes where the stones meet under the arch. The one place where I would like to see an impression is almost perfectly smooth.',
      'Below, the river makes a blue hook. For the length of the bridge it goes out of sight. By the time I pick it up again, through the arch, I have crossed without taking a step.'
    ],duration:4850
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  api.css(`
    .snow{position:absolute;inset:0;display:grid;grid-template-columns:48% 52%}
    article{position:relative;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--accent) transparent;overflow-wrap:anywhere;letter-spacing:-.02em;line-height:1.36;font-weight:410;font-size:clamp(18px,min(1.9cqw,3.04cqh),38px)}
    article:focus-visible{outline-offset:-5px}
    .leaf{min-height:100%;padding:8.5cqh 5.65cqw 2.5cqh}
    .leaf+.leaf{padding-block:3.7cqh 8.5cqh}
    h2{color:var(--accent);line-height:.96;font-size:min(7.7cqw,12.25cqh);font-weight:385;letter-spacing:-.063em;text-wrap:balance;text-align:center;margin:0 auto 5.6cqh;max-width:9em}
    p{margin:0 auto;max-width:30em;text-wrap:pretty}
    p+p{text-indent:1.5em}
    p:first-of-type{font-style:italic;font-size:1.21em;line-height:1.25;color:var(--accent);margin-bottom:.55em;letter-spacing:-.028em}
    .credit{font:450 clamp(13px,min(1.12cqw,1.96cqh),21px)/1.44 'DM Sans',Arial,sans-serif;letter-spacing:-.013em;margin:4.7cqh 0 0;color:var(--accent);max-width:47ch}
    .pane{position:relative;isolation:isolate;width:100%;height:100%;min-height:0;overflow:hidden}
    .print,.cut{width:100%;height:100%;position:relative;overflow:hidden}
    .cut img{display:block;position:absolute;left:50%;top:0;width:max(131%,100cqh);height:100%;transform:translateX(-50%);object-fit:cover;object-position:50% 16%}
    .cut.bridge img{width:max(138%,100cqh);object-position:50% 93%}
    button{position:absolute;inset:0;border:0;background:transparent;cursor:pointer;display:flex;align-items:flex-end;justify-content:flex-end;padding:0}
    button:focus-visible{outline:3px solid var(--accent);outline-offset:-5px}
    .skip{display:flex;gap:.88em;align-items:center;font:520 clamp(14px,min(1.29cqw,2.1cqh),24px)/1.25 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;min-height:44px;background:var(--paper);color:var(--accent);padding:.84em 1.24em;max-width:87%;overflow-wrap:anywhere}
    button:hover .skip{background:var(--accent);color:var(--paper)}
    .skip svg{height:1.26em;flex:none}
    button.up svg{transform:rotate(180deg)}
    @container(max-aspect-ratio: 1/1){
      .snow{grid-template-columns:auto;grid-template-rows:41% minmax(0,1fr)}
      .pane{grid-row:1}
      article{font-size:clamp(18px,min(5.15cqw,2.84cqh),28px)}
      .leaf{padding:4.8cqh 7.5cqw 1.5cqh}
      .leaf+.leaf{padding-block:2.5cqh 5.8cqh}
      h2{font-size:min(13.45cqw,7.7cqh);margin-bottom:3.1cqh}
      .skip{font-size:clamp(14px,min(4cqw,2.08cqh),19px)}
      .credit{font-size:clamp(13px,3.5cqw,17px)}
    }
    @container(max-height:500px) and (aspect-ratio>1/1){
      article{font-size:17px}
      .leaf{padding-inline:4cqw}
    }
  `)
  const sheet=el('div',{class:'snow'},root)
  const reading=el('article',{tabindex:0,'aria-label':p.title},sheet)
  const opening=el('div',{class:'leaf'},reading)
  el('h2',{},opening,p.title)
  for(const copy of p.branches||[])el('p',{},opening,copy)
  const crossing=el('div',{class:'leaf'},reading)
  for(const copy of p.crossing||[])el('p',{},crossing,copy)
  el('footer',{class:'credit'},crossing,p.credit)
  const pane=el('div',{class:'pane'},sheet)
  const frame=el('div',{class:'print'},pane)
  const crops=[0,1].map(i=>{
    const cut=el('div',{class:i?'cut bridge':'cut'})
    el('img',{src:p.images?.[i]||p.images?.[0],alt:p.details?.[i]||'',draggable:false},cut)
    return cut
  })
  const focus=api.transition('northlight-lapse',frame,crops[0],crops[1],{
    paper:p.paper,ink:p.accent,accent:p.paper,duration:p.duration
  })
  const jump=el('button',{type:'button'},pane)
  const line=el('span',{class:'skip'},jump)
  const label=el('span',{},line)
  const arrow=svg('svg',{viewBox:'0 0 18 24',fill:'none','aria-hidden':'true'},line)
  svg('path',{d:'M9 1Q8 14 9 22M1 14Q6 17 9 22Q12 17 17 14',stroke:'currentColor','stroke-width':1.7,'stroke-linecap':'round'},arrow)
  let index=-1,previous=-1
  // The lens moves as the opening line of the second passage reaches the middle of the page.
  function sync(){
    const h=Math.max(1,reading.clientHeight)
    const position=(crossing.offsetTop-reading.scrollTop)/h
    let progress=Math.max(0,Math.min(1,(.68-position)/.35))
    if(api.reduced)progress=Number(progress>=.5)
    if(progress===previous)return
    previous=progress
    focus.seek(progress)
    const n=Number(progress>=.5)
    if(n===index)return
    index=n
    label.textContent=p.actions?.[index]||meta.defaults.actions[index]
    jump.classList.toggle('up',!!index)
  }
  function scroll(y){
    reading.scrollTop=y
    sync()
  }
  function seek(t){scroll(t*Math.max(0,reading.scrollHeight-reading.clientHeight))}
  api.on(jump,'click',e=>{
    const page=1-index
    const from=reading.scrollTop,to=page?crossing.offsetTop:0
    api.tween(p.duration*.29,t=>{
      scroll(from+(to-from)*t*t*(3-2*t))
      if(t===1&&e.detail===0)reading.focus({preventScroll:true})
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:page},bubbles:true,composed:true}))
  })
  api.on(reading,'scroll',sync,{passive:true})
  for(const event of ['pointerdown','wheel','keydown'])api.on(reading,event,()=>api.stop(),{passive:true})
  api.resize(sync)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)sync()})
  return {seek,play(){api.tween(p.duration,seek)},destroy(){api.stop()}}
}
