export const meta={
  id:'orve-cap-39',title:'Cap 39',kind:'layout',brand:'Orvé',role:'opening',
  parts:['ceramic-rehaut','pinion-hours'],ratio:1.6,tags:['horology','watch','coast','movement'],
  use:'Introduce a steel dive watch and let the reader look through its dial at the setting train.',
  interaction:'Lift the dial to reveal the movement. Drag the hands or use the arrow keys to set the time. Lower the dial to restore the exterior.',
  defaults:{brandName:'Orvé',paper:'#0b2331',ink:'#f6f5ee',accent:'#a34334',font:'Newsreader, Georgia, serif',
    images:['@coast/0'],day:24,description:'Five gears mesh beneath the dial.',duration:3950}
}

function wordmark(api,host,brandName,cls='signature'){
  const logo=api.svg('svg',{class:cls,viewBox:'0 0 342 97',fill:'currentColor',role:'img','aria-label':brandName},host)
  if(brandName!==meta.brand){
    // Retain the serif weight at the masthead and give the tiny dial
    // lettering a second line when the maker's name has a natural break.
    const dial=cls==='stamp',text=brandName.toUpperCase()
    const lines=[text]
    if(dial&&text.length>8){
      const gap=Array.from(text.matchAll(/\s+/gu),m=>m.index)
        .sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0]
      if(gap)lines.splice(0,1,text.slice(0,gap),text.slice(gap).trimStart())
    }
    const width=dial?344:888,height=120
    logo.setAttribute('viewBox','0 0 '+width+' '+height)
    logo.setAttribute('data-lettering','')
    const measure=api.el('canvas').getContext('2d')
    const face='Newsreader, Georgia, serif'
    measure.font='500 100px '+face
    const lengths=lines.map(row=>measure.measureText(row).width+4*Array.from(row).length)
    const scale=Math.min(lines.length===2?.52:1,(width-8)/Math.max(1,...lengths))
    lines.forEach((row,i)=>{
      const y=height/2+(i-(lines.length-1)/2)*55+33*scale
      api.svg('text',{x:width/2,y,'text-anchor':'middle','font-family':face,'font-weight':500,
        'font-size':100*scale,textLength:Math.max(1,lengths[i]*scale),lengthAdjust:'spacingAndGlyphs'},logo,row)
    })
    return logo
  }
  const paths=[
    'M41 19C69 19 82 35 82 57C82 80 66 96 41 96C15 96 0 80 0 57C0 35 15 19 41 19ZM41 22C23 22 15 37 15 57C15 78 24 93 41 93C59 93 67 77 67 57C67 37 59 22 41 22Z',
    'M98 21H132C151 21 164 26 164 40Q164 56 141 60C151 61 154 66 162 78Q171 92 179 92V94H166C155 94 151 87 144 75C137 63 135 61 125 61H122V83Q122 92 132 92V94H98V92Q109 92 109 83V32Q109 23 98 23ZM122 24V58H129Q150 58 150 40Q150 24 130 24Z',
    'M177 21H212V23Q200 24 204 33L225 79L245 34Q249 24 235 23V21H263V23Q254 23 249 34L222 96H219L190 33Q186 24 177 23Z',
    'M276 21H336L337 39H335Q332 24 318 24H300V55H313Q324 55 325 43H327V71H325Q324 58 313 58H300V84Q300 91 308 91H319Q334 91 340 73H342L338 94H276V92Q287 92 287 83V32Q287 23 276 23ZM299 13L319 0H330L303 13Z'
  ]
  for(const d of paths)api.svg('path',{d,'fill-rule':'evenodd'},logo)
  return logo
}

// Trace the crown, turned case, four lugs and ribbed strap in the drawing’s
// own units. One continuous edge keeps the horizon visible between the lugs.
function silhouette(){
  const outline=[],c=Math.cos(-.16),s=Math.sin(-.16)
  function lug(i,j){
    const l=[[110,283],[118,282],[131,280],[149,272]]
    for(let n=1;n<=13;n++)l.push([149+n+48*(n*.05)**2,272-n*8.8])
    return l.map(([x,y])=>[c*x*i-s*y*j,s*x*i+c*y*j])
  }
  function arc(a,b){
    for(let n=0;n<=48;n++){
      const t=a+(b-a)*n/48
      outline.push([241.3*Math.cos(t),241.3*Math.sin(t)])
    }
  }
  const strap=(x,y)=>[c*x-s*y,s*x+c*y]
  outline.push(strap(-110,-600),strap(110,-600),...lug(1,-1))
  arc(-.872,-.291)
  outline.push([239,-69],[246,-67],[251,-62],[253,-54],[253,-43],[268,-43],[273,-40],[274,-35],[274,35],[273,40],[268,43],[253,43],[253,54],[251,62],[246,67],[239,69])
  arc(.291,.552)
  outline.push(...lug(1,1).reverse(),strap(110,754),strap(-110,754),...lug(-1,1))
  arc(Math.PI-.872,Math.PI+.552)
  outline.push(...lug(-1,-1).reverse())
  return 'polygon('+outline.map(([x,y])=>((x+270.5)/5.65).toFixed(4)+'% '+((y+551)/12.9).toFixed(4)+'%').join(',')+')'
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .sea,.light,.portrait{position:absolute;inset:0;width:100%;height:100%}
    .sea{object-fit:cover;object-position:49% 52%;filter:saturate(.72) contrast(1.05);opacity:.84}
    .light{background:linear-gradient(180deg,color-mix(in srgb,var(--paper) 60%,transparent),transparent 40%,color-mix(in srgb,var(--paper) 20%,transparent) 62%,var(--paper)),linear-gradient(90deg,#01152062,#03182312 49%,#03172269)}
    .signature{position:absolute;top:3.3%;left:50%;transform:translateX(-50%);width:min(14cqw,20cqh)}
    h1{position:absolute;inset:0;font:400 min(17.2cqw,30cqh)/1 var(--font);margin:0;letter-spacing:-.08em}
    h1 span{position:absolute;top:49%;transform:translate(-50%,-50%);white-space:nowrap;text-shadow:0 .02em .2em #02182238}
    .name{left:16.5%}
    .size{left:84.5%;font-size:1.16em;font-feature-settings:"lnum" 1;letter-spacing:-.065em}
    .portrait{pointer-events:none;mask-image:linear-gradient(transparent 8%,#000 18% 76%,transparent 87%)}
    .model{position:absolute;left:50.5%;top:47%;font-size:min(.072cqw,.125cqh);filter:drop-shadow(8em 13em 13em #02142479)}
    .case{position:absolute;left:-270.5em;top:-551em;width:565em;height:1290em}
    .signature[data-lettering]{width:min(68cqw,48cqh);height:min(9.2cqw,6.45cqh)}
    .stamp[data-lettering]{width:124em;left:-62em;top:-114em}
    .stamp{position:absolute;left:-40em;top:-102em;width:80em;color:#e5e9dd}
    .depth{position:absolute;left:-44em;top:66em;width:88em;text-align:center;color:#e8e7d8}
    .depth span{font:500 10em/1.1 Archivo,Arial,sans-serif;letter-spacing:.11em}
    .wheels{position:absolute;left:-178.36em;top:-182em;width:364em;height:364em;pointer-events:auto}
    .wheels[inert]{pointer-events:none}
    .model:focus-within::after{content:'';position:absolute;pointer-events:none;left:-184em;top:-184em;width:368em;aspect-ratio:1;border:3em solid var(--ink);border-radius:50%}
    .legend{position:absolute;bottom:4.7%;width:100%;text-align:center;display:grid;justify-items:center;gap:1cqh}
    p{margin:0;max-width:90%;font:400 min(2.77cqh,2.1cqw)/1.14 var(--font);text-wrap:balance}
    .switch{display:flex;align-items:center;justify-content:center;gap:.78em;cursor:pointer;background:transparent;border:none;border-bottom:1px solid currentColor;padding:.75em 0 .58em;font:550 min(1.2cqw,1.96cqh)/1.25 Archivo,Arial,sans-serif;letter-spacing:.018em}
    .switch svg{width:1.5em;overflow:visible}
    .switch .lid{transition:transform .35s ease}
    .switch:hover .lid{transform:translateY(-3px)}
    .switch[aria-pressed=true] .lid{transform:translateY(4px)}
    @container (max-aspect-ratio:1/1){
      .signature{width:min(27cqw,14cqh);top:3.4%}
      h1{display:flex;align-items:baseline;justify-content:center;gap:.24em;top:12%;font-size:min(24.8cqw,13cqh);height:1.15em}
      h1 span{position:static;transform:none}.size{font-size:1em}
      .model{top:52.4%;left:50%;font-size:min(.168cqw,.109cqh)}
      .portrait{mask-image:linear-gradient(transparent 21%,#000 27% 77%,transparent 84%)}
      p{font-size:min(4.63cqw,2.85cqh)}
      .legend{bottom:5%;gap:1.45cqh}
      .switch{font-size:min(3.75cqw,2cqh)}
    }
    @container (min-aspect-ratio:21/10){
      .name{left:20%}.size{left:81%}
    }
  `)
  const make=api.el
  if(p.images?.[0])make('img',{src:p.images[0],alt:'',class:'sea',draggable:false},root)
  make('div',{class:'light'},root)
  wordmark(api,root,brandName)
  const title=make('h1',{'aria-label':brandName===meta.brand?'Cap 39':brandName+' Cap 39'},root)
  make('span',{class:'name'},title,'Cap')
  make('span',{class:'size'},title,'39')
  const portrait=make('div',{class:'portrait'},root)
  const model=make('div',{class:'model'},portrait)
  const face=make('div',{class:'case',inert:'','aria-hidden':'true'},model)
  face.style.clipPath=silhouette()
  const start={hour:10,minute:10}
  let minutes=start.hour*60+start.minute,painted=minutes
  const dial=api.part('ceramic-rehaut',face,{watchOnly:true,minutes,accent:p.accent,ink:'#0b1c26',paper:p.paper,day:p.day})
  wordmark(api,model,brandName,'stamp').setAttribute('aria-hidden','true')
  make('span',{},make('div',{class:'depth','aria-hidden':'true'},model),'CAP 39')
  const wheels=make('div',{class:'wheels',inert:''},model)
  api.on(wheels,'timechange',e=>{
    if(Number.isFinite(e.detail?.minutes))minutes=e.detail.minutes
  })
  const movement=api.part('pinion-hours',wheels,{...start,reportTime:true,ink:p.ink,accent:'#dab47c'})
  const legend=make('div',{class:'legend'},root)
  const description=make('p',{'aria-live':'polite'},legend)
  const toggle=make('button',{type:'button',class:'switch'},legend)
  const ring=api.svg('svg',{viewBox:'0 0 26 19',stroke:'currentColor','stroke-width':1.4,fill:'none','aria-hidden':'true'},toggle)
  api.svg('path',{d:'M1 12Q1 20 13 18T25 12 M1 12Q14 19 25 12 M1 12L4 10M25 12L22 10'},ring)
  api.svg('ellipse',{cx:13,cy:5,rx:11,ry:3.6,class:'lid'},ring)
  const label=make('span',{},toggle)
  let aperture=0,open=false
  function state(next){
    if(open===next&&label.textContent)return
    open=next
    toggle.setAttribute('aria-pressed',String(next))
    label.textContent=next?'Lower the dial':'Lift the dial'
    description.textContent=next?'Turn the hands to follow the gears.':p.description
  }
  function reveal(v){
    // Redraw the exterior once, just before it comes back into view.
    if(v<1&&painted!==minutes){
      dial.update({minutes})
      painted=minutes
    }
    aperture=v
    wheels.inert=v<.96
    wheels.style.clipPath='circle('+(48.1*v)+'% at 49% 50%)'
  }
  const ease=t=>t*t*(3-2*t)
  function seek(t){
    state(t>.12)
    movement.seek(Math.max(0,(t-.28)/.72))
    reveal(ease(Math.min(1,t/.28)))
  }
  api.on(toggle,'click',()=>{
    state(!open)
    const from=aperture,target=open?1:0
    api.tween(.21*p.duration,t=>reveal(from+(target-from)*ease(t)))
  })
  function takeOver(){api.stop();state(true);reveal(1)}
  api.on(wheels,'pointerdown',takeOver,{capture:true})
  api.on(wheels,'keydown',takeOver,{capture:true})
  state(false);reveal(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
