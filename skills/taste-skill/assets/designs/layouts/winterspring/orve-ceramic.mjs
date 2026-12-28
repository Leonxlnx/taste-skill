export const meta={
  id:'orve-ceramic',title:'Three ceramic bezels',kind:'layout',brand:'Orvé',role:'chooser',
  parts:['ceramic-rehaut'],ratio:1.55,tags:['horology','watch','ceramic','configuration'],
  use:'Compare the three minute scales supplied with the Cap 39 on the same dial.',
  interaction:'Drag an insert to the watch, tap the crystal, or choose a name. The arrow keys cycle the fitted insert.',
  defaults:{brandName:'Orvé',paper:'#d1e1e2',ink:'#101e27',accent:'#a34334',font:'Newsreader, Georgia, serif',day:24,
    names:['Oxide','Midnight','Tidal'],notes:['Elapsed time, with each of the first fifteen minutes marked.','A countdown scale with a mark for every minute.','A red first quarter on a sea green minute scale.'],duration:2750}
}

function wordmark(api,host,brandName,cls='signature'){
  const logo=api.svg('svg',{class:cls,viewBox:'0 0 342 97',fill:'currentColor',role:'img','aria-label':brandName},host)
  if(brandName!==meta.brand){
    // Use the second line of the tiny dial when the name has a natural break.
    const text=brandName.toUpperCase()
    const lines=[text]
    if(text.length>8){
      const gap=Array.from(text.matchAll(/\s+/gu),m=>m.index)
        .sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0]
      if(gap)lines.splice(0,1,text.slice(0,gap),text.slice(gap).trimStart())
    }
    const width=344,height=120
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

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .drawing{position:absolute;top:0;left:var(--origin);width:var(--tray);height:var(--height)}
    .tray{position:absolute;inset:0;mask-image:linear-gradient(to right,#000 95.6%,transparent 100%)}
    .dial{position:absolute;left:var(--caseX);top:var(--caseY);font-size:var(--scale);pointer-events:none;color:#edf0e3}
    .signature[data-lettering]{width:124em;left:-62em;top:-114em}
    .signature{position:absolute;left:-40em;top:-102em;width:80em}
    .dial b{position:absolute;top:6.62em;left:-4.4em;width:8.8em;text-align:center;font:500 10em/1.1 Archivo,Arial,sans-serif;letter-spacing:.11em}
    .collection{position:absolute;inset:0;pointer-events:none}
    button{position:absolute;left:var(--x);top:var(--y);transform:translateY(-50%);display:flex;align-items:flex-start;flex-direction:column;justify-content:center;gap:min(.8cqw,1.3cqh);width:calc(97.5% - var(--x));min-height:var(--band);padding:0;pointer-events:auto;background:none;border:0;text-align:left;cursor:pointer;font:400 min(4.62cqw,8.35cqh)/1 var(--font);letter-spacing:-.052em}
    .finish{position:relative;max-width:100%;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;padding:.18em .06em .08em 0}
    button:hover .finish,button[aria-pressed=true] .finish{color:var(--tone)}
    button[aria-pressed=true] .finish::after{content:'';position:absolute;left:0;bottom:.045em;width:calc(100% - .05em);height:max(1px,.025em);background:var(--tone)}
    .note,.reading{font:400 min(1.26cqw,2.4cqh)/1.4 Archivo,Arial,sans-serif;letter-spacing:.002em;text-wrap:pretty;max-width:25ch;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
    .reading{display:none}
    .tray:focus-within{filter:drop-shadow(0 0 1px var(--ink))}
    .vertical .drawing{background:linear-gradient(var(--light),#ffffff35,#ffffff00 50%,#c4cace0c 62.5%,#8a949c17 75%,#4f5f6b23 87.5%,#1429392e);mask-image:linear-gradient(to bottom,#000 var(--edge),transparent calc(var(--edge) + 2.7cqh))}
    .vertical button{transform:translate(-50%,0);min-height:0;width:30%;align-items:center;text-align:center;padding:1.6cqh 0 1cqh;font-size:min(6.6cqw,4.7cqh)}
    .vertical .note{display:none}
    .vertical .reading{display:-webkit-box;position:absolute;top:var(--base);left:50%;width:82%;max-width:34ch;transform:translateX(-50%);text-align:center;text-wrap:balance;font-size:min(4cqw,2.5cqh);line-height:1.45;margin:0}
  `)
  const stage=api.el('div',{class:'fitting',role:'group','aria-label':(brandName===meta.brand?'':brandName+' ')+'Cap 39 ceramic bezels'},root)
  const drawing=api.el('div',{class:'drawing'},stage)
  const tray=api.el('div',{class:'tray'},drawing)
  const dial=api.el('div',{class:'dial','aria-hidden':'true'},stage)
  wordmark(api,dial,brandName)
  api.el('b',{},dial,'CAP 39')
  const collection=api.el('div',{class:'collection'},stage)
  const controls=[],notes=[]
  const reading=api.el('p',{class:'reading','aria-live':'polite'},stage)
  let current=-1,part
  const css=(node,key,value)=>node.style.setProperty('--'+key,value+'px')
  for(let i=0;i<3;i++){
    const name=p.names?.[i]||meta.defaults.names[i]
    const note=p.notes?.[i]||meta.defaults.notes[i]
    notes.push(note)
    const button=api.el('button',{type:'button','aria-label':'Fit '+name+' bezel. '+note},collection)
    api.el('span',{class:'finish'},button,name)
    api.el('span',{class:'note'},button,note)
    button.style.setProperty('--tone',['color-mix(in srgb,var(--accent) 83%,black)','var(--ink)','#13534e'][i])
    controls.push(button)
    api.on(button,'click',()=>fit(i))
    api.on(button,'keydown',e=>{
      const d={ArrowLeft:2,ArrowRight:1,ArrowUp:2,ArrowDown:1}[e.key]
      if(!d)return
      e.preventDefault()
      const next=(i+d)%3
      controls[next].focus()
      fit(next)
    })
  }
  // The watch and loose inserts share a canvas. In portrait, retain the
  // lugs and taper just the strap before the tray. Three annular openings
  // preserve the real draggable inserts above the matching paper.
  let portrait=null,drag=null,sample=null,afterResize=null
  function cut(index=current,lifted=null){
    if(!portrait){tray.style.maskImage='';return}
    const {s}=portrait
    const px=x=>(x*s).toFixed(3)+'px'
    const offset=x=>'calc(50% '+(x<0?'- ':'+ ')+px(Math.abs(x))+')'
    const masks=[
      'linear-gradient(170.833deg,#000 calc(50% + '+px(151)+'),transparent calc(50% + '+px(177)+'))',
      'linear-gradient(80.833deg,#000 calc(50% - '+px(114)+'),transparent calc(50% - '+px(110.5)+') calc(50% + '+px(129)+'),#000 calc(50% + '+px(133)+'))'
    ]
    for(let i=0;i<3;i++){
      const {x,y,r}=lifted?.i===i?lifted:{x:(i-1)*170,y:255,r:i===index?.283:.311}
      const centre=offset(x)+' '+offset(y)
      const inner=188*r*s,outer=230*r*s
      masks.push('radial-gradient(circle at '+centre+',transparent '+(inner-.45)+'px,#000 '+inner+'px '+outer+'px,transparent '+(outer+.45)+'px)')
    }
    tray.style.maskImage=masks.join(',')
  }
  function follow(i,t,from,base=current){
    if(!portrait)return
    if(t>=1){cut(i);return}
    const f=t*t*(3-2*t),rise=Math.sin(f*Math.PI)
    const {x,y,r}=from||{x:(i-1)*170,y:255,r:.31}
    cut(base,{i,x:x+(-12-x)*f,y:y+(-94-y)*f-44*rise,r:r+(1-r)*f+.14*rise})
  }
  function point(e){
    const b=tray.getBoundingClientRect(),{width,height,s}=portrait
    return {x:((e.clientX-b.left)/b.width-.5)*width/s,y:((e.clientY-b.top)/b.height-.5)*height/s}
  }
  function carry(i,from){
    api.tween(.31*p.duration,t=>follow(i,t,from))
  }
  // The drawing switches from a vertical rail to a horizontal one on a
  // tall canvas. Keep each caption on the optical axis of its own insert.
  api.resize((w,h)=>{
    if(!w||!h)return
    const vertical=w/h<1.2
    stage.classList.toggle('vertical',vertical)
    const height=vertical?Math.min(.986*h,Math.max(.81*h,1.53*h-1.172*w)):h
    const width=vertical?Math.min(w,height):.886*w
    const s=vertical?Math.min(width/565,height/731):Math.min(width/803,height/553)
    const X=vertical?w/2-12*s:w*.437-196*s
    const Y=vertical?height/2-94*s:h/2
    const origin=vertical?(w-width)/2:X+107*s-width/2
    portrait=vertical?{width,height,s}:null
    stage.style.setProperty('--light',(90+Math.atan2(width,height)*180/Math.PI)+'deg')
    css(stage,'origin',origin);css(stage,'tray',width);css(stage,'height',height)
    css(stage,'caseX',X);css(stage,'caseY',Y);css(stage,'scale',s)
    css(stage,'band',151*s)
    const edge=Y+425*s
    css(stage,'edge',edge)
    const under=Math.min(.805*h,edge+.014*h)
    css(stage,'base',under+.047*h+Math.min(.066*w,.047*h)*1.3)
    controls.forEach((button,i)=>{
      css(button,'x',vertical?w*.5+(i-1)*Math.max(170*s,.308*w):X+484*s)
      css(button,'y',vertical?under:Y+(i-1)*169*s)
    })
    afterResize?.()
    afterResize=null
    if(sample===null){cut();return}
    syncMask(sample)
    // The part recalculates its canvas geometry in its own resize observer.
    // Reproject any paused flight once that observer has run.
    const pausedAt=sample
    afterResize=api.frame(()=>{
      afterResize()
      afterResize=null
      if(sample===pausedAt)part.seek(pausedAt)
    })
  })
  part=api.part('ceramic-rehaut',tray,{ink:p.ink,paper:p.paper,accent:p.accent,day:p.day,duration:p.duration})
  function reflect(i){
    cut(i)
    if(i===current)return
    current=i
    controls.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    reading.textContent=notes[i]
  }
  function fit(i){
    sample=null
    api.stop()
    if(i===current){part.seek([0,.44,1][i]);cut();return}
    const from=current
    reflect(i)
    if(i===from+1)api.tween(.32*p.duration,t=>{part.seek(.5*from+t*.395);follow(i,t*.395*2.65,null,from)})
    else part.seek([0,.44,1][i])
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function syncMask(t){
    const i=t<.5?1:2,u=(t-(i-1)/2)*2.65
    reflect(u>=1?i:i-1)
    if(u<1)follow(i,u)
  }
  function seek(t){
    sample=t
    part.seek(t)
    syncMask(t)
  }
  api.on(tray,'select',e=>{
    if(Number.isInteger(e.detail?.index)){sample=null;reflect(e.detail.index)}
  })
  // Track only the paper cut-out. The component retains pointer capture,
  // keyboard focus, the actual flight and its selection event.
  api.on(tray,'pointerdown',e=>{
    sample=null
    api.stop()
    if(!portrait||e.button!==0||drag)return
    const {x,y}=point(e)
    const i=[0,1,2].find(i=>Math.hypot(x-(i-1)*170,y-255)<84)
    if(i===undefined){
      if(Math.hypot(x+12,y+94)<241)carry((current+1)%3)
      return
    }
    drag={id:e.pointerId,x,y,i,r:.36}
    cut(current,drag)
  },{capture:true})
  api.on(tray,'pointermove',e=>{
    if(!portrait||drag?.id!==e.pointerId)return
    const {x,y}=point(e)
    Object.assign(drag,{x,y,r:.34+.64*Math.max(0,1-Math.hypot(x+12,y+94)/380)})
    cut(current,drag)
  },{capture:true})
  api.on(tray,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const from=drag;drag=null
    carry(from.i,from)
  },{capture:true})
  api.on(tray,'lostpointercapture',()=>{if(drag){drag=null;cut()}},{capture:true})
  api.on(tray,'keydown',e=>{
    sample=null
    api.stop()
    const d={ArrowLeft:2,ArrowRight:1,ArrowUp:2,ArrowDown:1,Enter:1,' ':1}[e.key]
    if(d&&portrait)carry((current+d)%3)
  },{capture:true})
  reflect(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
