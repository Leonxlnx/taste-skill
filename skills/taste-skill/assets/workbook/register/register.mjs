const dyes=[
  ["Coal","#262832"],["Cobalt","#1836D5"],["Poppy","#F83A10"],
  ["Citron","#F4D622"],["Blush","#FFC1B6"],["Mist","#D3E2FF"]
]
const weaves=[
  ["Plain",2,2,(x,y)=>(x+y)%2===0],
  ["Basket",4,4,(x,y)=>(x>>1&1)===(y>>1&1)],
  ["Twill",4,4,(x,y)=>(y-x&3)<2],
  ["Herringbone",8,4,(x,y)=>(y-((x&4)?9-x:x)&3)<2]
]

// One periodic length of spun yarn, sampled at different offsets for each end and pick.
const P=64, N=8*P
function yarn() {
  const thread=new Float32Array(P*N)
  let seed=73
  const noise=()=> (seed=seed*16807%2147483647)/2147483647-.5
  const sin=Math.sin
  for(let i=0;i<N;i++){
    const a=2*Math.PI*i/N
    const drift=.029*sin(2*a)+.014*sin(7*a)+.005*sin(21*a)
    for(let j=0;j<P;j++){
      const d=(j+.5)/P*2-1+drift
      const u=Math.asin(Math.max(-1,Math.min(1,d)))+.03*sin(14*a+3*d)+.014*sin(31*a-2*d)
      const phase=3*u+6*a
      const r=d+.064*sin(phase)+.029*noise()
      const fibre=u*20+a*39+sin(phase)+.32*sin(a*8+u*7)
      const fleck=.08*sin(4*fibre)+.086*sin(2.4*fibre+.4*a)
                +.061*sin(1.7*fibre+.7*a)+.048*sin(fibre-5*a)+.28*noise()
      const shape=1.025-.15*r-.48*r*r+.09*sin(phase-1.6)+.02*sin(6*u+2*a)
      thread[i*P+j]=Math.abs(r)<.957?shape*(1+fleck):0
    }
  }
  return thread
}

// Signed luminance encodes which thread is in front. Keep floats continuous.
function shade(thread,top){
  const map=new Float32Array(N*N)
  const fall=(x,prev,next)=>{
    const l=prev?0:(1-x)**3, r=next?0:x**3
    return 1-.44*l-.65*r
  }
  for(let y=0;y<N;y++){
    const j=y%P, v=(j+.5)/P, b=y/P|0
    for(let x=0;x<N;x++){
      const i=x%P, u=(i+.5)/P, a=x/P|0
      const w=thread[(y+111*a)%N*P+i], f=thread[(N-1-x+167*b+47)%N*P+j]
      const over=top(a,b)
      const warp=over?w:!f
      const value=warp
        ? w*(over?fall(v,top(a,b+7),top(a,b+1)):.45)
        : -f*(over ? .45 : fall(u,!top(a+7,b),!top(a+1,b)))
      map[y*N+x]=value
    }
  }
  return map
}

function dye(map,colors,out) {
  for(let i=0,k=0;i<map.length;i++){
    const light=map[i]
    const c=colors[light>0?0:1], l=Math.abs(light)
    const glint=Math.max(0,l-1)*90
    out[k++]=c[0]*l+glint+5
    out[k++]=c[1]*l+glint+5
    out[k++]=c[2]*l+glint+5
    out[k++]=255
  }
}

export function mount(root, options={}) {
  const {name="Heddle", palette=dyes, material="Pure wool", width=150, sett=10}=options
  if(palette.length!==6||palette.some(pair=>!/^#[0-9a-f]{6}$/i.test(pair[1])))
    throw new TypeError("Provide six named yarns with six-digit hex colours")
  const add=(parent,tag,cls="",label="")=>{
    const el=document.createElement(tag)
    el.className=cls
    el.textContent=label
    if(tag==="button") el.type="button"
    parent?.append(el)
    return el
  }
  const svg=(parent,path)=>{
    const node=tag=>document.createElementNS("http://www.w3.org/2000/svg",tag)
    const icon=node("svg"), p=node("path")
    icon.setAttribute("viewBox","0 0 24 24")
    icon.setAttribute("aria-hidden","true")
    p.setAttribute("d",path)
    icon.append(p)
    parent.prepend(icon)
  }
  const group=(parent,cls,label)=>{
    const el=add(parent,"div",cls)
    el.setAttribute("role","group")
    el.setAttribute("aria-label",label)
    return el
  }
  const app=add(root,"section")
  app.dataset.wbRegister=""
  const bar=add(app,"header"), mark=add(bar,"strong","",name)
  svg(mark,"M0 0h5v9H0zM0 11h12v5H0zM0 18h5v6H0zM7 0h5v9H7zM7 18h5v6H7zM14 0h4v6h-4zM14 8h10v5H14zM14 15h4v9h-4zM20 0h4v6h-4zM20 15h4v9h-4z")
  let weave=2, choice=[1,5], returnZoom
  const drafts=group(bar,"drafts","Weave")
  weaves.forEach(([label,,,over],i)=>{
    const button=add(drafts,"button","",label)
    let path=""
    for(let y=0;y<8;y++) for(let x=0;x<8;x++)
      if(over(x,y)) path+="M"+x*3+" "+y*3+"h3v3h-3z"
    svg(button,path)
    button.onclick=()=>{
      if(i===weave)return
      weave=i
      lights=shade(thread,over)
      refresh()
    }
  })
  const order=add(bar,"button","order","Order spec")
  order.setAttribute("aria-expanded","false")
  const stage=add(app,"div","sample")
  const glass=add(stage,"button","glass"), canvas=add(glass,"canvas")
  const footer=add(app,"footer")
  const axes=["Warp","Weft"]
  const sets=axes.map((axis,i)=>{
    const row=group(footer,"dyes",axis+" colour")
    const label=add(row,"div")
    add(label,"b","",axis+(i?" ↔":" ↕"))
    const caption=add(label,"span")
    const swatches=palette.map(([title,color],j)=>{
      const b=add(row,"button")
      b.setAttribute("aria-label",title)
      b.title=title
      b.style.setProperty("--dye",color)
      b.onclick=()=>{
        if(j===choice[i])return
        choice[i]=j
        refresh()
      }
      return b
    })
    return {swatches,caption}
  })
  const zoom=group(footer,"zoom","View")
  const out=add(zoom,"button","","Cloth")
  const track=add(zoom,"div"), slider=add(track,"input")
  slider.type="range"
  slider.min=1
  slider.max=16
  slider.step=.5
  slider.setAttribute("aria-label","Magnification")
  const value=add(track,"span")
  value.setAttribute("aria-hidden","true")
  const into=add(zoom,"button","","Thread")

  const spec=add(stage,"aside")
  spec.hidden=true
  spec.tabIndex=-1
  spec.setAttribute("aria-label","Order specification")
  add(spec,"h2","","Order spec")
  const list=add(spec,"dl")
  const line=title=>{
    add(list,"dt","",title)
    return add(list,"dd")
  }
  const rows=["Material","Width","Weave","Sett","Repeat",...axes].map(line)
  const cut=add(spec,"label","","Cut length (m)")
  const length=add(cut,"input")
  length.type="number"
  length.min=1
  length.max=50
  length.value=3
  const save=add(spec,"a","order","Save specification ↓")
  save.download="fabric-spec.txt"
  function updateSpec(){
    const [label,x,y,over]=weaves[weave]
    const details=[material,width+" cm",label,sett+" ends/cm, "+sett+" picks/cm",x+" ends × "+y+" picks",
      ...choice.map(i=>palette[i].join(" "))]
    rows.forEach((row,i)=>row.textContent=details[i])
    const text=[name+" / Order spec",...rows.map(row=>row.previousSibling.textContent+"  "+row.textContent),
                "Cut length  "+length.value+" m","","Repeat (W warp up, . weft up)"]
    for(let j=0;j<y;j++){
      let row=""
      for(let i=0;i<x;i++) row+=over(i,j)?"W":"."
      text.push(row)
    }
    save.href="data:text/plain;charset=utf-8,"+encodeURIComponent(text.join("\r\n"))
  }
  length.required=true
  length.oninput=updateSpec
  save.onclick=event=>{if(!length.reportValidity())event.preventDefault()}
  order.onclick=()=>{
    spec.hidden=!spec.hidden
    order.setAttribute("aria-expanded",String(!spec.hidden))
    order.textContent=spec.hidden?"Order spec":"Close spec"
    if(!spec.hidden){
      returnZoom=goal
      magnify(1)
      spec.focus({preventScroll:true})
    }else if(goal===1) magnify(returnZoom)
  }
  app.onkeydown=event=>{
    if(event.key==="Escape"&&!spec.hidden){
      order.click()
      order.focus()
    }
  }

  const ctx=canvas.getContext("2d",{alpha:false})
  const thread=yarn()
  let lights=shade(thread,weaves[weave][3])
  const levels=[]
  for(let size=N;size>=32;size/=2){
    const tile=add(null,"canvas")
    tile.width=tile.height=size
    levels.push(tile.getContext("2d"))
  }
  const pixels=levels[0].createImageData(N,N)
  let scale=app.clientWidth<700?6:11, goal=scale, frame=0, density=1
  function refresh(){
    const press=(button,i)=>button.setAttribute("aria-pressed",String(i))
    Array.from(drafts.children).forEach((b,i)=>press(b,i===weave))
    const rgb=sets.map(({swatches,caption},i)=>{
      const [title,color]=palette[choice[i]]
      caption.textContent=title
      swatches.forEach((b,j)=>press(b,j===choice[i]))
      return color.slice(1).match(/../g).map(c=>parseInt(c,16))
    })
    dye(lights,rgb,pixels.data)
    levels.forEach((layer,i)=>{
      if(i) layer.drawImage(levels[i-1].canvas,0,0,N>>i,N>>i)
      else layer.putImageData(pixels,0,0)
      layer.pattern=ctx.createPattern(layer.canvas,"repeat")
    })
    updateSpec()
    paint()
  }
  function paint(){
    const {width:w,height:h}=canvas
    // A tile spans eight threads at four CSS pixels per thread at 1×.
    const period=scale*32*density
    const layer=levels.find(l=>l.canvas.width<=period*1.5)||levels.at(-1)
    const s=period/layer.canvas.width
    ctx.setTransform(s,0,0,s,w/2,h/2)
    ctx.fillStyle=layer.pattern
    ctx.fillRect(-w/s/2-1,-h/s/2-1,w/s+2,h/s+2)
    slider.value=scale
    value.textContent=slider.value+"×"
    slider.setAttribute("aria-valuetext",value.textContent)
    track.style.setProperty("--position",(scale-1)/15)
    glass.style.cursor=goal>4?"zoom-out":"zoom-in"
    glass.setAttribute("aria-label",(goal>4?"Show cloth":"Inspect threads")+" · "+weaves[weave][0]+", "+
      choice.map((j,i)=>palette[j][0]+" "+axes[i].toLowerCase()).join(", "))
  }
  function resize(){
    const {width:w,height:h}=glass.getBoundingClientRect()
    density=Math.min(devicePixelRatio,2,Math.sqrt(4e6/Math.max(1,w*h)))
    canvas.width=Math.round(w*density)
    canvas.height=Math.round(h*density)
    paint()
  }
  const motion=matchMedia("(prefers-reduced-motion: reduce)")
  function magnify(target,instant=false){
    cancelAnimationFrame(frame)
    goal=target
    if(instant||motion.matches||goal===scale){
      scale=goal
      paint()
      return
    }
    const start=performance.now(), from=scale, ratio=goal/from
    const duration=300+120*Math.abs(Math.log2(ratio))
    function tick(now){
      const t=Math.max(0,Math.min(1,(now-start)/duration))
      scale=t===1?goal:from*ratio**(t*t*(3-2*t))
      paint()
      if(t<1) frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  const settle=()=>magnify(goal,true)
  motion.addEventListener("change",settle)
  out.onclick=()=>magnify(1)
  into.onclick=()=>magnify(16)
  slider.oninput=()=>magnify(slider.valueAsNumber,true)
  glass.onclick=()=>magnify(goal>4?1:16)
  refresh()
  resize()
  const observer=new ResizeObserver(resize)
  observer.observe(glass)
  window.addEventListener("resize",resize)
  return ()=>{
    observer.disconnect()
    window.removeEventListener("resize",resize)
    motion.removeEventListener("change",settle)
    cancelAnimationFrame(frame)
    app.remove()
  }
}
