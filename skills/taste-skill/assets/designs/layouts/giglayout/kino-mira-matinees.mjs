export const meta={
  id:'kino-mira-matinees',title:'Kino Mira matinées',brand:'Kino Mira',kind:'layout',role:'chooser',
  parts:['rouge-repertoire','foliage-register'],ratio:1.55,
  tags:['cinema','programme','repertory','filmstrip','typographic navigation'],
  use:'Browse a month of short films, then step inside a chosen frame for a programme note.',
  interaction:'Flick the titles or use the arrow keys to advance the film. Tap the active title, press Enter, or choose Programme note. Escape returns to the list.',
  defaults:{
    brandName:'Kino Mira',
    paper:'#e81010',ink:'#fff2ec',accent:'#ffacab',font:'"Instrument Serif",Georgia,serif',
    text:'Kino Mira',series:'June matinées',images:['@fashion/4','@garden/0','@coast/4','@city/6'],
    alts:[
      'Tall windows reflected in a woman’s round mirrored sunglasses.',
      'A scarlet calla curls around a bright yellow centre.',
      'A lone surfer paddles ahead of a breaking wave off Malé, seen from above.',
      'Window bays in Copenhagen turned sideways to form horizontal bands.'
    ],
    focus:[50,40,63,50],
    // The title wheel centres its third item. Keep the four screenings in a continuous date cycle.
    films:[
      ['Soft Focus','17 June','51 min','A woman sits for a portrait in mirrored sunglasses. Watch the windows reflected in her lenses. Across the street, a second portrait slowly takes shape.'],
      ['Night Bloom','24 June','36 min','For a month, a gardener takes the last bus across town to film a single scarlet calla. The waiting fills the frame with moths, stray headlights and small changes of light.'],
      ['High Water','3 June','42 min','Off Malé, a lone surfer paddles ahead of a breaking wave. From above, the board looks almost still. Listen for the moment the surf drowns out the sound of each stroke.'],
      ['Occupied Air','10 June','28 min','A camera travels up the outside of an apartment block. Behind every window a different radio is playing. By the roof, the whole building is singing.']
    ],time:'14.30',duration:1240
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const wordmark=p.text===meta.defaults.text?brandName:String(p.text??brandName)
  const films=Array.isArray(p.films)&&p.films.length?p.films:meta.defaults.films
  const images=Array.isArray(p.images)?p.images:[]
  api.css(`
    .mira{width:100%;height:100%;position:relative;--rouge:var(--paper);--milk:var(--ink);--rose:var(--accent);--serif:var(--font)}
    .house,.screen{width:100%;height:100%;position:relative;overflow:hidden;font-family:'DM Sans',Arial,sans-serif;
      background:var(--rouge);color:var(--milk);letter-spacing:-.03em}
    .strip{position:absolute;inset:0 auto 0 0;width:38%;overflow:hidden;background:#100e10;isolation:isolate}
    .frames{position:absolute;inset:0 8%;display:grid;grid-template-rows:16% 64% 16%;row-gap:2%;overflow:hidden}
    .still{position:relative;overflow:hidden;background:var(--rose)}
    .still img,.negative{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .still img{position:absolute;left:0;top:0;filter:grayscale(1) contrast(1.06);object-position:50% 34%}
    .still:first-child img,.still:last-child img{height:400%}
    .still:first-child img{top:auto;bottom:0}
    .teeth{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
    .wide{display:none}
    .mast{position:absolute;top:0;bottom:84%;left:41.5%;right:4.7%;display:flex;align-items:center;justify-content:space-between;gap:2cqw}
    .signature{display:flex;align-items:center;letter-spacing:-.07em;font-family:Archivo,Arial,sans-serif;
      font-weight:850;font-size:clamp(20px,min(3.28cqw,5.6cqh),80px);line-height:.98}
    .signature svg{width:1.3em;height:1.06em;flex:none;margin-right:.29em}
    .season{font-size:clamp(15px,min(1.65cqw,3cqh),34px);line-height:1.1;letter-spacing:-.04em;text-align:right}
    .selector{position:absolute;inset:15.5% 1.8% 17.4% 39.4%}
    .schedule{position:absolute;top:83%;bottom:0;left:41.5%;right:4.7%;display:flex;align-items:center;justify-content:space-between;gap:1em}
    .slot,.credit{font-size:clamp(15px,min(1.74cqw,3.2cqh),38px);font-weight:550;letter-spacing:-.042em;line-height:1.12}
    .slot small{display:block;color:var(--milk);font-size:.8em;margin-top:.32em;letter-spacing:-.02em}
    .mira button{background:none;color:inherit;appearance:none;border:0;padding:0;display:inline-flex;align-items:center;gap:.52em;cursor:pointer;line-height:1.1;
      min-height:44px;font-size:clamp(16px,min(1.86cqw,3.2cqh),42px);font-weight:550;letter-spacing:-.045em;text-align:start}
    .mira button svg{height:1.16em;width:1.68em;flex-shrink:0;transition:transform 300ms cubic-bezier(.15,.83,.3,1)}
    .mira button:hover svg{transform:translateX(.16em)}
    .mira button:hover span{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:.075em}
    .mira button:focus-visible{outline:2px solid currentColor;outline-offset:4px}
    .screen{background:#100e10;isolation:isolate}
    .negative{position:absolute;inset:0;z-index:-3;filter:saturate(.79) contrast(1.07);object-position:50% 32%}
    .screen:before{content:'';position:absolute;inset:0;z-index:-2;
      background:linear-gradient(180deg,rgba(0,0,0,.68),rgba(0,0,0,.04) 24%,rgba(0,0,0,.19) 42%,rgba(0,0,0,.77) 74%,rgba(0,0,0,.88))}
    .screen .return{position:absolute;top:4.1%;left:4.6%}
    .screen .return svg{rotate:180deg}
    .credit{position:absolute;top:4.1%;right:4.6%;min-height:44px;display:flex;align-items:center;text-align:right}
    .note{position:absolute;bottom:7.7%;width:92%;left:4%;display:flex;flex-direction:column;align-items:center;
      text-align:center;max-height:73%;overflow:auto;scrollbar-width:thin}
    .note h2{margin:0 0 .11em;font-family:var(--serif);font-size:min(12.5cqw,20.8cqh);font-weight:400;
      line-height:1;letter-spacing:-.05em;overflow-wrap:anywhere;text-wrap:balance}
    .note p{max-width:51ch;margin:0;font-size:clamp(16px,min(1.84cqw,3.25cqh),46px);line-height:1.36;letter-spacing:-.023em;text-wrap:pretty}
    @container (max-aspect-ratio: 1/1){
      .strip{width:100%;height:38%;inset:0 0 auto}
      .frames{inset:9% 0;grid-template-rows:100%;grid-template-columns:12% 72% 12%;grid-gap:2%}
      .still:first-child img,.still:last-child img{height:100%;width:600%;top:0}
      .still:first-child img{left:auto;right:0}
      .tall{display:none}
      .wide{display:block}
      .mast{inset:38% 5.2% 52.2%}
      .signature{font-size:clamp(19px,6cqw,38px)}
      .season{font-size:clamp(14px,4.2cqw,28px)}
      .selector{inset:47.8% 1.4% 12.3%}
      .schedule{inset:87.7% 5.2% 0}
      .mira button,.slot{font-size:clamp(14px,4.25cqw,28px)}
      .slot small{font-size:.88em}
      .screen .return{top:3.3%;left:5.2%}
      .credit{right:5.2%;top:3.3%;max-width:45%;font-size:clamp(14px,3.9cqw,24px)}
      .note{bottom:6%;width:88%;left:6%}
      .note h2{font-size:min(18.9cqw,17cqh);margin-bottom:.24em}
      .note p{font-size:clamp(16px,4.5cqw,29px);line-height:1.36}
    }
    @container (min-aspect-ratio: 3/4) and (max-aspect-ratio: 1/1){
      .frames{grid-template-columns:21% 54% 21%}
      .still:first-child img,.still:last-child img{width:257.15%}
    }
  `)
  const host=el('div',{class:'mira'},root)
  const house=el('div',{class:'house'})
  const screen=el('div',{class:'screen'})
  const sweep=api.transition('foliage-register',host,house,screen,{
    paper:p.ink,accent:p.accent,leaf:'#851326',citron:p.paper,ink:'#100e10'
  })
  const strip=el('div',{class:'strip','aria-hidden':true},house)
  const frames=el('div',{class:'frames'},strip)
  const stills=Array.from({length:3},()=>el('img',{alt:'',draggable:false},el('div',{class:'still'},frames)))
  for(const wide of [false,true]){
    const film=svg('svg',{class:'teeth '+(wide?'wide':'tall'),viewBox:wide?'0 0 190 100':'0 0 100 190',preserveAspectRatio:'none'},strip)
    for(let i=0;i<23;i++){
      const step=i*8.45-.33
      for(const edge of [2.4,94.1])svg('rect',{x:wide?step:edge,y:wide?edge:step,width:wide?5:3.5,height:wide?3.5:5,rx:.83,fill:'#fff9e9'},film)
    }
  }
  const mast=el('div',{class:'mast'},house)
  const signature=el('div',{class:'signature'},mast)
  const mark=svg('svg',{viewBox:'0 0 60 48',fill:'currentColor','aria-hidden':true},signature)
  for(let i=0;i<3;i++)svg('path',{d:'M0 0L17 11V37L0 48Z',transform:'translate('+(i*21)+' 0)'},mark)
  const lettering=el('span',{},signature,wordmark)
  const season=el('div',{class:'season'},mast,p.series)
  if(wordmark!==meta.brand){
    Object.assign(season.style,{flex:'none',maxWidth:'40%'})
    signature.style.flex='none'
    Object.assign(lettering.style,{lineHeight:'1.03',textWrap:'balance'})
    function fitSignature(){
      if(!mast.clientWidth)return
      const style=node=>root.ownerDocument.defaultView.getComputedStyle(node)
      Object.assign(signature.style,{fontSize:'',width:'max-content',whiteSpace:'nowrap'})
      const room=Math.max(1,Math.floor(mast.clientWidth-season.offsetWidth-parseFloat(style(mast).columnGap)-2))
      const full=signature.scrollWidth
      if(full<=room)return
      const size=parseFloat(style(signature).fontSize)
      if(full>room*1.28&&/\s/u.test(wordmark)){
        signature.style.width=room+'px'
        signature.style.whiteSpace='normal'
        for(const ratio of [1,.86,.75]){
          const em=ratio*size
          signature.style.fontSize=em+'px'
          if(signature.scrollWidth<=room&&signature.offsetHeight<=Math.min(mast.clientHeight,2.14*em))return
        }
      }
      Object.assign(signature.style,{width:'max-content',whiteSpace:'nowrap',fontSize:(size*room/full)+'px'})
    }
    api.resize(fitSignature)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitSignature()})
  }
  const selector=el('div',{class:'selector'},house)
  api.part('rouge-repertoire',selector,{items:films.map(f=>f[0]),paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const bar=el('div',{class:'schedule'},house)
  const slot=el('div',{class:'slot','aria-live':'polite'},bar)
  function button(parent,copy,back){
    const b=el('button',{class:back?'return':'read',type:'button'},parent)
    if(!back)el('span',{},b,copy)
    const arrow=svg('svg',{viewBox:'0 0 47 32',fill:'none','aria-hidden':true},b)
    svg('path',{d:'M1 16H44M29 2L44 16 29 30',stroke:'currentColor','stroke-width':3},arrow)
    if(back)el('span',{},b,copy)
    return b
  }
  const read=button(bar,'Programme note',false)
  const large=el('img',{alt:'',class:'negative',draggable:false},screen)
  const back=button(screen,'All films',true)
  const credit=el('div',{class:'credit'},screen)
  const note=el('div',{class:'note'},screen)
  const heading=el('h2',{},note)
  const copy=el('p',{},note)
  const wrap=i=>(i%films.length+films.length)%films.length
  let selected=Math.min(2,films.length-1),position=0
  function show(index){
    selected=index
    const [name,date,length,body]=films[index]
    if(images.length){
      const place=(image,i,y)=>{
        const k=i%images.length
        image.src=images[k]
        image.style.objectPosition=Math.min(100,Math.max(0,Number(p.focus?.[k]??50)))+'% '+y+'%'
      }
      stills.forEach((still,j)=>place(still,wrap(index+j-1),34))
      place(large,index,32)
      large.alt=p.alts?.[index%images.length]||name
      read.setAttribute('aria-description',large.alt)
    }
    slot.textContent=date+' · '+p.time
    el('small',{},slot,length)
    read.setAttribute('aria-label','Programme note for '+name)
    heading.textContent=name
    copy.textContent=body
    credit.textContent=date+' · '+p.time+' · '+length
  }
  function seek(t){
    position=t
    sweep.seek(t)
    for(const frame of stills){
      frame.style.transform='none'
      frame.style.opacity='1'
    }
    large.style.transform='scale('+(1+.095*(1-t)**2)+')'
    note.style.transform='translateY('+(13*(1-t)**2)+'%)'
  }
  function turn(target,focus){
    const from=position
    api.tween(p.duration*Math.abs(target-from),t=>{
      seek(from+t*(target-from))
      if(t===1&&focus)(target?back:read).focus({preventScroll:true})
    })
  }
  api.on(selector,'select',event=>{
    const i=event.detail?.index
    if(!Number.isInteger(i)||i<0||i>=films.length)return
    if(i===selected){turn(1,true);return}
    const direction=wrap(i-selected)<=films.length/2?1:-1
    seek(0)
    show(i)
    const horizontal=root.clientWidth<=root.clientHeight
    api.tween(390,t=>{
      const shift=direction*6*(1-t)**4
      for(const frame of stills){
        frame.style.transform='translate'+(horizontal?'X':'Y')+'('+shift+'%) scale('+(1+.125*(1-t)**4)+')'
        frame.style.opacity=String(1-.48*(1-t)**4)
      }
    })
  })
  api.on(read,'click',()=>turn(1,true))
  api.on(back,'click',()=>turn(0,true))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&position>0){e.preventDefault();turn(0,true)}})
  show(selected)
  seek(0)
  return {seek,play:()=>turn(position>.5?0:1,false)}
}
