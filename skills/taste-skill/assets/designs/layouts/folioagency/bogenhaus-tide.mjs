export const meta={
  id:'bogenhaus-tide',title:'Seaward and Landward',brand:'Bogenhaus',kind:'layout',role:'story',
  ratio:1.55,parts:['concertina-folio','twist-gusset'],tags:['photobook','coast','concertina','binding'],
  use:'Read both sides of a coastal photobook. The front follows the water and the back looks towards land.',
  interaction:'Pull the folded strip sideways, tap a spread or turn it with Left and Right. Up and Down open and close the folds. Turn the whole book over to read the reverse.',
  defaults:{
    brandName:'Bogenhaus',paper:'#cfe2dc',ink:'#102e31',accent:'#fffbed',font:'Newsreader, Georgia, serif',
    images:['@coast/0','@coast/8','@coast/4','@coast/2','@coast/1','@coast/9','@coast/6','@coast/3'],
    titles:['Seaward','Landward'],
    captions:[
      'Four views of moving water on one long strip of paper. Pull a fold open to see a photograph stretch across two pages.',
      'On the reverse, the rocks stand still. We folded the coastline into the same strip so each view has water at its back.'
    ],
    spreads:['A wave beginning to break','The curl of a wave','Open water seen from above','White surf','A rock rising from the sea','Rocks at the waterline','Foam on a rocky shore','Cliffs along the coast'],
    duration:6700
  }
}

export function mount(root,p,api){
  const e=api.el,s=api.svg
  const brandName=String(p.brandName??'').trim()||meta.brand
  const copy=k=>meta.defaults[k].map((v,i)=>String(p[k]?.[i]||v))
  const titles=copy('titles'),captions=copy('captions'),alts=copy('spreads')
  api.css(`
    .binding,.side,.folds,.legend,.name{position:absolute}
    .binding,.side{inset:0;width:100%;height:100%;overflow:hidden}
    .side{background:var(--paper);color:var(--ink);isolation:isolate}
    .reverse{background:var(--ink);color:var(--accent)}
    .folds{left:0;right:0;top:17%;height:67%;
      mask-image:linear-gradient(to bottom,transparent,#000 9% 85%,transparent)}
    .name{display:block;width:83%;left:8.5%;top:1.7%;height:22%;overflow:visible;pointer-events:none;fill:currentColor}
    .name text{font-family:var(--font);font-weight:510;letter-spacing:-.061em}
    .legend{left:5%;right:5%;bottom:4.3%;min-height:14%;display:flex;align-items:center;justify-content:space-between;gap:4%}
    p{margin:0;width:65%;max-width:48ch;font:420 clamp(16px,min(2.42cqw,3.8cqh),56px)/1.13 var(--font);letter-spacing:-.024em;text-wrap:pretty;overflow-wrap:anywhere}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.74em;padding:0;min-height:44px;background:transparent;border:0;cursor:pointer;font:550 clamp(15px,min(1.7cqw,2.95cqh),40px)/1.15 Archivo,Arial,sans-serif;letter-spacing:-.032em}
    button span{text-decoration:underline;text-decoration-thickness:.068em;text-underline-offset:.2em}
    button svg{width:2.33em;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;transition:transform .32s ease;transform-origin:50% 62%}
    button:hover svg,button:focus-visible svg{transform:rotate(-13deg)}
    button:focus-visible{outline:2px solid currentColor;outline-offset:5px}
    @container(max-aspect-ratio:6/5){
      .folds{top:14%;height:69%}
      .name{top:2%;height:20%;width:95%;left:2.5%}
      .legend{bottom:6%}
      p{font-size:min(3cqw,3.4cqh)}
      button{font-size:max(15px,2.09cqw)}
    }
    @container(max-aspect-ratio:9/10){
      .name{top:2%;height:17%;left:1%;width:98%}
      .folds{top:14%;height:58%}
      .legend{bottom:4%;left:7%;right:7%;height:27%;flex-direction:column;align-items:center;justify-content:center;gap:3.3cqh;text-align:center}
      p{font-size:max(17px,min(5.4cqw,3.05cqh));width:100%;text-wrap:balance;line-height:1.15}
      button{font-size:max(16px,min(4.65cqw,2.8cqh))}
    }
    @container(max-aspect-ratio:57/100){
      .name{top:4.6%}
      .folds{height:56%;top:14%}
      .legend{bottom:5%;height:29%;gap:3.8cqh}
      p{font-size:min(5.95cqw,3.25cqh)}
    }
    @container(max-height:445px) and (min-aspect-ratio:9/10){
      .name{top:0;height:20%}.folds{height:72%;top:11%}
      .legend{bottom:2.5%;gap:2%}
      p{font-size:max(12px,min(2.3cqw,4.2cqh))}button{font-size:max(12px,min(2.1cqw,3.9cqh))}
    }
  `)
  const slot=e('div',{class:'binding',role:'group','aria-label':brandName+' double-sided photobook'},root)
  const pages=titles.map((name,i)=>{
    const sheet=e('div',{class:i?'side reverse':'side'})
    const folds=e('div',{class:'folds'},sheet)
    const sail=s('svg',{class:'name',viewBox:'0 0 1240 268',role:'img','aria-label':name},sheet)
    const id='tideline-'+i
    const d=i?'M10 166C341 103 580 258 1230 164':'M10 185C413 255 645 100 1230 179'
    s('path',{id,d},s('defs',{},sail))
    const text=s('text',{'font-size':200,'text-anchor':'middle'},sail)
    s('textPath',{href:'#'+id,startOffset:'50%'},text,name)
    const legend=e('div',{class:'legend'},sheet)
    const paragraph=e('p',{},legend,captions[i])
    const flip=e('button',{type:'button','aria-label':'Turn the book over to '+titles[1-i]},legend)
    e('span',{},flip,i?'Return to the front':'Turn the book over')
    const arrow=s('svg',{viewBox:'0 0 60 39','aria-hidden':true},flip)
    s('path',{d:'M24 28C-6 28 -4 5 28 5C61 5 66 29 34 29H30M40 19L29 29L40 38'},arrow)
    api.on(flip,'click',()=>turn(1-i))
    return {sheet,folds,flip,text,paragraph}
  })
  const gusset=api.transition('twist-gusset',slot,pages[0].sheet,pages[1].sheet,
    {paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,blush:'#5e898b',violet:'#a5c4ba'})
  const books=pages.map(({folds},i)=>{
    const images=Array.from({length:4},(_,j)=>p.images?.length?p.images[(i*4+j)%p.images.length]:'')
    return api.part('concertina-folio',folds,{
      images,alts:alts.slice(i*4,i*4+4),paper:i?p.ink:p.paper,ink:i?'#051415':p.ink,
      accent:i?p.paper:p.accent,font:p.font,duration:p.duration*.54
    })
  })
  const measure=e('canvas').getContext('2d')
  function fit(){
    measure.font='510 200px '+p.font
    for(const [i,page] of pages.entries()){
      const width=measure.measureText(titles[i]).width
      page.text.setAttribute('font-size',200*Math.min(1,1100/Math.max(1,width)))
      const paragraph=page.paragraph
      paragraph.style.fontSize=''
      const limit=root.clientHeight*(root.clientWidth/root.clientHeight<.9?.176:.161)
      if(limit>0&&paragraph.offsetHeight>limit){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(paragraph).fontSize)
        paragraph.style.fontSize=Math.max(12,size*limit/paragraph.offsetHeight)+'px'
      }
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  let phase=0
  function pose(t){phase=t;gusset.seek(t)}
  function turn(i){
    const from=phase
    api.tween(Math.min(1350,p.duration*.166),t=>{
      pose(from+(i-from)*t)
      if(t===1){
        pages[i].flip.focus({preventScroll:true})
        root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
      }
    })
  }
  pages.forEach(({folds,sheet},i)=>{
    const interrupt=()=>{api.stop();if(phase!==i)pose(i)}
    for(const type of ['pointerdown','keydown'])api.on(folds,type,interrupt,true)
    api.on(sheet,'keydown',ev=>{if(i&&ev.key==='Escape'){ev.preventDefault();turn(0)}})
  })
  const clamp=t=>Math.max(0,Math.min(1,t))
  function seek(t){
    books[0].seek(clamp(t/.49))
    books[1].seek(clamp((t-.725)/.275))
    pose(clamp((t-.485)/.23))
  }
  pose(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
