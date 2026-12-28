export const meta={
  id:'habitat-ternary',title:'Habitat ternary',kind:'component',ratio:1.26,
  tags:['ternary diagram','composition','photography','percentages'],
  use:'Allocate a field photography brief among three subjects. Each area is its exact share of the whole.',
  interaction:'Move the junction within the triangle to rebalance the three areas. Arrow keys move the junction and Enter restores the starting mix.',
  defaults:{paper:'#f3f1fa',ink:'#202029',accent:'#fafda2',font:'Manrope, sans-serif',images:['@coast/4','@garden/7','@garden/0'],labels:['Water','Leaves','Flowers'],weights:[41,27,32],duration:3100}
}

export function mount(root,p,api){
  api.css('.mix,.mix svg{position:absolute;inset:0;width:100%;height:100%}.mix{user-select:none;touch-action:pan-y}.mix svg{cursor:crosshair}.mix text{fill:var(--ink);font-weight:500;letter-spacing:-.043em;font-variant-numeric:tabular-nums}.mix-pin{position:absolute;transform:translate(-50%,-50%);width:max(32px,8cqmin);height:max(32px,8cqmin);border:0;padding:0;cursor:grab;background:transparent;touch-action:none;display:grid;place-items:center;border-radius:100%}.mix-pin::before{content:"";width:3.75cqmin;height:3.75cqmin;background:var(--accent);border-radius:100%;box-shadow:0 0 0 max(1px,.24cqmin) var(--ink)}.mix-pin:active{cursor:grabbing}.mix-pin:focus-visible{outline:2px solid var(--ink);background:var(--paper)}')
  const labels=meta.defaults.labels.map((v,i)=>String(p.labels?.[i]??v))
  const raw=[0,1,2].map(i=>Math.max(0,Number(p.weights?.[i])||0))
  const total=raw.reduce((a,b)=>a+b,0)
  const original=raw.map(x=>total?x/total:1/3)
  const stage=api.el('div',{class:'mix',role:'group','aria-label':'Three-way photographic allocation'},root)
  const svg=api.svg('svg',{'aria-hidden':true,'text-anchor':'middle'},stage)
  const defs=api.svg('defs',{},svg)
  const paper=api.svg('g',{},svg)
  const seams=api.svg('path',{fill:'none',stroke:'var(--paper)'},svg)
  const pin=api.el('button',{class:'mix-pin',type:'button','aria-keyshortcuts':'ArrowDown ArrowUp ArrowLeft ArrowRight Enter'},stage)
  const parts=labels.map((label,i)=>{
    const id='habitat-area-'+i
    const clip=api.svg('clipPath',{id},defs)
    const wedge=api.svg('polygon',{},clip)
    const content=api.svg('g',{'clip-path':'url(#'+id+')'},paper)
    api.svg('rect',{width:'100%',height:'100%',fill:'var(--ink)',opacity:[.91,.56,.27][i]},content)
    const url=p.images?.length?p.images[i%p.images.length]:null
    const img=url&&api.svg('image',{href:url,preserveAspectRatio:'xMidYMid slice'},content)
    const line=api.svg('text',{'dominant-baseline':'central'},svg)
    api.svg('tspan',{},line,label)
    const value=api.svg('tspan',{'font-weight':750,dx:'.38em'},line)
    return {wedge,img,line,value}
  })
  let vertices=[],w=1,h=1,weights=original,center=[0,0]
  const clamp=k=>Math.min(1,Math.max(0,k))
  // Convert the barycentric areas to integers by largest remainders so the
  // three visible percentages always sum to 100, including at a vertex.
  function percentages(v){
    const ints=v.map(x=>Math.floor(100*x))
    const order=[0,1,2].sort((a,b)=>(100*v[b]-ints[b])-(100*v[a]-ints[a]))
    const remainder=100-ints[0]-ints[1]-ints[2]
    for(let i=0;i<remainder;i++)ints[order[i]]++
    return ints
  }
  let reading=''
  function draw(v){
    weights=v
    center=[0,1].map(dim=>vertices.reduce((sum,pt,i)=>sum+pt[dim]*weights[i],0))
    const percent=percentages(weights)
    parts.forEach(({wedge,value},i)=>{
      const a=vertices[(i+1)%3],b=vertices[(i+2)%3]
      wedge.setAttribute('points',[a,b,center].join(' '))
      value.textContent=percent[i]+'%'
    })
    seams.setAttribute('d',vertices.map(pt=>'M'+pt+'L'+center).join(''))
    pin.style.left=center[0]+'px'
    pin.style.top=center[1]+'px'
    const report=labels.map((label,i)=>label+' '+percent[i]+' percent').join(', ')
    if(report!==reading){
      reading=report
      pin.setAttribute('aria-label',report+'. Arrows change the mix, Enter restores it.')
      root.dispatchEvent(new CustomEvent('mix-change',{bubbles:true,composed:true,detail:{percent,labels:labels.slice()}}))
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const W=Math.min(w,2.1*h),H=Math.min(h,1.65*w),s=Math.min(W,H)
    const x=(w-W)*.5+s*.075,y=(h-H)*.5+s*.064
    vertices=[[w/2,y],[x,h-y-s*.058],[w-x,h-y-s*.058]]
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    seams.setAttribute('stroke-width',Math.max(1,s*.0031))
    parts.forEach(({img,line},i)=>{
      if(img){
        img.setAttribute('x',x)
        img.setAttribute('y',y)
        img.setAttribute('width',w-2*x)
        img.setAttribute('height',vertices[1][1]-y)
      }
      const a=vertices[i?(i+2)%3:1],b=vertices[i?(i+1)%3:2]
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      const len=Math.hypot(b[1]-a[1],b[0]-a[0])
      const offset=s*(i?-.055:.055)
      const cx=(a[0]+b[0])*.5-Math.sin(angle)*offset
      const cy=(a[1]+b[1])*.5+Math.cos(angle)*offset
      line.setAttribute('transform','translate('+cx+' '+cy+') rotate('+(angle*180/Math.PI)+')')
      line.setAttribute('font-size',Math.min(s*.047,len*.66/(.71*labels[i].length+3.45)))
    })
    draw(weights)
  })
  function project(x,y){
    const [top,left,right]=vertices
    const a=clamp((left[1]-y)/(left[1]-top[1]))
    const c=Math.min(1-a,Math.max(0,(x-left[0])/(right[0]-left[0])-a*.5))
    return [a,1-a-c,c]
  }
  function animate(to){
    const from=weights
    api.tween(515,t=>{
      const k=.5-.5*Math.cos(Math.PI*t)
      draw(to.map((v,i)=>from[i]*(1-k)+k*v))
    })
  }
  let held=null,dx=0,dy=0
  function at(e){
    const b=stage.getBoundingClientRect()
    return [e.clientX-b.left-dx,e.clientY-b.top-dy]
  }
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    held=e.pointerId
    api.stop()
    dx=dy=0
    const [x,y]=at(e)
    if(e.target===pin){
      pin.setPointerCapture(held)
      dx=x-center[0];dy=y-center[1]
    }else{
      stage.setPointerCapture(held)
      animate(project(x,y))
    }
  })
  api.on(stage,'pointermove',e=>{if(e.pointerId===held){api.stop();draw(project(...at(e)))}})
  api.on(stage,'lostpointercapture',()=>{held=null})
  api.on(pin,'click',e=>{if(e.detail===0)animate(original)})
  api.on(pin,'keydown',e=>{
    const d=e.shiftKey?.05:.01
    const x=(vertices[2][0]-vertices[1][0])*d,y=(vertices[1][1]-vertices[0][1])*d
    const delta={ArrowDown:[0,y],ArrowUp:[0,-y],ArrowLeft:[-x,0],ArrowRight:[x,0]}[e.key]
    if(delta){e.preventDefault();api.stop();draw(project(center[0]+delta[0],center[1]+delta[1]))}
  })
  function seek(t){
    const k=.5-.5*Math.cos(t*Math.PI)
    const a=[.12,.13,.75],b=[.17,.77,.06]
    draw(original.map((v,i)=>a[i]*(1-k)**2+b[i]*2*k*(1-k)+v*k*k))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
