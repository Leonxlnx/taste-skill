export const meta={
  id:'sumi-winder',title:'Sumi winder',kind:'component',ratio:1.55,
  tags:['woodblock','scroll','illustration','museum'],
  use:'View a run of landscape prints on a double roll with lacquered end caps and silk mounting.',
  interaction:'Wind either roller by dragging across the print. Tap the left or right half or use the arrow keys to advance.',
  defaults:{paper:'#193334',ink:'#28251f',accent:'#ded1ac',images:['@woodcut/0','@woodcut/2','@woodcut/8','@woodcut/4','@woodcut/6'],duration:1560}
}
export function mount(root,p,api){
  api.css(`
    .stand{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none;
      background:radial-gradient(ellipse at 32% 28%,#ffffff12,transparent 71%),linear-gradient(180deg,transparent 45%,#0002)}
    .stand:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
    .mount{position:absolute;left:50%;top:50%;box-shadow:1cqmin 2.4cqmin 3.2cqmin #0006,0 .3cqmin .4cqmin #0005;
      background-color:var(--accent);background-image:repeating-linear-gradient(45deg,#00000008 0 1px,transparent 1px 3px),repeating-linear-gradient(-45deg,#fff1 0 1px,transparent 1px 3px)}
    .mount:before{content:'';position:absolute;inset:5.7% 0;box-shadow:0 0 0 .11cqmin var(--ink),0 0 0 .28cqmin var(--accent),0 0 0 .37cqmin var(--ink);opacity:.69}
    .mount canvas{position:absolute;top:7%;left:0;width:100%;height:86%}
    .dowel{position:absolute;top:-.35%;bottom:-.35%;width:7.8%;transform:translateX(-50%);border-radius:8%/1.1%;background:var(--accent);
      box-shadow:1.05cqmin .42cqmin 1.15cqmin #06050687,.09cqmin 0 .22cqmin #050706ab,inset 0 0 0 .08cqmin #16110fac}
    .dowel:after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,#0f0b096e,#fff4 25%,#fff5 31%,transparent 55%,#19110940 73%,#171110b5 95%,#130e10d9)}
    .dowel canvas{left:0;width:100%;top:7.3%;height:85.4%}
    .cap{position:absolute;left:15%;bottom:99.6%;width:70%;height:6%;border-radius:14% 14% 0 0;
      background:linear-gradient(to bottom,#110f0b 0 7%,transparent 8% 15%,#f0d49689 17% 20%,#1117 22% 26%,transparent 26% 74%,#c2a167 75% 83%,#0b0706ad 86%),
        linear-gradient(to right,#110e0d,#382c25 15%,#988770 22%,#514238 30%,#272222 50%,#130e0c 84%,#33261f);
      box-shadow:.8cqmin .4cqmin .9cqmin #0004}
    .cap:last-child{top:99.6%;bottom:auto;transform:scaleY(-1)}
  `)
  const src=p.images.filter(Boolean),n=src.length,wrap=i=>(i%n+n)%n
  const holder=api.el('div',{class:'stand',role:'slider',tabindex:'0','aria-label':'Woodblock handscroll',
    'aria-valuemin':1,'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const paper=api.el('div',{class:'mount'},holder)
  const panel=api.el('canvas',{'aria-hidden':true},paper),ctx=panel.getContext('2d')
  const roll=[-1,1].map(side=>{
    const bar=api.el('div',{class:'dowel'},paper)
    bar.style.left=(side<0?'0%':'100%')
    api.el('div',{class:'cap'},bar)
    const plane=api.el('canvas',{'aria-hidden':true},bar)
    api.el('div',{class:'cap'},bar)
    return {bar,plane,c:plane.getContext('2d'),side}
  })
  let w=1,h=1,current=0,chosen=0,drag=null
  const pictures=src.map(url=>{
    const pic=api.el('img')
    api.on(pic,'load',()=>render(current))
    pic.src=url
    return pic
  })
  function render(value){
    current=value
    if(!n)return
    const base=Math.floor(value),t=value-base
    paper.style.transform=`translate(-50%,-50%) perspective(${Math.max(1,w*2.7)}px) rotateZ(${-5.3+1.9*Math.sin(t*Math.PI)}deg) rotateX(11deg) rotateY(${5.7*Math.sin(t*2*Math.PI)}deg)`
    const W=panel.width,H=panel.height
    ctx.clearRect(0,0,W,H)
    for(let i=0;i<2;i++){
      const img=pictures[wrap(base+i)]
      if(!img.naturalWidth)continue
      const x=Math.round((i-t)*W)
      // Fit the untrimmed paper to keep the original ink seals and printer's margins.
      const fit=Math.min((W*.911)/img.naturalWidth,H/img.naturalHeight)
      const a=img.naturalWidth*fit,b=img.naturalHeight*fit
      ctx.drawImage(img,x+(W-a)/2,(H-b)/2,a,b)
      if(i) {
        ctx.fillStyle='rgba(65,49,26,.17)'
        ctx.fillRect(x-1,0,1,H)
      }
    }
    for(const {bar,c,plane,side} of roll){
      const size=.077+.009*side*Math.cos(t*Math.PI*2)
      bar.style.width=size*100+'%'
      c.clearRect(0,0,plane.width,plane.height)
      // Wrap the part leaving the visible plane onto the drum, shortening it towards the silhouette.
      for(let j=0;j<plane.width;j+=2){
        const u=(j+1)/plane.width
        const part=Math.asin(Math.max(-1,Math.min(1,2*u-1)))*size*.5
        const longitude=value+(side===1?1:0)+part
        const image=pictures[wrap(Math.floor(longitude))]
        if(!image.naturalWidth)continue
        const x=longitude-Math.floor(longitude)
        const factor=1/Math.sqrt(Math.max(.02,1-(2*u-1)**2))
        const sample=image.naturalWidth*size*2/plane.width*factor
        c.drawImage(image,x*image.naturalWidth,0,sample,image.naturalHeight,j,0,2,plane.height)
      }
    }
  }
  api.resize((a,b)=>{
    w=Math.min(a*.785,b*1.11);h=w*.71
    Object.assign(paper.style,{width:w+'px',height:h+'px'})
    panel.width=Math.max(2,Math.min(1630,Math.round(w*1.75)))
    panel.height=Math.max(2,Math.round(.71*.86*panel.width))
    for(const r of roll){r.plane.width=Math.max(4,Math.round(panel.width*.08));r.plane.height=panel.height}
    render(current)
  })
  function select(q){
    const index=wrap(q)
    if(index===chosen)return
    chosen=index;holder.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function wind(to,ms){
    if(n<2)return
    const from=current
    api.tween(ms,t=>{
      render(from+(to-from)*(t*t*t*(10+t*(6*t-15))))
      if(t===1)select(to)
    })
  }
  api.on(holder,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||n<2)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,from:current,side:e.clientX<holder.getBoundingClientRect().left+holder.clientWidth/2?-1:1}
    holder.setPointerCapture(e.pointerId)
  })
  api.on(holder,'pointermove',e=>{
    if(drag?.id===e.pointerId&&!api.reduced)render(drag.from+(drag.x-e.clientX)/Math.max(w*.75,1))
  })
  function done(e){
    if(drag?.id!==e.pointerId)return
    const g=drag;drag=null
    const dx=g.x-e.clientX
    const dest=e.type!=='pointerup'?Math.round(current):Math.abs(dx)<5?Math.round(g.from)+g.side:
      Math.round(g.from+dx/Math.max(w*.75,1)+.26*Math.sign(dx))
    wind(dest,p.duration*(Math.abs(dx)<5?.72:.45))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(holder,name,done)
  api.on(holder,'keydown',e=>{
    if(n<2)return
    const k={ArrowRight:1,ArrowLeft:-1,ArrowUp:1,ArrowDown:-1,' ':1,Home:-wrap(Math.round(current)),End:n-1-wrap(Math.round(current))}[e.key]
    if(typeof k!=='number')return
    e.preventDefault();drag=null
    wind(Math.round(current)+k,p.duration*.7)
  })
  return {seek(t){drag=null;if(n>1){render(t*t*(3-2*t));if(t===0||t===1)select(t)}},
    play(){drag=null;wind(Math.round(current)+1,p.duration)}}
}
