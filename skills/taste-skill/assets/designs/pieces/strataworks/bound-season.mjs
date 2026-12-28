export const meta={
  id:'bound-season',title:'Bound season',kind:'component',ratio:1.55,
  tags:['publishing','journal','page count','annual report'],
  use:'Compare the extent of successive journal issues on a stack of printed spines. Issue thickness scales with the sample page count.',
  interaction:'Pull an issue from the stack to bring its cover forward. Arrow keys move up and down the pile.',
  defaults:{paper:'#ccd1c1',ink:'#152a24',accent:'#f1f0df',font:'Newsreader, Georgia, serif',duration:6800,
    masthead:'Sylva',unit:'pp.',images:['@garden/2','@garden/6','@garden/0','@garden/4','@garden/3','@garden/8'],
    issues:[{title:'Understorey',date:'Jan',pages:84},{title:'Shadow',date:'Mar',pages:108},{title:'Petal',date:'May',pages:144},{title:'Veins',date:'Jul',pages:96},{title:'Crimson',date:'Sep',pages:120},{title:'Winter light',date:'Nov',pages:80}]}
}
export function mount(root,p,api){
  const issues=p.issues?.length?p.issues:meta.defaults.issues,n=issues.length,images=p.images||[]
  const sizes=issues.map(o=>Math.max(1,+o.pages||1)),pages=sizes.reduce((a,b)=>a+b,0)
  api.css(`
  .library{position:absolute;inset:0;isolation:isolate;user-select:none;background:linear-gradient(128deg,#ffffff36,transparent 58%,#36443721)}
  .library:before{content:'';position:absolute;left:8%;width:92%;height:4%;bottom:12%;border-radius:50%;background:#172a2173;filter:blur(1.7cqh);transform:skewX(-35deg)}
  .editions{position:absolute;left:55%;top:9%;height:78%;width:36%;perspective:150cqw;transform:rotate(-2.2deg)}
  .volume{position:absolute;inset:0;background:var(--ink);color:var(--accent);box-shadow:.17cqw .15cqw #26352f,.45cqw .24cqw #f5f2e6,.62cqw .33cqw #26352f,1cqw 1cqw 2.5cqw #07100c32;transform-origin:5% 90%;overflow:hidden}
  .volume img,.volume:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
  .volume:after{content:'';background:linear-gradient(90deg,#0207058c,transparent 1%,#ffffff36 2.5%,#0004 4.2%,transparent 5%,transparent 96%,#ffffff18),linear-gradient(to bottom,#03180f94 0%,transparent 44%,#03100d03 55%,#03100e91)}
  .title,.subject{position:absolute;left:8%;width:86%;z-index:1;letter-spacing:-.072em;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .title{top:4%;font-size:min(12.6cqw,20cqh);font-weight:500;line-height:1.13}
  .subject{bottom:6%;text-align:right;font-size:min(3.2cqw,5.5cqh);letter-spacing:-.02em}
  .pile{position:absolute;bottom:12%;height:56%;left:5%;width:51%;transform:rotate(-.82deg);display:flex;flex-direction:column-reverse}
  .book{display:grid;grid-template-columns:16% minmax(0,1fr) 25%;align-items:center;text-align:left;width:100%;border:0;padding:0 4%;position:relative;background:var(--base);color:var(--type);box-shadow:inset 0 .11em .13em #fff5,inset 0 -.19em .25em #050d0c48,0 .16em .18em #0e170f5c;cursor:pointer;line-height:1.1;outline-color:var(--ink)}
  .book:after{content:'';position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(90deg,#21302420 0 1px,transparent 1px 3px),linear-gradient(91deg,transparent 1%,#0b150f3d 3%,transparent 4%,transparent 93%,#fff4 96%,#05070444 99%);pointer-events:none}
  .book span,.book time,.book small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .book span{letter-spacing:-.032em;padding-top:.12em}
  .book time,.book small{font:500 .55em/1.1 "IBM Plex Mono",monospace;text-transform:uppercase;letter-spacing:.015em}
  .book small{text-align:right}
  .book[aria-pressed=true]:before{content:'';position:absolute;left:0;top:15%;bottom:15%;width:.7%;background:var(--type)}
  @container(aspect-ratio < 1){.editions{width:63%;height:54%;left:25%;top:6%}.pile{bottom:6%;height:38%;width:82%;left:8%}.title{font-size:min(22cqw,13cqh)}.subject{font-size:min(6cqw,4cqh);bottom:14%}.library:before{bottom:5%}}
  `)
  const wrap=api.el('div',{class:'library'},root),vols=api.el('div',{class:'editions','aria-hidden':true},wrap)
  const pile=api.el('div',{class:'pile',role:'group','aria-label':p.masthead},wrap)
  const entries=issues.map((o,i)=>{
    const cover=api.el('div',{class:'volume'},vols)
    if(images.length)api.el('img',{src:images[i%images.length],alt:'',draggable:false},cover)
    api.el('div',{class:'title'},cover,p.masthead);api.el('div',{class:'subject'},cover,o.title)
    const spine=api.el('button',{class:'book',type:'button'},pile)
    spine.style.setProperty('--base',i%2?p.ink:p.accent);spine.style.setProperty('--type',i%2?p.accent:p.ink)
    spine.style.height=sizes[i]/pages*100+'%'
    api.el('time',{},spine,o.date);api.el('span',{},spine,o.title);api.el('small',{},spine,sizes[i]+' '+p.unit)
    api.on(spine,'click',()=>go(i))
    api.on(spine,'keydown',e=>{
      const to={ArrowUp:Math.min(n-1,i+1),ArrowDown:Math.max(0,i-1),Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();entries[to].spine.focus({preventScroll:true});go(to)}
    })
    return {spine,cover}
  })
  let position=Math.round((n-1)*.4),index=-1
  function pose(x){
    position=x
    const a=Math.floor(x),b=Math.min(n-1,a+1),mix=x-a,t=mix*mix*(3-2*mix),i=Math.round(x)
    entries.forEach(({spine,cover},j)=>{
      const strength=(j===a?1-t:0)+(j===b?t:0)
      const dx=1.6*Math.cos(4*j)-6.4*strength
      spine.style.transform='translateX('+dx+'%)'
      spine.style.zIndex=strength>.5?2:1
      cover.style.visibility=strength>0?'visible':'hidden'
      cover.style.zIndex=j===b?2:1
      cover.style.transform=j===b?'translate('+(1-strength)*17+'%,'+20*(1-strength)+'%) rotateY('+(-90+90*strength)+'deg) rotateZ('+4*(1-strength)+'deg)':'translateX('+(-4*(1-strength))+'%) rotateZ('+(-6*(1-strength))+'deg)'
      cover.style.opacity=j===a?1:Math.min(1,strength*2.7)
      spine.setAttribute('aria-pressed',j===i)
    })
    if(index!==i){
      const last=index;index=i
      if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    const narrow=w<h
    entries.forEach(({spine},i)=>spine.style.fontSize=Math.min(w*(narrow?.061:.037),h*(narrow?.38:.56)*sizes[i]/pages*.62)+'px')
  })
  pose(position)
  function go(to){const start=position;api.tween(485+235*Math.abs(to-start),t=>pose(start+(to-start)*t))}
  const seek=t=>pose(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
