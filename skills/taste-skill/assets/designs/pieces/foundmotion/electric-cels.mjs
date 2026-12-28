export const meta={
  id:'electric-cels',title:'Electric cels',kind:'component',ratio:1.55,
  tags:['rotoscope','contours','music video','portrait'],
  use:'Trace three levels of light in a photograph and pull their outlines away from the original in separate animation cels.',
  interaction:'Pull the drawn lines away from the portrait. Release to register them in sequence. Arrow keys move the cels and Space inks them back into place.',
  defaults:{images:['@fashion/4'],paper:'#120f15',ink:'#ffedcc',accent:'#ceff00',duration:2670}
}
export function mount(root,p,api){
  api.css(`
    .negative,.cels{position:absolute;inset:0;width:100%;height:100%;display:block}
    .negative{object-fit:cover;object-position:50% 27%;filter:grayscale(1) contrast(1.12) brightness(.84);pointer-events:none}
    .cels{cursor:grab;touch-action:pan-y}
    .cels:active{cursor:grabbing}
    .cels:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
  `)
  const src=api.el('img',{class:'negative',draggable:false,alt:''},root)
  const sheet=api.el('canvas',{class:'cels',role:'group',tabindex:'0','aria-label':'Rotoscope. Arrow keys separate the light levels. Space registers them.'},root)
  const c=sheet.getContext('2d')
  const clamp=(n,m=1)=>Math.max(-m,Math.min(m,n))
  const levels=[54,124,186]
  let W=1,H=1,paths=[],x=.103,y=-.038,lag=.24
  // Each crossed lattice edge has one index, even where it belongs to two neighboring squares.
  function trace(values,w,h,level){
    const joins=new Map(),vertices=new Map()
    function connect(a,b){
      if(!joins.has(a))joins.set(a,[])
      if(!joins.has(b))joins.set(b,[])
      joins.get(a).push(b);joins.get(b).push(a)
    }
    for(let i=0;i<values.length-w;i++){
      if(i%w===w-1)continue
      const hits=[]
      for(const id of [2*i,2*i+3,2*(i+w),2*i+1]){
        const a=id>>1,axis=id%2,b=a+(axis?w:1)
        if((values[a]>=level)===(values[b]>=level))continue
        const u=(level-values[a])/(values[b]-values[a])
        vertices.set(id,[(a%w+.5+(axis?0:u))*W/w,(Math.floor(a/w)+.5+(axis?u:0))*H/h])
        hits.push(id)
      }
      if(hits.length>=2)connect(hits[0],hits[1])
      if(hits.length===4)connect(hits[2],hits[3])
    }
    const visited=new Set(),out=[]
    for(const degree of [1,2])for(const [id,neighbors] of joins){
      if(neighbors.length!==degree||visited.has(id))continue
      let at=id,points=[]
      while(at!=null&&!visited.has(at)){
        visited.add(at)
        points.push(vertices.get(at))
        at=joins.get(at).find(k=>!visited.has(k))
      }
      if(points.length<26)continue
      const path=new Path2D()
      path.moveTo(...points[0])
      for(let j=1;j<points.length-1;j++){
        const a=points[j],b=points[j+1]
        path.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)
      }
      path.lineTo(...points[points.length-1])
      if(degree===2)path.closePath()
      out.push({path,n:points.length})
    }
    return out.sort((a,b)=>b.n-a.n).slice(0,14)
  }
  function analyze(){
    if(!src.naturalWidth)return
    const sample=api.el('canvas'),s=sample.getContext('2d',{willReadFrequently:true})
    const d=285/Math.max(W,H)
    const w=sample.width=Math.max(2,Math.round(W*d)),h=sample.height=Math.max(2,Math.round(H*d))
    const z=Math.max(w/src.naturalWidth,h/src.naturalHeight)
    const a=src.naturalWidth*z,b=src.naturalHeight*z
    s.drawImage(src,(w-a)*.5,(h-b)*.27,a,b)
    try{
      const data=s.getImageData(0,0,w,h).data
      const v=new Uint8Array(w*h)
      for(let i=0;i<v.length;i++)v[i]=.21*data[4*i]+.72*data[4*i+1]+.07*data[4*i+2]
      paths=levels.map(l=>trace(v,w,h,l))
    }catch{paths=[]}
    render()
  }
  function render(){
    c.clearRect(0,0,W,H)
    const u=Math.min(W,H)
    paths.forEach((list,k)=>{
      c.save()
      const m=[1.25,.78,.28][k]
      c.translate((x*m+lag*(k-1)*.025)*u,(y*m-lag*k*.013)*u)
      c.lineCap='round';c.lineJoin='round'
      c.strokeStyle=k===2?p.ink:p.accent
      c.lineWidth=Math.max(1,u*[.0021,.0046,.0023][k])
      c.globalAlpha=k===0 ? .73 : .96
      list.forEach(({path,n},j)=>{
        if(k===0||j>2){
          c.setLineDash([u*.14,u*.024,u*.009,u*.013])
          c.lineDashOffset=(lag*1.1+n*.01)*u
        }else c.setLineDash([])
        c.stroke(path)
      })
      c.restore()
    })
  }
  function set(a,b,q=0){x=clamp(a,.49);y=clamp(b,.46);lag=q;render()}
  function seek(t){
    const theta=Math.PI*t
    set(.028+.217*Math.sin(2*theta+.51)*Math.sin(theta),-.132*Math.sin(3*theta-.21)*Math.sin(theta),Math.sin(2*theta))
  }
  function register(){
    const a=x,b=y,q=lag
    api.tween(770,t=>{
      const k=(1-t)**3*(1-2.2*t)
      set(a*k,b*k,q*k+.84*Math.sin(Math.PI*t))
    })
  }
  let grab
  api.on(sheet,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop()
    const r=sheet.getBoundingClientRect()
    grab={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,b:y,d:Math.min(r.width,r.height)}
    sheet.setPointerCapture(e.pointerId)
  })
  api.on(sheet,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=(e.clientX-grab.x)/grab.d,dy=(e.clientY-grab.y)/grab.d
    set(grab.a+dx,grab.b+dy,dx-dy)
  })
  api.on(sheet,'lostpointercapture',e=>{
    if(e.pointerId!==grab?.id)return
    grab=null;register()
  })
  api.on(sheet,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' ')register()
    else set(x+.038*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.038*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
  })
  api.resize((w,h)=>{
    const d=Math.min(1.72,1710/Math.max(1,w,h))
    W=sheet.width=Math.max(1,Math.round(w*d));H=sheet.height=Math.max(1,Math.round(h*d))
    analyze()
  })
  api.on(src,'load',analyze)
  if(p.images?.length)src.src=p.images[0]
  return {seek,play:()=>api.tween(p.duration,seek)}
}
