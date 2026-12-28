export const meta = {
  id:'sky-behind-stone',title:'Sky behind stone',kind:'component',
  tags:['horizon','photography','parallax','chapters'],
  use:'Open a landscape essay with type that disappears behind the actual skyline.',
  interaction:'Choose a place, swipe across the sky, or use the arrow keys.',
  ratio:1.72,
  defaults:{paper:'#a9bfcc',ink:'#142e37',accent:'#fff9e8',font:'Instrument Serif, Georgia, serif',
    images:['@coast/1','@coast/0','@alpine/9'],titles:['Outcrop','Breakers','Divide'],
    places:['The island','Open sea','High country'],duration:2500}
}

export function mount(root,p,api) {
  api.css(`
    .sky{position:absolute;inset:0;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;background:var(--paper)}
    .sky:active{cursor:grabbing}
    .land,.gate{position:absolute;inset:0;overflow:hidden;pointer-events:none}
    .land{background:var(--paper)}
    .land img{display:block;position:absolute;object-fit:cover}
    .name{display:block;position:absolute;left:50%;font-weight:400;line-height:1;letter-spacing:-.05em;white-space:nowrap;transform-origin:50% 77%;text-align:center}
    .sky:after{content:'';position:absolute;inset:62% 0 0;background:linear-gradient(transparent,rgba(5,15,20,.62));pointer-events:none}
    .anchors{display:flex;position:absolute;z-index:2;bottom:5%;left:5%;width:90%;justify-content:center;gap:4cqw;color:var(--accent)}
    button{position:relative;cursor:pointer;border:none;background:none;max-width:29%;padding:0 0 .25em;min-height:min(42px,11cqh);font-family:'DM Sans',system-ui,sans-serif;font-size:clamp(10px,min(2.5cqw,3.8cqh),22px);font-weight:500;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-shadow:0 1px 5px #0007}
    button:after{content:'';position:absolute;left:0;right:0;height:1px;bottom:10%;background:currentColor;transform:scaleX(0);transition:transform .28s}
    button[aria-pressed=true]:after,button:hover:after{transform:scaleX(1)}
    @container (max-aspect-ratio:1/1){.anchors{gap:6cqw}button{font-size:clamp(10px,3.6cqw,26px)}}
  `)
  const {el,on}=api,sky=el('div',{class:'sky'},root)
  const nav=el('div',{class:'anchors',role:'group','aria-label':'Landscape chapters'},sky)
  const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>x*x*(3-2*x)
  let w=1,h=1,pos=0,index=0,grab,rx=0,ry=0

  // Find the first sustained fall in sky luminance at each longitude.
  // The paths stay in image coordinates through every change of aspect ratio.
  function trace(img,i){
    const sample=el('canvas',{width:480,height:300})
    const ctx=sample.getContext('2d')
    const line=[]
    try {
      ctx.drawImage(img,0,0,480,300)
      const data=ctx.getImageData(0,0,480,300).data
      const luma=(x,y)=>{const k=(y*480+x)*4;return .25*data[k]+.6*data[k+1]+.15*data[k+2]}
      for(let x=0;x<480;x++){
        let y=60
        const threshold=[141,102,108][i]
        while(y<224 && (luma(x,y)>threshold || luma(x,y+1)>threshold+8)) y++
        line.push(y)
      }
    }catch{ return {path:'inset(65% 0 0)',level:.45} }
    const contour=line.map((v,k)=>{
      const s=line.slice(Math.max(0,k-1),k+2).sort((a,b)=>a-b)
      return s[Math.floor(s.length/2)]
    })
    const center=contour.slice(166,315).sort((a,b)=>a-b)
    const level=Math.max(.31,Math.min(.62,center[8]/300))
    let path='polygon(0 100%,'
    for(let k=0;k<480;k++) path+=(100*k/479).toFixed(2)+'% '+(contour[k]/3).toFixed(2)+'%,'
    return {path:path+'100% 100%)',level}
  }
  const views=meta.defaults.titles.map((word,i)=>{
    const title=String(p.titles?.[i]||word)
    const gate=el('div',{class:'gate','aria-hidden':'true'},sky)
    const land=el('div',{class:'land'},gate)
    const src=p.images?.[i%p.images.length]||null
    const back=el('img',{src,alt:'',draggable:false},land)
    const name=el('span',{class:'name'},land,title)
    const front=el('img',{src,alt:'',draggable:false},land)
    front.style.clipPath='inset(65% 0 0)'
    const button=el('button',{type:'button','aria-label':title+' — '+(p.places?.[i]||meta.defaults.places[i])},nav,p.places?.[i]||meta.defaults.places[i])
    on(button,'click',()=>go(i))
    const view={gate,land,back,front,name,button,level:[.39,.41,.54][i],ar:1.53}
    function loaded(){
      if(!back.naturalWidth)return
      const cut=trace(back,i)
      front.style.clipPath=cut.path
      view.level=cut.level
      view.ar=back.naturalWidth/back.naturalHeight
      size(view);paint(pos)
    }
    on(back,'load',loaded)
    if(back.complete&&back.naturalWidth)queueMicrotask(()=>{if(!api.signal.aborted)loaded()})
    return view
  })
  function size(v){
    const W=Math.max(w*1.1,h*v.ar*1.1),H=W/v.ar
    const target=Math.min(.52,Math.max(.35,v.level))
    const top=Math.max(h-H+1,Math.min(-1,h*target-H*v.level))
    for(const node of [v.front,v.back])Object.assign(node.style,{left:(w-W)/2+'px',top:top+'px',width:W+'px',height:H+'px'})
    const em=Math.min(.267*w,.42*h,1.58*w/Math.max(1,v.name.textContent.length))
    v.name.style.fontSize=em+'px'
    v.name.style.top=top+v.level*H+em*.09+'px'
    v.squeeze=Math.min(1,w*.89/Math.max(1,v.name.offsetWidth))
  }
  function paint(value){
    pos=value
    views.forEach((v,i)=>{
      const q=clamp(value-i+1),d=i-value
      v.gate.style.visibility=Math.abs(d)>=1?'hidden':'visible'
      if(Math.abs(d)>=1)return
      // Thin, feathered front of sea mist travels sideways across the land.
      const edge=124*q-12
      v.gate.style.maskImage=q>=1?'none':'linear-gradient(102deg,#000 '+(edge-12)+'%,transparent '+(edge+12)+'%)'
      v.land.style.transform='scale('+(1+.055*Math.abs(d))+')'
      const move='translate('+(rx*w*.016)+'px,'+(ry*h*.018)+'px)'
      v.back.style.transform=v.front.style.transform=move
      v.name.style.transform='translate(-50%,-79%) translate('+((d*.28-rx*.028)*w)+'px,'+((ry*-.025+Math.sin(d*2.7)*.11)*h)+'px) scaleX('+v.squeeze+')'
      v.name.style.opacity=clamp(1.35-Math.abs(d)*1.48)
      v.name.style.filter='blur('+(Math.abs(d)**2*w*.009)+'px)'
    })
    const near=Math.round(pos)
    views.forEach((v,i)=>v.button.setAttribute('aria-pressed',String(i===near)))
  }
  api.resize((width,height)=>{w=width||1;h=height||1;views.forEach(size);paint(pos)})
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted){views.forEach(size);paint(pos)}})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function go(i,focus=false){
    const a=pos
    if(focus)views[i].button.focus({preventScroll:true})
    commit(i)
    api.tween(p.duration*(.24+.14*Math.abs(a-i)),t=>paint(a+(i-a)*smooth(t)))
  }
  on(sky,'keydown',e=>{
    const i=({ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();go(i,true)}
  })
  on(sky,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||nav.contains(e.target))return
    api.stop();grab={id:e.pointerId,x:e.clientX,a:pos};sky.setPointerCapture(e.pointerId)
  })
  on(sky,'pointermove',e=>{
    if(grab?.id===e.pointerId)paint(2*clamp((grab.a+(grab.x-e.clientX)/(.57*w))/2))
    else if(!grab&&!api.reduced&&e.pointerType==='mouse'){
      const rect=sky.getBoundingClientRect()
      rx=(e.clientX-rect.left)/w-.5;ry=(e.clientY-rect.top)/h-.5;paint(pos)
    }
  })
  function release(e){
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    const i=e.type==='pointercancel'?index:Math.abs(dx)<5?(index+1)%3:Math.round(Math.max(0,Math.min(2,pos+Math.sign(dx)*.29)))
    grab=null;go(i)
  }
  on(sky,'pointerup',release);on(sky,'pointercancel',release)
  function seek(t){rx=ry=0;paint(2*smooth(t));index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{rx=ry=0;paint(2*smooth(t));commit(Math.round(pos))})}
  return {seek,play}
}
