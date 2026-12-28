export const meta = {
  id:'edition-mirror',title:'Edition mirror',kind:'component',ratio:1.55,
  tags:['localization','Arabic','bidirectional type','editorial'],
  use:'Review a coastal guide in both reading directions. Text, margins and navigation reverse while the photographs retain their orientation.',
  interaction:'Choose English or Arabic, then follow the arrow to the next walk. Use Tab and Enter, or the left and right arrows to change direction.',
  defaults:{
    paper:'#fffbcf',ink:'#182d28',accent:'#994017',font:'Instrument Serif, Georgia, serif',duration:1850,
    images:['@coast/3','@coast/1','@coast/7'],
    walks:[
      ['Where the cliffs end','حيث تنتهي الجروف','At Port Orford, follow the curve of the beach past the rock.','في بورت أورفورد، تتبّع انحناء الشاطئ إلى ما وراء الصخرة.'],
      ['Sea stack','صخرة البحر','Look for the green crest of the sea stack off Iceland.','تأمّل القمة الخضراء للصخرة قبالة ساحل آيسلندا.'],
      ['On the wing','على جناح الريح','A flock of birds crosses the sky above the breaking waves.','يعبر سرب من الطيور السماء فوق الأمواج المتكسّرة.']
    ]
  }
}
export function mount(root,p,api){
  const walks=p.walks?.length ? p.walks : meta.defaults.walks
  api.css(`
    .guide{position:absolute;inset:0;isolation:isolate}
    .shore{position:absolute;overflow:hidden;top:3.3%;bottom:3.3%;width:48%;background:var(--ink);z-index:2;pointer-events:none}
    img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .page{position:absolute;top:8%;bottom:8%;width:39%;display:flex;flex-direction:column;justify-content:space-between}
    .page[dir=ltr]{left:5%}.page[dir=rtl]{right:5%}
    .language{display:flex;align-items:center;gap:1em}
    .language svg{width:1.36em;height:1.36em}
    button{border:0;background:none;padding:.2em 0;cursor:pointer;font-weight:600;line-height:1.25}
    .language,.next,.blurb{font:500 min(2.15cqw,4.1cqh)/1.44 'DM Sans',Arial,sans-serif}
    .language button[aria-pressed=true], button:hover{color:var(--accent);text-decoration:underline;text-underline-offset:.27em}
    [lang=ar].language,.language [lang=ar],[dir=rtl] .next,[dir=rtl] .blurb{font-size:min(2.6cqw,4.6cqh)}
    .headline{line-height:.98;font-size:min(9.8cqw,14.4cqh);letter-spacing:-.04em;text-wrap:balance;overflow-wrap:anywhere}
    [dir=rtl] .headline{font:600 min(8.7cqw,13cqh)/1.27 Georgia,'Times New Roman',serif;letter-spacing:normal}
    .text{max-height:73%;overflow:hidden}
    .blurb{margin-top:3.6cqh;max-width:23em;text-wrap:pretty;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}
    .next{display:flex;align-items:center;gap:.8em;width:fit-content;color:var(--accent);font-weight:600}
    .next svg{width:2.55em;height:1em}
    [dir=rtl] .next svg{transform:scaleX(-1)}
    @container(max-width:450px){
      .language,.next,.blurb{font-size:min(3cqw,4.4cqh)}.language{gap:.65em}
      .language [lang=ar],[dir=rtl] .next,[dir=rtl] .blurb{font-size:min(3.35cqw,4.8cqh)}
      .blurb{margin-top:2cqh}
    }
    @container(min-aspect-ratio: 9/5){.blurb{-webkit-line-clamp:2}.headline{font-size:13cqh}}
    @container(max-aspect-ratio: 9/10){
      .page{width:46%}.shore{--opening:42%;width:42%}
      .language,.next,.blurb{font-size:3.6cqw}
      .language [lang=ar],[dir=rtl] .next,[dir=rtl] .blurb{font-size:4cqw}
      .headline{font-size:12cqw}.blurb{-webkit-line-clamp:7}
    }
  `)
  const guide=api.el('div',{class:'guide'},root)
  const shore=api.el('div',{class:'shore'},guide)
  const picture=api.el('img',{alt:''},shore)
  let walk=0, mix=0, language=0
  function symbol(parent,path,viewBox){
    const svg=api.svg('svg',{viewBox,fill:'none',stroke:'currentColor','stroke-width':1.6,'aria-hidden':true},parent)
    api.svg('path',{d:path},svg)
  }
  const pages=['en','ar'].map((lang,i)=>{
    const page=api.el('div',{class:'page',dir:i?'rtl':'ltr',lang},guide)
    const nav=api.el('div',{class:'language'},page)
    symbol(nav,'M2 12a10 10 0 1 1 20 0a10 10 0 1 1-20 0M2 12H22M12 2C5 6 5 18 12 22C19 18 19 6 12 2Z','0 0 24 24')
    const buttons=['English','العربية'].map((word,j)=>{
      const b=api.el('button',{type:'button',lang:j?'ar':'en','aria-pressed':i===j},nav,word)
      api.on(b,'click',()=>choose(j))
      return b
    })
    const text=api.el('div',{class:'text'},page)
    const headline=api.el('div',{class:'headline'},text)
    const blurb=api.el('div',{class:'blurb'},text)
    const next=api.el('button',{class:'next',type:'button'},page,i?'المسار التالي':'Next walk')
    symbol(next,'M0 10H48M39 1L48 10L39 19','0 0 50 20')
    next.hidden=walks.length<2
    if(next.hidden)next.style.display='none'
    api.on(next,'click',()=>{
      api.stop()
      render(language)
      walk=(walk+1)%walks.length
      fill()
      api.tween(p.duration*.3,t=>picture.style.transform='scale('+(1+.11*(1-t)**3)+')')
      report()
    })
    return {page,buttons,headline,blurb,text}
  })
  function fill(){
    if(p.images?.length)picture.src=p.images[walk%p.images.length]
    pages.forEach(({headline,blurb},i)=>{
      headline.textContent=walks[walk][i]
      blurb.textContent=walks[walk][2+i]
    })
    fit()
  }
  function fit(){
    for(const {text,headline,page} of pages){
      headline.style.fontSize=''
      if(!page.clientHeight||text.scrollHeight<=text.clientHeight+1)continue
      const max=page.clientHeight*.2
      let low=max*.42,high=max
      for(let n=0;n<7;n++){
        const mid=(low+high)*.5
        headline.style.fontSize=mid+'px'
        if(text.scrollHeight>text.clientHeight+1)high=mid
        else low=mid
      }
      headline.style.fontSize=low+'px'
    }
  }
  function report(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:2*walk+language},bubbles:true,composed:true}))
  }
  function render(k){
    mix=k
    const direction=k>=.5?1:0
    const before=pages[language]
    const moveFocus=language!==direction && before.page.matches(':focus-within')
    language=direction
    pages.forEach(({page},i)=>{
      page.inert=i!==direction
      page.style.opacity=Math.max(0,1-2.45*Math.abs(i-k))
      page.style.transform='translateX('+((i-k)*24)+'%)'
    })
    // Translate the window, never mirror the coast or embedded signs.
    const swell=Math.sin(Math.PI*k)**6
    shore.style.width='calc(var(--opening,48%) + '+(42*swell)+'%)'
    shore.style.left=(98-96*k)+'%'
    shore.style.transform='translateX('+((k-1)*100)+'%)'
    const l=48*(1-k),r=48*k
    shore.style.borderRadius=l+'% '+r+'% '+r+'% '+l+'% / 28% 28% 28% 28%'
    picture.style.transform='scale('+(1+.13*Math.sin(Math.PI*k))+')'
    if(moveFocus)pages[direction].buttons[direction].focus({preventScroll:true})
  }
  function choose(i){
    const start=mix
    if(start===i)return
    api.tween(p.duration*.54,t=>{
      render(start+(i-start)*(t*t*(3-2*t)))
      if(t===1)report()
    })
  }
  api.on(guide,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    choose(e.key==='ArrowRight'?1:0)
  })
  const seek=t=>render(t*t*(3-2*t))
  fill()
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  render(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
