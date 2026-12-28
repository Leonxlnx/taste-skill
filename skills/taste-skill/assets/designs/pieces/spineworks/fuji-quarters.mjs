export const meta = {
  id:'fuji-quarters', title:'Fuji in quarters', kind:'component', ratio:1.75,
  tags:['woodcut','gatefold','panorama','print'],
  use:'Pair an illustrated cover with a landscape printed across both wings of a folding print.',
  interaction:'Pull either wing outward or tap to fold it back. The middle opens or shuts both sides. Use Left and Right on a wing or Escape to close.',
  defaults:{paper:'#a8af9e',ink:'#152e3b',accent:'#ba371e',font:'Instrument Serif, Georgia, serif',
    title:'Passing Rain', artists:'Hokusai  &  Hiroshige', images:['@woodcut/0','@woodcut/1'],duration:2650}
}

export function mount(root,p,api){
  api.css(`
    .ground{position:absolute;inset:0;touch-action:pan-y;user-select:none;background:radial-gradient(ellipse at 75% 15%,#fff3,transparent 71%)}
    .camera,.book{position:absolute;top:50%;left:50%;height:0;width:0;perspective:2650px;transform-style:preserve-3d}
    .book{perspective:none}
    button{position:absolute;display:block;margin:0;padding:0;appearance:none;border:none;background:none;cursor:pointer}
    button:focus-visible{outline:4px solid var(--ink);outline-offset:7px}
    .panorama{width:560px;height:492px;left:-280px;top:-246px;background:#f3e8cd;
      box-shadow:0 2px #e6dabb,0 4px #a2947e,0 6px var(--ink),0 10px 10px #14130a57,4px 27px 43px #1c231d45}
    .wing{width:280px;height:492px;top:-246px;transform-style:preserve-3d;cursor:grab}
    .wing:active{cursor:grabbing}
    .west{left:-280px;transform-origin:0 50%}
    .east{left:0;transform-origin:100% 50%}
    .wing *,.panorama *{display:block;position:absolute;pointer-events:none}
    .stock{inset:0;overflow:hidden;backface-visibility:hidden;background:#f3e8cd;
      box-shadow:inset 0 0 0 .7px #74684c8c,0 2px 0 #e1ccac,0 3px 1px #978263}
    .outside{transform:translateZ(1px)}
    .inside{transform:rotateY(180deg) translateZ(1px)}
    .crop{overflow:hidden;inset:14px 0}
    .west .crop{left:14px}
    .east .crop{right:14px}
    .crop img{width:1092px;height:464px;object-fit:cover;object-position:50% 49%;max-width:none;top:0}
    .panorama img{left:-266px}
    .east .crop img{right:0}
    .west .crop img{left:0}
    .stock:after,.panorama:after{content:'';position:absolute;inset:0;
      background:repeating-linear-gradient(15deg,#fff1 0 .65px,transparent 1px 3px),linear-gradient(90deg,#53422240,transparent 1.7%,transparent 98%,#3b2b1766);
      box-shadow:inset 0 1px 0 #fff8;pointer-events:none}
    .panorama:after{background:linear-gradient(90deg,#2c1e0a57,transparent 3%,transparent 97%,#2c1e0a57)}
    .shade{inset:0;background:linear-gradient(90deg,#1d1b1659,transparent 46%,#fdf7da33)}
    .east .shade{transform:scaleX(-1)}
    .field{top:0;left:0;height:492px;width:560px;overflow:hidden;color:var(--ink);
      background:repeating-linear-gradient(90deg,#c8b99124 0 1px,transparent 1px 4px),#f5ecd7}
    .east .field{left:-280px}
    .field img{left:102px;top:113px;width:356px;height:339px;object-position:50% 75%;object-fit:cover;clip-path:ellipse(50% 50%)}
    .field b{top:8px;left:16px;width:528px;overflow:hidden;white-space:nowrap;line-height:1.02;letter-spacing:-.043em;font-weight:400;text-align:center}
    .field small{bottom:12px;width:100%;font:600 13px/1 'Archivo',Arial,sans-serif;letter-spacing:.21em;text-transform:uppercase;text-align:center;overflow:hidden;white-space:pre}
    .field i{top:114px;left:404px;width:61px;height:61px;background:var(--accent);border-radius:50%}
    .field i:before{content:'';position:absolute;inset:5px;border:1px solid #fff9;border-radius:50%;background:repeating-radial-gradient(circle at 50% 95%,transparent 0 4px,#fff9 4.5px 5.5px)}
    .shadow{top:-241px;height:486px;position:absolute;width:280px;pointer-events:none;filter:blur(16px);background:#10201377}
    .print-shadow{inset:0 50% 0 0;background:linear-gradient(90deg,#241a138c,#39261536 69%,transparent)}
    .right-shade{inset:0 0 0 50%;transform:scaleX(-1)}
  `)
  const span=(parent,cl)=>api.el('span',{class:cl},parent)
  const base=api.el('div',{class:'ground',role:'group','aria-label':p.title},root),camera=span(base,'camera'),book=span(camera,'book')
  const crop=node=>{
    const cut=span(node,'crop')
    if(p.images?.length)api.el('img',{src:p.images[0],alt:'',draggable:false},cut)
  }
  const main=api.el('button',{class:'panorama',type:'button','aria-label':'Fold or unfold both wings'},book)
  crop(main)
  const wings=[0,1].map(i=>{
    const shadow=span(book,'shadow'),cast=span(main,'print-shadow'+(i?' right-shade':''))
    const wing=api.el('button',{class:'wing '+(i?'east':'west'),type:'button','aria-label':(i?'Right':'Left')+' wing'},book)
    const field=span(span(wing,'stock outside'),'field')
    if(p.images?.length)api.el('img',{src:p.images[1%p.images.length],alt:'',draggable:false},field)
    api.el('i',{},field)
    const line=String(p.title).slice(0,30)
    api.el('b',{},field,line).style.fontSize=Math.min(122,1210/Math.max(1,line.length))+'px'
    api.el('small',{},field,String(p.artists).slice(0,43))
    const panel=span(wing,'stock inside')
    crop(panel)
    const shade=span(panel,'shade')
    return {wing,cast,shadow,shade}
  })
  let angles=[.9,.762],width=1,height=1,scale=1,grab,selection=3
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(clamp(x)*Math.PI)
  function draw(pair){
    angles=pair
    const reveal=pair.map(a=>Math.max(0,-Math.cos(a*3.065)))
    const extent=reveal[0]+reveal[1]
    const swing=Math.max(...pair.map(a=>Math.sin(a*3.065)**2))
    scale=Math.min(width/(710+270*extent),height/(674+extent*8))*(1-.095*swing)
    camera.style.transform='scale('+scale+')'
    book.style.transform='rotateZ(-3.2deg) rotateX(12deg) translateX('+((reveal[0]-reveal[1])*140)+'px)'
    wings.forEach(({wing,cast,shadow,shade},i)=>{
      const a=angles[i],k=i?1:-1,r=a*3.065
      wing.style.transform='translateZ('+(3.1+i*.7)+'px) rotateY('+k*r+'rad)'
      wing.setAttribute('aria-expanded',String(a>.5))
      shadow.style.left=(i?280:-560)+'px'
      shadow.style.transformOrigin=i?'left':'right'
      shadow.style.transform='translateZ(-8px) translate(5px,'+(18+44*Math.sin(r))+'px) scaleX('+reveal[i]+')'
      shadow.style.opacity=.8*reveal[i]
      cast.style.opacity=Math.pow(1-a,1.3)
      shade.style.opacity=1-.86*reveal[i]
    })
    main.inert=pair.every(a=>a<.04)
    main.setAttribute('aria-expanded',String(pair.every(a=>a>.5)))
  }
  function selected(){
    const n=Number(angles[0]>.5)+Number(angles[1]>.5)*2
    if(selection===n)return
    selection=n;root.dispatchEvent(new CustomEvent('select',{detail:{index:n},bubbles:true,composed:true}))
  }
  function fold(next){
    const from=angles
    api.tween(p.duration*.38,t=>{
      draw(from.map((v,i)=>v+(next[i]-v)*ease(t)))
      if(t===1)selected()
    })
  }
  function change(index,goal){fold(angles.map((a,i)=>i===index?goal:a))}
  wings.forEach(({wing},i)=>{
    api.on(wing,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();wing.setPointerCapture(e.pointerId)
      grab={id:e.pointerId,x:e.clientX,angle:angles[i],scale,moved:false}
    })
    api.on(wing,'pointermove',e=>{
      if(!grab||e.pointerId!==grab.id)return
      const d=(e.clientX-grab.x)*(i?1:-1)
      if(Math.abs(d)>4)grab.moved=true
      if(grab.moved)draw(angles.map((a,k)=>i===k?clamp(grab.angle+d/(420*grab.scale||1)):a))
    })
    const release=e=>{
      if(!grab||grab.id!==e.pointerId)return
      const moved=grab.moved;grab=null
      change(i,moved||e.type!=='pointerup'?Number(angles[i]>.5):Number(angles[i]<.5))
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(wing,name,release)
    api.on(wing,'click',e=>{if(!e.detail)change(i,Number(angles[i]<=.5))})
    api.on(wing,'keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();change(i,Number((e.key==='ArrowRight')===Boolean(i)))
      }
    })
  })
  api.on(main,'click',()=>{
    if(angles.every(a=>a>.5)){wings[0].wing.focus({preventScroll:true});fold([0,0])}
    else fold([1,1])
  })
  api.on(base,'keydown',e=>{
    if(e.key==='Escape'){wings[0].wing.focus({preventScroll:true});fold([0,0])}
  })
  api.resize((w,h)=>{width=w;height=h;draw(angles)})
  function seek(t){draw([ease(t/.72),ease((t-.21)/.79)])}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)selected()})}
  return {seek,play}
}
