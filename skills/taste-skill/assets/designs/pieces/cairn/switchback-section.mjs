export const meta={
  id:'switchback-section',title:'Switchback section',kind:'component',ratio:1.55,
  tags:['geometry','trail','slope','switchbacks','illustration'],
  use:'Compare path length and average uphill grade on a uniform slope. Enter rise, horizontal run and traverse width in metres. The diagram exaggerates relief and assumes sharp turns.',
  interaction:'Drag the slope sideways or use the arrow keys to add and remove bends. The two arrow controls change the route one bend at a time.',
  defaults:{font:'Barlow Condensed, Impact, sans-serif',paper:'#211d37',ink:'#d9cff6',accent:'#eaff72',rise:180,run:625,width:230,bends:4,
    labels:['Bends','Path length','Average grade'],duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .plot{position:absolute;inset:0;display:grid;grid-template-columns:66% 34%;align-items:center}
    .slope{width:100%;height:100%;cursor:ew-resize;touch-action:pan-y;min-width:0;min-height:0}
    .slope:focus-visible{outline-offset:-6px}
    .legend{display:grid;justify-items:center;gap:6.4cqh;padding-right:6cqw}
    .axis{width:100%;text-align:center;min-width:0}
    .axis:first-child{color:var(--accent)}
    .row{display:flex;align-items:baseline;justify-content:center;line-height:.96;font-size:min(9.3cqw,14cqh);font-variant-numeric:tabular-nums;font-weight:500;letter-spacing:-.035em}
    .row small{font-size:.51em;margin-left:.11em}
    .term{font:500 min(2.4cqw,3.8cqh) Manrope,sans-serif;display:block;margin-top:1.4cqh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    button{display:grid;place-items:center;align-self:stretch;width:33%;border:0;background:none;color:inherit;padding:0;cursor:pointer}
    button:disabled{opacity:.32;cursor:default}
    button:hover{color:var(--ink)}
    button svg{width:58%;height:auto}
    @container(aspect-ratio < 11/10){
      .plot{grid-template-columns:100%;grid-template-rows:73% 27%}
      .legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2%;padding:0 3% 3%}
      .row{font-size:min(11.9cqw,14cqh)}
      .term{font-size:min(3.2cqw,3.5cqh)}
    }
  `)
  const pane=api.el('div',{class:'plot'},root)
  const scene=api.el('canvas',{class:'slope',role:'slider','aria-label':'Number of trail bends','aria-valuemin':0,'aria-valuemax':9,tabindex:0},pane)
  const legend=api.el('div',{class:'legend'},pane)
  const controls=[]
  const values=['','m','%'].map((unit,i)=>{
    const col=api.el('div',{class:'axis'},legend)
    const row=api.el('div',{class:'row'},col)
    const number=api.el('span',{},row)
    if(unit)api.el('small',{},row,unit)
    else for(const delta of [-1,1]){
      const btn=api.el('button',{type:'button','aria-label':delta<0?'Remove a bend':'Add a bend'},row)
      const icon=api.svg('svg',{viewBox:'0 0 42 46','aria-hidden':true},btn)
      api.svg('path',{d:delta<0?'M30 4L11 23L30 42':'M11 4L30 23L11 42',fill:'none',stroke:'currentColor','stroke-width':3.7},icon)
      if(delta<0)row.prepend(btn)
      controls.push(btn)
      api.on(btn,'click',()=>go(target+delta))
    }
    api.el('span',{class:'term'},col,p.labels?.[i]||meta.defaults.labels[i])
    return number
  })
  const lohi=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0))
  const count=n=>Math.round(lohi(n,0,9))
  const initial=count(p.bends)
  const [rise,run,width]=[lohi(p.rise,0,5000),lohi(p.run,1,10000),lohi(p.width,1,5000)]
  const scratch=api.el('canvas'),s=scratch.getContext('2d'),c=scene.getContext('2d')
  let number=initial,target=initial,w=0,h=0,drag=null,zoom=1,tx=0,ty=0
  // Local coordinates across the incline and along its fall line. Uneven margins
  // sit entirely outside the central walking surface.
  const project=(u,v)=>[247+380*u-131*v,155-100*u+344*v]
  function paint(){
    scratch.width=w;scratch.height=h
    s.translate(tx,ty);s.scale(zoom,zoom)
    let seed=68491
    const noise=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
    function stroke(points,ink,weight,opacity=1,fill){
      s.beginPath()
      for(const [x,y] of points)s.lineTo(x,y)
      s.globalAlpha=opacity
      if(fill){s.fillStyle=fill;s.fill()}
      if(weight){s.lineWidth=weight;s.strokeStyle=ink;s.stroke()}
      s.globalAlpha=1
    }
    const edge=(u,v)=>{
      const fall=Math.min(1,Math.max(0,(Math.abs(u-.5)-.285)*5))
      const [x,y]=project(u,v)
      return [x+fall*(7*Math.sin(29*v)+4*Math.cos(88*v)),y-fall*(23+17*Math.sin(16*v-5*u)+9*Math.cos(45*v+u*8)+4*Math.cos(138*v-4*u))]
    }
    const line=(start,end,n)=>Array.from({length:n+1},(_,i)=>edge(start[0]+(end[0]-start[0])*i/n,start[1]+(end[1]-start[1])*i/n))
    const rim=line([0,0],[0,1],90).concat(line([0,1],[1,1],84))
    for(let i=0;i<rim.length-1;i++){
      const [x,y]=rim[i],[a,b]=rim[i+1]
      const lower=q=>530-q*.262
      stroke([[x,y],[a,b],[a,lower(a)],[x,lower(x)]],p.ink,.65,.14+.33*noise(),p.ink)
    }
    for(let j=1;j<=21;j++){
      const q=j/21
      stroke(rim.map(([x,y])=>[x,y+(530-x*.262-y)*q+.9*Math.sin(x*.15+j*.3)]),p.paper,1.1,.82)
    }
    const border=rim.concat(line([1,1],[1,0],90),line([1,0],[0,0],80))
    stroke(border,p.ink,1,1,p.paper)
    stroke(border,p.ink,0,.65,p.ink)
    for(let j=0;j<90;j++){
      const v=j/89,band=[]
      for(let i=0;i<=72;i++){
        const [x,y]=edge(i/72,v)
        const k=Math.pow(Math.abs(i/36-1),3)
        band.push([x,y+k*(4*noise()-2)])
      }
      stroke(band,p.paper,j%10?1.1:2,.72)
    }
    for(let j=0;j<112;j++){
      const u=j/111
      stroke(line([u,0],[u,1],72),p.paper,.9,.13+.38*Math.abs(2*u-1))
    }
    for(let i=0;i<165;i++){
      const u=i%2?.02+noise()*.135:.845+noise()*.135,v=.05+noise()*.92
      const [x,y]=edge(u,v),r=2.1+noise()**2*9
      stroke([[x-r*.72,y],[x-r*.06,y-1.6*r],[x+r*.82,y-r*.21],[x,y+r*.24]],p.paper,.7,.95,p.paper)
      stroke([[x-r*.72,y],[x-r*.06,y-1.6*r],[x-r*.18,y-.15*r]],null,0,.9,p.ink)
    }
  }
  const route=n=>{
    const corners=[[0,0]]
    for(let j=0;j<n;j++)corners.push([j%2?-.5:.5,(j+.5)/n])
    corners.push([0,1])
    return corners
  }
  function at(path,t){
    const j=Math.max(1,path.findIndex(a=>a[1]>=t))
    const a=path[j-1],b=path[j]
    return a[0]+(b[0]-a[0])*(t-a[1])/(b[1]-a[1])
  }
  function render(value){
    number=lohi(value,0,9)
    const k=Math.floor(number),f=number-k
    const before=route(k),after=route(Math.ceil(number))
    const times=Array.from(new Set([...before,...after].map(a=>a[1]))).sort((a,b)=>a-b)
    const points=times.map(t=>[at(before,t)*(1-f)+at(after,t)*f,t])
    let ground=0,distance=0
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],v=b[1]-a[1]
      const horizontal=Math.hypot((b[0]-a[0])*width,v*run)
      ground+=horizontal;distance+=Math.hypot(horizontal,v*rise)
    }
    values[0].textContent=count(number)
    values[1].textContent=Math.round(distance)
    values[2].textContent=(100*rise/ground).toFixed(1)
    scene.setAttribute('aria-valuenow',count(number))
    controls[0].disabled=target===0;controls[1].disabled=target===9
    if(!w||!h)return
    c.resetTransform();c.clearRect(0,0,w,h);c.drawImage(scratch,0,0)
    c.translate(tx,ty);c.scale(zoom,zoom)
    const path=points.map(([u,v])=>project(.5+u*.58,.97-.92*v))
    c.lineJoin=c.lineCap='round'
    c.beginPath()
    for(const [x,y] of path)c.lineTo(x,y)
    c.strokeStyle=p.paper;c.lineWidth=13;c.stroke()
    c.strokeStyle=p.accent;c.lineWidth=7.8;c.stroke()
    for(let i=0;i<2;i++){
      const [x,y]=i?path.at(-1):path[0]
      c.fillStyle=p.accent;c.strokeStyle=p.paper;c.lineWidth=3.5
      if(i){
        c.beginPath();c.moveTo(x,y);c.lineTo(x,y-48);c.stroke()
        c.beginPath();c.moveTo(x,y-48);c.lineTo(x+36,y-52);c.lineTo(x,y-28);c.closePath();c.stroke();c.fill()
      }else{
        c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.stroke();c.fill()
      }
    }
  }
  function go(index){
    target=count(index)
    const from=number,to=target
    api.tween(p.duration*.21,t=>render(from+(to-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(scene,'keydown',e=>{
    const next={ArrowLeft:target-1,ArrowDown:target-1,ArrowRight:target+1,ArrowUp:target+1,Home:0,End:9}[e.key]
    if(next==null)return
    e.preventDefault();go(next)
  })
  api.on(scene,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();scene.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,from:number}
  })
  api.on(scene,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const value=drag.from+(e.clientX-drag.x)*12/(scene.clientWidth||1)
    target=count(value)
    render(value)
  })
  api.on(scene,'lostpointercapture',()=>{if(drag){drag=null;go(target)}})
  api.resize(()=>{
    const a=scene.clientWidth,b=scene.clientHeight,scale=Math.min(2,1800/Math.max(1,a,b))
    w=scene.width=Math.round(a*scale);h=scene.height=Math.round(b*scale)
    zoom=Math.min(w/602,h/573)
    tx=w*.5-367*zoom;ty=h*.5-264*zoom
    if(w&&h)paint()
    render(number)
  })
  function seek(t){
    const value=t<.42?initial+(.5-.5*Math.cos(t/.42*Math.PI))*(1-initial):1+6*(.5-.5*Math.cos((t-.42)/.58*Math.PI))
    target=count(value);render(value)
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
