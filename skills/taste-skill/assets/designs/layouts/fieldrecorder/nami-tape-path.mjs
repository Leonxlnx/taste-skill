export const meta={
  id:'nami-tape-path',title:'A second on tape',brand:'Nami Audio',role:'feature',
  kind:'layout',parts:['capstan-carriage'],ratio:1.55,
  tags:['cutaway','tape speed','transport','mechanics'],
  use:'Trace tape from the supply pack, through the FR–2 head assembly and back to the take-up reel.',
  interaction:'Press the vermilion play key or the mechanism to engage the head and advance the tape. Press again to release. Space and Enter work too.',
  defaults:{brandName:'Nami Audio',paper:'#10191d',ink:'#e2eaec',accent:'#ff4934',font:'"Archivo",Arial,sans-serif',unit:'cm per second',duration:2140}
}

function wordmark(api,parent,brandName) {
  const logo=api.svg('svg',{class:'nami',viewBox:'0 0 237 66',role:'img','aria-label':brandName,fill:'currentColor'},parent)
  if(brandName!==meta.brand) {
    function stamp(text,y,size) {
      if(/[^\x20-\x7e]/.test(text))size*=.88
      const row=api.svg('text',{x:2,y,'font-size':size,'font-weight':900,'letter-spacing':'-.052em',lengthAdjust:'spacingAndGlyphs'},logo,text)
      const measured=row.getComputedTextLength?.()
      const width=measured||size*Array.from(text).reduce((em,c)=>em+(/[ilI!.:,' ]/.test(c) ? .24 : /[mwMW@]|[^\x00-\xff]/.test(c) ? .87 : .54),0)
      row.setAttribute('textLength',Math.min(231,width))
    }
    const breaks=Array.from(brandName.matchAll(/\s+/gu),m=>m.index)
    if(brandName.length>14&&breaks.length) {
      const middle=brandName.length/2
      const split=breaks.reduce((a,b)=>Math.abs(a-middle)<Math.abs(b-middle)?a:b)
      stamp(brandName.slice(0,split),25,30)
      stamp(brandName.slice(split),57,30)
    } else stamp(brandName,51,60)
    return logo
  }
  api.svg('path',{'fill-rule':'evenodd',d:'M0 65V40Q0 14 29 14T58 40V65H39V39Q39 29 29 29T19 39V65ZM120 65H102V60Q96 66 86 66C52 66 52 14 86 14Q96 14 102 20V15H120ZM102 40C102 25 80 25 80 40S102 55 102 40ZM125 65V39C125 12 156 7 169 22C182 7 213 12 213 39V65H194V38C194 26 178 26 178 38V65H160V38C160 26 144 26 144 38V65ZM218 15H237V65H218Z'},logo)
  api.svg('path',{d:'M218 0H237V11H218Z',fill:'var(--accent)'},logo)
}

export function mount(root,p,api) {
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .well{position:absolute;inset:0;isolation:isolate;background:linear-gradient(140deg,#64787e25,transparent 58%,#01040585)}
    .drawing{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    .movement{position:absolute;filter:drop-shadow(.18cqw .65cqh .35cqw #01060873)}
    .rate{position:absolute;left:64.3%;width:31.2%;top:33.5%;transform:translateY(-50%);container-type:inline-size}
    .number{width:100%;display:block}
    .legend{display:flex;align-items:center;justify-content:space-between;margin-top:6.5cqw;gap:3.8cqw}
    .unit{font-size:7.8cqw;line-height:1;letter-spacing:-.052em;font-weight:510;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .nami{display:block;width:29.5cqw;flex:none}
    @container (max-aspect-ratio: 11/10) {
      .rate{left:50%;width:min(68cqw,var(--rate-limit));top:var(--middle);transform:translate(-50%,-50%)}
    }
    @container (max-aspect-ratio: 3/5) {
      .rate{width:min(74cqw,var(--rate-limit))}
    }
    @container (min-aspect-ratio: 11/5) {
      .rate{left:60%;width:min(36cqw,77cqh)}
    }
  `)
  const {el,svg:S}=api
  const scene=el('div',{class:'well'},root)
  const art=S('svg',{class:'drawing','aria-hidden':true},scene)
  const defs=S('defs',{},art)
  const host=el('div',{class:'movement'},scene)
  const rate=el('div',{class:'rate'},scene)
  const number=S('svg',{class:'number',viewBox:'0 0 480 209',role:'img','aria-label':'4.76',fill:'currentColor'},rate)
  S('path',{d:'M0 126L73 4H134V123H153V160H134V205H91V160H0ZM41 123H91V39Z','fill-rule':'evenodd'},number)
  S('path',{d:'M164 166H203V205H164Z',fill:'var(--accent)'},number)
  S('path',{d:'M193 4H328V39C292 86 269 146 267 205H219C222 142 246 88 282 44H193ZM478 60H431C429 47 421 39 407 39C385 39 376 58 376 91C386 80 399 74 417 74C456 74 480 101 480 139C480 181 451 209 408 209C356 209 329 175 329 110C329 39 356 0 408 0C448 0 473 21 478 60ZM380 140C380 160 391 172 408 172C425 172 434 159 434 140C434 121 424 109 408 109C391 109 380 121 380 140Z','fill-rule':'evenodd'},number)
  const legend=el('div',{class:'legend'},rate)
  el('p',{class:'unit'},legend,p.unit)
  wordmark(api,legend,brandName)
  function material(id,stops,x2=1,y2=.76) {
    const gradient=S('linearGradient',{id,x2,y2},defs)
    stops.forEach((v,i)=>S('stop',{offset:i/(stops.length-1),'stop-color':v},gradient))
    return 'url(#'+id+')'
  }
  const ferric=material('np-film',['#301f1b','#a15e39','#593022','#3d2219','#784933','#291c18','#734433'])
  const metal=material('np-steel',['#2d3233','#c5ccca','#f5f6f0','#7e898d','#565d62','#d8ddd9','#4f5556'])
  const nylon=material('np-nylon',['#b8bebb','#efece0','#edeedd','#9fa5a1','#c4c6bf'])
  const group=(par,transform)=>S('g',{transform},par)
  const disc=(par,r,fill,props)=>S('circle',{r,fill,...props},par)
  const wire=S('path',{fill:'none',stroke:'#9d5b39','stroke-linejoin':'round'},art)
  const sheen=S('path',{fill:'none',stroke:'#ffc78d','stroke-opacity':.78},art)
  function pack(id) {
    const place=group(art)
    disc(place,103,'#030607',{cy:2,opacity:.5})
    disc(place,100,ferric)
    disc(place,98,'#231919',{opacity:.56})
    for(let i=0;i<38;i++)disc(place,98-i*1.41,'none',{
      stroke:i%2?'#100c0c':'#d99d72','stroke-width':i%4 ? .42 : .95,opacity:i%2 ? .54 : .25
    })
    const rotor=group(place)
    // Reflections stay in the room as the cut-outs and the three registration marks turn.
    for(let i=0;i<10;i++)disc(rotor,96.5-i*5.24,'none',{
      stroke:'#f3b582','stroke-dasharray':(4+i*3)+' 86 15 190','stroke-width':.45,opacity:.52,transform:'rotate('+(i*i*31+id*57)+')'
    })
    disc(place,45,'#0c1112')
    disc(place,43.3,nylon)
    disc(place,39,'#354043')
    disc(place,37.8,nylon)
    disc(place,25,'#4e5454')
    disc(place,24,'#0b1114')
    const gear=group(place)
    for(let j=0;j<6;j++){
      const segment=group(gear,'rotate('+(j*60)+')')
      S('path',{d:'M-5 -25H5L4 -16H-4Z',fill:'#e5e9e2'},segment)
      S('path',{d:'M-2 -31A31 31 0 0 1 11 -29',stroke:'#676f70','stroke-width':5,'stroke-linecap':'round',fill:'none'},segment)
      disc(segment,2.1,j?'#fdfaf2':p.accent,{cx:-9.9,cy:-29.4})
    }
    return {place,rotor,gear}
  }
  const supply=pack(0),takeup=pack(1)
  const guide=group(art)
  disc(guide,1.08,'#05080a',{cy:.08})
  disc(guide,.96,metal)
  disc(guide,.82,'#1c2122')
  disc(guide,.71,metal)
  disc(guide,.49,'#383d40')
  disc(guide,.36,metal)
  S('path',{d:'M-.33 0H.33',stroke:'#060808','stroke-width':.105,transform:'rotate(55)'},guide)
  let progress=0,geometry
  const pose=(node,x,y,scale)=>node.setAttribute('transform','translate('+x+' '+y+') scale('+scale+')')
  function reflect(value) {
    progress=value
    if(!geometry)return
    const {unit,a,b,stack,g}=geometry
    const travel=318*unit*Math.max(0,(value-.72)/.28)
    const spin=(pack,theta)=>{
      const rotation='rotate('+(theta*180/Math.PI)+')'
      pack.rotor.setAttribute('transform',rotation)
      pack.gear.setAttribute('transform',rotation)
    }
    spin(supply,travel/a)
    spin(takeup,travel/b)
    sheen.setAttribute('stroke-dashoffset',-travel)
    if(!stack)guide.lastChild.setAttribute('transform','rotate('+(55-travel/g*180/Math.PI)+')')
    number.style.color='color-mix(in srgb,var(--ink),white '+(value*80)+'%)'
  }
  api.resize((w,h)=>{
    if(!w||!h)return
    const stack=w<=h*1.10
    const width=stack?Math.min(w*1.035,h*.819):Math.min(w*.62,h*1.047)
    const x=stack?(w-width)/2:Math.min(w*.026,w*.615-width*.944)
    const unit=width/1100,y=715*unit
    Object.assign(host.style,{width:width+'px',height:(720*unit)+'px',top:'0',left:x+'px'})
    art.setAttribute('viewBox','0 0 '+w+' '+h)
    const l=x+64*unit,r=x+1038*unit,g=38*unit
    const a=stack?(r-l)*.225:w*.218
    const b=stack?(r-l)*.251:w*.232
    const top=stack?Math.max(h*.749,y+h*.267):Math.max(y+g*.8,h*.68)
    guide.style.display=stack?'none':''
    let d
    if(stack) {
      const cy=top+b
      pose(supply.place,l+a,cy,a/100)
      pose(takeup.place,r-b,cy,b/100)
      d='M'+l+' '+cy+'V'+(y-unit)+'M'+r+' '+(y-unit)+'V'+cy
      scene.style.setProperty('--rate-limit',((top-y)*1.49)+'px')
      scene.style.setProperty('--middle',((top+y)*.5)+'px')
    } else {
      const tx=r+w*.224
      pose(supply.place,l+a,top+a,a/100)
      pose(takeup.place,tx,top+g+b,b/100)
      pose(guide,r+g,top,g)
      d='M'+l+' '+(top+a)+'V'+(y-unit)+'M'+r+' '+(y-unit)+'V'+top+'a'+g+' '+g+' 0 0 0 '+g+' '+g+'H'+tx
    }
    for(const stroke of [wire,sheen])stroke.setAttribute('d',d)
    wire.setAttribute('stroke-width',8*unit)
    sheen.setAttribute('stroke-width',2*unit)
    sheen.setAttribute('stroke-dasharray',22*unit+' '+158*unit)
    geometry={unit,a,b,stack,g}
    reflect(progress)
  })
  api.on(host,'position',e=>reflect(e.detail.value))
  const carriage=api.part('capstan-carriage',host,{paper:'transparent',ink:'#090e10',accent:p.accent,font:p.font,engraving:'FR–2',duration:p.duration})
  return {seek:t=>carriage.seek(t),play:()=>carriage.play()}
}
