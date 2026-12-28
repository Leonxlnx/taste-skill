export const meta={
  id:'bend-spacing',title:'Bend · Picture spacing',brand:'Bend',kind:'layout',role:'ending',
  parts:['equal-interval'],ratio:1.55,tags:['smart guides','photographs','editorial','alignment','overprint'],
  use:'Space a botanical triptych under a masthead. The measured gutters turn into a finished cover with a choice of two type layers.',
  interaction:'Drag the middle photograph, or nudge it with the arrow keys. Centre photo snaps both axes. Open the cover proof to move the title in front of the photographs or behind them.',
  defaults:{brandName:'Bend',paper:'#d7f0e2',ink:'#142e24',accent:'#bd1750',font:'DM Sans, Arial, sans-serif',
    title:'Flora',face:'Bodoni Moda, Georgia, serif',images:['@garden/1','@garden/0','@garden/5'],offset:[26,10],duration:3700}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .cover{position:absolute;inset:0;isolation:isolate;font-weight:550;letter-spacing:-.043em;font-size:min(1.95cqw,3.55cqh)}
    .headline{position:absolute;left:4.7%;width:90.6%;height:34%;top:1.3%;pointer-events:none;overflow:visible}
    .headline text,.reverse text{font-weight:500;letter-spacing:-.067em}
    .page,.editor{position:absolute;top:11.2%;height:75.5%;left:1.5%;width:97%}
    .page,.reverse{visibility:hidden;pointer-events:none}
    .reverse{position:absolute;inset:0;width:100%;height:100%}
    .print .editor{visibility:hidden}
    .print .page,.print.front .reverse{visibility:visible}
    .line{position:absolute;inset:auto 5.5% 4.65%;display:flex;align-items:center;justify-content:space-between}
    .bend{display:block;width:min(11.9cqw,19.4cqh)}
    .commands{display:flex;align-items:center;justify-content:center;gap:3.7cqw}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;background:none;cursor:pointer;
      padding:.3em 0;letter-spacing:inherit;min-height:min(44px,9cqh);border:0;font-weight:600;white-space:nowrap}
    button:hover{color:var(--accent)}
    button svg{width:1.15em;height:1.15em}
    .primary{color:var(--accent)}
    .primary:hover span{text-decoration:underline;text-underline-offset:.2em}
    @container (max-aspect-ratio: 11/10){
      .cover{font-size:min(3.55cqw,2.4cqh)}
      .headline{top:2%;height:min(19%,35cqw);left:3%;width:94%}
      .page,.editor{top:12%;height:73%;width:100%;left:0}
      .line{inset:auto 4% 2.8%;flex-direction:column;gap:1cqh}
      .bend{width:min(17cqw,11cqh)}
      .commands{gap:6.7cqw}
      button{min-height:min(40px,6cqh)}
    }
    @container (max-aspect-ratio: 2/3){
      .cover{font-size:min(4.3cqw,2.55cqh)}
      .headline{height:17%;top:1.8%}
      .page,.editor{top:11%;height:73.5%}
      .line{bottom:2.9%;gap:1.3cqh}
      .bend{width:19cqw}
    }
    .bend.named span{display:block;width:100%;min-width:0;font:900 20px/.98 Archivo,"Arial Black",sans-serif;
      letter-spacing:-.056em;text-wrap:wrap;overflow-wrap:normal}
    .bend.named{display:flex;align-items:center;width:min(34cqw,52cqh);height:min(5.15cqw,7.3cqh)}
    @container (max-aspect-ratio: 11/10){
      .bend.named{width:76cqw;height:min(7cqw,4.4cqh);text-align:center}
    }
  `)
  function bend(parent){
    if(brandName!==meta.brand){
      const lockup=api.el('div',{class:'bend named',role:'img','aria-label':brandName},parent)
      const title=api.el('span',{dir:'auto','aria-hidden':true},lockup,brandName)
      function fit(){
        const w=lockup.clientWidth,h=lockup.clientHeight
        if(!w||!h)return
        let min=0,max=h
        for(let i=0;i<11;i++){
          const size=(min+max)/2
          title.style.fontSize=size+'px'
          if(title.scrollWidth>w||title.offsetHeight>h)max=size
          else min=size
        }
        title.style.fontSize=min*.97+'px'
      }
      api.resize(fit)
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
      return lockup
    }
    const mark=api.svg('svg',{class:'bend',viewBox:'0 0 473 156',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},parent)
    const letters=[
      'M0 4H68C99 4 116 18 116 42Q116 66 94 74C112 78 122 90 122 109C122 139 103 153 72 153H0ZM42 37V62H60C69 62 74 57 74 49S68 37 59 37ZM42 91V120H62C74 120 79 115 79 105S72 91 61 91Z',
      'M236 105H163C164 119 171 126 183 126Q196 126 201 115H236C230 141 211 156 182 156C146 156 124 133 124 98C124 63 148 39 181 39C218 39 239 64 236 105ZM163 85H198Q197 69 181 69Q166 69 163 85Z',
      'M242 42H281V57Q292 39 315 39C339 39 351 54 351 79V153H310V90Q310 73 297 73Q283 73 283 91V153H242Z',
      'M433 0H473V153H434V138Q424 156 402 156C374 156 356 132 356 97C356 63 374 39 402 39Q422 39 433 55ZM396 97Q396 123 415 123Q434 123 434 97Q434 72 415 72Q396 72 396 97Z'
    ]
    letters.forEach(d=>api.svg('path',{d},mark))
    return mark
  }
  const scene=api.el('div',{class:'cover'},root)
  const title=String(p.title||'Flora').slice(0,40)
  function masthead(plane,attrs){
    const type=api.svg('svg',{viewBox:'0 0 1000 315',preserveAspectRatio:'none',...attrs},plane)
    api.svg('text',{x:490,y:295,'text-anchor':'middle','font-size':350,textLength:955,lengthAdjust:'spacingAndGlyphs',
      'font-family':p.face},type,title)
    return type
  }
  const header=masthead(scene,{class:'headline',role:'img','aria-label':title,fill:'currentColor'})
  const host=api.el('div',{class:'editor'},scene)
  const clamp=(n,m)=>Math.max(-m,Math.min(m,Math.round(Number(n)||0)))
  const original=[clamp(p.offset?.[0],61),clamp(p.offset?.[1],46)]
  let [delta,cross]=original
  const images=Array.isArray(p.images)&&p.images.length?p.images:meta.defaults.images
  const align=api.part('equal-interval',host,{paper:'transparent',ink:p.ink,accent:p.accent,images,offset:original})
  const page=api.svg('svg',{class:'page',role:'img','aria-label':'Three photographs on the cover of '+title},scene)
  const overlay=api.svg('svg',{class:'reverse','aria-hidden':true},scene)
  const clips=api.svg('clipPath',{id:'bend-spacing-type'},api.svg('defs',{},overlay))
  const inverse=masthead(api.svg('g',{'clip-path':'url(#bend-spacing-type)'},overlay),{fill:'var(--paper)'})
  const frames=Array.from({length:3},(_,i)=>({
    photo:api.svg('image',{href:images[i%images.length],preserveAspectRatio:'xMidYMid slice'},page),
    clip:api.svg('rect',{},clips)
  }))
  const line=api.el('div',{class:'line'},scene)
  bend(line)
  const commands=api.el('div',{class:'commands'},line)
  function command(name){
    const button=api.el('button',{class:name,type:'button'},commands)
    const icon=api.svg('svg',{viewBox:'0 0 28 28',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},button)
    return {button,symbol:api.svg('path',{},icon),label:api.el('span',{},button)}
  }
  const adjust=command('adjust'),proof=command('primary')
  let front=true,printing=false,previous=delta||cross?[delta,cross]:[31,-18],changed=false
  const centered=()=>delta===0&&cross===0
  function labels(){
    const a=printing?(front?'Title behind':'Title in front'):(centered()?'Undo centre':'Centre photo')
    if(a!==adjust.label.textContent){
      adjust.label.textContent=a
      adjust.symbol.setAttribute('d',printing?'M2 10L14 3L26 10L14 17ZM2 15L14 22L26 15M2 20L14 27L26 20':
        centered()?'M4 13A10 10 0 1 1 8 22M4 4V13H13':'M14 1V27M1 14H27M6 6H22V22H6Z')
    }
    const b=printing?'Edit spacing':'Cover proof'
    if(proof.label.textContent!==b){
      proof.label.textContent=b
      proof.symbol.setAttribute('d',printing?'M1 7H27M1 21H27M6 2V26M22 2V26':'M5 3H23V25H5ZM9 8H19M9 12H19V21H9Z')
    }
  }
  function attrs(node,values){
    for(const [key,value] of Object.entries(values))node.setAttribute(key,value)
  }
  // Project the same three frames onto the cover. The type reverses only inside the photographs.
  function compose(){
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h)return
    const vertical=w<h,sw=vertical?420:744,sh=vertical?744:420
    const scale=Math.min(w/sw,h/sh)
    const x0=host.offsetLeft+(w-sw*scale)/2,y0=host.offsetTop+(h-sh*scale)/2
    attrs(page,{viewBox:'0 0 '+sw+' '+sh})
    const t=header.getBoundingClientRect(),r=scene.getBoundingClientRect()
    if(!r.width||!r.height)return
    const k=scene.clientWidth/r.width,l=scene.clientHeight/r.height
    attrs(inverse,{x:(t.left-r.left)*k,y:(t.top-r.top)*l,width:t.width*k,height:t.height*l})
    frames.forEach(({photo,clip},i)=>{
      const u=[115,372+delta,629][i],v=i===1?210+cross:210
      const a=i===1?200:158,b=i===1?286:228
      const [x,y,width,height]=vertical?[v-b/2,u-a/2,b,a]:[u-a/2,v-b/2,a,b]
      attrs(photo,{x,y,width,height})
      attrs(clip,{x:x0+scale*x,y:y0+scale*y,width:scale*width,height:scale*height})
    })
  }
  function show(enabled){
    printing=enabled
    scene.classList.toggle('print',printing)
    scene.classList.toggle('front',front)
    host.inert=printing
    if(printing)compose()
    labels()
  }
  api.resize(()=>{if(printing)compose()})
  for(const name of ['pointerdown','keydown'])api.on(host,name,api.stop,true)
  api.on(host,'input',e=>{
    if(!Number.isFinite(e.detail?.delta))return
    const centeredPreviously=centered()
    if(!centeredPreviously)previous=[delta,cross]
    delta=e.detail.delta;cross=e.detail.cross
    if(centeredPreviously!==centered())labels()
  })
  api.on(proof.button,'click',()=>{api.stop();show(!printing)})
  api.on(adjust.button,'click',()=>{
    api.stop()
    if(printing){
      front=!front;show(true)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:front?1:0},bubbles:true,composed:true}))
    }else{
      if(centered())[delta,cross]=previous
      else {previous=[delta,cross];delta=cross=0}
      changed=true
      align.update({offset:[delta,cross]})
      labels()
    }
  })
  show(false)
  function seek(t){
    if(printing)show(false)
    if(changed){
      changed=false
      delta=original[0];cross=original[1]
      align.update({offset:original})
      labels()
    }
    align.seek(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
