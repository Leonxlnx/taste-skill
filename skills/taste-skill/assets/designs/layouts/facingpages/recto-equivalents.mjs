export const meta = {
  id:'recto-equivalents', title:'Follow the word', brand:'Recto', role:'opening', kind:'layout',
  tags:['publishing','translation','word alignment','typography'], parts:['phrase-crossing'], ratio:1.58,
  use:'Introduce a translation desk for picture books with a line that can be read in four languages.',
  interaction:'Pick a word or a bundle of threads to read the translator’s note. Change the target language in the sentence. Arrow keys move along and between lines.',
  defaults:{
    brandName:'Recto',
    paper:'#fff2f1',ink:'#30172d',accent:'#cf2542',font:'Newsreader, Georgia, serif',duration:5400,
    heading:'Translation tools for picture books', language:'fr',
    source:['Two','white','gulls','dive.'],
    translations:[
      {label:'French',lang:'fr',words:['Deux','blanches','mouettes','plongent.'],order:[0,2,1,3],notes:[
        'Deux stays at the start of the phrase. The noun and its adjective both take a plural ending.',
        'Blanches follows mouettes. The ending agrees with the feminine plural noun.',
        'Mouettes comes before the color. Both words end in s, though neither s is pronounced.',
        'The silent ending in plongent tells the reader that more than one bird dives.'
      ]},
      {label:'German',lang:'de',words:['Zwei','weiße','Möwen','tauchen.'],order:[0,1,2,3],notes:[
        'Zwei goes directly before the adjective, just as two does in English.',
        'Weiße stays before the birds. The final e goes with the plural Möwen here.',
        'Möwen keeps its capital M in the middle of the line, as German nouns do.',
        'Tauchen closes this short sentence. Its plural subject gives it the ending en.'
      ]},
      {label:'Spanish',lang:'es',words:['Dos','blancas','gaviotas','se zambullen.'],order:[0,2,1,3],notes:[
        'Dos stays the same whether the birds have a masculine or a feminine name.',
        'Blancas moves behind gaviotas. The ending as marks the feminine plural.',
        'Gaviotas is feminine in Spanish. That gives the color word its ending, too.',
        'One English verb takes two words here. Se zambullen captures the plunge into water.'
      ]}
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const source=Array.isArray(p.source)&&p.source.length?p.source:meta.defaults.source
  const versions=p.translations?.filter?.(v=>v?.words?.length) || []
  const books=versions.length?versions:meta.defaults.translations
  let book=books.find(v=>v.lang===p.language)||books[0]
  const first=Math.min(1,source.length-1)
  let current=first
  api.css(`
    .front{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:23% 7% 54% 16%;justify-items:center;align-items:center}
    .name{display:flex;align-items:center;justify-content:center;gap:.13em;font:900 min(15.7cqw,19.5cqh)/1 Archivo,Arial,sans-serif;letter-spacing:-.088em;padding-right:.09em;margin-top:1.8cqh}
    .name svg{width:.9em;height:.8em;color:var(--accent);margin-top:.03em}
    .intro,.gloss{font-family:'DM Sans',Arial,sans-serif;text-align:center;letter-spacing:-.03em}
    .intro{margin:0;max-width:90%;font-size:min(3cqw,4.35cqh);font-weight:500;line-height:1.1;overflow-wrap:anywhere;text-wrap:balance;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
    .strand{width:100%;height:100%;min-height:0}
    .gloss{width:91%;height:100%;display:flex;align-items:center;justify-content:space-between;gap:4%;padding-bottom:2.6cqh}
    .choose{font-size:min(2.27cqw,3.8cqh);font-weight:600;white-space:nowrap;line-height:1.35;letter-spacing:-.045em}
    .target{position:relative;display:inline-flex;align-items:center;cursor:pointer;color:var(--accent);border-bottom:.07em solid}
    .target svg{margin-left:.22em;width:.6em;height:.4em}
    .target:focus-within{outline:2px solid currentColor;outline-offset:3px}
    select{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;color:#17111c;background:white}
    .copy{display:inline-block;max-width:7em;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom}
    .note{max-width:46%;font-size:min(1.63cqw,2.95cqh);line-height:1.25;font-weight:450;text-wrap:pretty;letter-spacing:-.017em;text-align:left;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    @container(max-aspect-ratio: 11/10){
      .front{grid-template-rows:23% 9% 43% 25%}
      .name{font-size:min(23cqw,20cqh);margin-top:3cqh}
      .intro{font-size:min(6.6cqw,4cqh);max-width:82%}
      .gloss{flex-direction:column;justify-content:center;gap:2.6cqh;padding-bottom:2.2cqh}
      .choose{font-size:min(5.65cqw,4.2cqh)}
      .note{font-size:min(4.5cqw,2.85cqh);text-align:center;max-width:min(98%,30em);text-wrap:balance;-webkit-line-clamp:4}
    }
    @container(max-aspect-ratio: 3/5){
      .front{grid-template-rows:21% 10% 42% 27%}
      .name{font-size:23cqw;margin-top:4cqh}
      .intro{font-size:7.3cqw}
    }
  `)
  const front=api.el('section',{class:'front','aria-label':brandName+' translation desk'},root)
  const name=api.el('div',{class:'name'},front)
  const mark=api.svg('svg',{viewBox:'0 0 90 80','aria-hidden':true,fill:'currentColor'},name)
  api.svg('path',{d:'M0 16Q22 16 42 39V80Q22 57 0 57ZM90 16Q68 16 48 39V80Q68 57 90 57ZM13 0Q33 4 42 18V31Q29 16 13 12ZM77 0Q57 4 48 18V31Q61 16 77 12Z'},mark)
  api.el('span',{},name,brandName)
  if(brandName!==meta.brand){
    // Size the word and its open book together, never widening a short name.
    name.style.width='max-content'
    name.style.whiteSpace='nowrap'
    name.style.letterSpacing='-.065em'
    const fitName=()=>{
      name.style.fontSize=''
      const limit=front.clientWidth*.91
      if(limit>0&&name.offsetWidth>limit)name.style.fontSize=name.offsetHeight*limit/name.offsetWidth+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  api.el('h2',{class:'intro'},front,p.heading)
  const box=api.el('div',{class:'strand'},front)
  const gloss=api.el('div',{class:'gloss'},front)
  const choose=api.el('div',{class:'choose'},gloss,'Trace a word into ')
  const picker=api.el('label',{class:'target'},choose)
  const target=api.el('span',{class:'copy','aria-hidden':true},picker,book.label)
  const down=api.svg('svg',{viewBox:'0 0 18 12','aria-hidden':true},picker)
  api.svg('path',{d:'M2 2L9 9L16 2',fill:'none',stroke:'currentColor','stroke-width':2.3},down)
  const menu=api.el('select',{'aria-label':'Translation language'},picker)
  books.forEach((v,i)=>api.el('option',{value:i},menu,v.label))
  menu.selectedIndex=books.indexOf(book)
  const note=api.el('div',{class:'note','aria-live':'polite'},gloss)
  function write(index){
    current=index
    const text=book.notes?.[current] || [source[current],book.words[current]].join(' → ')
    if(note.textContent!==text)note.textContent=text
  }
  function options(){
    const pairs=source.map((w,i)=>[String(w),String(book.words[i]??w)])
    return {paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,pairs,
      order:book.order||[],languages:['en',book.lang],selected:first}
  }
  const crossing=api.part('phrase-crossing',box,options())
  write(first)
  api.on(box,'select',event=>{
    if(Number.isInteger(event.detail?.index))write(event.detail.index)
  })
  api.on(front,'pointerdown',api.stop,true)
  api.on(front,'keydown',api.stop,true)
  api.on(menu,'change',()=>{
    api.stop()
    book=books[menu.selectedIndex]||books[0]
    target.textContent=book.label
    crossing.update(options())
    crossing.seek(((current-first+source.length)%source.length)/Math.max(1,source.length-1))
    write(current)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:menu.selectedIndex,language:book.lang},bubbles:true,composed:true}))
  })
  function seek(t){
    crossing.seek(t)
    write((first+Math.round(t*(source.length-1)))%source.length)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
