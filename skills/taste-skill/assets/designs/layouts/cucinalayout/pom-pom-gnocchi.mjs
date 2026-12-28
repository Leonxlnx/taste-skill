export const meta={
  id:'pom-pom-gnocchi',kind:'layout',title:'One tin of Pom Pom',role:'feature',brand:'Pom Pom',
  parts:['latta-rossa','signpainters-pull'],tags:['tomato','packaging','recipe','tin','gnocchi'],ratio:1.55,
  use:'Turn a tin of chopped tomatoes to read the shopping list, then open a two-person dinner recipe.',
  interaction:'Drag or tap the tin to turn the label. Choose One-tin gnocchi for the full recipe and Back to the tin to close it.',
  defaults:{brandName:'Pom Pom',paper:'#ffbbd0',ink:'#8f1024',accent:'#fff286',font:'Anton, Impact, sans-serif',duration:4300,
    images:['@kitchen/3','@kitchen/9'],product:'Pom Pom',line:'Chopped tomatoes',
    recipe:'One-tin gnocchi',serves:'Serves two',
    ingredients:['400 g tomatoes','500 g gnocchi','Garlic & chilli oil','Spinach & breadcrumbs'],
    method:['For a quick arrabbiata sauce, soften a sliced garlic clove in a spoonful of chilli oil. Add the tomatoes and simmer for 10 minutes.',
      'Boil the gnocchi as directed on the packet. Drain and toss in the sauce with a handful of spinach. Finish with toasted breadcrumbs.']}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg}=api
  api.css(`
    .counter{position:absolute;inset:0;isolation:isolate}
    .paint{position:absolute;inset:0 0 9.5%}
    .packet,.dish{position:relative;width:100%;height:100%;overflow:hidden;background:var(--paper);color:var(--ink)}
    .word{position:absolute;top:21%;height:55%;width:31%;margin:0;overflow:visible}
    .left{left:2.1%;transform:rotate(-5deg)}
    .right{right:2.1%;transform:rotate(5deg)}
    .tin{position:absolute;top:3%;height:88%;left:29%;width:42%;filter:drop-shadow(.8cqmin 1.8cqmin 1.38cqmin #60071430)}
    .cue{position:absolute;inset:auto 0 8.5%;display:flex;align-items:center;justify-content:center;gap:1.2em;pointer-events:none;font:600 min(1.43cqw,2.52cqh)/1.12 'DM Sans',Arial,sans-serif;letter-spacing:-.032em}
    .cue svg{width:3.3em;height:1.15em}
    .tray{position:absolute;z-index:2;left:0;bottom:0;height:16%;width:100%;border:0;background:var(--ink);color:var(--accent);clip-path:ellipse(66% 100% at 50% 100%);display:flex;justify-content:center;align-items:center;gap:1.65cqw;cursor:pointer;padding:1.5cqh 0 0}
    .tray span{max-width:76%;font:400 min(5.1cqw,9.1cqh)/1 'Instrument Serif',Georgia,serif;letter-spacing:-.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:.1em}
    .tray:focus-visible span{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.05em}
    .tray svg{width:5.7cqw;height:5.9cqh;transition:translate .24s ease}
    @media(hover:hover){.tray:hover svg{translate:.85cqw}.tray.back:hover svg{translate:-.85cqw}}
    .tray.back svg{transform:rotate(180deg);order:-1}
    .dish{display:flex;align-items:center;background:var(--accent)}
    .photo{position:absolute;right:-12%;top:50%;width:64%;height:auto;aspect-ratio:1;border-radius:50%;object-fit:cover;transform:translateY(-50%)}
    .copy{margin-left:5.25cqw;width:39.2%;position:relative;max-height:88%;overflow:auto;scrollbar-width:thin;padding-block:2.2cqh 4cqh}
    .copy h2{margin:0 0 3cqh;text-transform:uppercase;font:400 min(6.7cqw,10cqh)/1.02 var(--font);letter-spacing:-.04em;text-wrap:balance;overflow-wrap:anywhere}
    .copy p{font:500 min(1.5cqw,2.52cqh)/1.34 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;margin:0 0 .92em;overflow-wrap:anywhere;text-wrap:pretty}
    .copy p:first-of-type{font-weight:750}
    .copy p:last-of-type{margin:0}
    @container (aspect-ratio < 11/10){
      .word{width:43%;top:5%;height:25%}
      .left{left:5%}.right{right:5%}
      .tin{top:29%;height:56%;left:7%;width:86%}
      .cue{font-size:min(4.1cqw,2.4cqh);gap:.6em;bottom:9%}
      .tray{gap:3.4cqw;height:15.5%;clip-path:ellipse(79% 100% at 50% 100%)}
      .tray span{font-size:min(10.3cqw,6.6cqh)}
      .tray svg{width:9cqw;height:5cqh}
      .dish{display:block}
      .photo{right:50%;top:auto;bottom:62%;width:100%;height:61%;transform:translateX(50%);border-radius:0 0 50% 50%;object-position:50% 65%}
      .copy{position:absolute;inset:38% 0 4%;margin:0;padding:2.8cqh 6cqw;width:auto;max-height:none}
      .copy h2{font-size:min(10cqw,6.5cqh);margin:0 0 2cqh}
      .copy p{font-size:min(4.1cqw,2.24cqh);line-height:1.29;margin-bottom:.75em}
    }
    @container (aspect-ratio < 3/5){
      .word{height:22%}.tin{top:24%;height:61%;width:100%;left:0}
    }
    @container (aspect-ratio > 2/1){
      .word{width:34%;height:64%;top:14%}.copy{width:37%}
    }
  `)
  const counter=el('section',{class:'counter','aria-label':brand+' chopped tomatoes'},root)
  const paint=el('div',{class:'paint'},counter)
  const front=el('div',{class:'packet'}),dish=el('article',{class:'dish'})
  // Balance the lettering on either side of the tin, breaking at a word space when possible.
  const chars=Array.from(brand.toUpperCase())
  const middle=Math.ceil(chars.length/2)
  const gap=chars.reduce((at,c,i)=>c===' '&&Math.abs(i-middle)<Math.abs(at-middle)?i:at,-1)
  const cut=gap>0?gap:middle
  const halves=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()]
  if(!halves[1])halves[1]=halves[0]
  // Tapered stems, a pear-shaped counter and a lobed O cut from a single colour.
  for(const side of ['left','right']){
    const word=svg('svg',{class:'word '+side,viewBox:'0 0 411 336',preserveAspectRatio:'none','aria-hidden':true},front)
    if(brand!==meta.brand){
      const line=halves[side==='left'?0:1]
      const units=Array.from(line).reduce((sum,c)=>sum+(/[I!.,' ]/.test(c)?.25:/[MW]/.test(c)?.73:.51),0)
      const size=Math.min(326,560/units)
      svg('text',{x:205.5,y:168+.4*size,'font-size':size,'letter-spacing':'-.02em','text-anchor':'middle',
        textLength:Math.min(385,units*size),lengthAdjust:'spacingAndGlyphs',fill:'currentColor'},word,line)
      continue
    }
    svg('path',{fill:'currentColor','fill-rule':'evenodd',d:[
      'M4 20Q16 10 54 9C108 6 137 18 137 108C137 182 117 210 69 210L74 314Q52 329 13 321ZM65 59L68 160C84 160 85 143 84 108Q83 56 65 59Z',
      'M198 2C237 -4 259 20 258 165C257 299 248 334 195 333C147 334 136 302 136 174C136 38 146 5 198 2ZM198 53C186 53 187 86 187 170C187 257 185 281 196 281C208 281 206 245 207 164C208 74 208 53 198 53Z',
      'M262 318L267 19Q295 8 324 12L337 136L354 11Q387 8 406 20L409 319Q386 326 361 322L362 194L349 302L322 302L310 191L309 320Q283 326 262 318Z'
    ].join(' ')},word)
  }
  const holder=el('div',{class:'tin'},front),items=(Array.isArray(p.ingredients)&&p.ingredients.length?p.ingredients:meta.defaults.ingredients).map(String)
  const product=p.product===meta.defaults.product?brand:p.product
  const tin=api.part('latta-rossa',holder,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,product,line:p.line,pairings:items,images:(p.images||[]).slice(0,1),duration:p.duration*.57})
  const hint=el('div',{class:'cue'},front)
  const spin=svg('svg',{viewBox:'0 0 92 32',fill:'none',stroke:'currentColor','stroke-width':2.8,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},hint)
  svg('path',{d:'M11 7C-12 21 21 27 47 27S106 19 80 7M10 19L13 5L1 4M82 19L79 5L91 4'},spin)
  el('span',{},hint,'Turn the tin for the shopping list')
  const files=(p.images||[]).filter(Boolean)
  if(files.length)el('img',{class:'photo',src:files[1%files.length],alt:String(p.recipe)},dish)
  const copy=el('div',{class:'copy',role:'region',tabindex:'0','aria-label':'Ingredients and method'},dish)
  el('h2',{},copy,p.recipe)
  el('p',{},copy,String(p.serves)+' · '+items.join(', ')+'.')
  for(const line of Array.isArray(p.method)?p.method:meta.defaults.method)el('p',{},copy,line)
  const reveal=api.transition('signpainters-pull',paint,front,dish,{ink:p.ink,paper:p.paper,accent:p.accent})
  const tray=el('button',{class:'tray',type:'button'},counter),label=el('span',{},tray)
  const arrow=svg('svg',{viewBox:'0 0 100 48',fill:'none',stroke:'currentColor','stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},tray)
  svg('path',{d:'M4 24H95M72 3L95 24L72 45'},arrow)
  let progress=0,open=false
  function pose(t){
    progress=t
    reveal.seek(t)
    open=t>=.5
    tray.classList.toggle('back',open)
    tray.setAttribute('aria-expanded',String(open))
    label.textContent=open?'Back to the tin':p.recipe
  }
  function change(goal){
    const from=progress
    if(goal)copy.scrollTop=0
    api.tween(p.duration*.29*Math.abs(goal-from),t=>pose(from+(goal-from)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:goal},bubbles:true,composed:true}))
  }
  api.on(tray,'click',()=>change(open?0:1))
  api.on(counter,'keydown',event=>{if(event.key==='Escape'&&progress){change(0);tray.focus({preventScroll:true})}})
  for(const type of ['pointerdown','keydown'])api.on(holder,type,()=>{api.stop();pose(0)},true)
  function seek(t){tin.seek(Math.min(.5,t/.98));pose(Math.max(0,Math.min(1,(t-.56)/.38)))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
