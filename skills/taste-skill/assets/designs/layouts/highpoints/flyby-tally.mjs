export const meta={
  id:'flyby-tally',title:'Count the flybys',kind:'layout',brand:'Flyby',role:'ending',ratio:1.55,
  parts:['vellum-dogear'],tags:['bird count','fieldwork','illustration','exercise','coast'],
  use:'Finish with a practice flock. Volunteers can mark each crossing once and check the birds they missed against an illustrated answer key.',
  interaction:'Tap birds to mark or unmark them. Check your count, then return to the flock or start over. Each bird is also a keyboard button.',
  defaults:{paper:'#162954',ink:'#f1f8db',accent:'#e1fd57',sky:'#c3e3ed',beak:'#db4728',font:'Barlow Condensed, Impact, sans-serif',
    images:['@coast/9'],instruction:'Mark each bird',check:'Check count',resume:'Keep counting',reset:'Count again',duration:5950}
}

export function mount(root,p,api){
  const {el,svg,on}=api
  api.css('.sheet,.coast,.answer,.coast img,.haze{position:absolute;inset:0;display:block;width:100%;height:100%}'+
    '.coast{isolation:isolate;overflow:hidden;background:var(--sky)}'+
    '.coast img{object-fit:cover;object-position:50% 62%;filter:saturate(.6);opacity:.88}'+
    '.haze{background:linear-gradient(to bottom,var(--sky) 0%,color-mix(in srgb,var(--sky) 51%,transparent) 46%,transparent 71%,color-mix(in srgb,var(--paper) 75%,transparent) 89%,var(--paper) 100%)}'+
    '.answer{background:var(--accent);color:var(--paper);overflow:hidden}'+
    '.bird{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);width:min(var(--span),var(--height));height:auto;min-width:40px;min-height:40px;aspect-ratio:1.22;border:0;background:transparent;padding:0;touch-action:manipulation;overflow:visible}'+
    '.bird svg{display:block;width:100%;height:100%;overflow:visible;transform:rotate(var(--tilt));pointer-events:none}'+
    'button.bird{cursor:pointer;outline-offset:1px}button.bird:focus-visible{outline:2px solid var(--paper)}'+
    '.bird .feathers{fill:var(--ink)}.bird[aria-pressed=true] .feathers{fill:var(--accent)}'+
    '.bird .far-wing{transform-origin:5px -5px;transition:transform 375ms cubic-bezier(.15,.55,.3,1)}'+
    '.bird .near-wing{transform-origin:4px 8px;transition:transform 390ms cubic-bezier(.15,.55,.3,1)}'+
    'button.bird:hover .far-wing,button.bird:focus-visible .far-wing{transform:rotate(11deg)}'+
    'button.bird:hover .near-wing,button.bird:focus-visible .near-wing{transform:rotate(-13deg)}'+
    '.bird .loop,.bird .tick{display:none}.bird[data-missed] .loop,.bird[aria-pressed=true] .tick{display:block}'+
    '.answer .bird[data-missed] .feathers{fill:var(--beak)}'+
    '.legend{position:absolute;inset:auto 4.5% 5.2%;display:flex;align-items:flex-end;justify-content:space-between;gap:3%;pointer-events:none}'+
    '.label{font-size:min(10.2cqw,17cqh);font-weight:760;text-transform:uppercase;line-height:.96;letter-spacing:-.043em;max-width:70%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:.06em}'+
    '.inspect{cursor:pointer;pointer-events:auto;font:610 min(2.07cqw,3.8cqh)/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.043em;display:flex;align-items:center;gap:.57em;min-height:42px;padding:.2em 0 .28em;min-width:0;margin-bottom:.39em;color:var(--accent);border:0;border-bottom:.08em solid currentColor;background:transparent;white-space:nowrap}'+
    '.inspect span{overflow:hidden;text-overflow:ellipsis}.inspect svg{width:1.6em;flex:none;transition:transform 240ms ease}.inspect:hover svg{transform:translateX(.14em)}'+
    '.legend[data-key],.legend[data-key] .inspect{color:var(--paper)}.legend[data-key] .inspect svg{transform:scaleX(-1)}'+
    '@container(aspect-ratio < 1){.legend{bottom:4%;display:grid;grid-template-columns:100%;justify-items:center;align-content:center;gap:1.5cqh}.label{font-size:min(15cqw,10cqh);max-width:100%}.inspect{font-size:min(5.15cqw,3.6cqh);margin:0;min-height:40px}.haze{background:linear-gradient(var(--sky) 0%,color-mix(in srgb,var(--sky) 62%,transparent) 50%,transparent 69%,color-mix(in srgb,var(--paper) 88%,transparent) 85%,var(--paper))}}')
  root.style.setProperty('--sky',p.sky)
  root.style.setProperty('--beak',p.beak)
  const host=el('div',{class:'sheet'},root)
  const sea=el('div',{class:'coast',role:'group','aria-label':'Practice flock. Mark one bird at a time.'})
  const key=el('div',{class:'answer',role:'img','aria-label':'Unmarked birds are circled.'})
  // The two sheets carry their own inks through the transition's named slots.
  for(const layer of [sea,key]){
    layer.style.setProperty('--ink',p.ink)
    layer.style.setProperty('--paper',p.paper)
    layer.style.setProperty('--accent',p.accent)
  }
  if(p.images?.[0])el('img',{src:p.images[0],alt:'',draggable:false},sea)
  el('div',{class:'haze'},sea)
  const page=api.transition('vellum-dogear',host,sea,key,{paper:p.ink,ink:p.paper,accent:p.sky})
  const legend=el('div',{class:'legend'},root)
  const phrase=el('div',{class:'label'},legend)
  const check=el('button',{class:'inspect',type:'button'},legend)
  const copy=el('span',{},check)
  const arrow=svg('svg',{viewBox:'0 0 46 20',fill:'none','aria-hidden':true},check)
  svg('path',{d:'M0 10H43M33 1L43 10L33 19',stroke:'currentColor','stroke-width':2.6},arrow)
  // Positions, wingspan and banking angle in the two editions of the print.
  const coast=[[11,37,16,-14],[24,17,12,8],[32,50,16,5],[42,26,10,-18],[55,38,23,-12],[65,13,10,8],[77,49,15,-11],[88,23,14,4],[66,65,9,-14]]
  const narrow=[[18,26,26,-18],[35,9,20,7],[20,48,26,5],[52,31,21,-18],[50,56,35,-11],[79,13,27,9],[81,41,20,-16],[81,64,20,4],[15,66,19,-9]]
  const chosen=new Set()
  let turning=0,answer=false,printed=''
  function birdArt(node,i){
    const s=svg('svg',{viewBox:'-111 -89 222 178','aria-hidden':true,fill:p.paper},node)
    const feather=(g,d)=>svg('path',{d,class:'feathers'},g)
    const path=(g,d)=>svg('path',{d},g)
    const bank=[.73,.91,1,.65,1,.7,.87,.68,.94][i]
    const bottom=[.8,.51,.73,1,.84,1,.49,.93,.68][i]
    const back=svg('g',{transform:'scale(1 '+bank+')'},s)
    const far=svg('g',{class:'far-wing'},back)
    path(far,'M-23 5C-33 -14 -29 -26 -45 -37L-82 -65L-73 -63L-98 -82C-54 -76 -24 -62 -5 -44L34 -7Z')
    feather(far,'M-20 1Q-25 -22 -39 -37L-70 -65Q-23 -53 -10 -40L26 -7L9 -7Q-8 -20 -21 -24L-16 -17L-23 -18L-12 -5Z')
    path(far,'M-55 -54L-73 -68L-35 -49L-54 -56L-38 -45Z')
    path(s,'M-18 -9Q8 -13 29 -15L47 -24Q58 -31 74 -19L80 -11L73 -1C56 -1 51 9 37 15Q13 27 -23 20L-83 32L-72 23L-95 21Q-68 5 -18 -9Z')
    feather(s,'M-86 20Q-55 5 -13 -3L30 -8C42 -8 48 -22 60 -20Q71 -19 74 -12Q72 -5 61 -5C43 -1 45 12 17 16L-23 15L-67 23L-59 17Z')
    svg('path',{d:'M71 -15L105 -6L72 -7Z',fill:p.beak},s)
    svg('circle',{cx:62,cy:-14,r:3.3},s)
    const front=svg('g',{transform:'scale(1 '+bottom+')'},s)
    const near=svg('g',{class:'near-wing'},front)
    path(near,'M25 6C-7 29 -16 54 -94 81L-79 67L-88 69L-65 53L-72 54L-53 40L-59 40L-36 24Q-20 9 1 4Z')
    feather(near,'M21 7Q-4 38 -65 65L-43 47L-50 47L-34 34L-40 35Q-17 13 3 6Z')
    path(near,'M-36 35L-17 23L-43 46L-20 26L-49 57L-19 31L-30 47L-14 32L-16 30L-25 34L-14 23L-21 25L-9 16Z')
    svg('path',{class:'loop',d:'M-59 -76C61 -119 142 -26 99 54C65 116 -70 99 -103 32C-138 -40 -48 -113 50 -75',fill:'none',stroke:p.paper,'stroke-width':4.8,'stroke-linecap':'round'},s)
    const tick=svg('g',{class:'tick',transform:'translate(72 46)'},s)
    svg('circle',{r:23,fill:p.accent,stroke:p.paper,'stroke-width':3},tick)
    svg('path',{d:'M-11 0L-3 9L12 -9',stroke:p.paper,fill:'none','stroke-width':5.5},tick)
  }
  const flock=coast.map((_,i)=>{
    const bird=el('button',{type:'button',class:'bird','aria-label':'Bird '+(i+1),'aria-pressed':false},sea)
    const print=el('div',{class:'bird'},key)
    birdArt(bird,i)
    birdArt(print,i)
    on(bird,'click',()=>{
      api.stop()
      if(answer)return
      chosen.has(i)?chosen.delete(i):chosen.add(i)
      draw(0)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i,marked:chosen.has(i),count:chosen.size},bubbles:true,composed:true}))
    })
    return {bird,print}
  })
  api.resize((w,h)=>{
    const plan=w<h?narrow:coast
    flock.forEach(({bird,print},i)=>{
      const [x,y,width,tilt]=plan[i]
      for(const node of [bird,print]){
        node.style.left=x+'%'
        node.style.top=y+'%'
        node.style.setProperty('--span',width+'cqw')
        node.style.setProperty('--height',width*1.65+'cqh')
        node.style.setProperty('--tilt',tilt+'deg')
      }
    })
  })
  function draw(t){
    turning=t
    answer=t>=.5
    page.seek(t)
    const edition=String(answer)+'/'+Array.from(chosen).join(',')
    if(printed===edition)return
    printed=edition
    const total=chosen.size
    const missed=flock.map((_,i)=>i).filter(i=>!chosen.has(i)).map(i=>i+1)
    flock.forEach(({bird,print},i)=>{
      bird.setAttribute('aria-pressed',chosen.has(i))
      print.toggleAttribute('data-missed',!chosen.has(i))
    })
    key.setAttribute('aria-label',missed.length?'Missed birds, circled. '+missed.join(', '):'Every bird marked.')
    legend.toggleAttribute('data-key',answer)
    phrase.textContent=answer?'Found '+total+' of '+flock.length:p.instruction
    copy.textContent=answer?(missed.length?p.resume:p.reset):p.check+' ('+total+')'
    check.setAttribute('aria-label',answer?phrase.textContent+'. '+copy.textContent:total+' marked. '+p.check)
  }
  function turn(to){
    const from=turning
    if(to===0&&chosen.size===flock.length)chosen.clear()
    api.tween(p.duration*.21*Math.abs(to-from),t=>draw(from+(to-from)*t))
  }
  on(check,'click',()=>turn(answer?0:1))
  on(root,'keydown',e=>{if(answer&&e.key==='Escape'){e.preventDefault();turn(0)}})
  function seek(t){
    const n=Math.min(flock.length,Math.floor(t/.76*flock.length))
    chosen.clear()
    for(let i=0;i<n;i++)chosen.add(i)
    draw(Math.max(0,Math.min(1,(t-.79)/.21)))
  }
  draw(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
