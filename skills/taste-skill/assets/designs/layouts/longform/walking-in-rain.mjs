export const meta={
  id:'walking-in-rain',title:'Walking in rain',kind:'layout',brand:'Longhand',role:'feature',
  parts:['rain-in-counterpoint'],ratio:1.6,tags:['visual essay','woodblock','Hiroshige','comparison','weather'],
  use:'Read two passages on the ways people move in a downpour. The angle of the type follows the rain.',
  interaction:'Pull the pictures apart, press a place name or use the arrow keys to change the passage. Home brings the prints back together.',
  defaults:{
    paper:'#192e42',ink:'#f5f5e9',accent:'#b1d4e6',font:'Newsreader, Georgia, serif',
    images:['@woodcut/6','@woodcut/1'],word:'Pace',titles:['Shōno','Atake'],dates:['1833','1857'],
    descriptions:['Utagawa Hiroshige, Driving Rain at Shōno','Utagawa Hiroshige, Sudden Shower over Shin-Ōhashi Bridge and Atake'],
    passages:[
      [
        'At Shōno, I start by counting feet. Two for the man in front, four for the pair carrying the basket up the hill. Then a seventh, very pale, just inside the woven edge.',
        'I had been so busy keeping pace with the men that I missed the passenger under the yellow cover. I go back to the hands of the men carrying the load. Now with each step uphill I can feel the tug on the handles as the basket swings between them.'
      ],
      [
        'At Atake, the rain falls almost straight down. Put a finger along one of the long black strokes. Slide it down to the bridge. It goes right through the rail.',
        'A little lower, another set of lines runs across the boards at the feet of the walkers. For a moment I take these for rain too. In the middle of the bridge, under the little round hat, a bare leg reaches out over one of them. I want to see it land.'
      ]
    ],duration:2900
  }
}

export function mount(root,p,api){
  api.css(`
    .rain{position:absolute;inset:0;display:grid;grid-template-rows:58% minmax(0,1fr)}
    .pair{width:100%;height:100%;min-height:0}
    article{overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--accent) transparent;position:relative;display:grid;align-items:safe center;padding:3.3cqh 6.8cqw 4cqh;overflow-wrap:anywhere}
    article:focus-visible{outline-offset:-5px}
    .passage{display:grid;grid-template-columns:45fr 55fr;align-items:baseline;gap:6.4cqw;max-width:1400px;margin:auto}
    p{margin:0;font-size:clamp(18px,min(2.03cqw,3.01cqh),39px);line-height:1.32;letter-spacing:-.018em;font-weight:410;text-wrap:pretty}
    p:first-child{color:var(--accent);font-size:clamp(21px,min(2.56cqw,3.8cqh),50px);line-height:1.18;letter-spacing:-.034em;font-weight:390}
    @container(max-aspect-ratio: 6/5){
      .rain{grid-template-rows:51% minmax(0,1fr)}
      article{padding:3.4cqh 6cqw 4cqh}
      .passage{gap:4.7cqw}
      p{font-size:clamp(18px,2.38cqw,34px)}
      p:first-child{font-size:clamp(20px,2.87cqw,40px)}
    }
    @container(max-aspect-ratio: 9/10){
      .rain{grid-template-rows:clamp(48cqh,103cqw,58cqh) minmax(0,1fr)}
      article{padding:3.8cqh 7cqw 4.8cqh}
      .passage{display:block;max-width:38em}
      p{font-size:clamp(18px,min(5.1cqw,2.79cqh),29px);line-height:1.35}
      p:first-child{font-size:clamp(21px,min(6.14cqw,3.18cqh),32px);line-height:1.22;margin-bottom:.75em}
    }
    @container(max-height:500px) and (aspect-ratio>6/5){
      .rain{grid-template-rows:57% minmax(0,1fr)}
      article{padding:4.5cqh 4cqw}
      p{font-size:16px}p:first-child{font-size:18px}
    }
  `)
  const sheet=api.el('div',{class:'rain'},root)
  const host=api.el('div',{class:'pair'},sheet)
  const print=api.part('rain-in-counterpoint',host,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:'"Instrument Serif", Georgia, serif',images:p.images,
    word:p.word,titles:p.titles,dates:p.dates,descriptions:p.descriptions,duration:p.duration
  })
  const reading=api.el('article',{tabindex:0,'aria-live':'polite','aria-atomic':'true'},sheet)
  const passage=api.el('div',{class:'passage'},reading)
  const left=api.el('p',{},passage)
  const right=api.el('p',{},passage)
  let index=-1
  function read(i){
    if(i===index)return
    index=i
    const copy=p.passages?.[i]||meta.defaults.passages[i]
    reading.setAttribute('aria-label',p.descriptions?.[i]||meta.defaults.descriptions[i])
    left.textContent=copy[0]??''
    right.textContent=copy[1]??''
    reading.scrollTop=0
  }
  api.on(host,'select',e=>read(Number(e.detail?.index===1)))
  for(const event of ['pointerdown','keydown','click'])api.on(host,event,()=>api.stop(),true)
  function seek(t){
    print.seek(t)
    read(Number(t>=.72))
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)},destroy(){api.stop()}}
}
