export const meta = {
  id:'plisse-lookbook', title:'Plissé lookbook', kind:'component',
  use:'Browse a collection through a fashion house’s folded ribbon mark.',
  interaction:'Press the photograph to advance a look. Use Left and Right for either direction.',
  tags:['fashion','pleats','photography','identity'], ratio:1.55,
  defaults:{paper:'#f1e9e9',ink:'#371421',accent:'#fff9f5',font:'"Bodoni Moda", Didot, serif',
    text:'Plissé', looks:['Claret','Nocturne','Alabaster','Satin'], images:['@fashion/0','@fashion/2','@fashion/4','@fashion/5'], duration:1420}
}

export function mount(root,p,api){
  api.css(`
    .atelier{display:block;position:absolute;inset:0;width:100%;height:100%;background:none;padding:0;border:0;cursor:e-resize;touch-action:manipulation}
    .atelier:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
    .cut{font-weight:500;letter-spacing:-.075em}
    .name{font:500 15px "DM Sans",sans-serif;letter-spacing:.13em;text-transform:uppercase}
  `)
  const btn=api.el('button',{class:'atelier',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},btn)
  const defs=api.svg('defs',{},svg)
  const fold=api.svg('path',{},api.svg('clipPath',{id:'plisse-fold'},defs))
  const copy=String(p.text||'Plissé')
  const word=parent=>api.svg('text',{class:'cut','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},parent,copy)
  const ink=api.svg('g',{fill:'var(--ink)'},svg)
  const front=word(ink)
  const inside=api.svg('g',{'clip-path':'url(#plisse-fold)',fill:'var(--accent)'},svg)
  api.svg('rect',{x:0,y:0,width:'100%',height:'100%',fill:'var(--ink)'},inside)
  const photo=api.svg('image',{preserveAspectRatio:'xMidYMid slice'},inside)
  const back=word(inside)
  const device=api.svg('path',{fill:'var(--ink)'},svg)
  const name=api.svg('text',{class:'name','text-anchor':'middle',fill:'var(--ink)'},svg)
  const options=Array.isArray(p.looks)?p.looks:[]
  const count=Math.max(1,p.images.length)
  const label=i=>String(options[i]||'Look '+(i+1))
  let w=1100,h=710,base=0,dir=1,selected=-1,time=0
  function select(index){
    if(index===selected)return
    selected=index
    if(p.images.length)photo.setAttribute('href',p.images[index])
    name.textContent=label(index)
    btn.setAttribute('aria-label',copy+' — '+label(index)+'. Next look')
  }
  // Three equal strips share a sinuous cutting line, like cloth gathered at a seam.
  function pleat(x,y,width,height,bend,air){
    const sw=(width-2*air)/3
    let d=''
    for(let i=0;i<3;i++){
      const lo=x+i*(air+sw),hi=lo+sw
      d+=`M${lo+bend} ${y} H${hi+bend} C${hi+bend} ${y+height*.39} ${hi-bend} ${y+height*.61} ${hi-bend} ${y+height} H${lo-bend} C${lo-bend} ${y+height*.61} ${lo+bend} ${y+height*.39} ${lo+bend} ${y}Z`
    }
    return d
  }
  function draw(t){
    time=t
    const phone=w<h*1.03
    const s=Math.min(w/1.48,h), W=phone?w*.728:Math.min(w*.51,h*.76)
    const H=phone?Math.min(h*.76,w*1.38):Math.min(h,w*1.03)
    const mid=h*.5
    // The fold passes through a hairline at the photograph change.
    const u=t<.44?t/.44:(1-t)/.56
    const pinch=u*u*(3-2*u)
    const breeze=Math.sin(2*Math.PI*t)*dir
    const x=w*.5+W*.112*breeze,y=mid-H*.5
    const bend=W*(.149*(1-pinch)+.08*breeze)
    const width=W*(1-.996*pinch)
    fold.setAttribute('d',pleat(x-width/2,y,width,H,bend,width*(.009+.095*pinch)))
    const imageW=W*1.42*(1+.07*pinch)
    photo.setAttribute('x',w/2-imageW/2+W*.043*breeze)
    photo.setAttribute('y',y-H*.02)
    photo.setAttribute('width',imageW)
    photo.setAttribute('height',H*1.04)
    select((base+(t<.44?0:dir)+count)%count)
    const widthCap=Math.min(w*(phone?.93:.887),h*2.15)
    const size=Math.min(phone?w*.385:h*.57,widthCap/Math.max(1.6,copy.length*.386))
    const wordW=Math.min(widthCap,(size*copy.length*.465))*(1-.09*pinch)
    for(const node of [front,back]){
      node.setAttribute('x',w*.493)
      node.setAttribute('y',mid+size*.326)
      node.setAttribute('font-size',size)
      node.setAttribute('textLength',wordW)
    }
    const unit=phone?Math.min(w*.081,h*.056):s*.077
    const side=phone?w*.5:w*.109
    const sy=phone?y*.5:h*.168
    device.setAttribute('d',pleat(side-unit*.435,sy-unit*.5,unit*.87,unit,unit*(.21-.49*pinch),unit*.086))
    const tagW=phone?w*.83:w*.19
    name.setAttribute('x',phone?w*.5:w*.883)
    name.setAttribute('y',phone?h-y*.5+unit*.15:h*.85)
    name.style.fontSize=Math.min(unit*.42,tagW/(name.textContent.length*.85))+'px'
    name.setAttribute('opacity',1-pinch)
  }
  function seek(t){base=0;dir=1;draw(t)}
  function step(direction,emit){
    base=selected
    dir=direction
    const index=(base+dir+count)%count
    api.tween(p.duration,draw)
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((width,height)=>{
    if(width&&height){w=width;h=height}
    svg.setAttribute('viewBox',`0 0 ${w} ${h}`)
    draw(time)
  })
  api.on(btn,'click',()=>step(1,true))
  api.on(btn,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      step(e.key==='ArrowLeft'?-1:1,true)
    }
  })
  return {seek,play:()=>step(1,false)}
}
