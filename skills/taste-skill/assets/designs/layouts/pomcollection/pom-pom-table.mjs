export const meta={
  id:'pom-pom-table',title:'Table for four',brand:'Pom Pom',role:'ending',kind:'layout',ratio:1.55,
  parts:['nido-di-pasta'],tags:['portions','tomatoes','pasta','menu','calculator'],
  use:'Scale a pasta supper for one to eight guests and compare three cuts of ribbon pasta.',
  interaction:'Use the plus and minus signs to set the places. Tap the pasta to change the cut, or drag it to turn it over.',
  defaults:{brandName:'Pom Pom',paper:'#ffbbd0',ink:'#8f1024',accent:'#fff286',font:'Anton, Impact, sans-serif',duration:4250,
    places:4,pastaGrams:80,tomatoGrams:200,oilSpoons:1,cuts:['Linguine','Tagliatelle','Pappardelle'],
    heading:'Table for',farewell:'Buon appetito!'}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg:s}=api
  api.css(`
    .table{position:absolute;inset:0;isolation:isolate;display:grid;place-items:center;user-select:none;background:var(--paper)}
    .cloth{--cell:8.6cqmin;position:absolute;inset:-25%;transform:rotate(7deg);
      --check:color-mix(in srgb,var(--ink) 24%,transparent);
      background-image:repeating-linear-gradient(90deg,transparent 0 42%,var(--check) 42% 45%,transparent 45% 50%,var(--check) 50% 92%,transparent 92% 96%,var(--check) 96% 99%,transparent 99%),
      repeating-linear-gradient(0deg,transparent 0 42%,var(--check) 42% 45%,transparent 45% 50%,var(--check) 50% 92%,transparent 92% 96%,var(--check) 96% 99%,transparent 99%);
      background-size:var(--cell) var(--cell);pointer-events:none}
    .book{position:relative;width:min(84cqw,151cqh);height:81%;display:flex;isolation:isolate;transform:rotate(-3.6deg);filter:drop-shadow(.2cqmin 1.4cqmin 1.6cqmin #560d1f54)}
    .page{position:relative;container-type:size;flex:1;min-width:0;min-height:0}
    .tangle{background:var(--ink);color:var(--accent);transform-origin:100% 50%;transform:perspective(220cqh) rotateY(6deg);box-shadow:0 .45cqmin 0 #5c0b21}
    .bill{background:var(--accent);color:var(--ink);transform-origin:0 50%;transform:perspective(220cqh) rotateY(-5deg);box-shadow:0 .45cqmin 0 #c88d48}
    .page:after{content:'';position:absolute;inset:0;pointer-events:none}
    .tangle:after{background:linear-gradient(90deg,transparent 68%,#ffb07a13 87%,#37031147 100%)}
    .bill:after{background:linear-gradient(90deg,#77200940,transparent 13%,#fff5b92b 90%,transparent)}
    .nido{position:absolute;left:5%;top:6.5%;width:90%;height:78%;filter:drop-shadow(.45cqmin 1.4cqmin 1.2cqmin #3b071457)}
    .cue{position:absolute;inset:auto 4% 8%;margin:0;text-align:center;color:var(--paper);font:500 min(4.1cqw,3.8cqh)/1.15 'DM Sans',Arial,sans-serif;letter-spacing:-.03em;pointer-events:none}
    .heading,.signature{position:absolute;margin:0;text-align:center;left:8%;width:84%}
    .heading{top:5%;height:15.5%}
    .signature{bottom:4.7%;height:12.5%}
    .heading svg,.signature svg,.fruit svg,.control svg{display:block;width:100%;height:100%;overflow:visible}
    .heading text,.signature text{fill:currentColor;font:95px 'Instrument Serif',Georgia,serif;letter-spacing:-.035em}
    .signature text{font-size:64px;letter-spacing:-.02em}
    .places{position:absolute;left:9%;width:82%;height:27%;top:21%;display:flex;align-items:center;justify-content:space-between}
    .fruit{position:relative;width:55%;height:100%;display:grid;place-items:center}
    .fruit svg{position:absolute;inset:0}
    .count{z-index:1;position:relative;color:var(--accent);font:400 min(22cqw,18cqh)/1 var(--font);letter-spacing:-.04em;padding-top:.12em;padding-right:.04em}
    .control{position:relative;width:22%;height:55%;min-height:min(44px,17cqh);background:none;border:0;margin:0;padding:4%;cursor:pointer;color:var(--ink);touch-action:manipulation;transition:scale .18s ease-out}
    .control[aria-disabled=true]{opacity:.32;cursor:default}
    @media(hover:hover) and (prefers-reduced-motion:no-preference){.control[aria-disabled=false]:hover{scale:1.14}}
    .control[aria-disabled=false]:active{scale:.93}
    .amounts{position:absolute;inset:51% 6.5% 21%;display:grid;grid-template-rows:repeat(3,minmax(0,1fr));align-items:center;user-select:text}
    .line{display:flex;align-items:baseline;justify-content:center;gap:2.05cqw;line-height:1.02;white-space:nowrap}
    .amount{font:400 min(6.7cqw,5.7cqh)/1.22 var(--font);letter-spacing:-.02em;overflow:hidden;text-overflow:ellipsis;max-width:39%}
    .what{font:400 min(7.65cqw,6.1cqh)/1.18 'Instrument Serif',Georgia,serif;letter-spacing:-.015em;overflow:hidden;text-overflow:ellipsis;padding-bottom:.08em}
    .place-report{position:absolute;height:1px;width:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    @container (aspect-ratio < 11/10){
      .table>.book{width:min(87cqw,65cqh);height:91%;flex-direction:column;transform:rotate(-2.2deg)}
      .book>.tangle{flex:.87;transform-origin:50% 100%;transform:perspective(175cqh) rotateX(-4deg);box-shadow:.55cqmin 0 0 #5c0b21}
      .book>.bill{flex:1.13;transform-origin:50% 0;transform:perspective(175cqh) rotateX(4deg);box-shadow:.55cqmin .5cqmin 0 #c88d48}
    }
    @container (aspect-ratio > 2/1){
      .table>.book{transform:rotate(-2.75deg)}
    }
    @container (aspect-ratio > 1/1){
      .tangle:after{background:linear-gradient(180deg,transparent 66%,#ffb07a0e 84%,#37031147 100%)}
      .bill:after{background:linear-gradient(180deg,#77200936,transparent 12%,#fff5b928 86%,transparent)}
      .nido{height:81%;top:3.5%}
      .cue{bottom:7.5%;font-size:min(4.55cqw,5.25cqh)}
    }
  `)
  const table=el('section',{class:'table','aria-label':brand+' pasta portions'},root)
  el('div',{class:'cloth','aria-hidden':'true'},table)
  const book=el('div',{class:'book'},table)
  const left=el('div',{class:'page tangle'},book)
  const host=el('div',{class:'nido'},left)
  const cuts=meta.defaults.cuts.map((name,i)=>String(p.cuts?.[i]||name))
  const nido=api.part('nido-di-pasta',host,{paper:'transparent',ink:p.accent,accent:p.accent,
    font:'Instrument Serif, Georgia, serif',cuts,duration:p.duration*.65})
  el('p',{class:'cue'},left,'Tap the pasta to change the cut')
  const right=el('div',{class:'page bill'},book)
  const ink='var(--ink)',cream='var(--accent)',pink='var(--paper)'
  const path=(parent,d,fill,attrs={})=>s('path',{d,fill,...attrs},parent)
  const banner=el('h2',{class:'heading'},right)
  const head=s('svg',{viewBox:'0 0 480 120',preserveAspectRatio:'none'},banner)
  const words=String(p.heading||meta.defaults.heading)
  path(s('defs',{},head),'M5 110Q240 70 475 110','none',{id:'head'})
  const arch=s('text',{'text-anchor':'middle'},head)
  s('textPath',{href:'#head',startOffset:'50%',textLength:Math.min(450,Math.max(145,words.length*39)),lengthAdjust:'spacingAndGlyphs'},arch,words)
  const places=el('div',{class:'places',role:'group','aria-label':'Number of guests'},right)
  function control(d){
    const button=el('button',{class:'control',type:'button','aria-label':d===1?'Add a place':'Remove a place'},places)
    const icon=s('svg',{viewBox:'0 0 64 64','aria-hidden':'true'},button)
    path(icon,d===1?'M27 5H37V27H59V37H37V59H27V37H5V27H27Z':'M5 27H59V37H5Z',ink)
    api.on(button,'click',()=>setPlaces(amount+d))
    return button
  }
  const less=control(-1),fruit=el('div',{class:'fruit'},places)
  const tomato=s('svg',{viewBox:'0 0 245 201','aria-hidden':'true'},fruit)
  // Two lobes and a tilted, four-pointed calyx reproduce the mark in the type.
  path(tomato,'M121 35C65 -1 4 41 5 103C5 173 69 207 116 190C168 210 235 173 239 112C245 44 179 3 121 35Z',ink)
  path(tomato,'M116 36Q109 13 83 11Q110 2 120 25Q126 9 145 0L151 9Q128 17 126 36Q148 18 178 31Q149 31 130 45Q149 45 159 56Q130 53 122 44Q101 48 82 59Q90 47 108 41Q79 34 68 39Q87 24 116 36Z',pink)
  path(tomato,'M26 92Q20 78 44 58Q58 54 46 66Q30 79 26 92ZM26 105Q33 115 24 115Q19 112 26 105Z',cream)
  const number=el('span',{class:'count'},fruit),more=control(1)
  const amounts=el('div',{class:'amounts',role:'list','aria-label':'Ingredients'},right)
  const rows=Array.from({length:3},()=>{
    const row=el('div',{class:'line',role:'listitem'},amounts)
    return {weight:el('span',{class:'amount'},row),name:el('span',{class:'what'},row)}
  })
  const sig=el('p',{class:'signature'},right)
  const close=s('svg',{viewBox:'0 0 480 100',preserveAspectRatio:'none'},sig)
  const word=String(p.farewell||meta.defaults.farewell)
  s('text',{'text-anchor':'middle',x:240,y:67,textLength:Math.min(362,Math.max(124,word.length*22)),lengthAdjust:'spacingAndGlyphs'},close,word)
  for(const a of [1,-1]){
    const sprig=s('g',{transform:'translate('+(a===1?10:470)+' 46) scale('+a+' 1)'},close)
    path(sprig,'M53 1Q36 -18 13 -27Q20 -9 36 -6Q19 -11 0 0Q15 9 36 6Q15 12 11 31Q35 26 53 1Z',ink)
    path(sprig,'M49 1L11 0L46 3L21 23Z',cream)
  }
  const report=el('div',{class:'place-report','aria-live':'polite','aria-atomic':'true'},right)
  const clamp=x=>Math.min(8,Math.max(1,Math.round(Number(x)||1)))
  const start=clamp(p.places)
  const weights=['pastaGrams','tomatoGrams','oilSpoons'].map(k=>Math.max(0,Number.isFinite(+p[k])?+p[k]:meta.defaults[k]))
  let amount=start,cut=1
  function fitProduct(){
    const line=rows[1].name
    line.style.removeProperty('font-size')
    const width=line.clientWidth,full=line.scrollWidth
    if(width>0&&full>width)line.style.fontSize='calc(min(7.65cqw,6.1cqh) * '+(.975*width/full)+')'
  }
  function render(count,index){
    const changed=count!==amount
    amount=count;cut=index
    number.textContent=count
    less.setAttribute('aria-disabled',String(count===1))
    more.setAttribute('aria-disabled',String(count===8))
    const names=['dried '+cuts[index].toLowerCase(),brand+' tomatoes','olive oil']
    rows.forEach(({weight,name},i)=>{
      const measure=Math.round(weights[i]*count*100)/100
      weight.textContent=measure+(i===2?' tbsp':' g')
      name.textContent=names[i]
      if(i===0&&names[i].length>17)name.style.fontSize='min('+Math.max(4,117/names[i].length)+'cqw,6.1cqh)'
      else if(i!==1||brand===meta.brand)name.style.removeProperty('font-size')
    })
    if(changed&&brand!==meta.brand)fitProduct()
  }
  function bounce(t){
    const relief=Math.sin(t*Math.PI)*(1-t)
    fruit.style.transform='rotate('+(-6*relief)+'deg) scale('+(1+.1*relief)+','+(1-.13*relief)+')'
  }
  function setPlaces(n){
    const next=clamp(n)
    if(next===amount)return
    render(next,cut)
    report.textContent=next+(next===1?' place. ':' places. ')+rows.map(({weight,name})=>weight.textContent+' '+name.textContent).join(', ')
    api.tween(p.duration*.098,bounce)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:next-1},bubbles:true,composed:true}))
  }
  api.on(places,'keydown',e=>{
    const goal={ArrowLeft:amount-1,ArrowDown:amount-1,ArrowRight:amount+1,ArrowUp:amount+1,Home:1,End:8}[e.key]
    if(goal==null)return
    e.preventDefault();setPlaces(goal)
  })
  for(const event of ['pointerdown','keydown'])api.on(host,event,()=>{api.stop();bounce(0)},true)
  api.on(host,'select',e=>{
    const i=e.detail?.index
    if(Number.isInteger(i)&&i>=0&&i<3)render(amount,i)
  })
  function seek(t){
    const index=(1+Math.floor(t*2.99))%3
    const direction=start>6?-1:1
    const phase=t<.3?0:t<.68?1:2
    const time=phase===1?(t-.3)/.1:phase===2?(t-.68)/.1:0
    render(start+direction*phase,index)
    bounce(Math.min(1,Math.max(0,time)))
    nido.seek(t)
  }
  render(start,cut)
  if(brand!==meta.brand){
    amounts.style.gridTemplateColumns='minmax(0,1fr)'
    rows[1].name.style.textOverflow='clip'
    api.resize(fitProduct)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fitProduct()})
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
