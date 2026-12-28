export const meta={
  id:'pom-pom-slice',title:'Slice the pair',brand:'Pom Pom',role:'opening',kind:'layout',ratio:1.55,
  parts:['camellia-sails'],tags:['tomatoes','wordmark','print','cutaway','packaging'],
  use:'Introduce Pom Pom chopped tomatoes with two pieces of fruit set into the lettering.',
  interaction:'Cut either tomato by pressing it. Use the knife to slice the pair together, then put them back.',
  defaults:{brandName:'Pom Pom',paper:'#ffbbd0',ink:'#8f1024',accent:'#fff286',font:'Anton, Impact, sans-serif',duration:3150,
    images:['@kitchen/3'],line:'Chopped tomatoes',fruit:'#f13621',leaf:'#155031'}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg:s}=api
  api.css(`
    .label{position:absolute;inset:0;isolation:isolate;background:var(--accent);color:var(--ink);user-select:none;--flesh:#f13621;--leaf:#155031}
    .name{display:flex;position:absolute;inset:18% 1.75% 21%;margin:0;gap:1.05%}
    .name.custom{display:grid;grid-template-columns:24% 52% 24%;grid-template-rows:100%;place-items:center;gap:0}
    .custom .word{width:100%;height:auto;max-height:100%;aspect-ratio:300/355}
    .custom .word+.word{grid-column:3}
    .custom .fruit{inset:0;width:100%;height:100%}
    .custom .pluck{left:2%;top:19%;width:96%;height:79%}
    .imprint{grid-row:1;grid-column:2;width:100%;height:100%;pointer-events:none}
    .word{position:relative;flex:1;min-width:0;transform:rotate(-2.2deg)}
    .word+.word{transform:rotate(2.2deg)}
    .letter,.face,.knife svg{display:block;width:100%;height:100%;overflow:visible}
    .letter{position:absolute;inset:0;fill:currentColor;pointer-events:none}
    .fruit,.pluck{position:absolute;left:19.2%;width:48%;top:-12%;height:111%}
    .fruit{pointer-events:none}
    .print{width:100%;height:100%}
    button{margin:0;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
    .pluck{height:83%;top:12%;border-radius:50%;width:44%;left:21%}
    .pluck:focus-visible{outline:3px dashed var(--ink);outline-offset:.5cqmin}
    .caption{position:absolute;left:25%;width:50%;height:15.5%;top:1.6%;margin:0}
    .caption svg{width:100%;height:100%;overflow:visible}
    .caption text{fill:currentColor;font:77px 'Instrument Serif',Georgia,serif;letter-spacing:-.03em}
    .knife{position:absolute;bottom:2.7%;left:50%;translate:-50% 0;width:min(42cqw,65cqh);height:13%;transform:rotate(-5deg);transition:transform .19s ease-out}
    .knife:focus-visible{outline-offset:7px}
    .knife text{fill:var(--ink);font:43px var(--font);letter-spacing:-.015em}
    @media(hover:hover) and (prefers-reduced-motion:no-preference){
      .knife:hover{transform:rotate(-1deg) translateY(-4%)}
      .word .fruit{transition:rotate .24s cubic-bezier(.16,.76,.35,1)}
      .word:has(.pluck:hover) .fruit{rotate:5deg}
      .word+.word:has(.pluck:hover) .fruit{rotate:-5deg}
    }
    @container (aspect-ratio < 11/10){
      .name{inset:13% 5% 16%;flex-direction:column;gap:2.4%}
      .word{min-height:0;transform:rotate(-2.5deg)}
      .name.custom{grid-template-columns:repeat(2,1fr);grid-template-rows:43% 57%}
      .custom .word,.custom .word+.word{grid-column:auto;grid-row:2;height:min(38cqh,62cqw);width:auto;max-width:100%}
      .imprint{grid-column:1/-1}
      .word+.word{transform:rotate(1.7deg)}
      .fruit,.pluck{height:104%;top:-6%}
      .pluck{height:78%;top:16%}
      .caption{left:10%;width:80%;height:10%;top:1.7%}
      .knife{width:min(77cqw,59cqh);height:10.4%;bottom:2.9%}
    }
    @container (aspect-ratio < 3/5){
      .name{inset:14% 3% 18%;gap:3.3%}
      .caption{left:6.5%;width:87%;height:9.5%;top:2.6%}
      .knife{width:85cqw;height:11%;bottom:4%}
    }
    @container (aspect-ratio > 2/1){
      .name{inset:18% 4% 19%}
      .caption{width:42%;left:29%}
    }
  `)
  const wrap=el('section',{class:'label','aria-label':brand},root)
  wrap.style.setProperty('--flesh',p.fruit)
  wrap.style.setProperty('--leaf',p.leaf)
  const caption=el('p',{class:'caption'},wrap)
  const crown=s('svg',{viewBox:'0 0 640 116',preserveAspectRatio:'none'},caption)
  const defs=s('defs',{},crown)
  s('path',{id:'caption-arch',d:'M0 104Q320 48 640 104'},defs)
  const line=s('text',{'text-anchor':'middle'},crown)
  const copy=String(p.line||meta.defaults.line)
  s('textPath',{href:'#caption-arch',startOffset:'50%',textLength:Math.min(612,Math.max(165,copy.length*30)),lengthAdjust:'spacingAndGlyphs'},line,copy)
  const original=brand===meta.brand
  const name=el('div',{class:original?'name':'name custom',role:'group','aria-label':brand},wrap)
  const path=(parent,d,fill,attrs={})=>s('path',{d,fill,...attrs},parent)
  const red='var(--flesh)',green='var(--leaf)',wine='var(--ink)',pink='var(--paper)',lemon='var(--accent)'
  const calyx='M144 99Q146 44 105 25Q101 17 111 9Q155 31 156 96Q176 54 208 46Q186 63 179 82Q210 67 253 86Q214 83 178 105Q215 102 231 137Q209 118 172 120L146 102Q129 137 123 161Q111 133 127 110Q91 109 54 131Q72 90 123 94Q94 68 69 70Q112 53 144 99Z'
  const skin='M149 89C117 65 72 77 51 98C17 110 4 165 12 224C20 286 56 330 93 330C119 348 165 345 180 336C233 339 275 285 285 233C298 177 280 118 251 105C227 76 189 68 149 89Z'
  const files=(p.images||[]).filter(Boolean)
  // Two print plates. Turn the same contour over for the second half of the name.
  function plate(i,cut){
    const paper=el('div',{class:'print','aria-hidden':'true'})
    paper.style.setProperty('--paper',p.paper)
    paper.style.setProperty('--accent',p.accent)
    const art=s('svg',{class:'face',viewBox:'0 0 300 355',preserveAspectRatio:'none'},paper)
    const defs=s('defs',{},art),suffix='-'+i+(cut?'-cut':'-fruit')
    const tile=s('pattern',{id:'shade'+suffix,patternUnits:'userSpaceOnUse',width:5.6,height:5.6,patternTransform:'rotate(24)'},defs)
    s('circle',{cx:2.8,cy:2.8,r:1.48,fill:wine},tile)
    const world=s('g',{transform:i?'translate(300 0) scale(-1 1)':''},art)
    const dot='url(#shade'+suffix+')'
    path(world,skin,wine,{transform:'translate(2 3)'})
    path(world,skin,red)
    if(!cut){
      path(world,'M22 219Q31 280 68 296Q82 305 105 307Q152 337 206 309Q276 280 280 178Q302 273 227 318Q202 334 178 333Q132 351 94 327Q26 325 22 219Z',dot)
      path(world,'M231 106Q291 145 258 238C268 184 257 145 231 106ZM96 329Q54 301 52 224Q64 310 106 328ZM171 335Q222 301 220 257Q230 304 193 331Z',wine,{opacity:.67})
      path(world,'M32 177C37 143 58 112 78 115Q85 118 72 129Q53 142 44 175Q35 196 32 177ZM28 198Q27 187 35 191Q40 197 34 206Q28 211 28 198ZM78 105Q94 90 114 95Q118 98 110 100Q87 102 78 109Z',pink)
      path(world,'M72 172C76 152 94 131 103 135Q112 139 98 149Q85 158 76 177Q71 181 72 172Z',lemon,{opacity:.8})
      // The calyx curls up out of the round letter. Its silhouette stays legible at thumbnail sizes.
      path(world,calyx,green)
      path(world,'M106 20Q143 38 149 88Q137 39 106 20ZM69 118Q106 95 141 103Q110 103 69 118ZM163 101Q198 80 220 83Q194 85 163 101Z',lemon)
    }else{
      const center=s('g',{transform:'translate(149 210) scale(.91 .90) translate(-149 -210)'},world)
      path(center,skin,pink)
      const chambers=[
        'M56 143Q76 101 125 110Q152 112 140 140L124 185Q114 202 89 190Q48 171 56 143Z',
        'M171 136Q159 102 190 109Q238 115 251 157Q264 192 221 195L183 190Q164 184 171 136Z',
        'M238 217Q278 222 250 267Q213 324 174 308Q149 289 178 239Q184 212 238 217Z',
        'M123 229Q155 282 131 306Q113 323 72 290Q30 254 44 223Q56 203 123 229Z'
      ]
      const holes=s('clipPath',{id:'chambers'+suffix},defs)
      for(const d of chambers)path(holes,d,'#000')
      const body=s('g',{'clip-path':'url(#chambers'+suffix+')'},center)
      s('rect',{x:0,y:0,width:300,height:355,fill:wine},body)
      if(files.length)s('image',{href:files[i%files.length],x:-158,y:38,width:485,height:330,preserveAspectRatio:'xMidYMid slice',opacity:.88},body)
      s('rect',{x:0,y:0,width:300,height:355,fill:red,opacity:.23},body)
      for(const d of chambers)path(center,d,'none',{stroke:red,'stroke-width':6})
      for(let j=0;j<28;j++){
        const a=j/28*Math.PI*2+.24
        if(Math.abs(Math.cos(a))<.32||Math.abs(Math.sin(a))<.29)continue
        const r=73+12*Math.sin(j*3.4)
        const x=150+1.09*r*Math.cos(a),y=210+r*Math.sin(a)
        path(center,'M0 -8C8 -6 5 5 0 9Q-9 -6 0 -8Z',lemon,{transform:'translate('+x+' '+y+') rotate('+(90+a*57.296+j%4*10)+')'})
      }
      path(center,'M143 202Q150 185 157 201Q170 221 152 225Q128 215 143 202Z',lemon)
      path(world,'M28 257Q63 328 114 326C170 345 253 311 275 259Q231 355 127 340Q46 333 28 257',dot)
    }
    return paper
  }
  const pair=[0,1].map(i=>{
    const word=el('div',{class:'word'},name)
    const mark=s('svg',{class:'letter',viewBox:'0 0 620 417',preserveAspectRatio:'none','aria-hidden':'true'},word)
    // The right side of the P and the first diagonal of the M tuck in behind the fruit.
    const left=original&&path(mark,'M4 20Q27 9 81 8C149 8 179 43 179 131C179 211 157 266 79 267L83 402Q47 408 8 401ZM78 67L79 203Q107 206 107 136Q107 59 78 67Z',wine,{'fill-rule':'evenodd'})
    const right=original&&path(mark,'M390 401L393 20Q431 6 478 12L504 192L528 12Q575 5 613 19L617 400Q589 408 549 402L550 223L526 382L480 382L457 219L459 403Q432 409 390 401Z',wine)
    const fruit=el('div',{class:'fruit','aria-hidden':'true'},word)
    const clip=s('clipPath',{clipPathUnits:'objectBoundingBox',id:'slice-'+i},s('defs',{},mark))
    const matrix='scale(.00333333333 .00281690141)'+(i?' translate(300 0) scale(-1 1)':'')
    for(const outline of [skin,calyx])path(clip,outline,'#000',{transform:matrix})
    const turn=api.transition('camellia-sails',fruit,plate(i,false),plate(i,true),{paper:'transparent',ink:p.ink,accent:p.paper})
    const button=el('button',{class:'pluck',type:'button'},word)
    api.on(button,'click',()=>change(pair.map((v,k)=>k===i?1-v.goal:v.goal)))
    return {turn,left,right,button,fruit,goal:0,progress:0}
  })
  if(!original){
    // Leave both tomatoes interactive, using the centre of the label for the whole new name.
    const chars=Array.from(brand.toUpperCase())
    const middle=Math.ceil(chars.length/2)
    const gap=chars.reduce((at,c,i)=>c===' '&&Math.abs(i-middle)<Math.abs(at-middle)?i:at,-1)
    const cut=gap>0?gap:middle
    const halves=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()]
    const lines=chars.length<=7?[chars.join('')]:halves
    const art=s('svg',{class:'imprint',viewBox:'0 0 640 460','aria-hidden':'true'},name)
    const widths=lines.map(line=>Array.from(line).reduce((sum,c)=>sum+(/[I!.,' ]/.test(c)?.25:/[MW]/.test(c)?.73:.51),0))
    const size=Math.min(lines.length===1?400:212,810/Math.max(...widths))
    lines.forEach((line,i)=>{
      const y=230+size*(.40+1.04*(i-(lines.length-1)/2))
      s('text',{x:320,y,fill:wine,'text-anchor':'middle','font-size':size,'letter-spacing':'-.02em',
        textLength:Math.min(604,size*widths[i]),lengthAdjust:'spacingAndGlyphs'},art,line)
    })
  }
  const knife=el('button',{type:'button',class:'knife'},wrap)
  const utensil=s('svg',{viewBox:'0 0 560 107','aria-hidden':'true',preserveAspectRatio:'none'},knife)
  path(utensil,'M4 19L362 18L362 100C181 100 59 90 4 19Z',wine)
  path(utensil,'M9 17L359 12L357 91Q78 96 9 17Z',pink)
  path(utensil,'M17 25Q92 92 358 83L357 91Q84 93 17 25Z','#fffbe0')
  path(utensil,'M357 12H531Q561 12 554 45Q550 67 525 62Q481 53 443 52H359Z',wine)
  for(const cx of [384,455,530])s('circle',{cx,cy:34,r:5,fill:lemon},utensil)
  const blade=s('text',{x:215,y:65,'text-anchor':'middle',textLength:191,lengthAdjust:'spacingAndGlyphs'},utensil)
  function label(){
    pair.forEach(({button,goal},i)=>{
      button.setAttribute('aria-label',(goal?'Reassemble the ':'Slice the ')+(i?'second':'first')+' tomato')
      button.setAttribute('aria-pressed',String(!!goal))
    })
    const count=pair[0].goal+pair[1].goal
    const action=['Slice the pair','Slice one more','Whole again'][count]
    blade.textContent=action
    knife.setAttribute('aria-label',action)
  }
  function draw(values){
    pair.forEach((v,i)=>{
      const x=v.progress=values[i],kick=Math.sin(x*Math.PI)
      v.fruit.style.clipPath=x>0&&x<1?'url(#slice-'+i+')':'none'
      v.turn.seek(x)
      if(v.left)v.left.setAttribute('transform','translate('+(-4*kick)+' 0)')
      if(v.right)v.right.setAttribute('transform','translate('+(3*kick)+' 0)')
      v.fruit.style.transform='translateY('+(-2.4*kick)+'%) rotate('+(kick*(i?-6:6))+'deg)'
    })
  }
  function change(goals){
    const from=pair.map(v=>v.progress)
    pair.forEach((v,i)=>{v.goal=goals[i]})
    label()
    api.tween(p.duration*.32,t=>draw(goals.map((q,i)=>from[i]+(q-from[i])*t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:goals[0]+2*goals[1]},bubbles:true,composed:true}))
  }
  api.on(knife,'click',()=>change(pair.every(v=>v.goal)?[0,0]:[1,1]))
  function seek(t){
    const values=[0,1].map(i=>Math.max(0,Math.min(1,(t-.09-.39*i)/.39)))
    pair.forEach((v,i)=>{v.goal=Number(values[i]>=.5)})
    label();draw(values)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
