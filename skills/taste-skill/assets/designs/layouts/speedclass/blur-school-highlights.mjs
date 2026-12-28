export const meta={
  id:'blur-school-highlights',title:'Blur School • Highlights',brand:'Blur School',kind:'layout',role:'story',
  parts:['rostrum-pass'],tags:['photography','exposure','test strip','detail'],ratio:1.55,
  use:'Compare half-stop changes on an exposure strip and follow the edge of a splash through a moving enlargement.',
  interaction:'Trace a path over the wide frame, then scrub the close-up. Arrow keys move the crop, Enter plots, Space plays, Escape restores. Choose a test exposure by tapping a strip or using its arrow keys.',
  defaults:{brandName:'Blur School',font:'Archivo, Arial, sans-serif',paper:'#230e19',ink:'#ffb6d2',accent:'#fff6e8',
    images:['@motion/2'],duration:4750,heading:'Highlights',zoom:3.3,
    assignment:'Catch a splash in side light at 1/1000\u00a0s. How bright can you go before the drops merge?',
    tip:'Trace the spray to see it up close.'}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .study{position:absolute;inset:0;display:grid;grid-template-columns:18% 82%;grid-template-rows:68% 32%}
    .lettering{position:relative;grid-area:1/1/3/2;color:var(--ink);margin:0}
    .lettering svg{position:absolute;left:50%;top:50%;width:95cqh;height:16.5cqw;transform:translate(-50%,-50%) rotate(-90deg);fill:currentColor}
    .lettering text{font:400 160px 'Newsreader', Georgia,serif;letter-spacing:-.065em}
    .loupe{position:relative;grid-area:1/2/2/3;min-width:0;min-height:0}
    .notes{display:grid;grid-template-columns:42% 1fr;gap:3.4cqw;padding:3.45cqh 3.8cqw 3.45cqh 0;align-items:center}
    p{margin:0}
    .assignment{font-size:min(2.27cqw,3.8cqh);font-weight:550;letter-spacing:-.043em;line-height:1.065;text-wrap:pretty;overflow-wrap:anywhere}
    .tip{color:var(--accent);line-height:1.2;font-size:min(1.43cqw,2.4cqh);letter-spacing:-.025em;margin-top:1.35cqh}
    .exposure{display:flex;flex-direction:column;justify-content:center;gap:1.1cqh;align-self:stretch}
    .samples{display:flex;height:18.3cqh}
    button{position:relative;flex:1;display:grid;grid-template-rows:1fr 4cqh;align-items:stretch;min-width:0;
      cursor:pointer;background:transparent;color:var(--accent);padding:0;border:0;font-size:min(1.55cqw,2.7cqh);letter-spacing:-.03em}
    button:focus-visible{outline-offset:3px;z-index:2}
    .slice{position:relative;overflow:hidden;user-select:none;pointer-events:none}
    .slice img{position:absolute;top:0;width:700%;height:100%;object-fit:cover;object-position:50% 77%;pointer-events:none}
    .value{align-self:end}
    button[aria-checked=true]{font-weight:800;color:var(--ink)}
    button[aria-checked=true] .slice::after,button:hover .slice::after{content:'';position:absolute;inset:0;
      box-shadow:inset 0 0 0 max(2px,.46cqmin) var(--ink)}
    button:hover .slice::after{box-shadow:inset 0 0 0 max(2px,.26cqmin) var(--accent)}
    .strip-caption{display:flex;align-items:baseline;justify-content:space-between;font-size:min(1.47cqw,2.45cqh);font-weight:670;letter-spacing:-.03em}
    .strip-caption output{color:var(--accent);font-variant-numeric:tabular-nums;font-weight:450}
    @container (max-aspect-ratio: 1.22/1){
      .study{grid-template-columns:1fr;grid-template-rows:16% 53% 31%}
      .lettering{grid-area:1/1/2/2}.lettering svg{width:93cqw;height:14.8cqh;transform:translate(-50%,-50%)}
      .loupe{grid-area:2/1/3/2}
      .notes{padding:1.9cqh 4cqw;gap:1.9cqh 4cqw}
      .assignment{font-size:min(3cqw,3.25cqh)}.tip{font-size:min(2.12cqw,2.45cqh)}
      button{font-size:min(2cqw,2.5cqh)}.strip-caption{font-size:min(2.2cqw,2.44cqh)}
    }
    @container (max-aspect-ratio:.77/1){
      .study{grid-template-rows:13% 51% 36%}
      .lettering svg{width:92cqw;height:11.8cqh}
      .notes{grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:1.65cqh;align-items:center;padding:2cqh 5cqw 2.45cqh}
      .assignment{font-size:min(5.15cqw,3.1cqh)}.tip{margin-top:.65cqh;font-size:min(3.84cqw,2.19cqh)}
      .samples{height:12cqh;min-height:min(47px,9cqh)}
      button{font-size:min(4.32cqw,2.47cqh);grid-template-rows:1fr 3.5cqh}
      .strip-caption{font-size:min(4.04cqw,2.32cqh)}.exposure{gap:.7cqh}
    }
  `)
  const sheet=api.el('section',{class:'study','aria-label':brandName+' exposure study'},root)
  const title=api.el('h2',{class:'lettering'},sheet)
  const banner=api.svg('svg',{viewBox:'0 0 800 178',preserveAspectRatio:'none'},title)
  api.svg('text',{x:3,y:132,textLength:782,lengthAdjust:'spacingAndGlyphs'},banner,p.heading)
  const loupe=api.el('div',{class:'loupe'},sheet)
  const glass=api.part('rostrum-pass',loupe,{paper:p.paper,ink:p.accent,accent:p.ink,images:p.images,
    duration:p.duration,zoom:p.zoom,path:[[.54,.76],[.60,.69],[.66,.61],[.73,.54],[.80,.48],[.87,.42]]})
  const notes=api.el('div',{class:'notes'},sheet)
  const brief=api.el('div',{},notes)
  api.el('p',{class:'assignment'},brief,p.assignment)
  api.el('p',{class:'tip'},brief,p.tip)
  const exposure=api.el('div',{class:'exposure'},notes)
  const cap=api.el('div',{class:'strip-caption'},exposure)
  api.el('span',{},cap,'Choose an exposure')
  const result=api.el('output',{'aria-live':'polite'},cap)
  const strip=api.el('div',{class:'samples',role:'radiogroup','aria-label':'Exposure preview, half stops'},exposure)
  const light=stop=>2**(stop/2.2)
  const legend=['−1½','−1','−½','0','+½','+1','+1½']
  let selected=3
  const samples=legend.map((name,i)=>{
    const button=api.el('button',{type:'button',role:'radio','aria-label':((i-3)/2)+' EV'},strip)
    const slice=api.el('span',{class:'slice'},button)
    const image=api.el('img',{src:p.images[0],alt:'',draggable:'false'},slice)
    image.style.left=(-i*100)+'%'
    image.style.filter='brightness('+light((i-3)/2)+')'
    api.el('span',{class:'value'},button,name)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      const next={ArrowLeft:i+6,ArrowDown:i+6,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:6}[e.key]
      if(typeof next!=='number')return
      e.preventDefault();choose(next%7);samples[selected].focus({preventScroll:true})
    })
    return button
  })
  function choose(i){
    const changed=selected!==i
    selected=i
    samples.forEach((v,n)=>{v.setAttribute('aria-checked',String(n===i));v.tabIndex=n===i?0:-1})
    loupe.style.filter='brightness('+light((i-3)/2)+')'
    result.textContent=legend[i]+' EV'
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  choose(3)
  return {seek(t){glass.seek(t)},play(){glass.play()}}
}
