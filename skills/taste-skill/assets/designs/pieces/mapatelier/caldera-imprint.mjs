export const meta = {
  id:'caldera-imprint',title:'Caldera imprint',kind:'component',ratio:1.52,
  tags:['relief','island','cartography','geology','rotation'],
  use:'Rotate an illustrated volcanic island to locate an approach. Bearings run clockwise from north. Position each flag from the lake at radius 0 to the coast at 1.',
  interaction:'Turn the landform horizontally. Tap a flag to bring it to the near shore or use the arrow keys to visit each place.',
  defaults:{
    paper:'#e7f2f1',ink:'#123a37',accent:'#d43c1c',land:'#92ad74',rock:'#e6c690',water:'#74bcbf',
    font:'Newsreader, Georgia, serif',duration:6800,initial:1,
    points:[
      {name:'Western Steps',caption:'Basalt terraces descending to the sea',bearing:297,radius:.73},
      {name:'Tern Inlet',caption:'A deep channel between the lava tongues',bearing:11,radius:.95},
      {name:'The Saddle',caption:'The low pass into the old crater',bearing:84,radius:.47},
      {name:'Glass Lake',caption:'A narrow strand of obsidian at the water’s edge',bearing:154,radius:.18},
      {name:'Shrike Head',caption:'A grassy point at the south end of the rim',bearing:216,radius:.68}
    ]
  }
}
const tau=2*Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const turn=x=>Math.atan2(Math.sin(x),Math.cos(x))
const sin=Math.sin,cos=Math.cos
// A single irregular annulus with a low breach and ridges that branch towards the shore.
function relief(a,t){
  const inner=.204+.048*cos(3*a+.3)+.011*sin(9*a)
  const edge=.86+.072*cos(3*a)+.07*sin(5*a+.1)+.035*sin(11*a)+.024*sin(17*a)+.013*sin(33*a)
  const r=inner+t*(edge-inner)
  const backbone=.34+.042*sin(4*a)+.027*cos(8*a+.2)
  const summit=.5+.103*sin(2*a+.2)+.066*cos(5*a-1)+.065*sin(7*a+.9)+.025*sin(13*a)
  const valley=.34+.66*(1-Math.exp(-11*(1-cos(a-1.42))))
  const flank=t<backbone?Math.pow(t/backbone,.83):Math.pow((1-t)/(1-backbone),1.39)
  const gullies=.033*sin(23*a+5*t)+.019*sin(39*a-4*t)+.015*cos(65*a+7*t)
  const height=Math.max(.006,summit*valley*flank+gullies*sin(Math.PI*t)+.022*t*t)
  return [r*sin(a),-r*cos(a),height]
}
export function mount(root,p,api){
  const places=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,12)
  const stops=places.map((v,i)=>{
    const a=Number.isFinite(+v?.bearing)?+v.bearing*tau/360:i*tau/places.length
    return {a,pos:relief(a,clamp(Number.isFinite(+v?.radius)?+v.radius:.79,0,1)),v}
  })
  api.css(`
  .model{position:absolute;inset:0;outline-offset:-5px;user-select:none;cursor:grab;touch-action:pan-y pinch-zoom}
  .model:active{cursor:grabbing}.model:focus-visible{outline:2px solid var(--accent)}
  canvas{position:absolute;width:100%;height:100%;inset:0}
  .legend{position:absolute;left:4%;right:4%;top:5%;text-align:center;pointer-events:none}
  .legend strong,.legend span{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;line-height:1.1}
  .legend strong{font-weight:400;font-size:min(7cqw,10cqh);letter-spacing:-.062em;padding:.1em 0 0}
  .legend span{font:500 min(1.63cqw,2.7cqh)/1.3 'DM Sans',Arial,sans-serif;letter-spacing:-.025em}
  @container(max-aspect-ratio:1/1){.legend{top:8%}.legend strong{font-size:min(11cqw,9cqh)}.legend span{font-size:min(3.65cqw,3cqh);white-space:normal;text-wrap:balance;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}}
  `)
  const stage=api.el('div',{class:'model',role:'slider',tabindex:0,'aria-label':'Island landmarks','aria-valuemin':1,'aria-valuemax':places.length},root)
  const canvas=api.el('canvas',{'aria-hidden':true},stage)
  const ctx=canvas.getContext('2d')
  const label=api.el('div',{class:'legend','aria-hidden':true},stage)
  const title=api.el('strong',{},label),caption=api.el('span',{},label)
  // Resolve the supplied CSS colors once. The model shades the same terrain consistently as it turns.
  canvas.width=1;canvas.height=1
  function rgb(col){
    ctx.fillStyle=col;ctx.fillRect(0,0,1,1)
    return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3)
  }
  const dark=rgb(p.ink),light=rgb(p.paper),rock=rgb(p.rock),grass=rgb(p.land)
  function mix(a,b,x){return a.map((v,i)=>Math.round(v+(b[i]-v)*clamp(x,0,1)))}
  const vertices=[],faces=[],coast=[],lake=[]
  const n=104,m=14
  const idx=(i,j)=>(i%n)*(m+1)+j
  for(let i=0;i<n;i++){
    for(let j=0;j<=m;j++) vertices.push(relief(tau*i/n,j/m))
    coast.push(vertices[idx(i,m)]);lake.push(vertices[idx(i,0)])
  }
  const transformed=vertices.map(()=>[0,0,0])
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const ids=[idx(i,j),idx(i+1,j),idx(i+1,j+1),idx(i,j+1)]
    const [a,b,c,d]=ids.map(k=>vertices[k])
    const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2]
    const vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2]
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
    const scale=(nz<0?-1:1)/Math.max(.00001,Math.hypot(nx,ny,nz))
    nx*=scale;ny*=scale;nz*=scale
    const shade=-.55*nx-.36*ny+.62*nz
    const h=(a[2]+b[2]+c[2]+d[2])*.25
    const albedo=j===0||j===m-1?mix(rock,light,.3):mix(grass,rock,Math.max((h-.245)*4,1.3-2*nz))
    const color=shade<.35?mix(albedo,dark,(.35-shade)*.79):mix(albedo,light,(shade-.35)*.96)
    faces.push({id:i*m+j,corners:ids.map(k=>transformed[k]),color:'rgb('+color.join(',')+')',z:0,stripe:j%3===0})
  }
  let w=1,h=1,R=1,fall=.4,base=0,flagMin=15
  let selected=-1,announced=clamp(Math.round(Number(p.initial)||0),0,stops.length-1)
  let theta=Math.PI-stops[announced].a
  const flags=stops.map(()=>[0,0])
  function draw(angle){
    theta=angle
    const ca=cos(angle),sa=sin(angle)
    function project(pos,out=[]){
      const x=pos[0]*ca-pos[1]*sa,y=pos[0]*sa+pos[1]*ca
      out[0]=x*R+w*.5;out[1]=base+R*(y*fall-pos[2]);out[2]=y+pos[2]*fall
      return out
    }
    function ring(points,scale,fill,stroke,thickness){
      ctx.beginPath()
      for(let i=0;i<points.length;i++){
        const a=points[i],v=project([a[0]*scale,a[1]*scale,0])
        if(!i)ctx.moveTo(v[0],v[1]);else ctx.lineTo(v[0],v[1])
      }
      ctx.closePath()
      if(fill){ctx.fillStyle=fill;ctx.fill()}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=thickness;ctx.stroke()}
    }
    ctx.clearRect(0,0,w,h)
    let winner=0
    stops.forEach(({a},i)=>{if(Math.abs(turn(a+angle-Math.PI))<Math.abs(turn(stops[winner].a+angle-Math.PI)))winner=i})
    if(winner!==selected){
      selected=winner
      title.textContent=stops[winner].v?.name??'';caption.textContent=stops[winner].v?.caption??''
      stage.setAttribute('aria-valuenow',winner+1)
      stage.setAttribute('aria-valuetext',title.textContent+' — '+caption.textContent)
    }
    // A foreshortened compass follows the actual bearing of the island.
    ctx.save()
    ctx.translate(w*.5,base);ctx.scale(1,fall);ctx.rotate(theta)
    ctx.lineWidth=Math.max(.65,R*.002);ctx.strokeStyle=p.ink
    ctx.globalAlpha=.48
    ctx.beginPath();ctx.arc(0,0,1.117*R,0,tau);ctx.stroke()
    ctx.beginPath()
    for(let i=0;i<144;i++){
      const a=i/144*tau,r=i%12===0?1.18:i%3===0?1.154:1.135
      ctx.moveTo(sin(a)*1.117*R,cos(a)*1.117*R);ctx.lineTo(sin(a)*r*R,cos(a)*r*R)
    }
    ctx.stroke();ctx.restore()
    const north=project([0,-1.23,0])
    ctx.font='600 '+Math.max(9,R*.044)+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillStyle=p.ink;ctx.fillText('N',north[0],north[1])
    ctx.globalAlpha=.24
    ring(coast,1.07,p.water,null,0)
    ctx.globalAlpha=.74
    ring(coast,1.035,p.water,p.paper,1.6)
    ctx.globalAlpha=1
    ring(coast,1,p.ink,p.paper,1.3)
    ring(lake,1.01,p.water,p.paper,1.1)
    ctx.globalAlpha=.53
    ring(lake,.86,null,p.paper,.9)
    ctx.globalAlpha=1
    for(let i=0;i<vertices.length;i++)project(vertices[i],transformed[i])
    for(const f of faces){
      const [a,b,c,d]=f.corners
      f.z=a[2]+b[2]+c[2]+d[2]
    }
    faces.sort((a,b)=>a.z-b.z||a.id-b.id)
    ctx.lineJoin='round'
    for(const f of faces){
      const [a,b,c,d]=f.corners
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath()
      ctx.fillStyle=ctx.strokeStyle=f.color;ctx.fill();ctx.lineWidth=.85;ctx.stroke()
      if(f.stripe){
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])
        ctx.strokeStyle=p.ink;ctx.globalAlpha=.23;ctx.lineWidth=.7;ctx.stroke();ctx.globalAlpha=1
      }
    }
    const size=Math.max(flagMin,R*.058)
    for(let j=1;j<=stops.length;j++){
      const i=(selected+j)%stops.length
      const [x,y]=project(stops[i].pos)
      const active=i===selected,flag=active?size*1.52:size
      const peak=y-flag*2.15
      flags[i]=[x+flag*.44,peak+flag*.29]
      ctx.strokeStyle=p.paper;ctx.lineWidth=4
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,peak);ctx.stroke()
      ctx.lineWidth=1.6;ctx.strokeStyle=p.ink;ctx.stroke()
      ctx.fillStyle=active?p.accent:p.ink
      ctx.beginPath();ctx.arc(x,y,active?flag*.13:flag*.1,0,tau);ctx.fill()
      ctx.beginPath();ctx.moveTo(x,peak);ctx.lineTo(x+flag*1.23,peak+flag*.36);ctx.lineTo(x,peak+flag*.71);ctx.closePath()
      ctx.lineWidth=2;ctx.strokeStyle=p.paper;ctx.stroke();ctx.fill()
    }
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const s=clamp(1500/w,1,2)
    canvas.width=Math.round(w*s);canvas.height=Math.round(h*s);ctx.setTransform(s,0,0,s,0,0)
    // Reserve both caption lines in portrait. Fit one envelope for the entire
    // rotation so even the highest ridge and the flag tips clear the type.
    const top=w<=h
      ? h*.11+1.2*Math.min(w*.11,h*.09)+2.6*Math.min(w*.0365,h*.03)
      : h*.085+1.2*Math.min(w*.07,h*.1)+1.3*Math.min(w*.0163,h*.027)
    const room=h*.947-top
    fall=clamp(h/w*.57,.32,.71)
    const rise=([x,y,z])=>Math.hypot(x,y)*fall+z
    const depth=1.23*fall+.03
    const ridge=Math.max(depth,...vertices.map(rise))
    const landmark=Math.max(...stops.map(stop=>rise(stop.pos)))
    flagMin=Math.min(15,h*.035)
    const pole=1.52*2.15
    R=Math.min(w*.387,h*.584,room/(ridge+depth),
      room/(landmark+pole*.058+depth),(room-pole*flagMin)/(landmark+depth))
    const above=Math.max(ridge*R,landmark*R+pole*Math.max(flagMin,R*.058))
    base=top+(room+above-depth*R)*.5
    draw(theta)
  })
  function announce(i){
    if(i===announced)return
    announced=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function visit(index){
    const i=(index+stops.length)%stops.length
    const a=theta,delta=turn(Math.PI-stops[i].a-a)
    api.tween(Math.min(p.duration,270+Math.abs(delta)*205),t=>draw(a+delta*(.5-.5*cos(Math.PI*t))))
    announce(i)
  }
  let held=null
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();held={id:e.pointerId,x:e.clientX,from:theta,moved:false}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(held?.id!==e.pointerId)return
    const dx=e.clientX-held.x
    if(Math.abs(dx)>4)held.moved=true
    if(held.moved)draw(held.from-dx/R*1.46)
  })
  api.on(stage,'pointerup',e=>{
    if(held?.id!==e.pointerId)return
    if(held.moved)visit(selected)
    else {
      const b=stage.getBoundingClientRect()
      const distances=flags.map(([x,y])=>Math.hypot(x-e.clientX+b.left,y-e.clientY+b.top))
      visit(distances.indexOf(Math.min(...distances)))
    }
    held=null
  })
  api.on(stage,'lostpointercapture',()=>{if(held){held=null;visit(selected)}})
  api.on(stage,'keydown',e=>{
    const jump={ArrowLeft:announced-1,ArrowRight:announced+1,Home:0,End:stops.length-1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();visit(jump[e.key])}
  })
  function seek(t){draw(Math.PI-stops[0].a-tau*(.5-.5*cos(Math.PI*t)));announce(selected)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
