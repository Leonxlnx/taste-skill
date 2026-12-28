export const meta={
  id:'soie-portraits',title:'Soie',brand:'Soie',kind:'layout',role:'opening',
  parts:['satin-divide','split-diopter'],ratio:1.55,
  tags:['fashion','portraiture','editorial','art direction','lettering'],
  use:'Browse nine fashion photographs, from a portrait among red berries to a white dress in motion. Each cover opens to a short styling note.',
  interaction:'Pull a seam or tap a neighbouring portrait. Arrow keys move through the covers. Open the portrait by its title, then tap the photograph or press Escape to return.',
  defaults:{
    brandName:'Soie',
    paper:'#180910',ink:'#FFFAF1',accent:'#640B24',font:'Instrument Serif, Georgia, serif',duration:1990,
    images:[0,2,8,1,7,6,9,4,3].map(i=>'@fashion/'+i),
    essays:[
      ['A field of dots','The first spots of red appear among the leaves. At the neckline the pattern returns in black on white, in neat rows under a tangle of curls.'],
      ['The last light','The little peak of a cap gives the silhouette its shape. The last sliver of sun fits neatly between chin and shoulder.'],
      ['Street level','An orange blazer catches the sun between tall buildings. Seen from the pavement, the long lapels take on the steep angle of the tower behind them.'],
      ['Under the brim','The brim of a dark fedora dips toward a pair of round glasses. A matching curve turns up again on the wrist, just above the printed cuff.'],
      ['Side by side','Two wedding rings catch the light. Beneath the white lace, a pair of bright blue shoes provides the only strong colour in the frame.'],
      ['Across the line','A yellow stripe runs straight up the pavement. The white dress cuts across it, a long panel of fabric trailing behind.'],
      ['A round rim','The points of a blue shirt collar sit neatly inside two wide leather lapels. A pair of round lenses breaks up the sharp angles.'],
      ['Twin mirrors','A row of windows curves across a pair of round glasses. Each lens catches the same narrow strips of light.'],
      ['A flash of blue','Against the grey concrete, the blue jacket catches the eye first. A narrow strip of patterned shirt appears between the lapels and again at the wrist.']
    ],
    alts:[
      'A woman with curly hair and a white polka-dot top stands in front of leaves and red berries.',
      'The sun shines behind the neck of a woman in a cap, seen in silhouette at sunset.',
      'A woman in an orange blazer stands between Manhattan towers, seen from below.',
      'A man in a dark fedora and sunglasses adjusts the cuff of a light jacket in a black-and-white portrait.',
      'A seated couple in a dark suit and a white lace wedding dress rest their hands on their knees.',
      'A woman in a flowing white dress strides across a yellow line beside a pale concrete wall.',
      'A man in round sunglasses wears a brown leather jacket over a blue shirt and dark tie.',
      'Black-and-white portrait of a woman wearing round glasses that reflect tall windows.',
      'A man in a brown fedora adjusts a bright blue blazer over a patterned shirt beside a concrete wall.'
    ],
    highMast:[5]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const files=(p.images||[]).filter(Boolean)
  const entry=i=>Array.isArray(p.essays?.[i])?p.essays[i]:['The portrait','']
  api.css(`
    .optics,.cover,.inside,.cloth{position:absolute;inset:0;width:100%;height:100%;isolation:isolate;overflow:hidden}
    .cover{background:var(--paper);user-select:none}
    .cover:after{content:'';position:absolute;pointer-events:none;inset:0;
      background:linear-gradient(180deg,transparent 40%,#11000515 49%,#1000086b 69%,#100007bb)}
    button{position:absolute;background:transparent;border:0;padding:0;cursor:pointer;line-height:1;letter-spacing:-.02em;color:var(--ink);touch-action:manipulation}
    button:focus-visible{outline:2px solid currentColor;outline-offset:7px}
    .mast{position:absolute;z-index:1;bottom:14%;width:67%;height:min(22.5cqw,29.6cqh);left:16.5%;pointer-events:none;
      overflow:visible;fill:var(--ink);filter:drop-shadow(0 .15cqmin .4cqmin #25040814)}
    .read{z-index:2;bottom:5.1%;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.63em;
      min-height:max(44px,7cqh);font-family:var(--font);font-size:min(3.35cqw,4.55cqh);max-width:83%;width:max-content}
    .read span{max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:.15em 0;letter-spacing:-.015em}
    .read svg,.back svg{width:1.27em;overflow:visible;flex:none;transition:transform .32s ease}
    .read:is(:hover,:focus-visible) svg{transform:translateX(.32em)}
    .cover.high .mast{bottom:auto;top:6%}
    .cover.high:after{background:linear-gradient(#10000792,transparent 49% 70%,#100007b0)}
    .inside{background:var(--accent);color:var(--ink)}
    .print{width:56%;height:100%;left:0;top:0;background:var(--paper);overflow:hidden;cursor:zoom-out}
    .print:focus-visible{outline-offset:-6px}
    .print img{width:100%;height:100%;display:block;object-fit:contain}
    .col{position:absolute;right:5.3%;width:33.4%;top:9%;height:72%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
    .col h2{margin:0;font:400 min(8.35cqw,13cqh)/.93 var(--font);letter-spacing:-.052em;max-width:100%;text-wrap:balance;
      overflow-wrap:anywhere;flex-shrink:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;padding:.08em 0 .11em}
    .col p{max-width:29ch;font-size:min(2.15cqw,3.8cqh);letter-spacing:-.01em;line-height:1.15;
      margin:2.6cqh 0 0;text-wrap:pretty;overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin}
    .back{bottom:7.8%;left:61.3%;font:550 min(1.43cqw,2.7cqh)/1.1 'DM Sans',Arial,sans-serif;display:flex;gap:.7em;min-height:44px;align-items:center}
    .back svg{width:1.9em}
    .back:is(:hover,:focus-visible) svg{transform:translateX(-.32em)}
    @container(aspect-ratio < 1 / 1){
      .cloth{width:111%;left:-4.8%}
      .cover:has(.cloth:focus-within){outline:2px solid var(--ink);outline-offset:-5px}
      .mast{width:90%;left:5%;height:min(40cqw,29cqh);bottom:17%}
      .read{font-size:min(7.5cqw,4.75cqh);bottom:6.8%;max-width:88%}
      .print{width:100%;height:56%;background:var(--paper)}
      .col{left:7%;width:86%;height:31%;top:58%}
      .col h2{font-size:min(13cqw,7.6cqh);-webkit-line-clamp:2}
      .col p{max-width:100%;font-size:min(5.5cqw,3cqh);margin:1cqh 0 0}
      .back{left:7%;bottom:2.1%;font-size:min(4cqw,2.6cqh)}
    }
    @container(aspect-ratio < 3 / 5){
      .cloth{width:118%;left:-5%}
      .mast{bottom:16.4%}
    }
  `)
  const glass=api.el('div',{class:'optics'},root)
  const cover=api.el('div',{class:'cover',role:'group','aria-label':brandName+' — portrait issue'})
  const inside=api.el('div',{class:'inside',role:'article','aria-label':'Styling notes'})
  const lens=api.transition('split-diopter',glass,cover,inside,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const host=api.el('div',{class:'cloth'},cover)
  const portraits=api.part('satin-divide',host,{images:files,ink:p.paper,paper:p.accent,accent:p.ink,duration:Math.min(1550,p.duration)})
  const mast=api.svg('svg',{class:'mast',viewBox:'0 0 474 162',preserveAspectRatio:'none','aria-hidden':true},cover)
  // Hand-drawn high-contrast capitals. Each letter yields separately to the pull of the drape.
  // Divide an extended name at a natural break before fitting the lettering.
  function lines(name){
    if(name.length<14)return [name]
    const breaks=Array.from(name.matchAll(/\s+/g),m=>m.index)
    const at=breaks.sort((a,b)=>Math.abs(a-name.length/2)-Math.abs(b-name.length/2))[0]
    return at==null?[name]:[name.slice(0,at),name.slice(at).trim()]
  }
  function setMasthead(){
    // Individual type pieces still lift under the moving seam.
    const groups=lines(brandName.normalize().toUpperCase()).map(line=>{
      const group=api.svg('g',{'font-family':p.font,'font-size':193,'font-weight':400},mast)
      const chars=Array.from(line)
      const run=chars.map(c=>{
        const letter=api.svg('text',{y:0},group,c)
        letter.style.whiteSpace='pre'
        return letter
      })
      return {group,run,chars}
    })
    function align(){
      const boxes=groups.map(({group,chars,run})=>{
        let x=0
        run.forEach((g,i)=>{
          g.setAttribute('x',x)
          x+=Math.max(1,(g.getComputedTextLength()||48)-(chars[i]===' '?-10:5))
        })
        return group.getBBox()
      })
      const width=Math.max(...boxes.map(b=>b.width)),height=Math.max(...boxes.map(b=>b.height))
      if(!width||!height)return
      const sy=Math.min((groups.length===1?154:74)/height,600/width)
      const sx=Math.min(452/width,sy*1.46)
      groups.forEach(({group,run},i)=>{
        const box=boxes[i]
        const left=237-sx*(box.x+box.width*.5)
        const line=(i-(groups.length-1)/2)*(sy*height+4)
        const top=82+line-sy*(box.y+box.height*.5)
        group.setAttribute('transform','translate('+left+' '+top+') scale('+sx+' '+sy+')')
        for(const letter of run)letter.dataset.mid=String((left+Number(letter.getAttribute('x'))*sx)/474)
      })
    }
    align()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)align()})
    return groups.flatMap(r=>r.run)
  }
  const custom=brandName!==meta.brand
  const letters=custom?setMasthead():[
    'M101 4H104V49H101C95 21 80 4 54 4C35 4 20 14 20 31C20 46 36 53 62 61C98 72 112 86 112 111C112 140 90 161 56 161C35 161 22 151 13 151Q6 151 5 159H2V105H5C10 139 31 158 57 158C81 158 95 145 95 128C95 111 78 102 49 93C17 83 4 68 4 46C4 18 25 1 54 1C73 1 86 11 94 11Q99 11 101 4Z',
    'M118 81C118 35 149 1 192 1C236 1 266 35 266 81C266 127 236 161 192 161C149 161 118 127 118 81ZM154 81C154 135 166 158 192 158C219 158 230 135 230 81C230 27 219 4 192 4C166 4 154 27 154 81Z',
    'M266 4H340V7C323 7 320 8 320 20V142C320 154 323 155 340 155V158H266V155C283 155 286 154 286 142V20C286 8 283 7 266 7Z',
    'M344 4H465L467 51H464C458 18 446 7 417 7H396V76H407C427 76 435 69 437 47H440V111H437C435 87 427 79 407 79H396V155H418C449 155 462 139 469 105H472L468 158H344V155C358 155 362 154 362 142V20C362 8 358 7 344 7Z'
  ].map(d=>api.svg('path',{d,'fill-rule':'evenodd'},mast))
  const read=api.el('button',{class:'read',type:'button'},cover)
  const caption=api.el('span',{'aria-live':'polite'},read)
  const print=api.el('button',{class:'print',type:'button','aria-label':'Close the portrait'},inside)
  const photo=api.el('img',{alt:'',draggable:false},print)
  const col=api.el('div',{class:'col'},inside)
  const heading=api.el('h2',{},col)
  const prose=api.el('p',{},col)
  const back=api.el('button',{class:'back',type:'button'},inside)
  for(const [b,reverse] of [[read,false],[back,true]]){
    const arrow=api.svg('svg',{viewBox:'0 0 48 24','aria-hidden':true},b)
    api.svg('path',{d:'M0 12H46M35 1L46 12L35 23',fill:'none',stroke:'currentColor','stroke-width':reverse?1.8:1.6,
      transform:reverse?'rotate(180 24 12)':null},arrow)
  }
  api.el('span',{},back,'Back to the covers')
  let selected=-1,view=0,opened=false,held=null,pull=0,stopReturn
  function select(index){
    if(index===selected)return
    selected=index
    const [title,note]=entry(index)
    caption.textContent=title||'Open portrait'
    read.setAttribute('aria-label','Open '+caption.textContent)
    heading.textContent=title||'Portrait'
    prose.textContent=note||''
    if(files[index])photo.src=files[index]
    const alt=p.alts?.[index]||title||'Portrait'
    photo.alt=alt
    cover.classList.toggle('high',!!p.highMast?.includes(index))
    cover.setAttribute('aria-description',alt)
    print.setAttribute('aria-description',alt)
    read.setAttribute('aria-description',alt)
  }
  select(0)
  api.on(host,'select',e=>select(e.detail.index))
  function lift(x,force){
    pull=force
    letters.forEach((g,i)=>{
      const centre=custom?Number(g.dataset?.mid??(i+.5)/letters.length):[.12,.41,.64,.87][i]
      const peak=force*Math.exp(-((x-centre)**2)/.115)
      g.setAttribute('transform','translate('+peak*10+' '+(-Math.abs(peak)*13)+') skewX('+(-peak*4)+')')
    })
  }
  function release(){
    if(!held)return
    const x=held.x,a=pull
    held=null
    let at=0
    stopReturn?.()
    if(api.reduced||!a){lift(x,0);return}
    stopReturn=api.frame((_,dt)=>{
      at=Math.min(1,at+dt/690)
      lift(x,a*(1-at)**3*Math.cos(8*at))
      if(at===1)stopReturn()
    })
  }
  api.on(host,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||view)return
    api.stop();stopReturn?.()
    const box=cover.getBoundingClientRect()
    held={id:e.pointerId,x:(e.clientX-box.left)/Math.max(1,box.width),left:box.left,w:Math.max(1,box.width),start:e.clientX}
  })
  api.on(host,'pointermove',e=>{
    if(api.reduced||held?.id!==e.pointerId)return
    held.x=(e.clientX-held.left)/held.w
    lift(held.x,Math.tanh((e.clientX-held.start)*5/held.w))
  })
  for(const k of ['pointerup','pointercancel','lostpointercapture'])api.on(host,k,release)
  api.on(host,'keydown',()=>{if(!view){api.stop();lift(0,0)}})
  function turn(open){
    if(opened===open)return
    opened=open
    const from=view
    prose.scrollTop=0
    api.tween(990*Math.abs(Number(open)-view),t=>{
      view=from+(Number(open)-from)*t
      lens.seek(view)
      if(t===1)(open?back:read).focus({preventScroll:true})
    })
  }
  api.on(read,'click',()=>turn(true))
  for(const b of [print,back])api.on(b,'click',()=>turn(false))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();turn(false)}})
  function seek(t){
    stopReturn?.();held=null
    if(opened||view){opened=false;view=0;lens.seek(0)}
    portraits.seek(t)
    select(t<.5||files.length<2?0:1)
    lift(1-t,api.reduced?0:-Math.sin(t*Math.PI))
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
