export const meta={
  id:'recto-direction',title:'Read both ways',brand:'Recto',kind:'layout',role:'feature',
  tags:['translation','Arabic','bidirectional type','coastal guide'],parts:['edition-mirror'],ratio:1.58,
  use:'Check how a coastal guide reads with right-to-left type and navigation. The same photograph moves across the page without being flipped.',
  interaction:'Press the large arrow or either language name to turn the spread. Choose the next walk in either edition. Use the arrow keys to switch reading direction.',
  defaults:{
    brandName:'Recto',
    paper:'#092e42',ink:'#f7fbef',accent:'#c8f89d',font:'Instrument Serif, Georgia, serif',duration:2200,
    images:['@coast/7','@coast/1','@coast/3'],
    walks:[
      ['On the wing','على جناح الريح','A flock of birds crosses the sky above the breaking waves.','يعبر سرب من الطيور السماء فوق الأمواج المتكسّرة.'],
      ['Sea stack','صخرة البحر','Look for the green crest of the sea stack off Iceland.','تأمّل القمة الخضراء للصخرة قبالة ساحل آيسلندا.'],
      ['The last bluff','الجرف الأخير','At Port Orford, follow the curve of the beach past the rock.','في بورت أورفورد، تتبّع انحناء الشاطئ إلى ما وراء الصخرة.']
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .spread{position:absolute;inset:0;display:grid;grid-template-rows:24% 76%}
    h2{margin:0;min-height:0;display:grid;align-items:center;padding:2cqh 4.7cqw 0}
    .turn{display:grid;align-items:center;grid-template-columns:max-content 1fr max-content;gap:.32em;padding:0;border:0;background:none;color:var(--accent);cursor:pointer;text-align:left;white-space:nowrap;font:800 min(9.85cqw,16.3cqh)/.93 Archivo,Arial,sans-serif;letter-spacing:-.08em}
    .turn:focus-visible{outline-offset:6px}
    .turn:hover .feathers{color:var(--ink)}
    .feathers{display:block;width:100%;height:.77em;overflow:visible}
    .coast{width:100%;height:100%;min-height:0}
    .turn .b{margin-right:.06em}
    @container(max-aspect-ratio: 21/20){
      .spread{grid-template-rows:29% 71%}
      h2{padding-top:2.8cqh}
      .turn{grid-template-columns:max-content minmax(0,1fr);grid-template-rows:auto auto;font-size:min(19.2cqw,14.4cqh);column-gap:.25em;row-gap:0}
      .turn .b{grid-column:1/-1}
      .feathers{height:.68em;margin-top:.03em}
    }
    @container(max-aspect-ratio: 3/5){
      .spread{grid-template-rows:25% 75%}
      h2{padding-top:4.5cqh}
      .turn{font-size:20.1cqw}
    }
  `)
  const spread=api.el('section',{class:'spread','aria-label':brandName+' bidirectional preview'},root)
  const heading=api.el('h2',{},spread)
  const toggle=api.el('button',{class:'turn',type:'button'},heading)
  api.el('span',{class:'a'},toggle,'Read')
  const feather=api.svg('svg',{class:'feathers',viewBox:'0 0 360 100',fill:'currentColor',preserveAspectRatio:'none','aria-hidden':true},toggle)
  // The cut edges resemble a stack of leaves, seen from the fore edge.
  const leaves=Array.from({length:7},(_,i)=>api.svg('path',{},feather))
  api.el('span',{class:'b'},toggle,'both ways')
  const coast=api.el('div',{class:'coast'},spread)
  const guide=api.part('edition-mirror',coast,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,
    images:p.images,walks:p.walks})
  let position=0,target=0,walk=0
  function turn(t){
    position=t
    const direction=t<.5?0:1
    toggle.setAttribute('aria-label',direction?'Read both ways. Preview the English edition':'Read both ways. Preview the Arabic edition')
    toggle.title=direction?'Switch to English':'Switch to Arabic'
    leaves.forEach((path,i)=>{
      const f=Math.max(0,Math.min(1,t*1.52-i*.086))
      const signed=1-2*f*f*(3-2*f)
      const depth=41*signed
      const x=22+46*i+18-18*signed
      const a=10+24*(.5+(.5*i/3-.5)*signed)
      const d='M'+x+' 0h'+a+'q'+(depth*.43)+' 0 '+depth+' 50q'+(-depth*.57)+' 50 '+(-depth)+' 50h'+(-a)+'q'+(depth*.43)+' 0 '+depth+' -50Q'+(x+depth*.43)+' 0 '+x+' 0Z'
      path.setAttribute('d',d)
    })
  }
  function seek(t){target=Math.round(t);turn(t);guide.seek(t)}
  function show(next){
    const from=position
    target=next
    api.tween(Math.min(1100,p.duration*.5),t=>{
      const at=from+(next-from)*t
      turn(at)
      guide.seek(at)
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:2*walk+next},bubbles:true,composed:true}))
    })
  }
  api.on(toggle,'click',()=>show(1-target))
  api.on(toggle,'keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return
    event.preventDefault()
    show(Number(event.key==='ArrowRight'))
  })
  api.on(coast,'pointerdown',api.stop,true)
  api.on(coast,'keydown',api.stop,true)
  api.on(coast,'select',event=>{
    const i=event.detail?.index
    if(!Number.isInteger(i))return
    walk=Math.floor(i/2)
    const from=position
    target=i%2
    if(from!==target)api.tween(Math.min(430,p.duration*.22),t=>turn(from+(target-from)*t))
  })
  turn(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
