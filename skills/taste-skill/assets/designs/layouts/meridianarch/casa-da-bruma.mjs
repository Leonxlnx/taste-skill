export const meta={
  id:'casa-da-bruma',title:'Casa da Bruma',kind:'layout',brand:'Marés',role:'opening',
  parts:['petal-block'],ratio:1.6,tags:['atelier','architecture','coast','diptych'],
  use:'Pair coastal and architectural photographs to introduce an imagined retreat for writers.',
  interaction:'Press the photographs or the blue tile to turn inland. Press again to return to the headland. The arrow keys choose a view.',
  defaults:{brandName:'Marés',paper:'#fafaf7',ink:'#202526',accent:'#123d93',font:'Newsreader, Georgia, serif',
    title:'Casa da Bruma',intro:'Above the cliffs, six rooms for writers share a courtyard.',
    images:['@coast/3','@city/0','@rooms/2','@city/4'],duration:2030}
}

function imprint(api,host,brandName) {
  const mark=api.svg('svg',{class:'imprint',viewBox:'0 0 310 90',role:'img','aria-label':brandName,fill:'currentColor'},host)
  if(brandName!==meta.brand){
    // Leave the original cut lettering untouched. The substitute uses the
    // same 310 × 90 field, with a second line for longer studio names.
    const probe=api.el('canvas').getContext('2d')
    probe.font='850 100px Archivo,Arial,sans-serif'
    const words=brandName.split(/\s+/)
    let rows=[brandName],best=probe.measureText(brandName).width
    if(best>735){
      for(let i=1;i<words.length;i++){
        const pair=[words.slice(0,i).join(' '),words.slice(i).join(' ')]
        const width=Math.max(...pair.map(line=>probe.measureText(line).width))
        if(width<best){rows=pair;best=width}
      }
    }
    const letters=rows.map(line=>api.svg('text',{x:155,'text-anchor':'middle','font-family':'Archivo,Arial,sans-serif',
      'font-weight':850,'letter-spacing':'-.043em'},mark,line))
    function fitName(){
      const metrics=rows.map(line=>probe.measureText(line))
      const ascent=Math.max(...metrics.map(m=>m.actualBoundingBoxAscent||74))
      const descent=Math.max(...metrics.map(m=>m.actualBoundingBoxDescent??21))
      const height=ascent+descent+100*(rows.length-1)
      const scale=Math.min(1.09,84/height,300/Math.max(1,...metrics.map(m=>m.width)))
      letters.forEach((letter,i)=>{
        letter.setAttribute('font-size',100*scale)
        letter.setAttribute('y',45+scale*(ascent-height/2+100*i))
      })
    }
    fitName()
    mark.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
    return mark
  }
  const glyph=d=>api.svg('path',{d,'fill-rule':'evenodd'},mark)
  glyph('M0 88V10H20L44 55 68 10H88V88H69V41L44 86 19 41V88Z')
  glyph('M94 49C96 35 108 29 122 29C139 29 150 37 150 52V88H133V81C129 87 121 90 112 90C100 90 92 83 92 73C92 60 102 56 115 54L129 52Q133 51 132 48C132 44 128 42 122 42Q112 42 111 49ZM132 62L120 64Q110 65 110 71Q110 77 118 77C126 77 132 72 132 65Z')
  glyph('M155 88V31H173V41Q178 29 194 29V47C180 46 174 51 174 65V88Z')
  glyph('M254 64H211Q213 76 225 76Q233 76 236 70H253Q248 90 224 90C205 90 193 77 193 60C193 42 206 29 224 29C245 29 255 43 254 64ZM211 53H236C235 40 214 39 211 53ZM211 23L228 2H251L225 23Z')
  glyph('M255 70H272Q273 77 283 77Q292 77 292 72C292 63 257 71 257 47Q257 29 283 29Q306 29 309 48H292Q291 42 282 42Q274 42 274 47C274 55 310 49 310 71Q310 90 283 90Q257 90 255 70Z')
  return mark
}

function rosette(api,host) {
  const stamp=api.svg('svg',{viewBox:'0 0 100 100','aria-hidden':'true',class:'tile'},host)
  for(const a of [0,90,180,270]){
    api.svg('path',{d:'M50 50Q1 50 1 1Q50 1 50 50Z',fill:'currentColor',transform:'rotate('+a+' 50 50)'},stamp)
  }
  return stamp
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .edition{position:absolute;inset:0;container:mar-cover/size}
    .cover{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:17% 61% 22%;padding-inline:3.5cqw}
    .mast,.foot{display:flex;align-items:center;justify-content:space-between;gap:4cqw;min-height:0;min-width:0}
    .imprint{display:block;color:var(--accent);width:min(19.8cqw,36cqh);flex:none}
    .imprint.long{width:min(27cqw,42cqh)}
    .mast p{margin:0;width:26.3em;max-width:48%;font:450 min(1.48cqw,2.38cqh)/1.21 'Archivo',Arial,sans-serif;letter-spacing:-.023em;text-wrap:balance;text-align:right}
    .aperture{width:100%;height:100%;position:relative;cursor:pointer;min-height:0}
    .spread{position:relative;display:grid;width:100%;height:100%;gap:1.1cqw;grid-template-columns:30fr 70fr;grid-template-rows:minmax(0,1fr);background:var(--paper)}
    .spread.inside{grid-template-columns:70fr 30fr}
    .spread img{min-height:0;min-width:0;width:100%;height:100%;object-fit:cover;pointer-events:none;filter:saturate(.68)}
    .foot h1{margin:.11em 0 0 -.046em;font-weight:370;line-height:1;letter-spacing:-.068em;white-space:nowrap;min-width:0}
    .turn{cursor:pointer;display:flex;gap:1em;align-items:center;background:none;border:0;padding:0;min-height:44px;font:500 min(1.53cqw,2.56cqh)/1.15 'Archivo',Arial,sans-serif;letter-spacing:-.035em;color:var(--accent);white-space:nowrap}
    .turn span{border-bottom:1px solid currentColor;padding-block:.3em}
    .tile{display:block;flex:none;width:min(5.2cqw,8.7cqh);transition:scale .3s ease}
    @media (hover:hover){.turn:hover .tile,.aperture:hover+.foot .tile{scale:.87}}
    @container mar-cover (aspect-ratio < 11/10) {
      .cover{padding-inline:5.25cqw;grid-template-rows:17% 57% 26%}
      .imprint{width:min(34.8cqw,30cqh)}
      .imprint.long{width:min(39cqw,36cqh)}
      .mast p{max-width:51%;font-size:min(3.62cqw,2.12cqh);line-height:1.2}
      .spread,.spread.inside{grid-template-columns:100%;grid-template-rows:31fr 69fr;gap:1.7cqw}
      .spread.inside{grid-template-rows:64fr 36fr}
      .spread.inside img:last-child{object-position:center 55%}
      .foot{flex-direction:column;justify-content:center;gap:2.6cqh}
      .foot h1{margin:.18em 0 0}
      .turn{font-size:min(4.35cqw,2.65cqh);gap:.8em}
      .tile{width:min(10.3cqw,6.2cqh)}
    }
    @container mar-cover (min-aspect-ratio:3/4) and (aspect-ratio < 11/10){
      .cover{grid-template-rows:16% 57% 27%}
      .spread,.spread.inside{grid-template-columns:33fr 67fr;grid-template-rows:100%}
      .spread.inside{grid-template-columns:68fr 32fr}
      .foot{gap:.65cqh}
    }
  `)
  const edition=api.el('div',{class:'edition'},root)
  const sheet=api.el('div',{class:'cover'},edition)
  const mast=api.el('div',{class:'mast'},sheet)
  const identity=imprint(api,mast,brandName)
  if(brandName!==meta.brand&&brandName.length>8)identity.classList.add('long')
  const deck=api.el('p',{},mast,p.intro)
  const aperture=api.el('div',{class:'aperture',role:'group','aria-label':p.title+' in photographs'},sheet)
  function pair(i,alts){
    const spread=api.el('div',{class:i?'spread inside':'spread'})
    alts.forEach((alt,j)=>api.el('img',{src:p.images?.[(i+j)%p.images.length],alt,draggable:false},spread))
    return spread
  }
  const sea=pair(0,['The open coast','A ribbon of concrete overhead'])
  const court=pair(2,['The shared library','A covered passage'])
  const screen=api.transition('petal-block',aperture,sea,court,{paper:p.accent,ink:p.accent,accent:p.paper,duration:p.duration})
  const foot=api.el('div',{class:'foot'},sheet)
  const heading=api.el('h1',{},foot,p.title)
  const turn=api.el('button',{class:'turn',type:'button'},foot)
  const label=api.el('span',{},turn,'Look inside')
  const tile=rosette(api,turn)
  let position=0,aim=0,last=-1
  function fit(){
    const w=sheet.clientWidth,h=sheet.clientHeight
    const tall=w/h<1.1
    if(!w||!h)return
    heading.style.fontSize='100px'
    const size=Math.min((tall?.142:.178)*h,(tall?.878:.695)*w*100/Math.max(1,heading.scrollWidth))
    heading.style.fontSize=size+'px'
    deck.style.fontSize=''
    if(deck.offsetHeight>mast.clientHeight*.8){
      deck.style.fontSize=Math.max(11,parseFloat(root.ownerDocument.defaultView.getComputedStyle(deck).fontSize)*Math.sqrt(.78*mast.clientHeight/deck.offsetHeight))+'px'
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  function draw(t){
    position=t
    screen.seek(t)
    tile.style.transform='rotate('+(180*t)+'deg)'
    const k=Number(t>=.51)
    if(k!==last){
      label.textContent=k?'See the coast':'Look inside'
      last=k
    }
  }
  function change(target){
    const start=position
    aim=target
    api.tween(Math.abs(target-start)*p.duration,t=>draw(start+(target-start)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(turn,'click',()=>change(1-aim))
  api.on(aperture,'click',()=>change(1-aim))
  api.on(turn,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      change(Number(e.key==='ArrowRight'))
    }
  })
  const seek=t=>{aim=Number(t>=.51);draw(t)}
  draw(0)
  return {seek,play(){aim=1;api.tween(p.duration,draw)}}
}
