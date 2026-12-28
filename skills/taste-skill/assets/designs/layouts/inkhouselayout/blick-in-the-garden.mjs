export const meta={
  id:'blick-in-the-garden',title:'German in the garden',brand:'Blick',role:'feature',kind:'layout',
  tags:['art education','German','painting','vocabulary'],parts:['a-readers-things'],ratio:1.55,
  use:'Learn three German nouns by finding the objects in Berthe Morisot’s Reading.',
  interaction:'Pick the English word or picture for the German noun. Ask for a clue or try another detail, then move to the next noun.',
  defaults:{brandName:'Blick',paper:'#f8d4dc',ink:'#371931',accent:'#2831a2',font:'"Instrument Serif",Georgia,serif',
    images:['@art/3'],credit:'Berthe Morisot, Reading, 1873',duration:2150}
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
  api.css(`
    .page{position:absolute;inset:0;--body:"DM Sans",Arial,sans-serif;--small:min(1.63cqw,2.7cqh)}
    .verse{position:absolute;width:68%;height:min(91%,55cqw);left:0;top:50%;transform:translateY(-49%)}
    .name,.ask,.response{position:absolute;text-align:center;color:var(--accent);right:2%;width:30%;display:flex;flex-direction:column;align-items:center;justify-content:center}
    .name{top:9%;height:18%;gap:1.2cqh}
    .signature{display:flex;align-items:center;gap:.12em;font:720 min(5.3cqw,8.4cqh)/.95 Fraunces,Georgia,serif;letter-spacing:-.08em}
    .eye{width:1.12em;height:.8em}
    .strap{font:500 var(--small)/1.16 var(--body);letter-spacing:-.03em}
    .ask{height:min(24cqw,45cqh);top:50%;right:1.4%;width:33%;transform:translateY(-50%) rotate(-5deg)}
    .cloud{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .up{display:none}
    .ask span{position:relative;padding-left:4%;font:500 var(--small)/1.1 var(--body);letter-spacing:-.03em}
    .ask strong{position:relative;font-size:min(6.6cqw,11.5cqh);font-weight:400;line-height:1.1;letter-spacing:-.04em;padding:0 0 .025em 3%}
    .response{top:72%;height:21%;justify-content:center;gap:.65em;font:500 var(--small)/1.26 var(--body);letter-spacing:-.026em}
    .note{max-width:16.5em;text-wrap:balance;color:var(--ink)}
    .note:empty{display:none}
    button{position:relative;cursor:pointer;background:none;border:0;padding:.48em .2em .56em;letter-spacing:-.03em;line-height:1.06;font-weight:650;touch-action:manipulation}
    button svg{width:100%;height:.42em;position:absolute;bottom:.11em;left:0;transition:transform .23s;transform-origin:left center}
    button:hover svg{transform:scaleX(1.13) rotate(-1.5deg)}
    .response[data-ok=true] button{font-weight:750}
    @container(max-aspect-ratio: 21/20){
      .page{--small:min(4.2cqw,2.55cqh)}
      .name{top:2%;right:2%;width:96%;height:9%;flex-direction:row;gap:4cqw}
      .signature{font-size:min(9.4cqw,6.3cqh)}
      .strap{max-width:8.5em;text-align:left;text-wrap:balance}
      .verse{top:12%;width:100%;height:54%;transform:none}
      .ask{top:66%;height:21%;right:50%;width:min(79%,43cqh);transform:translateX(50%) rotate(-4deg)}
      .up{display:block}.side{display:none}
      .ask span,.ask strong{padding-left:0}
      .ask span{padding-top:.3em}
      .ask strong{font-size:min(14cqw,7.4cqh)}
      .response{top:87%;right:3%;height:12%;width:94%;gap:.28em}
      .note{max-width:21em;line-height:1.16}
      button{padding:.49em .34em .6em;min-height:min(42px,5.7cqh)}
    }
    @container(min-aspect-ratio: 14/19) and (max-aspect-ratio: 21/20){
      .name{top:1%}.verse{top:11%;height:59%}
      .ask{top:72%;right:auto;left:4%;width:45%;height:24%}
      .ask strong{font-size:min(9cqw,8cqh)}
      .response{top:72%;height:24%;right:4%;width:43%}
    }
    @container(min-aspect-ratio: 21/20) and (max-aspect-ratio: 13/10){
      .response{top:69%}.name{top:14%}.verse{height:61cqw}
    }
  `)
  const list=[
    {de:'der Hut',en:'the hat',clue:'Look just above her forehead.'},
    {de:'das Buch',en:'the book',clue:'It lies open in her lap.'},
    {de:'der Fächer',en:'the fan',clue:'It opens in a half circle to stir the air.'}
  ]
  const order=[1,0,2]
  const stage=api.el('section',{class:'page','aria-label':brandName+'. German at the museum.'},root)
  const name=api.el('div',{class:'name'},stage)
  const brand=api.el('div',{class:'signature'},name)
  const eye=api.svg('svg',{class:'eye',viewBox:'0 0 96 66','aria-hidden':true,fill:'currentColor'},brand)
  api.svg('path',{d:'M1 34Q45-19 95 33Q49 87 1 34Z'},eye)
  api.svg('circle',{cx:48,cy:33,r:21,fill:'var(--paper)'},eye)
  const pupil=api.svg('g',{},eye)
  api.svg('circle',{cx:42,cy:36,r:12},pupil)
  api.svg('circle',{cx:39,cy:31,r:3.3,fill:'var(--paper)'},pupil)
  if(brandName===meta.brand)api.el('span',{},brand,brandName)
  else{
    const names=nameParts(brandName,12)
    const word=api.svg('svg',{fill:'currentColor',role:'img','aria-label':brandName},brand)
    const size=names.length===1?98:51
    let widest=1
    names.forEach((label,i)=>{
      const line=api.svg('text',{x:4,y:names.length===1?84:43+55*i,'font-size':size,'letter-spacing':'-.063em',lengthAdjust:'spacingAndGlyphs'},word,label)
      const width=Math.min(387,line.getComputedTextLength?.()||Array.from(label).length*size*.55)
      line.setAttribute('textLength',width)
      widest=Math.max(widest,width)
    })
    word.setAttribute('viewBox','0 0 '+(widest+12)+' 114')
    word.style.width=(widest+12)/100+'em'
    word.style.height='1.14em'
  }
  api.el('span',{class:'strap'},name,'German at the museum')
  const ask=api.el('div',{class:'ask','aria-live':'polite','aria-atomic':'true'},stage)
  const bubble=api.svg('svg',{class:'cloud',viewBox:'0 0 400 270',preserveAspectRatio:'none','aria-hidden':true,fill:'none',stroke:'currentColor','stroke-width':3.7,'stroke-linecap':'round','stroke-linejoin':'round'},ask)
  api.svg('path',{class:'side',d:'M318 32C181-12 37 41 45 130L5 162Q24 159 50 159C101 302 403 251 387 117C379 55 304 11 222 26'},bubble)
  api.svg('path',{class:'up',d:'M318 38C264 14 178 16 117 42L65 3L79 59C-53 169 82 275 237 252C400 227 440 83 309 38Q274 26 240 31'},bubble)
  api.el('span',{},ask,'Which one is')
  const noun=api.el('strong',{lang:'de'},ask)
  const host=api.el('div',{class:'verse'},stage)
  const illustration=api.part('a-readers-things',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,credit:p.credit,images:p.images,duration:p.duration*.75})
  const response=api.el('div',{class:'response'},stage)
  const note=api.el('div',{class:'note',role:'status'},response)
  const action=api.el('button',{type:'button'},response)
  const label=api.el('span',{},action)
  const stroke=api.svg('svg',{viewBox:'0 0 142 10',preserveAspectRatio:'none','aria-hidden':true},action)
  api.svg('path',{d:'M2 7Q56 0 138 4Q109 4 87 8',fill:'none',stroke:'currentColor','stroke-width':'2.4','stroke-linecap':'round'},stroke)
  let turn=0,solved=false,clue=false
  function prompt(k){
    turn=k;solved=false;clue=false
    noun.textContent=list[order[k]].de+'?'
    note.textContent=''
    label.textContent='Give me a clue'
    response.dataset.ok='false'
    pupil.setAttribute('transform','translate(0 0)')
  }
  function answer(i){
    const pair=list[i]
    if(!pair)return
    clue=false
    pupil.setAttribute('transform','translate(0 '+(i-1)*5+')')
    if(i===order[turn]){
      solved=true
      response.dataset.ok='true'
      note.textContent='Yes, '+pair.en+'!'+(turn===2?' You found all three.':'')
    }else if(solved){
      note.textContent=pair.de+' means '+pair.en+'.'
    }else{
      note.textContent='That’s '+pair.en+' ('+pair.de+'). Try again.'
    }
    label.textContent=solved?(turn===2?'Play again':'Next word'):'Give me a clue'
  }
  api.on(host,'select',e=>{api.stop();answer(e.detail?.index)})
  for(const name of ['pointerdown','keydown'])api.on(host,name,()=>api.stop(),true)
  api.on(action,'click',()=>{
    api.stop()
    if(solved){
      illustration.seek(0)
      prompt((turn+1)%3)
      return
    }
    clue=!clue
    label.textContent=clue?'Hide clue':'Give me a clue'
    note.textContent=clue?list[order[turn]].clue:''
  })
  prompt(0)
  function seek(t){
    if(turn!==0||t<.8&&solved||clue||!solved&&note.textContent)prompt(0)
    if(t>=.8&&!solved)answer(1)
    illustration.seek(Math.min(1,t/.87))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
