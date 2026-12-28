export const meta={
  id:'metre-ruban',title:'Mètre ruban',kind:'component',ratio:1.6,
  tags:['editorial','atelier','measuring tape','index'],
  use:'Connect a tailor’s portrait, an accessory and a close study of the weave with a moving dressmaker’s tape.',
  interaction:'Pull the tape sideways, press an inset print, or use the arrow keys to advance the story.',
  defaults:{paper:'#21171c',ink:'#f7e3de',accent:'#f2d879',font:'Instrument Serif, Georgia, serif',images:['@assembly/3','@fashion/5','@material/0'],titles:['L’atelier','La pochette','Le tissage'],subjects:['Tailor at her sewing machine','Amber clutch against a silver blouse','Red and golden threads in a woven textile'],duration:3700}
}
export function mount(root,p,api) {
  api.css(`
    .studio{--split:42%;position:absolute;inset:0;user-select:none;isolation:isolate}
    .main{position:absolute;inset:0 0 0 var(--split);overflow:hidden;isolation:isolate}
    .main img,.insets img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .main img{position:absolute;inset:0}
    .main:after{content:'';position:absolute;z-index:2;inset:0;background:linear-gradient(90deg,#1406108a,transparent 35%);pointer-events:none}
    .headline{position:absolute;width:55%;left:4%;top:5%;height:36%;pointer-events:none;overflow:visible}
    .headline text{font:400 158px var(--font);letter-spacing:-.038em;fill:var(--ink)}
    .insets{position:absolute;top:43%;left:6%;width:30%;height:32%;display:flex;align-items:flex-start;justify-content:space-between}
    .insets button{position:relative;margin:0;padding:0;border:0;background:transparent;width:43%;height:88%;cursor:pointer;overflow:hidden}
    .insets button+button{width:50%;height:76%;align-self:flex-end}
    .insets button:focus-visible{outline:2px solid var(--accent)}
    .insets img{position:absolute;inset:0;transition:scale .45s cubic-bezier(.15,.55,.3,1)}
    .insets button:hover img{scale:1.08}
    .measure{position:absolute;left:0;right:0;bottom:0;height:30%;cursor:grab;touch-action:pan-y;filter:drop-shadow(0 1.15cqmin .5cqmin #1209055c)}
    .measure:active{cursor:grabbing}
    .measure:focus-visible{outline:1.5px dashed var(--accent);outline-offset:-3px}
    .measure svg{display:block;width:100%;height:100%;pointer-events:none;overflow:visible}
    @container(aspect-ratio < 1/1){
      .studio{--split:0%}.main{bottom:42%}.main:after{background:linear-gradient(0deg,#14061080,transparent 28%)}
      .headline{top:47%;width:74%;height:21%;left:6%}
      .insets{top:67%;height:18%;width:47%;left:auto;right:8%}
      .measure{height:20%}
    }
  `)
  const rows=(Array.isArray(p.titles)&&p.titles.length?p.titles:meta.defaults.titles).map((text,i)=>({
    text:String(text),url:p.images?.[i%(p.images.length||1)],alt:p.subjects?.[i]||String(text),fit:['53% 19%','72% 54%','46% 65%'][i%3]
  }))
  const n=rows.length,mod=i=>((i%n)+n)%n
  const scene=api.el('div',{class:'studio'},root),main=api.el('div',{class:'main'},scene)
  const photos=rows.map(({url,alt,fit})=>{
    const img=api.el('img',{src:url,alt,draggable:false},main)
    img.style.objectPosition=fit
    return img
  })
  const s=api.svg,headline=s('svg',{viewBox:'0 0 492 184',class:'headline',preserveAspectRatio:'xMinYMid meet'},scene)
  const titles=rows.map(({text})=>s('text',{x:0,y:141,textLength:Math.min(477,Math.max(124,67*text.length)),lengthAdjust:'spacingAndGlyphs'},headline,text))
  const insets=api.el('div',{class:'insets'},scene)
  const picks=Array.from({length:Math.min(2,n-1)},()=>{
    const button=api.el('button',{type:'button'},insets)
    const photo=api.el('img',{alt:'',draggable:false},button)
    return {button,photo,index:-1}
  })
  const tape=api.el('div',{class:'measure',role:'slider',tabindex:0,'aria-label':'Atelier photographs','aria-valuemin':1,'aria-valuemax':n},scene)
  const svg=s('svg',{'aria-hidden':true},tape)
  const defs=s('defs',{},svg),gloss=s('linearGradient',{id:'lustre'},defs)
  for(const [offset,color,opacity] of [[0,'#000',.24],[.14,'#fff',.25],[.38,'#fff',0],[.6,'#481c06',.29],[.86,'#fff',.13],[1,'#000',.12]])s('stop',{offset,'stop-color':color,'stop-opacity':opacity},gloss)
  const strip=s('path',{stroke:'var(--accent)',fill:'none'},svg)
  const ticks=Array.from({length:36},()=>{
    const g=s('g',{fill:'var(--paper)'},svg)
    let d=''
    for(let i=0;i<10;i++)d+='M'+(i*10)+' -50v'+(i===0?47:i===5?32:17)
    s('path',{d,stroke:'currentColor',color:'var(--paper)','stroke-width':2.2},g)
    s('path',{d:'M0 50v-16 M50 50v-10',stroke:'var(--paper)','stroke-width':2.3},g)
    const text=s('text',{x:0,y:36,'text-anchor':'middle','font-size':36,'font-weight':700,'font-family':'Archivo, sans-serif'},g)
    return {g,text}
  })
  const light=s('path',{stroke:'url(#lustre)',fill:'none'},svg)
  const edges=s('path',{stroke:'#6f3a12','stroke-opacity':.6,'stroke-width':.85,fill:'none'},svg)
  let W=1,H=1,span=1,current=0,held=null
  function ruler(position) {
    const k=position*8
    function y(x) {
      return H*(.52+.22*Math.sin(5.5*x/W-.42+position*.17)+.058*Math.cos(10*x/W+position*.29))
    }
    const line=offset=>{
      let d=''
      for(let j=-4;j<=78;j++) {
        const x=j*W/74
        d+=(j===-4?'M':'L')+x+' '+(y(x)+offset)
      }
      return d
    }
    strip.setAttribute('d',line(0));light.setAttribute('d',line(0))
    strip.setAttribute('stroke-width',span*1.14);light.setAttribute('stroke-width',span*1.14)
    edges.setAttribute('d',line(-span*.526)+line(span*.526))
    ticks.forEach(({g,text},i)=>{
      const x=span*(i-2-k+Math.floor(k)),angle=Math.atan2(y(x+1)-y(x-1),2)*180/Math.PI
      g.setAttribute('transform','translate('+[x,y(x)]+') rotate('+angle+') scale('+span*.01+')')
      text.textContent=((i+36+Math.floor(k))%150+150)%150
    })
  }
  function show(value) {
    current=value
    const base=Math.floor(value),f=value-base,a=mod(base),b=mod(base+1),active=mod(Math.round(value))
    const cut=110*f-5
    photos.forEach((img,i)=>{
      const show=i===a||i===b
      img.style.display=show?'':'none'
      img.setAttribute('aria-hidden',i!==active)
      if(!show)return
      img.style.zIndex=i===b?'1':'0'
      img.style.clipPath=i===a?'none':'polygon(0 0,'+(cut+5)+'% 0,'+(cut-5)+'% 100%,0 100%)'
      img.style.transform='scale('+(1+.056*(i===a?f:1-f))+')'
    })
    titles.forEach((l,i)=>{
      l.style.display=i===a||i===b?'':'none'
      const amount=i===a?f:f-1
      l.setAttribute('transform','translate(0 '+(-amount*81)+')')
      l.setAttribute('opacity',Math.max(0,1-Math.abs(amount)*1.39))
      l.setAttribute('aria-hidden',i!==active)
    })
    picks.forEach((pick,j)=>{
      const id=mod(active+1+j)
      if(id!==pick.index) {
        pick.index=id
        pick.button.setAttribute('aria-label',rows[id].text)
        if(rows[id].url)pick.photo.src=rows[id].url
        pick.photo.style.objectPosition=rows[id].fit
      }
      pick.button.style.transform='translateY('+((j?1:-1)*Math.sin(f*Math.PI)*9)+'%)'
    })
    tape.setAttribute('aria-valuenow',active+1);tape.setAttribute('aria-valuetext',rows[active].text)
    ruler(value)
  }
  api.resize((w,h)=>{
    W=w||1;H=(h||1)*(w<h?.2:.3)
    span=Math.max(W/30,Math.min(W/15,H*.32))
    show(current)
  })
  function go(target) {
    const start=current
    api.tween(670,t=>{
      show(start+(target-start)*(.5-.5*Math.cos(t*Math.PI)))
      if(t===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:mod(target)},bubbles:true,composed:true}))
    })
  }
  picks.forEach(({button},j)=>api.on(button,'click',()=>go(Math.round(current)+1+j)))
  api.on(tape,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    api.stop();held={x:e.clientX,start:current}
    tape.setPointerCapture(e.pointerId)
  })
  api.on(tape,'pointermove',e=>{
    if(!held||!tape.hasPointerCapture(e.pointerId))return
    const dx=e.clientX-held.x
    if(Math.abs(dx)>3)held.moved=true
    if(held.moved)show(held.start-dx/(span*8))
  })
  api.on(tape,'pointerup',()=>{if(held)go(Math.round(current)+(held.moved?0:1));held=null})
  api.on(tape,'lostpointercapture',()=>{if(held)go(Math.round(current));held=null})
  api.on(tape,'keydown',e=>{
    const i=Math.round(current)
    const key={ArrowLeft:i-1,ArrowRight:i+1,ArrowDown:i-1,ArrowUp:i+1,Home:0,End:n-1,' ':i+1,Enter:i+1}
    if(Object.hasOwn(key,e.key)){e.preventDefault();go(key[e.key])}
  })
  function seek(t) {
    const last=Math.max(1,n-1),v=t*last,a=Math.floor(v),x=Math.max(0,Math.min(1,(v-a-.12)/.74))
    show(a+x*x*(3-2*x))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
