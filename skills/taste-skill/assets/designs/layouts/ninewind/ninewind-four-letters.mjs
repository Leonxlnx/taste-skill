export const meta={
  id:'ninewind-four-letters',title:'Four letters at sea',brand:'Ninewind',role:'chooser',kind:'layout',
  tags:['sailing','vocabulary','textile','flags'],parts:['bunting-alphabet'],ratio:1.6,
  use:'Introduce a sailing word through its meaning, radio spelling and signal flags.',
  interaction:'Choose a word or move along the words with the arrows. Type into the underlined word to hoist your own letters. Tap the flags for a gust.',
  defaults:{
    paper:'#c4e3f3',ink:'#092c56',accent:'#f5342c',font:'"Archivo",Arial,sans-serif',
    blue:'#0d43a8',gold:'#ffd21b',duration:8200,
    words:['Tack','Luff','Heel','Wake'],
    meanings:[
      'A turn that takes the bow through the wind.',
      'The flutter of a sail as the wind slips out.',
      'The sideways lean of the boat under sail.',
      'The trail a boat leaves on the water.'
    ]
  }
}

export function mount(root,p,api){
  const {el,on}=api
  api.css(`
    .sky{position:absolute;inset:0;background:linear-gradient(180deg,#ffffff1a,transparent 58%,#fff7e429)}
    .words{position:absolute;inset:3% 4.5% auto;height:14%;display:flex;align-items:center;justify-content:space-between}
    .word{font-weight:900;font-size:min(8.25cqw,13cqh);font-stretch:78%;text-transform:uppercase;line-height:1;letter-spacing:-.062em;
      display:flex;align-items:center;justify-content:center;cursor:pointer;appearance:none;border:0;padding:0;position:relative;
      background:none;min-height:min(44px,14cqh);-webkit-tap-highlight-color:transparent}
    .word span{display:block;transform:skewX(-11deg);color:var(--ink);transition:opacity 210ms ease}
    @supports (-webkit-text-stroke:1px black){
      .word[aria-pressed=false] span{-webkit-text-stroke:max(1px,.032em) var(--ink);color:transparent}
    }
    .word[aria-pressed=false] span{opacity:.68}
    @media (hover:hover){.word[aria-pressed=false]:hover span{opacity:1;color:color-mix(in srgb,var(--ink) 28%,transparent)}}
    .hoist{position:absolute;top:17%;width:100%;height:55%}
    .meaning{position:absolute;top:73.3%;bottom:3.4%;left:4%;right:4%;display:flex;align-items:center;justify-content:center;flex-direction:column;
      text-align:center;gap:2.1cqh;text-wrap:balance;overflow-wrap:anywhere}
    .spelling{font-size:min(1.47cqw,2.4cqh);font-weight:760;letter-spacing:.085em;text-transform:uppercase;line-height:1.3}
    .gloss{font:450 min(4.05cqw,6.45cqh)/1.02 'Newsreader', Georgia, serif;letter-spacing:-.04em;margin:0}
    @container(max-aspect-ratio: 1/1){
      .words{top:3%;height:9%}
      .hoist{top:13%;height:56%}
      .meaning{top:70%;bottom:4%;gap:3.2cqh}
      .spelling{font-size:min(3.35cqw,2.2cqh);letter-spacing:.046em}
      .gloss{font-size:min(8.75cqw,5.4cqh);max-width:95%}
    }
    @container(max-aspect-ratio: 58/100){
      .words{top:3.6%}
      .hoist{height:55%;top:14%}
      .meaning{top:69%;bottom:5%}
    }
    @media (prefers-reduced-motion:reduce){.word span{transition:none}}
  `)
  const phonetic='Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ')
  const words=meta.defaults.words.map((fallback,i)=>String(p.words?.[i]||fallback).toUpperCase().replace(/[^A-Z]/g,'').slice(0,4)||fallback.toUpperCase())
  const sky=el('div',{class:'sky'},root)
  const menu=el('div',{class:'words',role:'group','aria-label':'Choose a sailing word'},sky)
  const buttons=words.map(word=>{
    const button=el('button',{class:'word',type:'button','aria-pressed':'false'},menu)
    el('span',{},button,word)
    return button
  })
  const line=el('div',{class:'hoist'},sky)
  const flags=api.part('bunting-alphabet',line,{text:words[0],paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,blue:p.blue,gold:p.gold})
  const meaning=el('div',{class:'meaning','aria-live':'polite','aria-atomic':'true'},sky)
  const spell=el('div',{class:'spelling'},meaning)
  const gloss=el('p',{class:'gloss'},meaning)
  let current=0
  function describe(index){
    const custom=index<0
    spell.textContent=custom?'Your signal':Array.from(words[index],ch=>phonetic[ch.charCodeAt(0)-65]).join(' · ')
    const copy=custom?'Each flag is a letter. What does your name look like at sea?':String(p.meanings?.[index]||meta.defaults.meanings[index])
    gloss.textContent=copy
    const scale=Math.min(1,Math.sqrt(54/copy.length))
    gloss.style.fontSize=scale<1?'min('+5.5*scale+'cqw,'+4.9*scale+'cqh)':''
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  }
  function change(index,announce){
    if(index===current)return
    current=index
    if(index>=0)flags.update({text:words[index]})
    describe(index)
    if(announce)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function pose(t){
    const gust=Math.sin(Math.PI*t)*Math.sin(2*Math.PI*t)
    line.style.transform='translateY('+(-1.6*gust)+'%) skewY('+(1.15*gust)+'deg)'
    meaning.style.transform='translateY('+(4.5*gust)+'%)'
    flags.seek(t)
  }
  function choose(i){
    change(i,true)
    api.tween(p.duration*.143,pose)
  }
  buttons.forEach((button,i)=>{
    on(button,'click',()=>choose(i))
    on(button,'keydown',e=>{
      const to={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key]
      if(typeof to!=='number')return
      e.preventDefault();buttons[to].focus();choose(to)
    })
  })
  // Keep the child’s editable signal intact once the visitor takes over.
  function stop(){
    api.stop()
    line.style.transform='none';meaning.style.transform='none'
  }
  on(line,'input',()=>{stop();change(-1,false)})
  on(line,'pointerdown',stop)
  on(line,'focusin',stop)
  function seek(t){
    const cursor=t*3.995,index=Math.min(3,Math.floor(cursor))
    change(index,false)
    pose(cursor-index)
  }
  describe(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
