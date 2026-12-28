export const meta={
  id:'traversa-stalls',title:'Sightlines at the Goods Hall',kind:'layout',brand:'Traversa',role:'chooser',ratio:1.55,
  parts:['velvet-sightline'],tags:['architecture','auditorium','perspective','plan','comparison'],
  use:'Compare the angle between the two corners of a proposed stage from different places in the stalls.',
  interaction:'Choose a seat on the drawing or move with the arrow keys. Keep its outline and choose another seat to compare the two views.',
  defaults:{brandName:'Traversa',paper:'#181617',ink:'#d9a681',accent:'#f2f495',font:'Newsreader, Georgia, serif',
    title:'Goods Hall',rows:11,duration:5400}
}

// Polar coordinates use the same drawing units as the three banks on the plan.
function makeBanks(n){
  const rad=Math.PI/180
  return Array.from({length:n},(_,i)=>{
    const r=178+26*i+(i>=Math.floor(n*.54)?28:0)
    const row=[]
    for(const [a,b] of [[-68,-24],[-20,20],[24,68]]){
      const count=Math.floor((b-a)*rad*r/22)
      for(let j=0;j<count;j++){
        const t=(a+(j+.5)*(b-a)/count)*rad
        const x=r*Math.sin(t),z=r*Math.cos(t)
        const angle=Math.atan2(196*Math.abs(z-88),x*x+(z-88)**2-98**2)/rad
        row.push({x,z,t,angle,row:i,name:'ABCDEFGHJKLMNPQ'[i]+(row.length+1)})
      }
    }
    return row
  })
}

// Project the architecture from the selected chair. The two front corners of the
// platform are also the endpoints of the wedge on the plan.
function auditorium(canvas,p,banks){
  const c=canvas.getContext('2d')
  const night=p.paper, timber=p.ink, light=p.accent
  const W=900,H=568
  function camera(seat){
    const x=seat.x,z=seat.z,d=Math.hypot(x,z-68),fx=-x/d,fz=(68-z)/d
    const eye=42+seat.row*2.35
    return (u,y,v)=>{
      const dx=u-x,dz=v-z
      // A fixed angular scale keeps the outlines directly comparable. Even
      // the front aisle seats see both markers inside the drawing.
      const depth=Math.max(.001,dx*fx+dz*fz)
      return [W/2+316*Math.atan2(-fz*dx+fx*dz,depth),333+316*Math.atan2(eye-y,Math.hypot(dx,dz))]
    }
  }
  function path(points,fill,stroke,width=1,opacity=1){
    c.globalAlpha=opacity
    c.beginPath()
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i]
      if(i)c.lineTo(x,y)
      else c.moveTo(x,y)
    }
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
    c.globalAlpha=1
  }
  function vertical(a,b,color){
    const g=c.createLinearGradient(0,a,0,b)
    color.forEach((v,i)=>g.addColorStop(i/(color.length-1),v))
    return g
  }
  return (seat,held)=>{
    const at=camera(seat)
    const size=Math.max(1,Math.min(1700,Math.round(canvas.clientWidth*1.72)))
    if(canvas.width!==size){canvas.width=size;canvas.height=Math.round(size*H/W)}
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    c.fillStyle=night;c.fillRect(0,0,W,H)
    const surface=vertical(30,H,['#342624','#79503a',night])
    const wall=vertical(0,H,['#312626','#4d3128','#251e1c'])
    // Sample long edges so the perspective follows the sweep of the eye.
    function project(coords,cam=at,loop=false){
      const xy=[cam(...coords[0])]
      for(let i=1;i<coords.length+Number(loop);i++){
        const [x,y,z]=coords[i-1],[u,v,w]=coords[i%coords.length]
        const count=Math.max(1,Math.ceil(Math.hypot(u-x,w-z)/12))
        for(let j=1;j<=count;j++){
          const t=j/count
          xy.push(cam(x+t*(u-x),y+t*(v-y),z+t*(w-z)))
        }
      }
      return xy
    }
    const line=(a,b,color=timber,w=1,o=.65)=>path(project([a,b]),null,color,w,o)
    const plane=(coords,fill,edge,width,alpha)=>path(project(coords,at,true),fill,edge,width,alpha)
    const floor=[[-193,0,-34],[193,0,-34],[193,0,98],[-193,0,98]]
    plane(floor,surface,timber,1,.65)
    const vault=(x,z,r,base=72)=>{
      const points=[at(x-r,0,z)]
      for(let n=0;n<=28;n++){
        const phi=n*Math.PI/28
        points.push(at(x-r*Math.cos(phi),base+r*Math.sin(phi),z))
      }
      points.push(at(x+r,0,z))
      return points
    }
    // A fan of shallow brick arches recedes behind a timber platform.
    plane([[-188,0,-34],[-188,184,-34],[188,184,-34],[188,0,-34]],wall,timber,1,.92)
    for(let i=-2;i<=2;i++){
      const x=i*73
      for(const r of [35,32,28])path(vault(x,-32,r),r===28?night:null,timber,1.3,.67)
      for(let j=-4;j<=4;j++){
        const offset=j*5.7
        const edge=72+Math.sqrt(26*26-offset*offset)
        line([x+offset,17,-31],[x+offset,edge,-31],timber,1,.38)
      }
      for(const y of [15,18,70,72])line([x-27,y,-31],[x+27,y,-31],timber,1.15,.42)
    }
    for(let j=0;j<20;j++){
      const y=114+j*3.6
      line([-182,y,-33],[182,y,-33],timber,j%4?1:1.7,j%4?.2:.48)
    }
    for(const side of [-1,1]){
      const x=side*126
      plane([[x,0,-34],[x,169,-34],[x,169,87],[x,0,87]],wall,timber,1.15,.89)
      for(let v=-30;v<=82;v+=5)line([x,0,v],[x,165,v],timber,v%10?.6:1.4,.48)
      for(const y of [8,97,102,148])line([x,y,-34],[x,y,87],timber,1.8,.63)
    }
    for(let v=-28;v<88;v+=26){
      for(const y of [134,149])line([-126,y,v],[126,y,v],timber,1.5,.76)
      for(let j=-6;j<6;j++){
        const x=j*21
        line([x,j%2?134:149,v],[x+21,j%2?149:134,v],timber,1,.6)
      }
    }
    plane([[-98,7,-28],[98,7,-28],[98,7,88],[-98,7,88]],surface,timber,1.25)
    for(let n=-16;n<=16;n++)line([n*6,7,-28],[n*6,7,88],timber,.9,.42)
    for(let n=0;n<3;n++)line([-98,n*2,88],[98,n*2,88],timber,1,.63)
    // Music stands and chairs give the platform a human scale.
    for(const [x,z] of [[-39,15],[0,9],[39,15],[-22,43],[22,43]]){
      plane([[x-8,20,z],[x+8,20,z],[x+8,35,z],[x-8,35,z]],night,timber,1.4)
      for(const side of [-1,1])line([x+side*7,20,z],[x+side*8,7,z+5],timber,1.4)
      line([x,7,z+9],[x,38,z+9],timber,1.55)
      plane([[x-8,37,z+9],[x+8,37,z+9],[x+8,46,z+7],[x-8,46,z+7]],night,timber,1.05)
    }
    // The backs of the seats below the viewer turn with the rake of the stalls.
    for(let r=0;r<seat.row;r++)for(const back of banks[r]){
      if(Math.abs(back.t-seat.t)>1.1)continue
      const {x,z,t}=back,dx=9.6*Math.cos(t),dz=-9.6*Math.sin(t),y=27+2.35*r
      const pts=[at(x-dx,y-14,z-dz),at(x-dx,y,z-dz),at(x,y+1,z),at(x+dx,y,z+dz),at(x+dx,y-14,z+dz)]
      if(pts[2][1]>H+40)continue
      path(pts,night,timber,1,.62)
    }
    c.fillStyle=vertical(H*.81,H,['#00000000',night]);c.fillRect(0,H*.81,W,H*.2)
    const opening=cam=>project([[-98,7,88],[-98,117,88],[98,117,88],[98,7,88]],cam,true)
    path(opening(at),null,light,2.1,.95)
    for(const x of [-98,98]){
      const [a,b]=at(x,7,88)
      c.beginPath();c.arc(a,b,4,0,Math.PI*2);c.fillStyle=light;c.fill()
    }
    if(held&&held!==seat){
      c.setLineDash([6,7]);path(opening(camera(held)),null,light,2,.77);c.setLineDash([])
    }
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .audience{position:absolute;inset:0 auto 0 1.6%;width:41%}
    .sight{position:absolute;inset:0 0 0 43.5%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4.7cqh}
    .stage{display:block;width:94%;height:auto;max-height:62cqh;aspect-ratio:900/568}
    .legend{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:3.1cqw;width:85%}
    .measure{color:var(--accent);font:400 min(10cqw,14.4cqh)/.94 var(--font);letter-spacing:-.07em;font-variant-numeric:lining-nums;margin:0;padding-top:.12em}
    .readout{font:500 min(1.6cqw,2.6cqh)/1.26 'DM Sans',Arial,sans-serif;letter-spacing:-.035em;margin:0;max-width:28ch;text-wrap:pretty;overflow-wrap:anywhere}
    button{min-height:40px;padding:.56em 0;display:inline-flex;align-items:center;gap:.45em;font:500 min(1.31cqw,2.28cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;border:none;background:none;cursor:pointer;color:var(--accent);text-decoration:underline;text-underline-offset:.2em}
    button:hover{color:var(--ink)}
    button svg{width:1.05em;flex:none}
    @container(max-aspect-ratio:1.18){
      .audience{width:47%;left:0}
      .sight{left:47%}
      .legend{width:88%;column-gap:2.1cqw}
      .readout{font-size:2cqw}button{font-size:1.7cqw}
    }
    @container(max-aspect-ratio:.96){
      .audience{inset:auto 0 2%;height:39%;width:100%}
      .sight{inset:3% 0 auto;height:56%;gap:min(2.1cqh,4cqw)}
      .stage{width:min(99cqw,65cqh);max-height:38cqh}
      .legend{width:min(86cqw,64cqh);column-gap:5cqw}
      .measure{font-size:min(19cqw,10cqh)}
      .readout{font-size:min(4cqw,2.5cqh)}button{font-size:min(3.65cqw,2.3cqh);min-height:38px}
    }
    @container(max-aspect-ratio:.58){
      .sight{inset:2% 0 auto;height:53%}
      .audience{bottom:4%;height:40%}
    }
  `)
  const room=api.el('section',{'aria-label':brandName+' · '+p.title+' sightlines'},root)
  const host=api.el('div',{class:'audience'},room)
  const scene=api.el('div',{class:'sight'},room)
  const canvas=api.el('canvas',{class:'stage',role:'img',width:900,height:568},scene)
  const legend=api.el('div',{class:'legend'},scene)
  const measure=api.el('div',{class:'measure','aria-hidden':true},legend)
  const choice=api.el('div',{},legend)
  const text=api.el('p',{class:'readout','aria-live':'polite'},choice)
  const hold=api.el('button',{type:'button'},choice)
  const icon=api.svg('svg',{viewBox:'0 0 20 20',stroke:'currentColor','stroke-width':1.4,fill:'none','aria-hidden':true},hold)
  api.svg('path',{d:'M3 3H14V14H3ZM7 17H17V7'},icon)
  const label=api.el('span',{},hold)
  const banks=makeBanks(Math.max(7,Math.min(15,Math.round(+p.rows)||11)))
  const pick=(u,v)=>{
    const row=banks[Math.round((banks.length-1)*u)]
    return row[Math.round((row.length-1)*v)]
  }
  const draw=auditorium(canvas,p,banks)
  let current=pick(.68,.68),saved=null,manual=false
  function display(seat){
    current=seat
    const angle=Math.round(seat.angle)+'°'
    draw(seat,saved)
    measure.textContent=angle
    text.textContent='Stage width from '+seat.name+(saved&&saved!==seat?'. The dashed outline is '+saved.name+' at '+Math.round(saved.angle)+'°.':'.')
    text.setAttribute('aria-label',angle+'. '+text.textContent)
    canvas.setAttribute('aria-label','A perspective drawing from '+seat.name+'. The stage spans '+angle+'.')
    label.textContent=saved?'Clear '+saved.name:'Keep '+seat.name+' for comparison'
  }
  api.on(hold,'click',()=>{api.stop();saved=saved?null:current;display(current)})
  api.on(host,'select',e=>{
    const seat=banks[e.detail?.row]?.[e.detail?.col]
    if(seat){manual=true;display(seat)}
  })
  for(const kind of ['pointerdown','keydown'])api.on(host,kind,api.stop,true)
  const plan=api.part('velvet-sightline',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,rows:banks.length,duration:p.duration})
  api.resize(()=>display(current))
  function seek(t){
    // The plan suppresses duplicate select events. Clear its last manual
    // choice once before a tour so that the same seat can be chosen again.
    if(manual){manual=false;plan.update({})}
    const v=.5-.5*Math.cos(t*Math.PI)
    plan.seek(t)
    const seat=pick(.18+.7*v,.13+.74*v)
    if(seat!==current)display(seat)
  }
  return {seek,play(){api.tween(+p.duration,seek)}}
}
