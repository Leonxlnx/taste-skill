export const meta={
  id:'night-garden-plates',title:'A flower in infrared',kind:'layout',brand:'Night Garden',role:'feature',ratio:1.55,
  parts:['sunflower-parallax'],tags:['botany','infrared','magnifier','photography'],
  use:'Superimpose an etching on the Sunflower Galaxy, then use a moving loupe to inspect the infrared photograph.',
  interaction:'Pull the glass plates together or tap to align them. Choose Inspect M63 and move the magnifier with a pointer or the arrow keys.',
  defaults:{brandName:'Night Garden',paper:'#e1d7ed',ink:'#371b43',accent:'#875623',font:'Instrument Serif, Georgia, serif',
    imprint:'Night Garden',plate:'Helianthus',images:['@cosmos/7'],duration:3300,
    photoName:'M63',photoMedium:'infrared',alt:'Infrared photograph of the Sunflower Galaxy',
    comparison:'Slide the etched sunflower over the galaxy that shares its name. Where the seeds would be, a bright knot of stars.',
    detail:'Follow the spiral arms out from the centre. Infrared image by NASA, JPL-Caltech and the SINGS Team.'}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .study{position:absolute;inset:0;background:linear-gradient(123deg,#fff7,transparent 58%,#65557720)}
    .spine{position:absolute;left:2.1cqw;width:12.3cqw;top:4.7cqh;bottom:4.7cqh;pointer-events:none;
      display:flex;flex-direction:column;align-items:center;justify-content:space-between}
    .name{display:block;width:100%;height:83%;overflow:visible}
    .name text{font-family:var(--font);fill:currentColor;letter-spacing:-.052em}
    .blossom{height:12cqh;max-width:83%;fill:none;stroke:var(--accent);stroke-width:1.24}
    .bench{position:absolute;inset:0 0 19% 15%;isolation:isolate}
    .table,.loupe{position:absolute;inset:0;width:100%;height:100%}
    .table{mask-image:linear-gradient(90deg,transparent,#000 5%,#000 97%,transparent),linear-gradient(transparent,#000 6%,#000 95%,transparent);mask-composite:intersect}
    .bench:focus-within{outline:2px solid var(--accent);outline-offset:-6px}
    .loupe{display:grid;place-items:center;overflow:hidden}
    .plate{width:min(72cqh,77cqw);aspect-ratio:1;position:relative;cursor:crosshair;outline-offset:4px;
      touch-action:pan-y;box-shadow:0 1.1cqh 3cqh #25122a36;user-select:none;background:var(--ink)}
    .plate img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;max-width:none}
    .glass{position:absolute;width:37%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;
      pointer-events:none;box-shadow:0 0 0 2px var(--paper),0 0 0 5px var(--accent),0 1.3cqh 2.7cqh #12081199}
    .glass img{width:650%;height:650%;max-width:none}
    .caption{position:absolute;inset:auto 5cqw 3.6cqh 18cqw;max-height:17.5cqh;overflow:auto;scrollbar-width:thin;
      display:flex;align-items:center;justify-content:space-between;gap:4.1cqw;padding:.55cqh 0}
    p{margin:0;max-width:49ch;font:420 min(2.07cqw,3.54cqh)/1.17 Newsreader,Georgia,serif;
      letter-spacing:-.026em;overflow-wrap:anywhere;text-wrap:pretty}
    button{display:flex;flex:none;gap:.44em;align-items:center;background:transparent;
      font-size:min(3cqw,4.95cqh);letter-spacing:-.035em;border:none;cursor:pointer;padding:.14em;outline-offset:-1px}
    button svg{width:.9em;height:.9em;fill:none;stroke:currentColor;stroke-width:1.5;transition:scale .25s}
    button:hover svg{scale:1.14}
    button:hover span{text-decoration:underline;text-decoration-thickness:.039em;text-underline-offset:.1em}
    [hidden]{display:none}
    @container (aspect-ratio < 1){
      .spine{inset:3cqh 6cqw auto;width:auto;height:10cqh;flex-direction:row-reverse}
      .name{height:100%;width:77%}
      .blossom{width:16cqw;height:8cqh;max-width:none}
      .bench{inset:13% 0 24%}
      .caption{inset:76% 7cqw 1.7cqh;max-height:none;flex-direction:column;align-items:center;gap:1cqh;
        justify-content:flex-start;text-align:center;padding:1cqh 0;scrollbar-width:thin}
      p{font-size:min(5.15cqw,3.03cqh);margin-top:auto;max-width:35ch;text-wrap:balance}
      button{font-size:min(7.5cqw,4.2cqh);min-height:44px;margin-bottom:auto}
      .plate{width:min(86cqw,55cqh)}
    }
  `)
  const imprint=String(p.imprint&&p.imprint!==meta.defaults.imprint?p.imprint:brandName)
  const study=api.el('section',{class:'study','aria-label':imprint},root)
  const spine=api.el('div',{class:'spine'},study)
  const blossom=api.svg('svg',{class:'blossom',viewBox:'-52 -52 104 104','aria-hidden':true},spine)
  for(let i=0;i<13;i++){
    api.svg('path',{d:'M0 0Q-16 -23 0 -49Q16 -23 0 0',transform:'rotate('+(360*i/13)+')'},blossom)
  }
  api.svg('circle',{r:9,fill:'var(--paper)'},blossom)
  api.svg('circle',{r:4,fill:'var(--accent)'},blossom)
  const name=api.svg('svg',{class:'name',preserveAspectRatio:'none','aria-label':imprint,role:'img'},spine)
  if(imprint===meta.brand){
    const mark=api.svg('text',{x:0,y:121,textLength:640,lengthAdjust:'spacingAndGlyphs','font-size':Math.min(151,1920/Math.max(1,String(p.imprint).length))},name,p.imprint)
    api.resize((w,h)=>{
      name.setAttribute('viewBox',w<h?'0 0 640 158':'0 0 158 640')
      mark.setAttribute('transform',w<h?'translate(0 0)':'translate(0 640) rotate(-90)')
    })
  }else{
    // Rotate the fitted word, preserving the proportions of the serif face.
    name.setAttribute('preserveAspectRatio','xMidYMid meet')
    const bounds=api.svg('g',{},name)
    const word=api.svg('text',{x:0,y:0,'font-size':150},bounds,imprint)
    function fit(){
      const across=root.clientWidth<root.clientHeight
      word.setAttribute('transform',across?'translate(0 0)':'rotate(-90)')
      const box=bounds.getBBox?.()
      const length=84*Array.from(imprint).length+22
      const frame=box?.width&&box.height?[box.x-3,box.y-3,box.width+6,box.height+6]:
        across?[-5,-140,length,185]:[-140,-length,185,length+5]
      name.setAttribute('viewBox',frame.join(' '))
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const bench=api.el('div',{class:'bench'},study)
  const table=api.el('div',{class:'table'},bench)
  const pair=api.part('sunflower-parallax',table,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,
    text:p.plate,images:p.images,duration:p.duration})
  const loupe=api.el('div',{class:'loupe',hidden:true},bench)
  const photoName=String(p.photoName??'').trim()
  const subject=[photoName,String(p.photoMedium??'').trim()].filter(Boolean).join(', ')
  const instructions='Move the loupe with arrow keys. Home returns to the centre.'
  const plate=api.el('div',{class:'plate',tabindex:'0',role:'group','aria-label':subject?subject+'. '+instructions:instructions},loupe)
  api.el('img',{src:p.images[0],alt:String(p.alt??'').trim(),draggable:false},plate)
  const glass=api.el('div',{class:'glass','aria-hidden':true},plate)
  const detail=api.el('img',{src:p.images[0],alt:'',draggable:false},glass)
  const caption=api.el('div',{class:'caption'},study)
  const line=api.el('p',{'aria-live':'polite'},caption,p.comparison)
  const button=api.el('button',{type:'button','aria-expanded':'false'},caption)
  const icon=api.svg('svg',{viewBox:'0 0 26 26','aria-hidden':true},button)
  api.svg('circle',{cx:10.8,cy:10.8,r:9.6},icon)
  api.svg('path',{d:'M17.5 17.5 25 25M6 10.8H15.6'},icon)
  const plus=api.svg('path',{d:'M10.8 6V15.6'},icon)
  const inspectLabel=photoName?'Inspect '+photoName:'Inspect'
  const word=api.el('span',{},button,inspectLabel)
  let u=.56,v=.46,open=false
  const limit=x=>Math.min(.92,Math.max(.08,x))
  function inspect(x,y){
    u=limit(x);v=limit(y)
    // Keep the rim over the plate and let the last strip of detail travel underneath it.
    const px=Math.max(.19,Math.min(.81,u)),py=Math.max(.19,Math.min(.81,v))
    glass.style.left=100*px+'%';glass.style.top=100*py+'%'
    detail.style.left=(50-650*u)+'%';detail.style.top=(50-650*v)+'%'
  }
  function follow(e){
    const box=plate.getBoundingClientRect()
    inspect((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  }
  function expand(next,focus){
    if(open===next)return
    open=next
    table.inert=open
    table.style.visibility=open?'hidden':'visible'
    loupe.hidden=!open
    button.setAttribute('aria-expanded',String(open))
    plus.style.display=open?'none':''
    word.textContent=open?'Both plates':inspectLabel
    line.textContent=open?p.detail:p.comparison
    if(focus)(open?plate:button).focus({preventScroll:true})
  }
  api.on(plate,'pointerdown',e=>{if(e.isPrimary){plate.setPointerCapture(e.pointerId);follow(e)}})
  api.on(plate,'pointermove',e=>{if(e.isPrimary)follow(e)})
  api.on(plate,'keydown',e=>{
    if(e.key==='Escape'){expand(false,true);return}
    const step=e.shiftKey?.14:.05
    const point={ArrowRight:[u+step,v],ArrowLeft:[u-step,v],ArrowUp:[u,v-step],ArrowDown:[u,v+step],Home:[.5,.5]}[e.key]
    if(point){e.preventDefault();inspect(...point)}
  })
  api.on(button,'click',e=>{
    api.stop();expand(!open,e.detail===0)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:+open},bubbles:true,composed:true}))
  })
  inspect(u,v)
  function seek(t){expand(false,false);pair.seek(t)}
  return {seek,play:()=>{expand(false,false);pair.play()}}
}
