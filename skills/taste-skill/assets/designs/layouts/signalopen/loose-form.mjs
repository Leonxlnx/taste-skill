export const meta={
  id:'loose-form',kind:'layout',title:'Loose Form',brand:'Loose Form',role:'opening',
  parts:['paper-updraft','index-lift'],ratio:1.6,tags:['graphic design','posters','print studio','lettering'],
  use:'Introduce a graphic design practice with loose sheets that open into an archive of twelve posters.',
  interaction:'Flick the loose sheets or press Space to scatter them. Catch a foreground print or open the poster file. Swipe or arrow through the file. Escape closes it.',
  defaults:{
    brandName:'Loose Form',
    paper:'#F4F5F7',ink:'#101014',accent:'#2647D9',font:'DM Sans, Arial, sans-serif',duration:3400,
    images:Array.from({length:12},(_,i)=>'@prints/'+i),
    names:['Everyday Concrete','Passage','Nazaré','Oxbow','Fonderie','Corvus','Refraction','Shell Chair','Körper und Raum','Breaks','Herbaria','Light and substance'],
    alts:[
      'A black-and-white concrete building rises in front of a red rectangle beneath bold black lettering.',
      'A tilted corridor in red and black recedes behind a white serif title.',
      'Surfers float among green waves off Nazaré, Portugal, beneath a line of white foam.',
      'A sepia portrait of an American bison fills the lower half of a tan poster.',
      'A polished metal ring reflects the vivid red surface beneath it.',
      'A black raven opens its beak against a blue sky beneath a white title.',
      'Fine red rays converge at a bright point on a black ground.',
      'A black moulded shell chair with a silver back stands against a white wall.',
      'A giant red K overlaps a photograph of wall bars in a gym.',
      'Cream brush lettering crosses a red-and-black photograph of Gene Krupa playing the drums.',
      'Black halftone chamomile flowers rise from the bottom of a yellow poster.',
      'Blue, yellow and red acrylic shapes overlap on a white sheet.'
    ],
    action:'Poster file'
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const files=(p.images||[]).filter(Boolean),n=files.length
  const wrap=i=>n?(i%n+n)%n:0
  const name=i=>String(p.names?.[i]||'Poster '+(i+1))
  api.css(`
    .binder,.gust,.bench{position:absolute;inset:0}
    .cover,.file{position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;background:var(--paper);user-select:none}
    button{border:0;cursor:pointer;background:none;padding:0;touch-action:manipulation;letter-spacing:-.05em;font-weight:650;line-height:1}
    button:focus-visible{outline:3px solid var(--accent);outline-offset:5px}
    .type{position:absolute;pointer-events:none;fill:currentColor;height:min(18cqw,26.8cqh)}
    .loose{left:4.2%;width:63%;bottom:51%}
    .form{right:4.1%;width:52.55%;top:50.6%}
    .file-tab{position:absolute;display:flex;align-items:center;gap:.56em;left:71.6%;top:36%;min-height:44px;
      padding:.35em 0;transform:translateY(-50%);text-align:left;max-width:23%;font-size:min(2.15cqw,3.8cqh);
      text-wrap:balance;overflow-wrap:anywhere;isolation:isolate}
    .file-tab:before{content:'';position:absolute;inset:-.2em -.7em;z-index:-1;
      background:var(--paper);filter:blur(.46em)}
    .file-tab span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;padding:.09em 0}
    .file-tab svg{width:1.64em;flex:none;fill:var(--accent);overflow:visible}
    .file-tab path{transform-origin:50% 80%;transition:transform .32s ease}
    .file-tab:is(:hover,:focus-visible) path:first-child{transform:rotate(-18deg) translateY(-4px)}
    .file-tab:is(:hover,:focus-visible) path:last-child{transform:rotate(12deg) translateY(-2px)}
    .lead{position:absolute;left:var(--lx);top:var(--ly);width:min(var(--pw),21cqh);aspect-ratio:4/5;
      transform:translate(-50%,-50%) translate(var(--x),var(--y)) rotate(var(--a));cursor:zoom-in}
    .lead img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none;transition:transform .34s cubic-bezier(.15,.83,.3,1)}
    .lead:before,.lead:after{content:'';position:absolute;inset:0;z-index:-1;background:var(--accent);
      mask-image:linear-gradient(transparent 27%,#000 85%,transparent);transform:translate(-3%,7%) skew(-3deg);
      filter:blur(.6cqmin);opacity:.5}
    .lead:after{background:#ff2244;transform:translate(3%,5%) skew(4deg);opacity:.46}
    .lead:is(:hover,:focus-visible) img{transform:rotate(calc(-.76 * var(--a))) scale(1.13)}
    .lead:active img{transform:translateY(3%) scale(.97)}
    .herb{--lx:17%;--ly:24%;--pw:10.1cqw}
    .breaks{--lx:40.8%;--ly:71.2%;--pw:12.4cqw}
    .file{background:color-mix(in srgb,var(--paper),var(--ink) 9%)}
    .bench{cursor:grab;touch-action:pan-y pinch-zoom}
    .bench:active{cursor:grabbing}
    .print{width:min(68cqw,60cqh);height:min(85cqw,75cqh);position:absolute;left:50%;top:49%;object-fit:contain;
      pointer-events:none;filter:drop-shadow(.15cqmin .4cqmin .3cqmin #10101828) drop-shadow(1cqmin 2cqmin 1.8cqmin #10101820)}
    .title,.close{position:absolute;left:50%;transform:translateX(-50%);font-size:clamp(13px,min(2cqw,2.4cqh),32px);
      line-height:1.2;font-weight:650;letter-spacing:-.045em;text-align:center;padding:.3em}
    .title{top:90%;max-width:84%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .close{top:1.2%;min-height:9%;display:flex;align-items:center;gap:.48em}
    .close svg{height:.84em;width:.84em}
    .close:hover{color:var(--accent)}
    .turn{position:absolute;top:50%;transform:translateY(-50%);width:10%;min-height:48px;display:grid;place-items:center}
    .turn svg{width:57%;transition:transform .25s ease}
    .turn:hover svg{transform:translateX(10%)}
    .next{right:5%}.prev{left:5%;transform:translateY(-50%) rotate(180deg)}
    button[hidden]{display:none}
    @container(aspect-ratio < 1 / 1){
      .type{height:min(28.6cqw,22cqh)}
      .loose{width:91%;bottom:52.2%}.form{width:76%;top:49%}
      .file-tab{top:76%;left:50%;max-width:78%;font-size:min(5.3cqw,3.7cqh);transform:translate(-50%,-50%)}
      .herb{--lx:26%;--ly:calc(47% - min(27cqw,21cqh));--pw:19.8cqw}
      .breaks{--lx:83%;--ly:calc(50.5% + min(27cqw,21cqh));--pw:21cqw}
      .close{top:4%}.title{top:85%;max-width:57%;font-size:min(4.5cqw,2.8cqh);transform:translate(-50%,-50%)}
      .print{width:min(84cqw,52cqh);height:min(105cqw,65cqh);top:47.5%}
      .turn{top:85%;width:16%}.turn svg{width:68%}
    }
    @container(aspect-ratio < 4 / 5){.loose{bottom:53.4%}.form{top:49.4%}}
  `)
  const binder=api.el('div',{class:'binder'},root)
  const cover=api.el('div',{class:'cover',role:'group','aria-label':brandName+', graphic design studio'})
  const file=api.el('div',{class:'file',role:'region','aria-label':'Poster file'})
  const lift=api.transition('index-lift',binder,cover,file,{paper:p.paper,ink:p.ink,accent:p.accent})
  const host=api.el('div',{class:'gust'},cover)
  const air=api.part('paper-updraft',host,{left:'',right:'',paper:p.paper,ink:p.ink,images:files,accent:p.accent,duration:p.duration})
  // Difference ink reverses against the airborne posters. Two near sheets pass in front.
  const rgb=hex=>/^#[a-f0-9]{6}$/i.test(hex)?hex.slice(1).match(/../g).map(s=>parseInt(s,16)):null
  const stock=rgb(p.paper),pigment=rgb(p.ink)
  function word(cls,width){
    const face=api.svg('svg',{class:'type '+cls,'aria-hidden':true,viewBox:'0 -1 '+width+' 104',preserveAspectRatio:'none'},cover)
    if(stock&&pigment&&stock.every((v,i)=>v>=pigment[i])){
      face.style.mixBlendMode='difference'
      face.style.color='rgb('+stock.map((v,i)=>v-pigment[i]).join(',')+')'
    }
    return face
  }
  const glyph=(parent,x,d)=>api.svg('path',{d,'fill-rule':'evenodd',transform:'translate('+x+' 0)'},parent)
  const o='M0 62C0 37 15 22 40 22C65 22 80 37 80 62C80 87 65 102 40 102C15 102 0 87 0 62ZM21 62C21 77 28 86 40 86C52 86 59 77 59 62C59 47 52 38 40 38C28 38 21 47 21 62Z'
  const upper=word('loose',381),lower=word('form',318)
  if(brandName===meta.brand){
    glyph(upper,0,'M0 0H22V81H66V100H0Z')
    glyph(upper,65,o)
    glyph(upper,147,o)
    glyph(upper,228,'M69 47H49C48 40 43 36 34 36C25 36 21 39 21 44C21 49 26 50 42 53C62 57 70 62 70 76C70 93 56 102 35 102C13 102 1 93 0 76H21C22 84 27 88 36 88C44 88 50 85 50 80C50 75 46 73 31 70C10 66 1 61 1 47C1 31 14 22 35 22C56 22 68 31 69 47Z')
    glyph(upper,300,'M79 67H21C22 80 29 87 41 87C49 87 54 84 57 77H78C74 94 59 102 40 102C15 102 0 86 0 62C0 38 16 22 40 22C66 22 81 39 79 67ZM21 54H58C57 43 50 37 40 37C30 37 23 43 21 54Z')
    glyph(lower,0,'M0 0H73V19H22V42H59V60H22V100H0Z')
    glyph(lower,62,o)
    glyph(lower,146,'M0 24H20V39C25 28 33 22 47 23V44C31 42 21 48 21 65V100H0Z')
    glyph(lower,196,'M0 24H20V34C25 26 32 22 43 22C53 22 60 26 64 35C71 26 79 22 90 22C110 22 120 33 120 54V100H99V56C99 44 95 39 86 39C77 39 70 46 70 57V100H50V56C50 44 45 39 36 39C27 39 21 46 21 57V100H0Z')
  }else{
    // Keep each word on its own floating sheet whenever the name has a natural break.
    const chars=Array.from(brandName.normalize()),mid=Math.ceil(chars.length/2)
    const gap=chars.reduce((at,c,i)=>/\s/.test(c)&&Math.abs(i-mid)<Math.abs(at-mid)?i:at,-1)
    const cut=gap>0?gap:chars.length>8?mid:chars.length
    const rows=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()]
    if(!rows[1])upper.style.bottom='41%'
    rows.forEach((value,i)=>{
      if(!value)return
      const type=api.svg('text',{'font-family':p.font,'font-size':135,'font-weight':850,'letter-spacing':-8},i?lower:upper,value)
      const width=i?313:376
      function align(){
        const box=type.getBBox()
        if(!box.width||!box.height)return
        const sy=Math.min(100/box.height,2.1*width/box.width)
        const sx=Math.min(width/box.width,sy*1.35)
        const x=2+(i?width-box.width*sx:0)-box.x*sx
        const y=51-(box.y+box.height*.5)*sy
        type.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')')
      }
      align()
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)align()})
    })
  }
  const button=(cls,label,parent)=>api.el('button',{class:cls,type:'button','aria-label':label},parent)
  const tab=button('file-tab',p.action||'Poster file',cover)
  const insignia=api.svg('svg',{'aria-hidden':true,viewBox:'0 0 47 38'},tab)
  for(const [x,a] of [[4,-14],[12,0],[20,14]]){
    api.svg('path',{d:'M'+x+' 4h23v30H'+x+'Z',transform:'rotate('+a+' '+(x+11)+' 31)',stroke:'var(--paper)','stroke-width':1.4},insignia)
  }
  api.el('span',{},tab,p.action||'Poster file')
  const sheets=[[10,'herb'],[9,'breaks']].slice(0,n).map(([k,cls])=>{
    const i=wrap(k)
    const b=button('lead '+cls,'View '+name(i),cover)
    b.setAttribute('aria-description',p.alts?.[i]||name(i))
    api.el('img',{src:files[i],alt:p.alts?.[i]||name(i),draggable:false},b)
    api.on(b,'click',()=>enter(i,b))
    return b
  })
  let progress=0,mx=0,my=0,resting=null
  function pose(){
    const t=progress*2*Math.PI,g=Math.sin(t*.5)
    upper.style.transform='translate('+(-mx*.32-Math.sin(t)*2.8)+'%, '+(my*.7-g*7)+'%)'
    lower.style.transform='translate('+(mx*.48+Math.sin(t)*2.3)+'%, '+(-my*.72+g*7)+'%)'
    sheets.forEach((s,i)=>{
      const v=i?-1:1
      s.style.setProperty('--x',(v*(mx*10+g*11))+'%')
      s.style.setProperty('--y',(v*(my*11-g*32))+'%')
      s.style.setProperty('--a',(v*(i?16:21)*-1+v*(mx*4+Math.sin(t)*18))+'deg')
    })
  }
  const move=(x,y)=>{mx=x;my=y;pose()}
  if(!api.reduced){
    api.on(cover,'pointermove',e=>{
      if(e.pointerType==='touch')return
      resting?.();resting=null
      const box=cover.getBoundingClientRect()
      move(2*(e.clientX-box.left)/Math.max(1,box.width)-1,2*(e.clientY-box.top)/Math.max(1,box.height)-1)
    })
    api.on(cover,'pointerleave',()=>{
      resting?.()
      const a=mx,b=my
      let left=1
      resting=api.frame((_,dt)=>{left=Math.max(0,left-dt/360);move(a*left**3,b*left**3);if(!left){resting();resting=null}})
    })
  }
  let active=0,origin=tab,opened=false,level=0,grip=null
  const bench=api.el('div',{class:'bench'},file)
  const print=api.el('img',{class:'print',alt:'',draggable:false},bench)
  const title=api.el('div',{class:'title','aria-live':'polite'},file)
  const close=button('close','Close poster file',file)
  const x=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},close)
  api.svg('path',{d:'M1 1L19 19M1 19L19 1',stroke:'currentColor','stroke-width':2.4},x)
  api.el('span',{},close,'Close file')
  function position(dx){print.style.transform='translate(-50%,-50%) translateX('+dx*100+'%) rotate('+(dx*8)+'deg)'}
  position(0)
  function choose(i){
    active=wrap(i)
    print.src=files[active]
    print.alt=p.alts?.[active]||name(active)
    title.textContent=name(active)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:active},bubbles:true,composed:true}))
  }
  function step(d){
    if(n<2||level!==1)return
    choose(active+d)
    api.tween(390,t=>position(.38*Math.sign(d)*(1-t)**3))
  }
  for(const dir of [-1,1]){
    const b=button('turn '+(dir<0?'prev':'next'),dir<0?'Previous poster':'Next poster',file)
    const icon=api.svg('svg',{viewBox:'0 0 64 36','aria-hidden':true},b)
    api.svg('path',{d:'M0 18H61M44 1L61 18L44 35',fill:'none',stroke:'currentColor','stroke-width':2.6},icon)
    b.hidden=n<2
    api.on(b,'click',()=>step(dir))
  }
  function toggle(open){
    opened=open
    const start=level
    api.tween(760,t=>{
      level=start+(Number(open)-start)*t
      lift.seek(level)
      if(t===1)(open?close:origin).focus({preventScroll:true})
    })
  }
  function enter(i,source){
    if(!n||opened)return
    air.stop()
    origin=source;position(0);choose(i);toggle(true)
  }
  api.on(close,'click',()=>toggle(false))
  api.on(tab,'click',()=>enter(active,tab))
  if(!n)tab.hidden=true
  api.on(root,'keydown',e=>{
    if(!opened||e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'){e.preventDefault();toggle(false)}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
  })
  api.on(bench,'pointerdown',e=>{
    if(level!==1||n<2||e.button!==0||!e.isPrimary)return
    api.stop();grip={id:e.pointerId,x:e.clientX,w:Math.max(1,print.getBoundingClientRect().width)}
    bench.setPointerCapture(e.pointerId)
  })
  api.on(bench,'pointermove',e=>{
    if(grip?.id===e.pointerId&&!api.reduced)position((e.clientX-grip.x)/grip.w)
  })
  function end(e){
    if(e.pointerId!==grip?.id)return
    const d=(grip.x-e.clientX)/grip.w
    grip=null
    if(e.type==='pointerup'&&Math.abs(d)>.09)step(Math.sign(d))
    else api.tween(250,t=>position(-d*(1-t)**3))
  }
  for(const k of ['pointerup','pointercancel','lostpointercapture'])api.on(bench,k,end)
  for(const k of ['pointerdown','keydown'])api.on(host,k,()=>{if(level===0)api.stop()},{capture:true})
  function seek(t){
    if(opened||level){opened=false;lift.seek(0);level=0}
    resting?.();resting=null
    progress=t;move(0,0);air.seek(t)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
