export const meta={
  id:'sprig-supper',kind:'layout',title:'At the herb press',brand:'Sprig',role:'feature',ratio:1.55,
  parts:['erbario-da-cucina','vellum-dogear'],tags:['cookbook','herbs','illustration','pairing','page'],
  use:'Leaf through a small collection of finishing techniques by selecting a botanical engraving.',
  interaction:'Pick rosemary, sage or thyme to turn to its supper suggestion. Arrow keys move between sprigs.',
  defaults:{brandName:'Sprig',paper:'#e5ecff',ink:'#19392e',accent:'#90305b',font:'Instrument Serif, Georgia, serif',duration:4650,
    title:'Sprig',instruction:'Pick a herb to see how to use it.',
    images:['@kitchen/5','@kitchen/7','@kitchen/0'],
    pairings:['Rosemary & sea salt','Sage & broth','Thyme & tomatoes'],
    dishes:['Salted focaccia','Tortellini in broth','Burrata & tomatoes'],
    methods:['Warm a rosemary sprig in olive oil, then lift it out. Brush the oil over the dimpled dough and scatter coarse sea salt on top before baking.',
      'Steep two sage leaves in hot broth for five minutes. Lift them out, then simmer the tortellini in the broth and ladle into warm bowls.',
      'Warm cherry tomatoes in olive oil with a sprig of thyme. Remove the sprig and spoon the tomatoes around the burrata. Serve with basil and sourdough.']}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg}=api
  api.css(`
    .book{position:absolute;inset:0;display:grid;grid-template-columns:58% 42%}
    .folio{display:grid;grid-template-rows:34% 55% 11%;min-width:0;min-height:0}
    .mast{display:flex;align-items:end;justify-content:center;gap:3.3cqw;padding-bottom:2cqh}
    h1{--name-size:min(14.5cqw,26cqh);font-size:var(--name-size);font-weight:400;line-height:.96;letter-spacing:-.071em;margin:0;white-space:nowrap;overflow:hidden;padding:.04em .07em .12em .02em;text-overflow:ellipsis;max-width:67%}
    .wood{color:var(--accent);height:min(7.5cqw,14cqh);width:5.7cqw;flex:none;align-self:center;transform:translateY(4cqh)}
    .wood:last-child{transform:translateY(4cqh) scaleX(-1)}
    .herbs{width:100%;height:100%;min-height:0}
    .invitation{align-self:start;text-align:center;margin:0;padding:1.6cqh 4cqw 0;font:500 min(1.38cqw,2.4cqh)/1.35 'DM Sans',Arial,sans-serif;letter-spacing:-.028em;overflow-wrap:anywhere}
    .leaves{position:relative;width:100%;height:100%;overflow:hidden}
    .page{width:100%;height:100%;container-type:size}
    .leaf{width:100%;height:100%;display:flex;flex-direction:column;justify-content:safe center;align-items:center;text-align:center;background:var(--ink);color:var(--paper);padding:3cqh 9cqw;overflow:auto;scrollbar-width:thin}
    .still{width:min(67cqw,48cqh);height:min(80cqw,50cqh);min-height:24cqh;position:relative;flex-shrink:.95}
    .still svg{display:block;width:100%;height:100%;overflow:visible}
    .leaf h2{flex:none;font:400 min(10.1cqw,7.6cqh)/1.03 var(--font);letter-spacing:-.035em;margin:3.8cqh 0 1.65cqh;text-wrap:balance;overflow-wrap:anywhere;max-width:100%}
    .leaf p{margin:0;max-width:33ch;font:400 min(3.3cqw,2.55cqh)/1.44 'DM Sans',Arial,sans-serif;letter-spacing:-.021em;text-wrap:pretty;overflow-wrap:anywhere}
    @container (aspect-ratio < 11/10){
      .book{grid-template-columns:100%;grid-template-rows:56% 44%}
      .folio{grid-template-rows:28% 62% 10%}
      .mast{padding:0;gap:6cqw;align-items:center}
      h1{--name-size:min(26cqw,14cqh)}
      .wood{width:10cqw;height:8cqh;transform:none}.wood:last-child{transform:scaleX(-1)}
      .invitation{font-size:min(3.75cqw,2.16cqh);padding-top:0}
    }
    @container (aspect-ratio > 97/100){
      .leaf{display:grid;grid-template-columns:40% 1fr;grid-template-rows:auto auto;column-gap:4.7cqw;padding:5.5cqh 5cqw;text-align:left;justify-content:start;align-items:center;align-content:safe center}
      .still{grid-column:1;grid-row:1/3;min-height:0;height:min(55cqw,77cqh);width:100%}
      .leaf h2{grid-column:2;grid-row:1;align-self:end;font-size:min(8.7cqw,11.9cqh);margin:0 0 2.85cqh;text-wrap:balance}
      .leaf p{grid-column:2;grid-row:2;align-self:start;font-size:min(3.8cqw,4.77cqh);line-height:1.33}
    }
    @container (aspect-ratio > 2/1){
      .folio{grid-template-rows:29% 60% 11%}.mast{padding:0}
    }
  `)
  const book=el('section',{class:'book','aria-label':brand+' supper ideas'},root)
  const folio=el('div',{class:'folio'},book),mast=el('div',{class:'mast'},folio)
  function blossom(){
    const wood=svg('svg',{class:'wood',viewBox:'0 0 84 120','aria-hidden':true},mast)
    svg('path',{d:'M67 115Q32 95 30 39M41 88Q27 81 17 61M37 69Q53 64 58 45',stroke:'currentColor',fill:'none','stroke-width':2.2},wood)
    for(const d of ['M34 77C7 80 7 61 2 48C19 49 34 57 34 77Z','M34 72Q34 43 70 40Q64 68 34 72Z','M45 95Q54 66 81 69Q74 91 45 95Z','M56 108Q20 114 10 87Q42 84 56 108Z'])svg('path',{d,fill:'currentColor'},wood)
    for(let i=0;i<8;i++)svg('path',{d:'M30 30C4 10 49 -6 30 30Z',transform:'rotate('+i*45+' 30 30)',fill:'currentColor'},wood)
    svg('circle',{cx:30,cy:30,r:6.5,stroke:'currentColor','stroke-width':1.8,fill:'var(--paper)'},wood)
  }
  blossom()
  const heading=el('h1',{},mast,p.title===meta.defaults.title?brand:p.title)
  blossom()
  if(brand!==meta.brand&&p.title===meta.defaults.title){
    folio.style.gridTemplateColumns='minmax(0,1fr)'
    heading.style.textOverflow='clip'
    // The ornaments reserve the same space on both sides of the title.
    function fit(){
      heading.style.removeProperty('font-size')
      const width=heading.clientWidth,full=heading.scrollWidth
      if(width>0&&full>width)heading.style.fontSize='calc(var(--name-size) * '+(.975*width/full)+')'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const plant=el('div',{class:'herbs'},folio)
  el('p',{class:'invitation'},folio,p.instruction)
  const herbs=api.part('erbario-da-cucina',plant,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration*.65,pairings:p.pairings})
  const leaves=el('div',{class:'leaves'},book)
  const files=(p.images||[]).filter(Boolean)
  const fields=(k,i)=>String(p[k]?.[i]||meta.defaults[k][i])
  function makeFace(id){
    const sheet=el('article',{class:'page','aria-live':id==='sprig-front'?'polite':null})
    const inner=el('div',{class:'leaf'},sheet)
    const frame=el('div',{class:'still'},inner)
    const plate=svg('svg',{viewBox:'0 0 340 402',preserveAspectRatio:'xMidYMid meet','aria-hidden':true},frame)
    const defs=svg('defs',{},plate),clip=svg('clipPath',{id},defs)
    // A fluted window like the pressed edge of a pastry shell.
    const edge=[]
    for(let i=0;i<432;i++){
      const t=i*Math.PI/216,r=1+.016*Math.cos(t*24)
      edge.push([170+163*r*Math.cos(t),201+191*r*Math.sin(t)])
    }
    const contour='M'+edge.map(a=>a.map(v=>v.toFixed(2)).join(' ')).join('L')+'Z'
    svg('path',{d:contour},clip)
    const img=svg('image',{width:340,height:402,preserveAspectRatio:'xMidYMid slice','clip-path':'url(#'+id+')'},plate)
    svg('path',{d:contour,fill:'none',stroke:'var(--paper)','stroke-width':1.2,transform:'translate(170 201) scale(1.027) translate(-170 -201)'},plate)
    const name=el('h2',{},inner),copy=el('p',{},inner)
    let showing=-1
    function fill(i){
      if(i===showing)return
      showing=i
      if(files.length)img.setAttribute('href',files[i%files.length])
      name.textContent=fields('dishes',i);copy.textContent=fields('methods',i)
      inner.scrollTop=0
    }
    return {sheet,fill}
  }
  const front=makeFace('sprig-front'),back=makeFace('sprig-back')
  front.fill(1);back.fill(0)
  const turn=api.transition('vellum-dogear',leaves,front.sheet,back.sheet,{paper:p.paper,ink:p.ink,accent:p.accent,duration:p.duration*.2})
  let chosen=1
  function pose(a,b,t){
    front.fill(t===1?b:a);back.fill(b);turn.seek(t===1?0:t)
    chosen=t<.5?a:b
  }
  api.on(plant,'select',event=>{
    api.stop()
    const goal=event.detail.index,from=chosen
    if(from===goal){pose(goal,goal,0);return}
    api.tween(p.duration*.2,t=>pose(from,goal,t))
  })
  function seek(t){
    herbs.seek(t)
    const segment=t<.5?t:t-.5
    pose(t<.5?1:0,t<.5?0:2,Math.max(0,Math.min(1,(segment-.14)/.22)))
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
