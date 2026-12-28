export const meta={
  id:'unison-imprint',title:'Unison · Canvas proof',kind:'layout',brand:'Unison',role:'feature',
  tags:['vector','identity','screen print','tote','boolean paths'],parts:['arch-compound'],ratio:1.55,
  use:'Cut a symbol from two banks of arcs and proof the resulting vector on a hanging canvas bag.',
  interaction:'Pull an arch or nudge it with arrow keys. Release to print it. Try any of the four path operations to compare the same mark in one ink.',
  defaults:{brandName:'Unison',paper:'#e4e6ff',ink:'#211749',accent:'#5931e3',font:'Archivo, Arial, sans-serif',
    brand:'Unison',imprint:'Bogen',cloth:'#ffe049',images:['@material/0'],duration:5100}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const displayName=brandName===meta.brand?p.brand:brandName
  api.css(`
    .bench{position:absolute;inset:0;--half:55%;--wall:color-mix(in srgb,var(--accent) 74%,var(--paper))}
    .brand{position:absolute;left:5cqw;top:11.2%;display:flex;align-items:center;
      max-width:calc(var(--half) - 8cqw);font-size:min(6.6cqw,10cqh);font-weight:770;
      line-height:1.08;letter-spacing:-.081em;gap:.12em}
    .brand svg{height:.88em;width:1em;flex:none;color:var(--accent);margin-top:.04em}
    .brand span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-right:.09em}
    .tool{position:absolute;top:26%;bottom:8%;left:0;width:var(--half)}
    .wall{position:absolute;inset:0 0 0 var(--half);overflow:hidden;
      background:linear-gradient(123deg,#ffffff61 0%,transparent 42%,#13043452),var(--wall)}
    .proof{position:absolute;inset:0;margin:auto;display:block;width:100%;height:100%;overflow:visible;
      filter:drop-shadow(12px 23px 15px #1c093545) drop-shadow(4px 4px 3px #1e0e3036)}
    .screenprint{font-weight:740;letter-spacing:-.07em}
    @container(max-aspect-ratio:6/5){
      .brand{top:15%}
      .tool{height:51cqw;top:52%;transform:translateY(-42%)}
    }
    @container(max-aspect-ratio:1/1){
      .bench{--half:100%;--cut:calc(88cqh - min(43cqh,87cqw))}
      .wall{inset:0 0 auto;height:var(--cut)}
      .proof{height:113%;top:-12%;bottom:auto;filter:drop-shadow(6px 12px 8px #1c093555) drop-shadow(2px 2px 1px #1e0e3044)}
      .brand{top:calc(var(--cut) + 6cqh);left:50%;transform:translate(-50%,-50%);
        font-size:min(10.2cqw,6.4cqh);max-width:90cqw}
      .tool{top:auto;bottom:1%;width:min(99cqw,78cqh);left:50%;height:min(43cqh,87cqw);transform:translateX(-50%)}
    }
  `)
  const {el,svg}=api
  const scene=el('section',{class:'bench','aria-label':displayName+' vector proof'},root)
  const brand=el('div',{class:'brand'},scene)
  const union=svg('svg',{viewBox:'0 0 116 100','aria-hidden':true},brand)
  const path=(parent,d,fill='currentColor',attrs={})=>svg('path',{d,fill,...attrs},parent)
  if(displayName===meta.brand)path(union,'M0 5H25V58Q25 76 41 76T57 58V5H81V58Q81 99 41 99T0 58ZM34 5H58V58Q58 76 74 76T90 58V5H115V58Q115 99 74 99T34 58Z','currentColor',{'fill-rule':'evenodd'})
  else{
    // The original symbol overlaps two U shapes. Repeat the new initial in its place.
    const initial=Array.from(String(displayName).trim())[0]?.toUpperCase()||''
    for(const x of [38,78])svg('text',{x,y:82,fill:'currentColor','text-anchor':'middle',
      'font-size':96,'font-weight':900,textLength:67,lengthAdjust:'spacingAndGlyphs'},union,initial)
  }
  const lettering=el('span',{},brand,displayName)
  if(displayName!==meta.brand){
    brand.style.width='max-content'
    brand.style.letterSpacing='-.06em'
    Object.assign(lettering.style,{minWidth:'0',overflow:'visible',whiteSpace:'normal',textWrap:'balance'})
    const fitName=(w,h)=>{
      let low=0,high=w>h?Math.min(w*.066,h*.10):Math.min(w*.102,h*.064)
      for(let i=0;i<9;i++){
        const size=(low+high)/2
        brand.style.fontSize=size+'px'
        if(lettering.scrollWidth<=lettering.clientWidth&&brand.offsetHeight<=h*.105)low=size
        else high=size
      }
      brand.style.fontSize=low+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName(root.clientWidth,root.clientHeight)})
  }
  const host=el('div',{class:'tool'},scene)
  const tool=api.part('arch-compound',host,{ink:p.ink,paper:p.paper,accent:p.accent,font:p.font,duration:p.duration})
  const wall=el('div',{class:'wall'},scene)
  const picture=svg('svg',{class:'proof',viewBox:'0 0 640 820',role:'img','aria-label':p.imprint+' canvas bag'},wall)
  const defs=svg('defs',{},picture)
  const ref=n=>'url(#ui-'+n+')'
  const grad=(name,x2,y2,stops)=>{
    const g=svg('linearGradient',{id:'ui-'+name,x1:0,y1:0,x2,y2},defs)
    stops.forEach(([offset,color,alpha])=>svg('stop',{offset,'stop-color':color,'stop-opacity':alpha},g))
  }
  const shade='#421905',light='#fff9e2'
  grad('body',1,.053,[
    [0,shade,.48],[.013,light,.12],[.08,light,.43],[.16,light,.14],[.3,light,.1],
    [.53,shade,.026],[.72,light,.09],[.86,shade,.045],[.932,shade,.2],[.98,light,.19],[1,shade,.49]
  ])
  grad('pinch',1,0,[[0,shade,.04],[.18,shade,.44],[.36,shade,.22],[.81,light,.12],[1,light,.26]])
  grad('hem',0,1,[[0,shade,.35],[.07,light,.16],[.27,shade,.07],[.89,shade,.11],[1,shade,.38]])
  grad('pocket',0,1,[[0,shade,.22],[.11,light,0],[.8,light,0],[.963,shade,.049],[1,shade,.23]])
  grad('strap',1,0,[[0,shade,.39],[.09,light,.17],[.17,light,.44],[.72,light,.15],[.93,shade,.15],[1,shade,.55]])
  const twill=svg('pattern',{id:'ui-twill',patternUnits:'userSpaceOnUse',patternTransform:'scale(.52)',width:84,height:17},defs)
  if(p.images?.[0])svg('image',{href:p.images[0],x:-72,y:-101,width:180,height:120,preserveAspectRatio:'none'},twill)
  const bag=svg('g',{transform:'rotate(-5 310 420)'},picture)
  const stitch=(g,d,opacity=.42)=>{
    path(g,d,'none',{opacity,stroke:shade,'stroke-width':1.4,'stroke-dasharray':'3.8 2.5'})
    path(g,d,'none',{opacity:.52,stroke:light,'stroke-width':1.1,'stroke-dasharray':'3.8 2.5',transform:'translate(0 1.4)'})
  }
  // The straps pass behind the hem. A darker second strap peeks out where the handles cross.
  for(const flip of [false,true]){
    const handle=svg('g',{transform:flip?'translate(640 0) scale(-1 1)':null},bag)
    const back='M122 229Q211 47 290 -441H342Q262 56 184 261Z'
    path(handle,back,p.cloth)
    path(handle,back,shade,{opacity:.44})
    const strip='M147 245C162 59 241 -84 261 -455H310C287 -59 207 59 198 249Z'
    path(handle,strip,p.cloth)
    path(handle,strip,ref('strap'))
    path(handle,strip,ref('twill'),{opacity:.62,style:'mix-blend-mode:multiply'})
    stitch(handle,'M153 233C171 42 247 -82 267 -455 M192 233C206 34 282 -55 304 -455')
  }
  const outline='M69 188 Q104 187 155 177 Q181 174 207 179 Q316 191 434 178 L485 176 Q519 187 571 191 Q566 227 576 278 C590 424 582 513 583 627 L590 735 Q594 755 578 759 Q554 769 512 762 C405 764 327 778 238 766 Q122 768 64 756 Q50 754 55 734 L52 622 Q64 522 57 488 Q66 394 58 348 L64 250Z'
  const clip=svg('clipPath',{id:'ui-shape'},defs)
  path(clip,outline)
  path(bag,outline,p.cloth)
  const cloth=svg('g',{'clip-path':ref('shape')},bag)
  // Place the supplied vector paths on the cotton before applying folds and weave.
  const art=svg('g',{transform:'translate(127 242) scale(.8)'},cloth)
  const film=path(art,'')
  const cut=svg('mask',{id:'ui-negative',maskUnits:'userSpaceOnUse',x:-50,y:-50,width:600,height:600},defs)
  svg('rect',{x:-50,y:-50,width:600,height:600,fill:'#fff'},cut)
  const remove=path(cut,'','#000')
  const crop=path(svg('clipPath',{id:'ui-overlap'},defs),'')
  svg('text',{class:'screenprint',x:314,y:683,'text-anchor':'middle',fill:'currentColor',
    'font-size':Math.min(112,603/Math.max(1,Array.from(String(p.imprint)).length))},cloth,p.imprint)
  path(cloth,outline,ref('body'))
  path(cloth,outline,ref('pocket'))
  path(cloth,'M62 181Q320 195 576 185L582 240Q350 251 54 237Z',ref('hem'))
  stitch(cloth,'M67 196Q279 210 576 196 M63 229Q307 242 577 230 M71 199Q75 484 64 742 Q294 766 579 743 L566 198')
  for(const mirror of [false,true]){
    const seam=svg('g',{transform:mirror?'translate(640 0) scale(-1 1)':null},cloth)
    stitch(seam,'M156 180L151 231H195L201 183L156 180L195 231M151 231L201 183')
    path(seam,'M167 231 Q105 339 80 466 Q86 351 167 231',ref('pinch'),{opacity:.47})
    path(seam,'M100 311 Q149 264 149 238 L90 266Z',ref('pinch'),{opacity:.22})
    path(seam,'M46 689Q100 701 129 733L47 713Z',ref('pinch'),{opacity:.43})
    path(seam,'M38 743L143 696 Q71 740 69 765Z',ref('pinch'),{opacity:.47})
  }
  path(cloth,outline,ref('twill'),{opacity:.48,style:'mix-blend-mode:multiply'})
  function plate(mode,[a,b]){
    remove.setAttribute('d',b);crop.setAttribute('d',b)
    film.setAttribute('d',mode===1||mode===2?a:a+' '+b)
    film.setAttribute('fill-rule',mode===3?'evenodd':'nonzero')
    film.setAttribute('mask',mode===1?ref('negative'):'none')
    film.setAttribute('clip-path',mode===2?ref('overlap'):'none')
    const kind=['union','subtraction','intersection','exclusion'][mode]
    picture.setAttribute('aria-label',p.imprint+' canvas bag, '+kind+' of the arches')
  }
  // Playback is silent in the child. Build quarter annuli in the same 480-unit design space.
  function bank(right,dx=0,dy=0){
    const x=(right?440:40)+dx,y=428+dy
    return Array.from({length:5},(_,i)=>{
      const r=76+81*i,q=r-49
      const rim=right?[x-r,y,x,y-r,x,y-q,x-q,y]:[x,y-r,x+r,y,x+q,y,x,y-q]
      return 'M'+rim[0]+' '+rim[1]+'A'+r+' '+r+' 0 0 1 '+rim[2]+' '+rim[3]+'L'+rim[4]+' '+rim[5]+'A'+q+' '+q+' 0 0 0 '+rim[6]+' '+rim[7]+'Z'
    }).join('')
  }
  const first=bank(false)
  const stages=[[0,0],[-46,-24],[42,-43],[10,33]]
  function seek(t){
    tool.seek(t)
    const n=Math.min(2,Math.floor(t*3)),z=(1-Math.cos((t*3-n)*Math.PI))/2
    const off=stages[n].map((v,i)=>v+(stages[n+1][i]-v)*z)
    plate([3,0,2,1][Math.min(3,Math.floor(t*3+.4))],[first,bank(true,...off)])
  }
  plate(3,[first,bank(true)])
  for(const type of ['pointerdown','keydown'])api.on(host,type,api.stop,true)
  api.on(host,'select',e=>{
    const d=e.detail
    if(d?.operands?.length===2&&Number.isInteger(d.index))plate(d.index,d.operands)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
