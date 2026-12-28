export const meta={
  id:'batch-water-ticket',kind:'layout',title:'A baker’s water ticket',role:'chooser',brand:'Batch',
  parts:['crumb-tide'],tags:['dough','baking','water','hydration','calculator'],ratio:1.55,
  use:'Start with the flour for a loaf, two baguettes or a tray of focaccia and find the water weight for a chosen hydration.',
  interaction:'Choose a bread to load its flour and starting hydration. Drag the waterline up or down, tap a height or use the arrow keys to fine-tune the percentage.',
  defaults:{brandName:'Batch',paper:'#f4f8ff',ink:'#171928',accent:'#084abe',font:'Archivo, Arial, sans-serif',duration:2900,
    title:'Batch',images:['@kitchen/5'],breads:['Tin loaf','Baguettes','Focaccia'],flour:[450,380,500],hydration:[65,70,78],
    prompt:'Drag the waterline to set hydration.'}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg}=api
  api.css(`
    .worktop,.crust{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 35%;background:var(--ink)}
    .paper{position:absolute;top:7%;right:10%;width:min(82cqh,60cqw);height:86%;transform:rotate(3.75deg);filter:drop-shadow(.8cqh 1.15cqh .28cqh #1106004a) drop-shadow(1.7cqh 2.4cqh 1.5cqh #12070055);container-type:size}
    .ticket{height:100%;width:100%;background:var(--paper);display:grid;grid-template-rows:23% 17% 9% 51%}
    .head{margin:0 6.5%;display:flex;align-items:center;justify-content:space-between;gap:4cqw;padding-top:1.4cqh;background:repeating-linear-gradient(90deg,currentColor 0 1.2cqw,transparent 1.2cqw 2cqw) bottom left/100% .23cqh no-repeat}
    .head h1{font-size:min(19.2cqw,14.4cqh);font-weight:900;letter-spacing:-.088em;line-height:1;margin:0;padding:0 .105em .07em 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .head p{font-size:min(4.05cqw,3.8cqh);margin:0;text-align:right;font-weight:650;letter-spacing:-.052em;line-height:1.02;flex:none}
    .types{display:flex;gap:1cqw;padding:1.7cqh 4.7cqw 0;min-height:0}
    .loaf{flex:1;background:none;cursor:pointer;border:0;padding:.4cqh 0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.85cqh;min-width:0;font:600 min(3.75cqw,3.2cqh)/1.07 var(--font);letter-spacing:-.045em;outline-offset:0}
    .loaf span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:.12em}
    .loaf svg{width:85%;height:7.3cqh;overflow:visible;fill:none;stroke:currentColor;stroke-width:3.1;stroke-linecap:round;stroke-linejoin:round;transition:transform .28s ease}
    .loaf[aria-pressed=true]{color:var(--accent)}
    .loaf[aria-pressed=true] .outline{fill:currentColor}
    .loaf[aria-pressed=true] .incision{stroke:var(--paper)}
    @media(hover:hover){.loaf:hover svg{transform:translateY(-.45cqh)}}
    .prompt{margin:0 4cqw;text-align:center;align-self:center;font-size:min(3.72cqw,3cqh);letter-spacing:-.036em;font-weight:500;line-height:1.15;text-wrap:pretty;overflow-wrap:anywhere}
    .water{width:100%;height:100%;min-height:0}
    @container (aspect-ratio < 11/10){.paper{width:min(87cqw,76cqh);height:min(84cqh,132cqw);top:50%;right:50%;transform:translate(50%,-50%) rotate(2.8deg)}}
    @container (aspect-ratio > 2/1){.paper{right:13%;width:91cqh}}
  `)
  const bench=el('section',{class:'worktop','aria-label':brand+' bread hydration calculator'},root)
  const files=(p.images||[]).filter(Boolean)
  if(files.length)el('img',{class:'crust',src:files[0],alt:'',draggable:false},bench)
  const paper=el('div',{class:'paper'},bench),ticket=el('div',{class:'ticket'},paper)
  const teeth=Array.from({length:101},(_,i)=>i)
  const edge=(i,bottom)=>i+'% '+(bottom?100-(i%2)*.74:i%2*.74)+'%'
  ticket.style.clipPath='polygon('+teeth.map(i=>edge(i,false)).concat(teeth.map(i=>edge(100-i,true))).join(',')+')'
  const head=el('div',{class:'head'},ticket)
  const heading=el('h1',{},head,p.title===meta.defaults.title?brand:p.title)
  const description=el('p',{},head,'Flour & water')
  el('br',{},description)
  el('span',{},description,'calculator')
  if(brand!==meta.brand&&p.title===meta.defaults.title){
    ticket.style.gridTemplateColumns='minmax(0,1fr)'
    heading.style.textOverflow='clip'
    // Fit the printed name again when the custom face finishes loading.
    function fit(){
      heading.style.removeProperty('font-size')
      const width=heading.clientWidth,full=heading.scrollWidth
      if(width>0&&full>width)heading.style.fontSize='calc(min(19.2cqw,14.4cqh) * '+(.975*width/full)+')'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const options=el('div',{class:'types',role:'group','aria-label':'Starting recipes'},ticket)
  el('p',{class:'prompt'},ticket,p.prompt)
  const water=el('div',{class:'water'},ticket)
  const drawings=[
    ['M23 27C18 14 29 5 41 6Q53 -1 64 6Q76 0 88 8C101 11 109 23 98 32L95 55H29Z',
      'M26 30Q64 34 97 30M44 7Q56 16 50 27M65 6Q78 14 74 28M35 37L37 50M43 37L45 50M52 37L53 50'],
    ['M6 38Q9 23 33 16L90 3Q106 0 112 6Q111 19 89 23L28 38Q13 42 6 38ZM12 53Q22 40 39 36L95 22Q110 18 115 24Q110 36 93 41L37 56Q21 60 12 53Z',
      'M32 20Q42 22 42 31M52 15Q62 17 62 26M72 10Q83 12 82 21M39 41Q49 41 49 49M60 35Q70 36 69 44M82 29Q91 30 91 38'],
    ['M9 29Q10 25 15 24L48 7Q50 4 58 5L102 11Q111 11 111 18V32Q111 36 103 39L73 55Q70 58 60 57L16 50Q10 49 10 43Z',
      'M13 30L61 37Q67 38 73 35L107 17M67 39V54M30 24L34 25M43 17L46 19M55 12L60 13M48 27L52 28M63 21L66 22M74 14L78 15M67 30L70 30M81 24L84 25M94 17L97 18M22 39V42M33 40V44M46 42V45M55 45V47M78 42L80 41M92 37L94 36']
  ]
  let current=2
  const val=(name,i)=>p[name]?.[i]??meta.defaults[name][i]
  const data=i=>({flour:val('flour',i),hydration:val('hydration',i)})
  const tank=api.part('crumb-tide',water,{paper:p.paper,ink:p.ink,accent:p.accent,font:'Anton, Impact, sans-serif',duration:p.duration,images:files.slice(0,1),...data(current)})
  const buttons=drawings.map(([outline,incision],i)=>{
    const b=el('button',{class:'loaf',type:'button','aria-pressed':i===current,
      'aria-label':val('breads',i)+', start at '+val('flour',i)+' grams of flour and '+val('hydration',i)+' percent hydration'},options)
    const mark=svg('svg',{viewBox:'0 0 120 62','aria-hidden':true},b)
    svg('path',{class:'outline',d:outline},mark)
    svg('path',{class:'incision',d:incision},mark)
    el('span',{},b,val('breads',i))
    api.on(b,'click',()=>choose(i))
    api.on(b,'keydown',e=>{
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key]
      if(d){e.preventDefault();const n=(i+d+3)%3;buttons[n].focus({preventScroll:true});choose(n)}
    })
    return b
  })
  function choose(i){
    current=i
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
    tank.update(data(i))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},composed:true,bubbles:true}))
  }
  return {seek:t=>tank.seek(t),play:()=>tank.play()}
}
