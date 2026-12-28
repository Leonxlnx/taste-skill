export const meta={
  id:'rilltape-field-pressings',title:'Rilltape field pressings',brand:'Rilltape',kind:'layout',role:'chooser',
  tags:['cassette','field recording','photography','collecting'],parts:['mistral-cassette'],ratio:1.62,
  use:'Pull one of three field recordings off the shelf to inspect its landscape, cassette label and running time.',
  interaction:'Choose a spine or use the arrow keys to switch editions. Spin either hub, pull across the case, or press it to wind the tape.',
  defaults:{brandName:'Rilltape',paper:'#122028',ink:'#fff9e3',accent:'#eaff4b',font:'Anton, Impact, sans-serif',
    images:['@coast/0','@coast/6','@alpine/9','@alpine/4','@city/5','@city/6'],
    editions:[['Undertow','Ocean swell','46 min'],['Icefield','Glacier drift','32 min'],['Airshaft','Concrete echo','38 min']],
    duration:4100}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,on,svg}=api
  api.css(`
    .scene,.view,.view:after,.view img{position:absolute;inset:0;width:100%;height:100%}
    .scene{isolation:isolate;overflow:hidden}
    .view{z-index:-1;background:var(--paper)}
    .view img{display:block;object-fit:cover;opacity:0;transform:scale(1.047);
      transition:opacity .62s ease,transform 1.65s cubic-bezier(.15,.55,.16,1)}
    .view img.live{opacity:1;transform:none}
    .view:after{content:'';background:linear-gradient(180deg,#00131e5e,transparent 44%),
      linear-gradient(19deg,#01050ada,transparent 59%),linear-gradient(99deg,#03152129,transparent)}
    .edition{position:absolute;inset:3.45% 3.55% auto;width:92.9%;height:30%;overflow:visible;display:block;
      pointer-events:none;fill:var(--ink);filter:drop-shadow(0 .09cqw .22cqw #0710131a)}
    .edition text{font:400 280px var(--font);letter-spacing:-.026em}
    .tape{position:absolute;right:1.5%;width:57.5%;height:68%;top:30.5%;
      mask:radial-gradient(ellipse 75% 77% at 50% 50%,#000 69%,transparent 100%)}
    .shelf{position:absolute;left:4.7%;bottom:9.55%;width:32.75%;display:flex;flex-direction:column;align-items:flex-start;
      font:600 min(2.15cqw,3.3cqh)/1.07 'Space Grotesk',Arial,sans-serif;letter-spacing:-.055em}
    .shelf h3{margin:0 0 .92em;line-height:1.09;font:inherit;max-width:100%;text-shadow:0 1px 5px #0710133d}
    .rack{width:100%;display:grid;gap:max(1px,.27cqh)}
    button{position:relative;display:grid;grid-template-columns:16% minmax(0,1fr) max-content;align-items:center;
      padding:0 5.2% 0 0;width:100%;height:min(6.7cqw,10cqh);border:0;
      font:inherit;letter-spacing:inherit;text-align:left;touch-action:manipulation;cursor:pointer;background:var(--ink);
      color:#121619;box-shadow:0 .28cqh .25cqh #010b12c4,1cqh 1.15cqh 2.2cqh #01080d54;
      transition:transform .35s cubic-bezier(.2,.8,.2,1),background-color .3s ease}
    button:before,button:after{content:'';position:absolute;inset:0;pointer-events:none}
    button:before{background:linear-gradient(90deg,#22222e4a,transparent 1.1%,#fff5 2%,transparent 3.1%,transparent 96%,#1d111015 98%,#1113),
      linear-gradient(172deg,transparent 52%,#fff2 53%,transparent 74%)}
    button:after{background:linear-gradient(0deg,#06050977,transparent 8%,transparent 83%,#fff5 91%,#20181526 99%)}
    button[aria-pressed=true]{background:var(--accent);transform:translateX(2.4cqw)}
    button:not([aria-pressed=true]):hover{transform:translateX(1cqw)}
    button:focus-visible{outline:2px solid var(--ink);outline-offset:3px;z-index:2}
    .glyph{justify-self:center;display:block;width:60%;max-height:66%}
    .title{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.15em;font-weight:700}
    .time{font-size:.64em;letter-spacing:-.028em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:7em}
    @container(aspect-ratio < 11/10){
      .edition{height:min(21cqw,16cqh);top:4.2%}
      .tape{right:0;top:17%;width:100%;height:43%}
      .shelf{width:84%;left:5%;bottom:5.25%;font-size:min(5.5cqw,3.55cqh)}
      .shelf h3{margin-bottom:1.85cqh}
      .rack{gap:.35cqh}
      button{height:min(16cqw,8.48cqh)}
      button[aria-pressed=true]{transform:translateX(5.5cqw)}
      button:not([aria-pressed=true]):hover{transform:translateX(2.4cqw)}
      .view:after{background:linear-gradient(180deg,#05141c55,transparent 34%,#010910a6 92%)}
    }
    @container(aspect-ratio < 1/2){
      .tape{top:14%;height:42%}
      .shelf{bottom:8%}
      button{height:8.45cqh}
    }
  `)
  const scene=el('div',{class:'scene'},root)
  const view=el('div',{class:'view','aria-hidden':true},scene)
  const editions=meta.defaults.editions.map((row,i)=>row.map((v,j)=>String(p.editions?.[i]?.[j]||v)))
  const photo=i=>p.images?.[i%(p.images?.length||1)]||null
  const views=editions.map((_,i)=>el('img',{src:photo(2*i),alt:'',draggable:false},view))
  const headline=svg('svg',{class:'edition',viewBox:'0 0 1380 272',preserveAspectRatio:'none','aria-hidden':true},scene)
  const title=svg('text',{x:0,y:260,textLength:1380,lengthAdjust:'spacingAndGlyphs'},headline)
  const tape=el('div',{class:'tape'},scene)
  const shelf=el('div',{class:'shelf'},scene)
  el('h3',{},shelf,'Field recordings on cassette')
  const rack=el('div',{class:'rack',role:'group','aria-label':'Select a field recording'},shelf)
  let current=0
  // Each cut has a spine mark drawn from the form of its source.
  const spines=editions.map(([name,place,time],i)=>{
    const button=el('button',{type:'button','aria-label':[name,place,time].join(', ')},rack)
    const mark=svg('svg',{class:'glyph',viewBox:'0 0 52 54','aria-hidden':true},button)
    for(let n=0;n<4;n++){
      const d=[
        'M2 12C13 12 13 3 24 3S35 12 50 12',
        'M2 13L16 4L29 12L40 2L50 9',
        'M2 12H16V2H36V12H50'
      ][i]
      svg('path',{d,transform:'translate(0 '+(n*12.7)+')',stroke:'currentColor','stroke-width':4,fill:'none'},mark)
    }
    el('span',{class:'title'},button,name)
    el('span',{class:'time'},button,time)
    on(button,'click',()=>choose(i))
    on(button,'keydown',e=>{
      const j={ArrowDown:(i+1)%3,ArrowRight:(i+1)%3,ArrowUp:(i+2)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
      if(j==null)return
      e.preventDefault();spines[j].focus({preventScroll:true});choose(j)
    })
    return button
  })
  function settings(){
    const art=photo(2*current+1)
    return {paper:'transparent',ink:p.ink,accent:p.accent,font:'Space Grotesk, Arial, sans-serif',text:brandName.toUpperCase(),
      images:art?[art]:[],line:editions[current][1],duration:p.duration}
  }
  const cassette=api.part('mistral-cassette',tape,settings())
  function show(){
    title.textContent=editions[current][0].toUpperCase()
    views.forEach((v,i)=>v.classList.toggle('live',current===i))
    spines.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)))
  }
  function choose(index){
    if(current===index){play();return}
    const direction=Math.sign(index-current)
    current=index;show();cassette.update(settings())
    api.tween(780,t=>{
      const distance=(1-t)**4
      title.setAttribute('transform','translate(0 '+(-19*distance)+')')
      tape.style.transform='translateX('+(direction*9*distance)+'%)'
      cassette.seek(.29*t)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index,name:editions[index][0]},bubbles:true,composed:true}))
  }
  function reset(){
    api.stop();tape.style.transform='none';title.removeAttribute('transform')
  }
  function seek(t){tape.style.transform='none';title.removeAttribute('transform');cassette.seek(t)}
  function play(){api.tween(p.duration,seek)}
  on(tape,'pointerdown',reset,true);on(tape,'keydown',reset,true)
  show()
  return {seek,play}
}
