export const meta={
  id:'mudlarks-pennant',title:'After the last out',kind:'layout',role:'ending',brand:'Mudlarks',
  parts:['dugout-twill'],ratio:1.55,tags:['fan souvenir','baseball','apparel','SVG'],
  use:'Give supporters a numbered team pennant at the end of a baseball season recap.',
  interaction:'Tap either digit on the pinstripes, use the arrows or type two digits. Save the matching illustrated pennant as a scalable SVG.',
  defaults:{brandName:'Mudlarks',paper:'#073e38',ink:'#f7efd7',accent:'#bd2433',felt:'#fac546',font:'Barlow Condensed, Impact, sans-serif',
    team:'Mudlarks',number:'28',duration:1650}
}

// The preview *is* the file. The bird, ball seams, felt layers and ties travel with it.
function pennant(api,parent,team,cloth,cream,red,gold){
  const s=api.svg
  const flag=s('svg',{viewBox:'0 0 1000 460',width:1000,height:460,role:'img'},parent)
  const title=s('title',{},flag)
  const path=(d,fill,extra)=>s('path',{d,fill,...extra},flag)
  for(const y of [65,390]){
    path('M130 '+y+'l-116 -26 15 26-21 17 121 16Z',red)
    path('M124 '+y+'l-98 9-17 42 110 -26Z',cream)
    path('M94 '+y+'l-4 34 31-11Z',cloth,{opacity:.4})
  }
  path('M104 9L991 230L104 452Z',cream)
  path('M131 25L958 230L131 437Z',red)
  path('M143 43L898 230L143 417Z',gold)
  path('M141 32L928 230L141 428','none',{stroke:cream,'stroke-width':2,'stroke-dasharray':'7 5'})
  path('M100 8L155 17V443L100 452Z',cream)
  path('M107 13V447M146 20V440','none',{stroke:cloth,'stroke-width':2.4,'stroke-dasharray':'5 5'})
  // Swept wings and three separate primaries.
  const bird=s('g',{transform:'translate(13 7) rotate(-8 294 228)'},flag)
  function draw(d,fill,options){s('path',{d,fill,...options},bird)}
  draw('M188 278Q158 260 155 226L211 234Q169 190 185 128Q206 167 250 168Q207 142 211 93Q283 155 324 140C353 135 378 144 388 184L426 210L381 223Q377 267 318 278Q290 284 257 280L206 326L221 285L171 312Z',cloth)
  draw('M180 169Q225 202 268 189L319 166Q278 211 232 210Q187 209 180 169Z',cream)
  draw('M206 211Q257 238 307 206Q288 232 247 238Q222 238 206 211Z',cream)
  draw('M295 149Q242 137 225 109Q257 127 295 149Z',cream)
  draw('M330 207Q357 188 375 201L410 211L370 218Q343 220 330 207Z',red)
  draw('M378 192L415 208L374 208Z',gold)
  draw('M285 262Q316 247 326 207Q352 229 369 222Q364 269 285 262Z',cream)
  draw('M319 184Q347 185 364 165Q367 199 338 197Z',cream)
  s('circle',{cx:349,cy:185,r:8,fill:cloth},bird)
  s('circle',{cx:352,cy:182,r:2.5,fill:cream},bird)
  draw('M228 283Q246 275 254 276L226 298Z',red)
  s('circle',{cx:393,cy:274,r:36,stroke:cloth,'stroke-width':5,fill:cream},bird)
  for(const sign of [-1,1]){
    const g=s('g',{transform:'translate(393 274) rotate(27) scale('+sign+' 1)'},bird)
    s('path',{d:'M23 -26Q4 0 23 26',stroke:red,'stroke-width':2.8,fill:'none'},g)
    for(let i=-2;i<=2;i++)s('path',{d:'M-5 -2L5 2',transform:'translate('+(14+1.25*i*i)+' '+9*i+') rotate('+(-12*i)+')',stroke:red,'stroke-width':1.9},g)
  }
  const glyph={x:542,y:261,'font-family':'Georgia, serif','font-size':173,'font-weight':900,
    'text-anchor':'middle',textLength:194,lengthAdjust:'spacingAndGlyphs'}
  const shadow=s('text',{...glyph,fill:red,transform:'translate(4 5)'},flag)
  const digits=s('text',{...glyph,fill:cloth,stroke:cream,'stroke-width':6,'paint-order':'stroke'},flag)
  if(team===meta.brand){
    s('text',{x:532,y:301,'font-family':'Arial, sans-serif','font-size':33,'font-weight':900,'letter-spacing':1.7,
      'text-anchor':'middle',textLength:196,lengthAdjust:'spacingAndGlyphs',fill:cloth},flag,team.toUpperCase())
  }else{
    // Keep the entire name on the felt, including the copy saved as an SVG.
    const caps=team.toUpperCase()
    const gaps=Array.from(caps.matchAll(/\s+/g),m=>m.index)
    const cut=gaps.sort((a,b)=>Math.abs(a-caps.length/2)-Math.abs(b-caps.length/2))[0]
    const rows=cut&&caps.length>10?[caps.slice(0,cut),caps.slice(cut).trimStart()]:[caps]
    const size=Math.min(rows.length>1?21:33,310/Math.max(...rows.map(row=>Array.from(row).length)))
    rows.forEach((row,i)=>s('text',{x:526,y:rows.length>1?282+18*i:296,'font-family':'Arial, sans-serif',
      'font-size':size,'font-weight':900,'letter-spacing':.7,'text-anchor':'middle',
      textLength:Math.min(185,Array.from(row).length*size*.76),lengthAdjust:'spacingAndGlyphs',fill:cloth},flag,row))
  }
  path('M672 198L680 221L709 230L680 239L672 262L665 239L637 230L665 221Z',red)
  return {flag,set(n){
    title.textContent=team+' pennant, number '+n
    digits.textContent=shadow.textContent=n
  }}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .field{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .drop{position:absolute;top:-3%;width:68%;left:-6%;height:111%;transform:rotate(-7deg);transform-origin:53% 37%;
      filter:drop-shadow(.3cqw .8cqh .8cqh #0419125e) drop-shadow(1.5cqw 2cqh 1.7cqh #0419124a)}
    .shirt{width:100%;height:100%;clip-path:polygon(0 0,74% 0,99.9% 23%,96% 47%,87.7% 41%,88.2% 100%,0 100%)}
    .saying{position:absolute;top:9%;height:25%;left:58%;width:36%;display:block;fill:var(--ink);
      font-family:var(--font);font-weight:900;letter-spacing:-.035em;transform:skewX(-6deg) rotate(-3deg)}
    .short{display:none}
    .fly{position:absolute;width:47%;height:39%;left:52%;top:34%;display:grid;place-items:center;pointer-events:none;
      transform-origin:14% 50%;filter:drop-shadow(.2cqw .42cqh .25cqh #021e1b5e) drop-shadow(1cqw 1cqh .85cqh #021e1b47)}
    .fly svg{width:100%;height:100%;display:block}
    .order{position:absolute;inset:72% 5% 5% 56%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2.2cqh;text-align:center}
    p{margin:0;font:500 min(1.58cqw,2.77cqh)/1.16 'DM Sans',Arial,sans-serif;letter-spacing:-.03em}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;padding:.35em 1.03em .43em .85em;
      min-height:min(44px,9cqh);border:0;background:var(--ink);color:var(--paper);cursor:pointer;transform:skewX(-8deg);
      font-weight:800;letter-spacing:-.012em;font-size:min(3cqw,5.25cqh);text-transform:uppercase;line-height:1}
    button:hover{background:var(--felt)}button:focus-visible{outline-color:var(--felt);outline-offset:5px}
    button svg{width:.9em;height:.9em}
    @container(max-aspect-ratio:1/1){
      .drop{width:106%;height:55%;top:-4%;left:-2%;transform:rotate(-3deg)}
      .shirt{clip-path:polygon(0 0,100% 0,100% 99.3%,64% 99.7%,48% 99%,33% 100%,0 99%)}
      .saying{display:none}.short{display:block;position:absolute;top:53.5%;left:5%;width:90%;height:6%;font-weight:850;font-style:italic;fill:var(--ink)}
      .fly{left:10%;width:80%;height:21%;top:60%}
      .order{inset:82% 4% 2.5%;gap:1.6cqh}
      p{font-size:min(4.4cqw,2.7cqh)}
      button{font-size:min(7.5cqw,4.6cqh)}
    }
    @container(min-aspect-ratio:21/10){
      .drop{width:62%;left:-3%}.fly{width:42%;left:54%}.order{inset:74% 4% 4% 54%}
    }
  `)
  const win=root.ownerDocument.defaultView
  const colors=['paper','ink','accent','felt'].map(k=>/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(p[k])?p[k]:meta.defaults[k])
  const [field,cream,red,gold]=colors
  const team=String(p.team&&p.team!==meta.defaults.team?p.team:brandName)
  const num=n=>String(n).replace(/\D/g,'').padStart(2,'0').slice(-2)
  const ground=api.el('div',{class:'field'},root)
  ground.style.setProperty('--felt',gold)
  const drop=api.el('div',{class:'drop'},ground)
  const shirt=api.el('div',{class:'shirt'},drop)
  let number=num(p.number),url=''
  const longName=team.toUpperCase().length>20
  api.part('dugout-twill',shirt,{number,paper:cream,ink:field,accent:red,text:longName?'':team,font:p.font,duration:900})
  if(longName){
    // The jersey component's built-in name tape ends at 20 characters.
    // An extended arc on the same cloth leaves both number controls live.
    api.css('.name-tape{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}')
    const tape=api.svg('svg',{class:'name-tape','aria-hidden':true},drop)
    api.svg('path',{id:'mudlarks-neck',d:'M173 238Q425 60 677 238',fill:'none'},api.svg('defs',{},tape))
    const word=api.svg('text',{fill:field,'font-size':Math.min(61,1060/Array.from(team).length),
      'font-weight':900,'text-anchor':'middle','letter-spacing':1.5},tape)
    api.svg('textPath',{href:'#mudlarks-neck',startOffset:'50%',textLength:460,lengthAdjust:'spacingAndGlyphs'},word,team.toUpperCase())
    api.resize(()=>{
      const ratio=shirt.clientWidth/Math.max(1,shirt.clientHeight)
      const width=Math.max(625,Math.min(1530,ratio*626)),height=width/Math.max(.35,ratio)
      tape.setAttribute('viewBox',[425-width/2,302-height/2,width,height].join(' '))
    })
  }
  const heading=api.svg('svg',{class:'saying',viewBox:'0 0 510 230',role:'img','aria-label':'Take home your number.'},ground)
  for(const [text,x,y,width] of [['TAKE HOME',35,105,436],['YOUR NUMBER',0,213,504]]){
    api.svg('text',{x,y,'font-size':145,textLength:width,lengthAdjust:'spacingAndGlyphs'},heading,text)
  }
  const line=api.svg('svg',{class:'short',viewBox:'0 0 550 56',role:'img','aria-label':'Take home your number.'},ground)
  api.svg('text',{x:6,y:49,'font-size':66,textLength:535,lengthAdjust:'spacingAndGlyphs'},line,'TAKE HOME YOUR NUMBER')
  const fly=api.el('div',{class:'fly'},ground)
  const art=pennant(api,fly,team,...colors)
  const footer=api.el('div',{class:'order'},ground)
  api.el('p',{},footer,'Tap either digit on the jersey to change it.')
  const action=api.el('button',{type:'button'},footer)
  const arrow=api.svg('svg',{viewBox:'0 0 30 30','aria-hidden':true},action)
  api.svg('path',{d:'M15 0V20M4 10L15 21L26 10M1 27H29',fill:'none',stroke:'currentColor','stroke-width':3.5},arrow)
  api.el('span',{},action,'Save pennant')
  function set(n){
    number=num(n);art.set(number)
    action.setAttribute('aria-label','Save '+team+' pennant number '+number+' as SVG')
  }
  function seek(t){
    const billow=Math.sin(t*Math.PI),angle=9*Math.sin(3*t*Math.PI)*billow
    fly.style.transform='translate('+(-3*billow)+'%,'+(-4.3*billow)+'%) rotate('+(-5+angle)+'deg) skewY('+(-3*billow)+'deg) scaleX('+(1-.07*billow)+')'
    drop.style.translate=(1.9*billow)+'% '+(-1.35*billow)+'%'
  }
  api.on(shirt,'select',e=>{
    if(!Number.isInteger(e.detail?.index))return
    set(e.detail.index);api.tween(670,seek)
  })
  function clear(){if(url)win.URL.revokeObjectURL(url);url=''}
  api.on(action,'click',()=>{
    clear()
    const source=new win.XMLSerializer().serializeToString(art.flag)
    url=win.URL.createObjectURL(new win.Blob([source],{type:'image/svg+xml;charset=utf-8'}))
    const link=api.el('a',{href:url,download:'pennant-'+number+'.svg',hidden:''},footer)
    link.click();link.remove()
  })
  set(number);seek(0)
  return {seek,play:()=>api.tween(p.duration,seek),destroy:clear}
}
