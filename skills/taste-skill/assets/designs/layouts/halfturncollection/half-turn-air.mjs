export const meta = {
  id:'half-turn-air', title:'Posters in flight', brand:'Half Turn', kind:'layout', role:'opening',
  parts:['paper-updraft'], tags:['poster design','exhibition','lettering','paper'],
  use:'Open the Half Turn exhibition with a handful of loose prints passing through its lettering.',
  interaction:'Throw the sheets with a swipe, or click the windmill to reverse their flight. Space, Enter and the arrow keys also move the posters.',
  ratio:1.55,
  defaults:{
    brandName:'Half Turn',
    paper:'#F5F6F8',ink:'#08090C',accent:'#193ED7',font:'DM Sans, Arial, sans-serif',
    images:Array.from({length:12},(_,i)=>'@prints/'+i),
    duration:2750
  }
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  const rename=brandName!==meta.brand
  // Keep the original cap height relationship. Split at a space if there is
  // one, otherwise cut a single name between complete graphemes.
  function setWords(pair){
    if(!rename)return
    const points=typeof Intl.Segmenter==='function'
      ? Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(brandName),g=>g.segment)
      : Array.from(brandName)
    const breaks=points.flatMap((c,i)=>/\s/.test(c)?[i]:[])
    const half=points.length/2
    const cut=breaks.sort((a,b)=>Math.abs(a-half)-Math.abs(b-half))[0]??Math.ceil(half)
    const words=[points.slice(0,cut),points.slice(cut)].map(letters=>letters.join('').trim())
    const letters=pair.map((svg,i)=>api.svg('text',{
      'font-size':115,'font-weight':730,'letter-spacing':'-.065em',fill:'currentColor'
    },svg,words[i]))
    function fit(){
      if(api.signal.aborted)return
      const boxes=letters.map(g=>g.getBBox())
      const widths=[231,251]
      const scale=Math.min(1.2,...boxes.map((b,i)=>Math.min((widths[i]-3)/Math.max(1,b.width),101/Math.max(1,b.height))))
      letters.forEach((g,i)=>{
        const b=boxes[i],left=i?widths[i]-b.width*scale-1:1
        g.setAttribute('transform','translate('+(left-b.x*scale)+' '+(51.5-(b.y+b.height/2)*scale)+') scale('+scale+')')
      })
    }
    fit()
    root.ownerDocument.fonts?.ready.then(fit)
  }
  api.css(`
    .wind,.sky,.launch,.lettering{position:absolute;inset:0}
    .wind{isolation:isolate;overflow:hidden;background:var(--paper);--cap:min(22.9cqw,39cqh)}
    .sky,.lettering,.leaf{pointer-events:none}
    .lettering{margin:0;color:var(--ink);z-index:1}
    .glyph{position:absolute;display:block;width:auto;height:var(--cap);fill:currentColor}
    .half{top:4.7%;left:3.35%;transform-origin:top left}
    .turn{right:3.35%;bottom:4.7%;transform-origin:bottom right}
    .leaf{position:absolute;display:block;width:min(17cqw,26cqh);aspect-ratio:4/5;object-fit:cover;backface-visibility:visible;transform-origin:50% 50%;z-index:2;user-select:none;box-shadow:0 .23cqmin .4cqmin #1818181a,0 1cqmin 2.4cqmin #18181816}
    .leaf.a{left:24%;top:56%}.leaf.b{left:76%;top:44%}
    .launch{display:grid;place-content:center;background:none;border:0;padding:0;width:100%;height:100%;z-index:3;cursor:grab;user-select:none;touch-action:pan-y;outline:0}
    .launch:active{cursor:grabbing}
    .label{display:flex;align-items:center;justify-content:center;gap:.45em;color:var(--ink);font-weight:620;letter-spacing:-.05em;line-height:1;font-size:clamp(15px,min(2.15cqw,3.55cqh),44px);cursor:pointer}
    .label span{text-shadow:0 .04em 0 var(--paper),.05em 0 var(--paper),-.05em 0 var(--paper),0 -.04em var(--paper),0 0 .25em var(--paper)}
    .mill{color:var(--accent);width:1.45em;height:1.45em;transition:scale .28s cubic-bezier(.16,.76,.19,1)}
    .launch:focus-visible .label{outline:2px solid var(--accent);outline-offset:.45em}
    @media(hover:hover){
      .label:hover .mill{scale:1.2}.label:hover{color:var(--accent)}
    }
    @container (max-aspect-ratio:6/5){
      .wind{--cap:min(33.3cqw,31.7cqh)}
      .half{left:4.6%}.turn{right:4.6%}
      .leaf{width:min(27cqw,23cqh)}.leaf.a{top:57%;left:20%}.leaf.b{top:43%;left:80%}
      .label{font-size:clamp(14px,3.1cqw,28px)}
    }
    @container (max-aspect-ratio: 7/10){
      .wind{--cap:36.4cqw}
      .half{top:5.2%;left:5.5%}.turn{bottom:5.2%;right:5.5%}
      .leaf{width:min(36cqw,20cqh)}.leaf.a{top:34%;left:28%}.leaf.b{top:66%;left:72%}
      .label{font-size:clamp(14px,5.1cqw,3.5cqh)}
    }
    @container (max-width:510px) and (min-aspect-ratio:7/10){
      .label{font-size:clamp(10px,2.7cqw,14px)}
    }
  `)
  const files=(p.images||[]).filter(Boolean)
  const stage=api.el('div',{class:'wind'},root)
  const sky=api.el('div',{class:'sky','aria-hidden':'true',inert:''},stage)
  const pages=api.part('paper-updraft',sky,{...p,images:files,left:'',right:''})
  const heading=api.el('h1',{class:'lettering','aria-label':brandName},stage)
  // Use the two original cuts of the exhibition mark at equal cap height.
  const glyphs=[["half","231","\n    M0 2H20V42H56V2H76V101H56V60H20V101H0Z\n    M82 51C83 34 96 24 118 24C140 24 150 34 150 52V101H132L131 92C125 99 118 103 105 103C89 103 79 94 79 81C79 65 91 59 109 56L123 54C128 53 131 51 131 47C131 41 126 38 117 38C107 38 102 42 101 51Z\n    M131 64C127 66 121 67 114 68C103 70 99 73 99 79C99 85 104 89 112 89C123 89 131 82 131 71Z\n    M156 2H176V101H156Z\n    M179 26H190V24C190 8 200 0 217 0H231V16H220C213 16 210 19 210 26H231V42H210V101H190V42H179Z"],["turn","251","\n    M0 2H82V20H51V101H31V20H0Z\n    M62 26H82V70C82 81 87 86 96 86C106 86 112 78 112 68V26H132V101H113L112 91C107 98 99 103 88 103C71 103 62 93 62 75Z\n    M138 26H157V40C161 29 169 24 181 24H183V44H177C165 44 158 52 158 66V101H138Z\n    M187 26H206L207 36C212 28 220 24 229 24C244 24 251 34 251 52V101H231V57C231 47 228 41 220 41C212 41 207 48 207 58V101H187Z"]].map(([word,w,d])=>{
    const mark=api.svg('svg',{class:'glyph '+word,viewBox:'0 0 '+w+' 103','aria-hidden':'true'},heading)
    if(!rename)api.svg('path',{d,'fill-rule':'evenodd'},mark)
    return mark
  })
  setWords(glyphs)
  const leaves=files.length?[10,9].map((i,j)=>api.el('img',{
    class:'leaf '+(j?'b':'a'),src:files[i%files.length],alt:'',draggable:false
  },stage)):[]
  const launch=api.el('button',{class:'launch',type:'button','aria-label':'Toss the posters'},stage)
  const label=api.el('span',{class:'label'},launch)
  const mill=api.svg('svg',{class:'mill',viewBox:'-21 -21 42 42','aria-hidden':'true'},label)
  for(let i=0;i<12;i++){
    api.svg('path',{fill:'currentColor',d:'M-1 -5 L-3 -19 L3 -20 L1 -5Z',transform:'rotate('+i*30+')'},mill)
  }
  api.el('span',{},label,files.length===1?'Toss the poster':'Toss '+(files.length||'the')+' posters')
  let progress=0,grab=null,w=1,h=1,suppress=false
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=t=>t*t*(3-2*t)
  function seek(t){
    progress=clamp(t)
    pages.seek(progress)
    const s=ease(progress),lift=Math.sin(s*Math.PI),narrow=w/h<=.7
    mill.style.transform='rotate('+s*540+'deg)'
    label.style.opacity=String(1-.94*lift**3)
    glyphs.forEach((g,i)=>{
      const swing=(i?-1:1)*lift*1.6
      g.style.transform='rotate('+swing+'deg) scale('+(1-.045*lift)+')'
    })
    leaves.forEach((sheet,i)=>{
      const sign=i?-1:1
      // Exchange positions on separate arcs. Each sheet turns face up on landing.
      const k=ease(clamp((progress-(i?.07:0))/.93))
      const arch=Math.sin(k*Math.PI)
      const span=narrow?44:w/h<=1.2?60:52
      const x=sign*(span*k+(i?4:-3)*arch)*w*.01
      const y=sign*((narrow?32:w/h<=1.2?-14:-12)*k+(i?19:22)*arch)*h*.01
      const scale=1+arch*(i?.19:-.25)
      const roll=sign*(14-30*k-47*arch)
      sheet.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective('+Math.max(w,h)*.54+'px) rotateZ('+roll+'deg) rotateY('+(sign*(9+343*k))+'deg) rotateX('+sign*(5+arch*52)+'deg) scale('+scale+')'
    })
  }
  function fly(target){
    const from=progress
    api.tween(p.duration*(.21+.79*Math.abs(target-from)),t=>seek(from+(target-from)*t))
  }
  function play(){fly(progress<.5?1:0)}
  api.resize((a,b)=>{w=Math.max(1,a);h=Math.max(1,b);seek(progress)})
  api.on(launch,'click',e=>{if(!suppress||e.detail===0)play();suppress=false})
  api.on(launch,'pointerdown',e=>{
    if(e.button||grab||!e.isPrimary)return
    api.stop()
    suppress=false
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,start:progress}
    launch.setPointerCapture(e.pointerId)
  })
  api.on(launch,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    if(!suppress&&Math.hypot(dx,dy)<5)return
    suppress=true
    const t=Math.hypot(dx/w,dy/h)*1.6
    seek(grab.start+(grab.start<.5?1:-1)*t)
  })
  function end(e){
    if(grab?.id!==e.pointerId)return
    const g=grab
    grab=null
    if(!suppress)return
    const tossed=e.type==='pointerup'&&Math.abs(progress-g.start)>.065
    fly(tossed?Number(g.start<.5):Math.round(g.start))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(launch,name,end)
  api.on(launch,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      fly(Number(e.key==='ArrowRight'))
    }
  })
  return {seek,play}
}
