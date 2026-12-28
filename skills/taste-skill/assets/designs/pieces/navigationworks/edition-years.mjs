export const meta={
  id:'edition-years',title:'Edition years',kind:'component',
  tags:['posters','annual','archive','year picker'],
  use:'Keep the century in place while looking up six years of printed work.',
  interaction:'Point to a year or move with the arrows to preview its cover. Tap, press Enter or type the last two digits to pin an edition. Escape releases it.',
  ratio:1.55,
  defaults:{
    paper:'#f0f1ef',ink:'#15288b',accent:'#d12821',font:'Anton, Impact, sans-serif',
    prefix:'20',years:['18','19','20','21','22','23'],
    titles:['Herbaria','Passage','Shell Chair','Corvus','Everyday Concrete','Nazaré'],
    images:['@prints/10','@prints/1','@prints/7','@prints/5','@prints/0','@prints/2'],
    label:'Annual cover archive',duration:1240
  }
}
export function mount(root,p,api){
  api.css(`
    .annual{position:absolute;inset:0;isolation:isolate}
    .prefix{position:absolute;left:-.75%;top:-1%;width:48%;height:49%;overflow:visible;fill:var(--ink);pointer-events:none}
    .years{position:absolute;left:1%;width:46%;top:50%;height:48%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,minmax(0,1fr))}
    .suffix,.edition{padding:0;border:0;background:transparent;cursor:pointer;touch-action:manipulation}
    .suffix{min-width:0;position:relative;letter-spacing:-.036em;font-size:min(11.9cqw,20.1cqh);line-height:1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .suffix[data-active]{color:var(--accent)}
    .suffix[aria-pressed=true]:after{content:'';position:absolute;bottom:1%;height:2.4%;left:17%;width:66%;background:currentColor}
    .suffix:focus-visible{outline-offset:-2px}
    .edition{position:absolute;right:0;width:52%;height:100%;top:0;outline-offset:-4px;perspective:160cqw}
    .edition img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(.8cqw 1.7cqh 1.55cqh #11162728);pointer-events:none;transform-origin:50% 80%}
    @container(aspect-ratio < 1){
      .prefix{top:64%;width:37%;height:36%}
      .years{left:39%;top:64%;height:36%;width:60%}
      .suffix{font-size:min(14.5cqw,14cqh)}
      .edition{width:100%;height:64%;perspective:180cqh}
    }
  `)
  const archive=api.el('div',{class:'annual',role:'group','aria-label':p.label},root)
  const century=api.svg('svg',{class:'prefix',viewBox:'0 0 1000 500',preserveAspectRatio:'none','aria-hidden':true},archive)
  api.svg('text',{x:-17,y:478,'font-size':540,textLength:1035,lengthAdjust:'spacingAndGlyphs'},century,p.prefix)
  const keypad=api.el('div',{class:'years'},archive)
  const edition=api.el('button',{class:'edition',type:'button'},archive)
  const covers=Array.from({length:6},(_,i)=>{
    const year=String(p.years[i]||meta.defaults.years[i])
    const label=String(p.prefix)+year+', '+(p.titles[i]||meta.defaults.titles[i])
    const key=api.el('button',{type:'button',class:'suffix','aria-label':label},keypad,year)
    const photo=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},edition)
    api.on(key,'pointerenter',e=>{if(e.pointerType==='mouse'&&pinned<0)preview(i)})
    api.on(key,'focus',()=>{if(pinned<0)preview(i)})
    api.on(key,'click',()=>pick(i))
    return {key,photo,year,label}
  })
  let pinned=-1,view=0,digits='',lastKey=0
  const toFrame=i=>covers.map((_,j)=>Number(j===i))
  let frame=toFrame(0)
  function draw(focus){
    frame=focus
    covers.forEach(({photo},i)=>{
      const n=focus[i]
      const tilt=[-7,6,-5,4,-3,8][i]
      const angle=tilt*(1-n)+1.4*Math.sign(tilt)*n
      const x=tilt*.66*(1-n)
      const scale=.748+n*.136
      const lift=Math.sin(n*Math.PI)*.052
      photo.style.zIndex=String(1+Math.round(100*n))
      photo.style.transform='translate('+x+'%,'+((1-n)*2-8*lift)+'%) rotate('+angle+'deg) rotateY('+(-tilt*lift*16)+'deg) scale('+(scale+lift)+')'
    })
  }
  function mark(i,lock){
    pinned=lock
    view=i
    edition.setAttribute('aria-label',covers[i].label+(pinned===i?'. Release cover':'. Pin cover'))
    covers.forEach(({key},j)=>{
      key.toggleAttribute('data-active',i===j)
      key.setAttribute('aria-pressed',String(j===lock))
    })
  }
  function preview(i,lock=pinned){
    const from=frame,to=toFrame(i)
    mark(i,lock)
    api.tween(.42*p.duration,t=>{
      const s=t*t*(3-2*t)
      draw(to.map((n,j)=>from[j]+(n-from[j])*s))
    })
  }
  function pick(index){
    const lock=index===pinned?-1:index
    preview(index,lock)
    if(lock>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(edition,'click',()=>pick(view))
  api.on(archive,'keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='Escape'){digits='';preview(0,-1);return}
    if(/^\d$/.test(e.key)){
      e.preventDefault()
      if(e.timeStamp-lastKey>1400)digits=''
      lastKey=e.timeStamp
      digits=(digits+e.key).slice(-2)
      const i=covers.findIndex(o=>o.year===digits)
      if(i>=0){digits='';if(pinned!==i)pick(i);covers[i].key.focus({preventScroll:true})}
      return
    }
    const d={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3}[e.key]
    if(!d)return
    e.preventDefault()
    const n=covers.findIndex(o=>o.key===e.target)
    const next=((n>=0?n:view)+d+6)%6
    covers[next].key.focus({preventScroll:true})
  })
  function seek(t){
    const z=t*2,a=Math.min(1,z),b=Math.max(0,z-1)
    const s=a*a*(3-2*a),u=b*b*(3-2*b)
    mark(z<.5?0:z<1.5?1:3,t===1?3:-1)
    draw([1-s,s-u,0,u,0,0])
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
