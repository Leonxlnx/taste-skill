export const meta={
  id:'membrane-field',title:'Membrane field',kind:'component',ratio:1.55,
  tags:['tensile','canopy','parametric','architecture','mesh'],
  use:'Pull on the two masts of a tensioned fabric roof and see how the saddle between them changes.',
  interaction:'Drag the rings up or down. Tap the fabric to raise the nearest mast, or Tab between the two masts and use arrow keys.',
  defaults:{paper:'#171359',ink:'#08062d',accent:'#c3ff8b',cloth:'#ccc6fc',duration:5100}
}

export function mount(root,p,api){
  api.css(`
    .tent,.tent canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
    .tent{touch-action:pan-y;cursor:crosshair;user-select:none}
    .pin{position:absolute;cursor:ns-resize;touch-action:none;width:max(32px,6cqmin);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;display:grid;place-items:center}
    .pin::after{content:'';width:max(11px,2cqmin);height:max(11px,2cqmin);border-radius:50%;border:2px solid var(--accent);box-shadow:0 0 0 1px var(--ink), inset 0 0 0 1px var(--ink)}
    .pin:hover::after,.pin:focus-visible::after{background:var(--accent)}
    .pin:focus-visible{outline:2px solid var(--accent);outline-offset:0}
  `)
  const {paper,ink,accent,cloth}=p
  const scene=api.el('div',{class:'tent'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},scene)
  const c=canvas.getContext('2d')
  const masts=[{i:8,j:22,h:264},{i:30,j:8,h:346}]
  const rings=masts.map((_,i)=>api.el('div',{class:'pin',role:'slider',tabindex:'0','aria-label':(i?'East':'West')+' mast height','aria-valuemin':'120','aria-valuemax':'380'},scene))
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
  const U=38,V=30,step=V+1,ix=(i,j)=>i*step+j
  const cos=Math.cos,pi=Math.PI
  // The two harmonic basis functions solve the fixed-edge membrane once.
  // Linear superposition then lets either mast move without a relaxation lag.
  const grid=[]
  for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
    const u=i/U,v=j/V,bend=Math.sin(u*pi)*Math.sin(v*pi)
    const x=(u-.5)*(1-.18*Math.sin(v*pi))*555
    const y=(v-.5)*(1-.18*Math.sin(u*pi))*410
    const edge=(1-Math.abs(2*u-1)*Math.abs(2*v-1))
    const z=24+55*edge+35*(u+v-2*u*v)+22*bend
    grid.push({x,y,z,phi:[0,0],fixed:i===0||i===U||j===0||j===V})
  }
  masts.forEach(({i,j},k)=>{
    const g=grid[ix(i,j)]
    g.fixed=true;g.phi[k]=1
  })
  for(let pass=0;pass<70;pass++){
    for(let i=1;i<U;i++)for(let j=1;j<V;j++){
      const n=ix(i,j),v=grid[n]
      if(v.fixed)continue
      for(let k=0;k<2;k++){
        const average=(grid[n-step].phi[k]+grid[n+step].phi[k]+grid[n-1].phi[k]+grid[n+1].phi[k])/4
        v.phi[k]+=1.69*(average-v.phi[k])
      }
    }
  }
  const cells=[]
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){
    const a=ix(i,j)
    cells.push({i,j,vertices:[grid[a],grid[a+step],grid[a+step+1],grid[a+1]]})
  }
  const poles=masts.map(m=>grid[ix(m.i,m.j)])
  const corners=[grid[0],grid[ix(U,0)],grid[ix(U,V)],grid[V]]
  const limits=[120,380]
  let w=0,h=0,scale=1,cx=0,cy=0,drag=null
  function trace(points,fill,line,width=1,opacity=1){
    c.globalAlpha=opacity;c.beginPath();c.moveTo(...points[0])
    for(let i=1;i<points.length;i++)c.lineTo(...points[i])
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
    c.globalAlpha=1
  }
  function dot(q,r,fill){c.beginPath();c.arc(...q,r,0,2*pi);c.fillStyle=fill;c.fill()}
  function draw(){
    if(!w||!h)return
    const narrow=w/h<1.17
    const tilt=narrow?.64:.44
    const groundDepth=365*tilt+13
    scale=Math.min(w/810,h/(414+groundDepth))
    cx=w/2;cy=h/2+scale*(414-groundDepth)/2
    const project=(x,y,z)=>[x*.832-y*.554,(x*.554+y*.832)*tilt-z]
    const s=canvas.width/w
    c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,w,h)
    c.translate(cx,cy);c.scale(scale,scale);c.lineJoin='round'
    for(const v of grid){
      v.Z=v.z+v.phi[0]*(masts[0].h-poles[0].z)+v.phi[1]*(masts[1].h-poles[1].z)
      v.xy=project(v.x,v.y,v.Z)
      v.ground=project(v.x,v.y,0)
      v.shadow=project(v.x+v.Z*.32,v.y+v.Z*.15,0)
    }
    const edge=[]
    for(let i=0;i<=U;i++)edge.push(grid[ix(i,0)])
    for(let j=1;j<=V;j++)edge.push(grid[ix(U,j)])
    for(let i=U-1;i>=0;i--)edge.push(grid[ix(i,V)])
    for(let j=V-1;j>=0;j--)edge.push(grid[ix(0,j)])
    trace(edge.map(v=>v.shadow),ink,null,0,.7)
    c.setLineDash([3,5])
    trace([...corners,corners[0]].map(v=>v.ground),null,cloth,.75,.73)
    for(const v of poles)trace([v.ground,project(v.x,260,0)],null,cloth,.8,.42)
    c.setLineDash([])
    for(const v of [...corners,...poles]){
      trace([v.ground,v.xy],null,ink,5)
      trace([v.ground,v.xy],null,accent,1.3)
      dot(v.ground,3.8,accent);dot(v.ground,2,ink)
    }
    for(const v of corners){
      const anchor=project(v.x*1.12,v.y*1.12,0)
      trace([anchor,v.xy],null,cloth,1.5)
      dot(anchor,4,accent)
    }
    // Back-to-front patches preserve the overfolds around both eyes.
    for(const cell of cells){
      const [a,b,,d]=cell.vertices
      const u=b.Z-a.Z,v=d.Z-a.Z
      const light=(.65+u*.047-v*.022)/Math.hypot(1,u/15,v/14)
      cell.light=clamp(.27+.77*light,.08,1)
      cell.depth=a.x*.554+a.y*.832+a.Z*tilt
    }
    cells.sort((a,b)=>a.depth-b.depth)
    for(const {vertices,light,i,j} of cells){
      const q=vertices.map(v=>v.xy)
      trace(q,paper,paper,1.2)
      trace(q,cloth,cloth,.55,light)
      trace([q[1],q[0],q[3]],null,ink,.68,.84)
      if(i%5===0)trace([q[0],q[3]],null,ink,1.25)
      if(j%5===0)trace([q[0],q[1]],null,ink,1.25)
      if(i===U-1)trace([q[1],q[2]],null,cloth,2)
      if(j===V-1)trace([q[2],q[3]],null,cloth,2)
    }
    for(const v of corners)dot(v.xy,3.5,accent)
    poles.forEach((g,i)=>{
      const [x,y]=g.xy, pos=[x,y-14],ring=rings[i]
      trace([pos,g.xy],null,ink,5.5);trace([pos,g.xy],null,accent,1.4)
      dot(g.xy,4,ink);dot(g.xy,2.3,accent)
      ring.style.left=cx+x*scale+'px';ring.style.top=cy+(y-14)*scale+'px'
      ring.setAttribute('aria-valuenow',Math.round(masts[i].h))
    })
  }
  api.resize((W,H)=>{
    w=W;h=H
    const factor=Math.min(2,1750/Math.max(1,w,h))
    canvas.width=Math.ceil(w*factor);canvas.height=Math.ceil(h*factor)
    draw()
  })
  function tension(i,value){
    const from=masts[i].h,to=clamp(value,...limits)
    api.tween(315,t=>{masts[i].h=from+(to-from)*(1-(1-t)**3);draw()})
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||drag||!scale)return
    api.stop()
    const b=scene.getBoundingClientRect()
    const x=((e.clientX-b.left)*w/b.width-cx)/scale
    const y=((e.clientY-b.top)*h/b.height-cy)/scale
    const i=e.target===rings[1]?1:e.target===rings[0]?0:Math.abs(poles[0].xy[0]-x)<Math.abs(poles[1].xy[0]-x)?0:1
    if(e.target!==rings[i]){tension(i,poles[i].ground[1]-y-14);return}
    drag={i,h:masts[i].h,id:e.pointerId,y:e.clientY}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    masts[drag.i].h=clamp(drag.h+(drag.y-e.clientY)/scale,...limits);draw()
  })
  api.on(scene,'lostpointercapture',()=>{drag=null})
  rings.forEach((node,i)=>api.on(node,'keydown',e=>{
    const from=masts[i].h
    const v={ArrowUp:from+16,ArrowDown:from-16,ArrowLeft:from-16,ArrowRight:from+16,Home:limits[0],End:limits[1]}[e.key]
    if(typeof v!=='number')return
    e.preventDefault();api.stop();masts[i].h=clamp(v,...limits);draw()
  }))
  function seek(t){
    masts[0].h=252+116*cos((1.54*t-.55)*pi)
    masts[1].h=264+106*cos((1.93*t+.07)*pi)
    draw()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
