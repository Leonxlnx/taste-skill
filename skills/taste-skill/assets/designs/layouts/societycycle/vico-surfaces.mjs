export const meta={
  id:'vico-surfaces',title:'Along the towpath',brand:'Vico Cycles',role:'feature',kind:'layout',
  parts:['rainline-rubber'],tags:['tyre','surfaces','illustration'],
  use:'Match a commute to one of three Vico tyre profiles, from a smooth centre strip to deep gravel blocks.',
  interaction:'Swipe the tread or use the arrows to change width, tread and the landscape under the wheel.',
  ratio:1.58,
  defaults:{brandName:'Vico Cycles',paper:'#d9efdf',ink:'#102e27',accent:'#ffdf4f',font:'Archivo, Arial, sans-serif',
    landscape:'#278775',water:'#71bdb7',duration:3400}
}

// Three screen-printed views. All three horizons continue under the edge of the casing.
function routes(api,art,p){
  const {svg:s}=api
  const k=p.ink,y=p.accent,w=p.water,g=p.landscape,m=p.paper
  const layer=()=>s('g',{},art)
  const shape=(a,d,fill,opacity=1)=>s('path',{d,fill,opacity},a)
  const line=(a,d,stroke,width=1)=>s('path',{d,stroke,'stroke-width':width,fill:'none'},a)
  const dot=(a,cx,cy,r,fill)=>s('circle',{cx,cy,r,fill},a)
  const trees=(a,places,c)=>{
    let d=''
    for(const [x,b,h] of places){
      const t=b-h
      d+='M'+x+' '+t+'l'+h*.2+' '+h*.55+'h-'+h*.086+'l'+h*.19+' '+h*.34+'h-'+h*.273+'v'+h*.11+'h-'+h*.062+'v-'+h*.11+'h-'+h*.273+'l'+h*.19+' -'+h*.34+'h-'+h*.086+'Z'
    }
    shape(a,d,c)
  }
  function block(a,x,b,width,height,lit,shade){
    const t=b-height
    shape(a,'M'+x+' '+b+'v-'+height+'l'+width*.71+' -7V'+b+'Z',shade)
    shape(a,'M'+(x+width*.71)+' '+b+'V'+(t-7)+'l'+width*.29+' 7V'+b+'Z',lit)
    let d=''
    for(let i=0;i<height-17;i+=10){
      for(let j=6;j<width*.68-4;j+=8)d+='M'+(x+j)+' '+(t+9+i-j*.13)+'h4v5h-4Z'
    }
    shape(a,d,lit)
  }
  const street=layer()
  dot(street,250,86,72,y)
  shape(street,'M0 105H80V75H133V92H152V57H193V105H231V89H271V72H309V35H354V54H399V86H430V65H483V90H606V61H900V310H0Z',w)
  for(const [x,b,h] of [[4,68,124],[67,50,101],[122,57,79],[176,36,49],[292,30,45],[317,54,93],[371,80,113],[486,67,84]])block(street,x,151,b,h,g,k)
  line(street,'M-40 7Q101 114 265 96T630 0 M-40 29Q113 127 256 99T616 58',k,2)
  shape(street,'M0 132H900V310H0Z',k)
  shape(street,'M0 162L285 130L620 207L900 203V310H0Z',g)
  shape(street,'M-100 275L273 134H289L799 310H0Z',k)
  shape(street,'M0 209L260 137L0 188Z M323 149L520 205L339 147Z',m)
  shape(street,'M80 310L248 183L255 185L109 310Z M256 173L274 149L265 169Z M301 161L334 229H349L307 161Z',y)
  shape(street,'M80 229L419 223L389 212L108 216Z M141 202L364 197L341 191L161 195Z M187 185L323 182L310 177L196 180Z',m)
  for(const [x,b,h] of [[36,202,171],[152,166,92],[221,147,48]]){
    line(street,'M'+x+' '+b+'v-'+h+'h'+h*.37,k,h*.035)
    line(street,'M'+(x+h*.20)+' '+(b-h+4)+'h'+h*.16,y,h*.036)
  }
  const canal=layer()
  dot(canal,234,84,71,y)
  shape(canal,'M0 96L78 62L141 86L210 103L334 71L428 91L611 24L880 77V310H0Z',w)
  shape(canal,'M0 103H45V62H69V87H95V44H131V106H176V94H218V113H291V86H335V49H383V108H451V65H514V91H635V67H900V310H0Z',g)
  for(const [x,width,height] of [[6,43,83],[57,57,109],[125,51,60],[291,49,53],[362,54,74],[456,72,105]])block(canal,x,142,width,height,w,k)
  shape(canal,'M0 123H900V310H0Z',w)
  shape(canal,'M0 129H265L221 159H0Z M385 126H900V310H312L358 206L257 167Z',g)
  shape(canal,'M0 139L210 141L0 179Z M0 183L209 157L174 176L326 222L262 310H0Z',k)
  shape(canal,'M0 190L219 149L128 175L31 310H0Z',m)
  shape(canal,'M102 310L146 189L260 244L216 310Z',g)
  shape(canal,'M0 310L47 207L68 201L25 310Z M78 191L136 168L97 186Z',y)
  shape(canal,'M223 166L368 139H268Z M282 211L418 197L314 219Z M316 259L460 233L291 279Z',m)
  // Iron spans, uprights and a concrete canal wall.
  shape(canal,'M0 97L640 115V154L574 154C569 120 480 118 474 153H452C448 112 344 109 339 151H315C308 102 201 104 190 151H161C153 99 40 95 31 146H0Z',k)
  line(canal,'M0 94L620 111 M0 82L620 101',k,3)
  line(canal,'M0 102L640 120',y,2.4)
  let rail=''
  for(let x=3;x<620;x+=12)rail+='M'+x+' '+(82+x*.03)+'v13'
  line(canal,rail,k,1.8)
  for(const [x,b,h] of [[17,185,173],[68,166,126],[108,153,95]]){
    const crown=b-h*.68
    dot(canal,x,crown,h*.245,g)
    dot(canal,x-h*.05,crown-h*.11,h*.16,g)
    line(canal,'M'+x+' '+b+'v-'+h*.78+'m0 '+h*.34+'l-'+h*.17+' -'+h*.24+'m'+h*.17+' '+h*.13+'l'+h*.11+' -'+h*.23,k,3.8)
  }
  const hill=layer()
  dot(hill,194,88,64,y)
  shape(hill,'M0 70L56 52L114 94L152 66L200 89L309 12L414 94L478 36L590 85L778 5L900 22V310H0Z',w)
  shape(hill,'M231 112L309 12L414 94L491 111V216H0V144Z M0 40L54 58L114 94L170 130H0Z',g)
  shape(hill,'M279 33L309 12L347 42L326 36L320 44L296 33L291 43Z M469 52L478 36L511 51L489 48L486 56Z',m)
  shape(hill,'M0 100Q121 69 230 130Q410 52 552 107L900 90V310H0Z',g)
  trees(hill,[[159,140,68],[237,137,65],[264,140,83],[391,118,54],[427,118,68],[456,129,94]],g)
  shape(hill,'M0 110Q126 94 231 153L314 129Q409 70 590 120L900 104V310H0Z',k)
  shape(hill,'M0 136Q158 117 228 179Q329 118 501 141L900 192V310H0Z',g)
  shape(hill,'M159 128C338 140 370 159 203 186C91 206 105 232 420 258L281 310H54C-49 199 92 197 187 179C303 158 281 143 159 128Z',y)
  shape(hill,'M177 131Q375 165 166 188C48 205 38 234 103 266C12 230 60 196 168 183Q367 161 177 131Z',m)
  trees(hill,[[2,181,137],[57,160,119],[97,153,93],[130,145,59],[314,230,97],[367,233,165],[425,206,140],[505,171,50],[559,169,74]],k)
  shape(hill,'M0 205L60 172L100 173L0 246Z M245 295L301 228L359 201L510 190L900 276V310H0Z',k)
  shape(hill,'M40 266L51 262L65 272H49Z M146 219L159 215L176 220H154Z M79 210L85 207L91 211Z M260 163L271 160L278 162Z M196 185L205 182L209 186Z',g)
  for(const [a,dx,dy] of [[canal,193,35],[hill,105,24]]){
    line(a,'M'+dx+' '+dy+'q7 -2 12 4q2 -7 10 -9m6 22q6 -2 10 3q2 -6 8 -7',k,2.3)
  }
  return [street,canal,hill]
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const mark=brandName===meta.brand?'VICO':brandName.toUpperCase()
  api.css(`
    .ride{position:absolute;inset:0;isolation:isolate}
    .route{position:absolute;left:0;bottom:0;height:30%;width:min(67cqw,82cqh);pointer-events:none}
    .rubber{position:absolute;inset:0}
    h2,p{position:absolute;left:5.5%;margin:0;pointer-events:none}
    h2{top:7%;font-size:min(4.32cqw,7.45cqh);font-weight:690;letter-spacing:-.062em;line-height:1}
    p{top:67.4%;letter-spacing:-.025em;font-size:min(1.48cqw,2.4cqh);font-weight:535;line-height:1.16}
    @container (aspect-ratio < 1.15){
      .ride:before{content:'';position:absolute;inset:0 0 83%;background:var(--ink)}
      .rubber{top:17%;bottom:16%}
      .route{height:39%;width:100%;z-index:1}
      h2,p{left:7%;color:var(--paper)}
      h2{top:3.35%;font-size:min(8.7cqw,6.6cqh)}
      p{top:11%;font-size:min(4.6cqw,3.2cqh)}
    }
  `)
  const stage=api.el('section',{class:'ride','aria-label':(brandName===meta.brand?'Vico':brandName)+' tyre guide'},root)
  const art=api.svg('svg',{class:'route',preserveAspectRatio:'none','aria-hidden':'true'},stage)
  const scenes=routes(api,art,p)
  const defs=api.svg('defs',{},art)
  const masks=scenes.map((scene,i)=>{
    const clip=api.svg('clipPath',{id:'vc-route'+i},defs)
    scene.setAttribute('clip-path','url(#vc-route'+i+')')
    return api.svg('rect',{x:0,y:0,width:900,height:310},clip)
  })
  const host=api.el('div',{class:'rubber'},stage)
  const tyre=api.part('rainline-rubber',host,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,mark,surface:1})
  api.el('h2',{},stage,'Where do you ride?')
  const description=api.el('p',{'aria-live':'polite'},stage)
  const captions=['Smooth centre for city streets.','Low blocks for mixed paths.','Deep blocks for loose gravel.']
  let shown=1,span=850,phase=[1,1,1]
  function pose(a,b,t){
    phase=[a,b,t]
    const next=t<.5?a:b
    if(shown!==next||!description.textContent)description.textContent=captions[next]
    shown=next
    scenes.forEach((g,i)=>{
      const outgoing=i===a,active=outgoing||i===b
      g.setAttribute('display',active?'inline':'none')
      if(active){
        const cut=24+span*(a<b?1-t:t)
        const left=a===b||outgoing===(a<b)
        masks[i].setAttribute('x',left?0:cut)
        masks[i].setAttribute('width',a===b?900:left?cut+.2:900-cut)
      }
    })
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    span=ratio<1.15?Math.min(850,Math.max(394,ratio*310/.39)):Math.min(82,ratio*67)*310/30
    art.setAttribute('viewBox','24 0 '+span+' 310')
    pose(...phase)
  })
  api.on(host,'select',e=>{
    const goal=e.detail?.index
    if(!Number.isInteger(goal))return
    const from=shown
    api.tween(740,t=>pose(from,goal,.5-.5*Math.cos(t*Math.PI)))
  })
  function seek(t){
    tyre.seek(t)
    const f=t*2,a=Math.min(1,Math.floor(f))
    pose(a,a+1,.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(f-a-.12)/.76))))
  }
  pose(1,1,1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
