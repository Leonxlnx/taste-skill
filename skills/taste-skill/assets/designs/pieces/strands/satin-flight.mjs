export const meta={
  id:'satin-flight',title:'Satin flight',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','satin','material','ribbon'],
  use:'Draw a loop of woven satin. The bias and the two woven edges turn through the light independently.',
  interaction:'Lead the cut end with a finger, pointer or arrow keys. Press and pull for a half twist. Space flips the weave and Home resets it.',
  defaults:{paper:'#eef0ee',ink:'#1539aa',accent:'#dfedff',width:1,twists:1,duration:4650}
}

export function mount(root,p,api){
  api.css(`
    .silk{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab}
    .silk:active{cursor:grabbing}.silk:focus-visible{outline-offset:-4px}
  `)
  const sheet=api.el('canvas',{class:'silk',role:'group',tabindex:'0','aria-label':meta.interaction},root)
  const c=sheet.getContext('2d')
  const {min,max,cos,sin,abs,round,exp,hypot,PI}=Math,tau=2*PI
  const spread=max(.3,min(1.7,+p.width||1)),twists=max(.15,min(2.5,+p.twists||1))
  const N=146
  let W,H,U,t=0,path=[],live=false,phase=0,roll=0,raf,tip,torque=0,stride=1
  function triplet(color){
    c.fillStyle=color;c.fillRect(0,0,1,1)
    return c.getImageData(0,0,1,1).data
  }
  const fibre=triplet(p.ink),gloss=triplet(p.accent)
  function shade(value,spec){
    const channel=i=>round(min(255,max(0,fibre[i]*value*(1-spec)+gloss[i]*spec)))
    return 'rgb('+channel(0)+','+channel(1)+','+channel(2)+')'
  }
  function draw(){
    c.clearRect(0,0,W,H)
    let arc=0
    const fabric=path.map(({x,y},i)=>{
      const a=path[max(0,i-3)],b=path[min(N,i+3)]
      const dx=(b.x-a.x)*W,dy=(b.y-a.y)*H,d=hypot(dx,dy)||1
      if(i)arc+=hypot((path[i-1].x-x)*W,(path[i-1].y-y)*H)
      const along=i/N
      const angle=twists*(along*7.7+.61*sin(10*along+phase))+.43*sin(phase)+roll-.83
      const slant=cos(angle), lean=sin(angle)
      const width=U*.116*spread*(.91+.14*sin(5*along+1))
      const A=width*(-dy*slant+dx*lean*.47)/d, B=width*(dx*slant+dy*lean*.47)/d
      const lighting=slant*.47-lean*(.68*dy-.46*dx)/d
      return {x:x*W,y:y*H,A,B,along,angle,dx:dx/d,dy:dy/d,lighting,arc}
    })
    // Shadow is a single closed silhouette so the overlapping parts only cast once.
    c.save();c.translate(0,U*.036)
    c.beginPath()
    for(const s of fabric)c.lineTo(s.x+s.A,s.y+s.B)
    for(let i=N;i>=0;i--){const s=fabric[i];c.lineTo(s.x-s.A,s.y-s.B)}
    c.closePath();c.fillStyle='#0a133515';c.shadowColor='#080c3780';c.shadowBlur=U*.036;c.fill()
    c.restore()
    for(let i=1;i<=N;i++){
      const a=fabric[i-1],b=fabric[i]
      const dx=b.x-a.x,dy=b.y-a.y,dt=hypot(dx,dy)||1
      const ox=dx*.68/dt,oy=dy*.68/dt
      const strip=c.createLinearGradient(a.x-a.A,a.y-a.B,a.x+a.A,a.y+a.B)
      const alignment=abs(cos(a.angle)), back=cos(a.angle)<0
      const key=abs(a.lighting), reflected=cos(a.angle*2.35+a.dx*1.35-a.dy*.89)
      // Broad soft box, a narrow strip light and two brighter rows along the selvedge.
      for(const f of [0,.013,.024,.044,.063,.17,.31,.43,.55,.72,.84,.937,.956,.976,.987,1]){
        const u=f*2-1
        const fold=reflected-.17*u+.09*cos(u*5+a.along*17)
        const light=.26+.56*key+.35*alignment+.12*sin(7*f+2*a.angle)
        const streak=.44*exp(-55*(fold-.71)**2)+.17*exp(-12*(fold+.41)**2)
        const thread=(f===.024||f===.976)?.43:(f===.044||f===.956)?.17:0
        const sheen=.061*(1-u*u)+streak+thread+.036*cos(a.arc*1.92)
        strip.addColorStop(f,shade(light*(back?.69:1),min(.93,max(.008,sheen*(back?.68:1)))))
      }
      c.fillStyle=strip
      c.beginPath()
      c.moveTo(a.x-a.A-ox,a.y-a.B-oy)
      c.lineTo(b.x-b.A+ox,b.y-b.B+oy)
      c.lineTo(b.x+b.A+ox,b.y+b.B+oy)
      c.lineTo(a.x+a.A-ox,a.y+a.B-oy)
      c.closePath();c.fill()
    }
  }
  function seek(q){
    raf?.();raf=null;t=q;live=false;phase=q*tau;roll=0
    const tall=H>W*1.15
    const raw=Array.from({length:N+1},(_,i)=>{
      const s=i/N,z=s*tau
      const x=.5+.85*(s-.5)+.353*sin(z)+.048*sin(phase+2*z)
      const y=.475+.25*cos(z)-.156*(s-.5)+.068*sin(z+phase)
      return tall?{x:y,y:x}:{x,y}
    })
    // Equal spacing prevents the first short pull from snapping the loop tight.
    const distance=[0]
    for(let i=1;i<=N;i++){
      distance.push(distance[i-1]+hypot((raw[i].x-raw[i-1].x)*W,(raw[i].y-raw[i-1].y)*H))
    }
    stride=distance[N]/N
    let j=1
    path=raw.map((_,i)=>{
      while(j<N&&distance[j]<stride*i)j++
      const f=(stride*i-distance[j-1])/(distance[j]-distance[j-1]||1)
      return {x:raw[j-1].x*(1-f)+raw[j].x*f,y:raw[j-1].y*(1-f)+raw[j].y*f}
    })
    tip={...path[N]};draw()
  }
  function pull(x,y,twist){
    api.stop();live=true;torque=twist
    tip={x:max(.02,min(.98,x)),y:max(.02,min(.98,y))}
    const settle=(dt)=>{
      const a=path[N],k=api.reduced?1:1-exp(-dt/42)
      const tx=(tip.x-a.x)*k,ty=(tip.y-a.y)*k
      const distance=hypot(tx*W,ty*H)
      phase+=distance/U*.92
      if(torque)roll+=distance/U*2.42
      const spacing=max(.01,stride)
      const steps=min(32,max(1,Math.ceil(distance/spacing)))
      for(let j=0;j<steps;j++){
        path[N]={x:path[N].x+tx/steps,y:path[N].y+ty/steps}
        for(let i=N-1;i>=0;i--){
          const point=path[i], end=path[i+1],dx=point.x-end.x,dy=point.y-end.y
          const length=hypot(dx*W,dy*H)||1
          if(length>spacing){
            point.x=end.x+dx*spacing/length;point.y=end.y+dy*spacing/length
          }
          if(i>0&&i>N-28){
            point.x=.84*point.x+.08*(path[i-1].x+end.x)
            point.y=.84*point.y+.08*(path[i-1].y+end.y)
          }
        }
      }
      draw()
      if(distance<.19||api.reduced){raf?.();raf=null}
    }
    if(api.reduced)settle(16)
    else if(!raf)raf=api.frame((_,dt)=>settle(dt))
  }
  function move(e){
    const r=sheet.getBoundingClientRect()
    pull((e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1),e.buttons)
  }
  api.on(sheet,'pointermove',move)
  api.on(sheet,'pointerdown',move)
  api.on(sheet,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d)pull(tip.x+.083*d[0],tip.y+.083*d[1],e.shiftKey)
    else if(e.key==='Home'){api.stop();seek(0)}
    else if(e.key===' '||e.key==='Enter'){
      api.stop();live=true;const start=roll
      api.tween(570,v=>{roll=start+PI*v*v*(3-2*v);draw()})
    }else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    if(live)stride*=max(1,w,h)/max(W,H)
    W=max(1,w);H=max(1,h);U=min(W,H)
    const k=min(1.8,1540/max(W,H))
    sheet.width=max(1,round(k*W));sheet.height=max(1,round(k*H))
    c.setTransform(sheet.width/W,0,0,sheet.height/H,0,0)
    live?draw():seek(t)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
