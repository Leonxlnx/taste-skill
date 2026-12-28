export const meta={
  id:'cadenz-road-speed',title:'Speed by gear',brand:'Cadenz',kind:'layout',role:'feature',ratio:1.55,
  parts:['freewheel-focus'],tags:['cycling','speed calculator','gearing','photography'],
  use:'Estimate road speed from a chosen rear sprocket and cadence, using a fixed chainring and wheel rollout.',
  interaction:'Slide the rear cog and cadence scales, or focus either and press the arrow keys. Turn or tap the crank to switch between the race and the street scene.',
  defaults:{brandName:'Cadenz',paper:'#344942',ink:'#101918',accent:'#e5ff83',font:'Archivo, Arial, sans-serif',
    images:['@motion/0','@motion/7'],
    alts:['Two racing cyclists streak past a green verge.','A cyclist bends over the handlebars beside a stone wall in Cambridge.'],duration:1510,chainring:48,rollout:2105,cadence:90}
}

export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .ride,.drive,.shade{position:absolute;inset:0;width:100%;height:100%}
    .ride{isolation:isolate;color:#f9fff4;background:var(--ink);font-variant-numeric:tabular-nums}
    .drive{background:var(--paper)}
    .shade{pointer-events:none;background:linear-gradient(90deg,color-mix(in srgb,var(--ink) 90%,transparent),color-mix(in srgb,var(--ink) 75%,transparent) 25%,transparent 55%);mask-image:linear-gradient(transparent 8%,#000 29%,#000 82%,transparent)}
    .meter{position:absolute;top:25%;left:4.7%;width:var(--span,31%);height:57%;display:grid;grid-template-rows:10% 47% 21.5% 21.5%;align-items:center}
    .chain{display:flex;align-items:center;gap:.45em;font-size:min(1.43cqw,2.4cqh);font-weight:550;letter-spacing:-.031em;white-space:nowrap}
    .chain svg{width:1.47em;height:1.47em;fill:var(--accent);flex:none}
    .speed{position:relative;display:block;width:100%;height:99%;color:var(--accent)}
    .speed svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .speed text{font-weight:900;font-style:italic;fill:currentColor;letter-spacing:-.07em}
    .speed .unit{font-weight:740;letter-spacing:-.04em}
    .shifter{position:relative;width:100%;height:100%;display:grid;grid-template-rows:46% 54%;align-items:end;cursor:ew-resize}
    .caption{display:flex;justify-content:space-between;align-items:baseline;color:#f9fff4;font-size:min(1.6cqw,2.6cqh);font-weight:570;letter-spacing:-.035em;line-height:1}
    .caption strong{font-weight:830}
    .rail{width:100%;height:100%;position:relative}
    .rail svg{display:block;position:absolute;left:1.5%;width:97%;top:20%;height:63%;overflow:visible}
    input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;margin:0;touch-action:pan-y}
    .shifter:has(:focus-visible){outline:2px solid var(--accent);outline-offset:3px}
    .shifter:has(:hover) .cursor,.shifter:has(:focus-visible) .cursor{stroke:#fff;stroke-width:2}
    .sr{position:absolute;width:1px;height:1px;clip-path:inset(50%);white-space:nowrap;overflow:hidden}
    @container(aspect-ratio < 1.28){
      .drive{height:67%;mask-image:linear-gradient(#000 91%,transparent)}
      .shade{display:none}
      .meter{left:6.5%;width:87%;top:66.3%;height:30%;grid-template-columns:45% 48%;column-gap:7%;grid-template-rows:50% 50%}
      .speed{grid-column:1;grid-row:1/3;height:74%;align-self:end}
      .chain{grid-column:1;grid-row:1;font-size:min(2.15cqw,2.3cqh);align-self:center}
      .shifter{grid-column:2}.caption{font-size:min(2.3cqw,2.6cqh)}
    }
    @container(aspect-ratio < .72){
      .drive{top:-7%;height:107%;mask-image:none}
      .shade{display:block;mask-image:none;background:linear-gradient(transparent 45%,color-mix(in srgb,var(--ink) 58%,transparent) 68%,color-mix(in srgb,var(--ink) 85%,transparent))}
      .meter{left:11%;width:78%;height:35%;top:61%;grid-template-columns:1fr;grid-template-rows:42% 28% 28%;column-gap:0}
      .chain{grid-row:1;grid-column:1;font-size:min(3.47cqw,2.03cqh);align-self:center;max-width:39%;white-space:normal;flex-direction:column;align-items:flex-start;line-height:1.12;gap:.25em}
      .chain svg{width:1.9em;height:1.9em}
      .speed{grid-row:1;grid-column:1;width:60%;height:79%;justify-self:end;align-self:center}
      .shifter{grid-column:1}
      .caption{font-size:min(4.5cqw,2.6cqh)}
    }
    @container(min-aspect-ratio:.6) and (max-aspect-ratio:.72){
      .meter{height:32%;top:66%}.drive{top:-8%;height:108%}
    }
  `)
  const e=api.el,s=api.svg
  const scene=e('section',{class:'ride','aria-label':brandName+' gear calculator'},root)
  const box=e('div',{class:'drive'},scene)
  const alts=Array.isArray(p.images)&&Array.isArray(p.alts)?p.images.map((src,i)=>src?String(p.alts[i]??''):''):[]
  const crank=api.part('freewheel-focus',box,{images:p.images,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,text:brandName.toUpperCase(),alts})
  e('div',{class:'shade','aria-hidden':true},scene)
  const meter=e('div',{class:'meter'},scene)
  const limit=(v,min,max)=>Math.max(min,Math.min(max,Math.round(Number(v)||min)))
  const ring=limit(p.chainring,1,120),roll=limit(p.rollout,100,9999)
  const cassette=[11,12,13,14,15,17,19,21,24,28,32]
  const setup=e('div',{class:'chain'},meter)
  const gear=s('svg',{viewBox:'-27 -27 54 54','aria-hidden':true},setup)
  const cog=s('g',{},gear)
  s('path',{d:'M-19 0A19 19 0 1 1 19 0A19 19 0 1 1 -19 0ZM-14 0A14 14 0 1 1 14 0A14 14 0 1 1 -14 0Z','fill-rule':'evenodd'},cog)
  for(let i=0;i<14;i++)s('path',{d:'M-4 -18L-2 -24H2L4 -18Z',transform:'rotate('+i*360/14+')'},cog)
  for(let i=0;i<5;i++)s('path',{d:'M-4 -16L-2 -3H2L4 -16Z',transform:'rotate('+i*72+')'},cog)
  s('circle',{r:5},cog)
  e('span',{},setup,ring+'T ring · '+(roll/1000).toFixed(3)+' m rollout')
  const speed=e('output',{class:'speed','aria-label':'Estimated speed'},meter)
  const dial=s('svg',{viewBox:'0 0 425 178',preserveAspectRatio:'none','aria-hidden':true},speed)
  const digits=s('text',{x:-12,y:151,'font-size':187,textLength:326,lengthAdjust:'spacingAndGlyphs'},dial)
  s('text',{x:327,y:150,'font-size':36,textLength:86,lengthAdjust:'spacingAndGlyphs',class:'unit'},dial,'km/h')
  const speech=e('span',{class:'sr'},speed)
  function shifter(title,steps,initial,stamp){
    const label=e('label',{class:'shifter'},meter)
    const caption=e('span',{class:'caption'},label)
    e('span',{},caption,title)
    const value=e('strong',{},caption)
    const rail=e('span',{class:'rail','aria-hidden':true},label)
    const graphic=s('svg',{viewBox:'0 0 400 28',preserveAspectRatio:'none'},rail)
    const count=Math.min(40,steps.length-1)
    for(let i=0;i<=count;i++){
      const heavy=count===10||!(i%5),y=heavy?12:6
      s('path',{d:'M0 '+(-y)+'V'+y,stroke:'currentColor',opacity:heavy?.95:.63,'stroke-width':heavy?2.3:1.5,transform:'translate('+i*400/count+' 14) skewX(-11)'},graphic)
    }
    const slider=s('path',{class:'cursor',d:'M-4 -2H9L4 30H-9Z',fill:p.accent},graphic)
    const input=e('input',{type:'range','aria-label':title,min:0,max:steps.length-1,step:1,value:initial},label)
    function read(){
      const i=Number(input.value)
      const active=steps[i]
      value.textContent=stamp(active)
      slider.setAttribute('transform','translate('+400*i/(steps.length-1)+' 0)')
      input.setAttribute('aria-valuetext',stamp(active))
      return active
    }
    api.on(input,'input',update)
    return read
  }
  const rear=shifter('Rear cog',cassette,5,n=>n+' teeth')
  const rpm=shifter('Cadence',Array.from({length:81},(_,i)=>50+i),limit(p.cadence,50,130)-50,n=>n+' rpm')
  function update(){
    const teeth=rear(),rate=rpm()
    // Millimetres per wheel revolution × wheel revolutions per hour.
    const kmh=(roll*ring*rate*60/(teeth*1e6)).toFixed(1)
    digits.textContent=kmh
    speech.textContent=kmh+' kilometres per hour'
    cog.setAttribute('transform','rotate('+(teeth*9+rate*4)+')')
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const edge=Math.min(.675,1-275/(615*ratio))-251/(615*ratio)
    scene.style.setProperty('--span',100*Math.min(.348,Math.max(.22,edge-.084))+'%')
  })
  update()
  return {seek(t){crank.seek(t)},play(){crank.play()}}
}
