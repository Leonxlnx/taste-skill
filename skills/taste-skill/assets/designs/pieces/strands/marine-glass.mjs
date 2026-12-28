export const meta={
  id:'marine-glass',title:'Marine glass',kind:'component',ratio:1.75,
  tags:['cursor','pointer','trail','hover','photography','stack','ocean'],
  use:'Trail three moving crops from a coastal image sequence, each with a wake of glass plates.',
  interaction:'Sweep or drag to guide the plates. Tap or press Enter to advance the sequence. Arrows steer, Home restores the spread.',
  defaults:{paper:'#d8e6e9',ink:'#041e2a',accent:'#c9f8ff',
    images:['@coast/1','@coast/4','@coast/0','@coast/9','@coast/8','@coast/7'],duration:3750}
}

export function mount(root,p,api){
  api.css(`
    .shoal{position:absolute;inset:0;cursor:grab;touch-action:pan-y;user-select:none;outline-offset:-4px}
    .shoal:active{cursor:grabbing}
    .shoal:focus-visible{outline-offset:-4px}
    .plate{position:absolute;left:0;top:0;overflow:hidden;background:var(--ink);pointer-events:none;
      box-shadow:-.22cqmin .44cqmin .85cqmin color-mix(in srgb,var(--ink) 18%,transparent)}
    .plate img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover}
    .plate:after{content:'';position:absolute;inset:0;
      background:linear-gradient(112deg,color-mix(in srgb,var(--accent) 32%,transparent),transparent 16%,transparent 84%,#fff2);
      box-shadow:inset 1px 0 color-mix(in srgb,var(--accent) 68%,transparent),inset 0 1px #fff5}
    .face{box-shadow:0 2cqmin 4cqmin -2cqmin color-mix(in srgb,var(--ink) 60%,transparent)}
  `)
  const field=api.el('div',{class:'shoal',role:'group',tabindex:0,'aria-label':meta.interaction},root)
  const {sin,cos,min,max,hypot}=Math, clamp=(q,a=0,b=1)=>max(a,min(b,q))
  const n=p.images.length, panes=Array.from({length:3},()=>Array.from({length:7},(_,k)=>{
    const plate=api.el('div',{class:'plate'+(k===6?' face':''),'aria-hidden':true},field)
    const img=api.el('img',{alt:'',draggable:false,decoding:'async'},plate)
    img.style.opacity=.46+.54*k/6
    return {plate,img}
  }))
  let index=0, W=1,H=1, tall=false, bw,bh, raf, down, t=0, manual=false
  function photos(){
    panes.forEach((stack,i)=>stack.forEach(({img})=>{
      if(n)img.src=p.images[(index+i)%n]
      else img.removeAttribute('src')
    }))
  }
  photos()
  const position=(x,y,r,s=1)=>({x,y,r,s})
  const pose=Array.from({length:3},()=>position(0,0,0))
  function layout(time){
    const u=time*Math.PI*2
    return pose.map((_,i)=>{
      const a=i/2, z=u-i*.96
      const x=.215+.568*a+.059*sin(z+1.05)
      const y=.512-.102*cos(Math.PI*i)+.094*sin(z)
      return tall ? position(y*.9+.05,x,-5+7*sin(z)+4*a,.81+.19*a) :
        position(x,y,-7+10*a+6*sin(z),.79+.21*a)
    })
  }
  function display(){
    pose.forEach(({x,y,r,s},i)=>{
      const prev=pose[max(0,i-1)], next=pose[min(2,i+1)]
      const dx=(next.x-prev.x)*W, dy=(next.y-prev.y)*H, len=hypot(dx,dy)||1
      const vx=.64*dx/len+(tall?0:.36), vy=.64*dy/len+(tall?.36:0)
      panes[i].forEach(({plate,img},j)=>{
        const k=6-j, f=s*(1-.038*k), gap=k*min(bw,bh)*.063
        const X=W*x-bw/2-vx*gap, Y=H*y-bh/2-vy*gap
        plate.style.transform='translate3d('+X+'px,'+Y+'px,0) rotate('+(r-k*(.62+vy*1.6))+'deg) scale('+f+')'
        img.style.transform='translate('+((.5-x)*9-k*1.3)+'%,'+((.5-y)*10-k*1.1)+'%) scale('+(1.12+.05*k)+')'
      })
    })
  }
  let aim, coast=0, velocity=pose.map(()=>({x:0,y:0}))
  function stop(){raf?.();raf=null}
  function seek(q){
    stop();manual=false;t=q
    layout(q).forEach((a,i)=>Object.assign(pose[i],a))
    aim={...pose[2]};velocity.forEach(v=>{v.x=v.y=0});display()
  }
  function solve(dt,snap){
    const target=[null,null,aim], horizontal=aim.x>.51?1:-1, vertical=aim.y>.51?1:-1
    let moving=false
    for(let i=2;i>=0;i--){
      const v=velocity[i], a=pose[i], b=target[i]
      const k=1-Math.exp(-dt/(38+(2-i)*8))
      for(const d of ['x','y']){
        const delta=b[d]-a[d]
        v[d]=snap?0:(v[d]+delta*k)*Math.exp(-dt/33)
        a[d]=snap?b[d]:a[d]+v[d]*k
        moving ||= Math.abs(delta)+Math.abs(v[d])>.00056
      }
      const turn=clamp(v.x*110+v.y*18,-19,19)+(i-1)*5
      a.r=snap?turn:a.r+(turn-a.r)*k
      moving ||= Math.abs(turn-a.r)>.04
      if(i){
        const trail=pose[i-1]
        const dx=(trail.x-a.x)*W, dy=(trail.y-a.y)*H
        const distance=max(1,hypot(dx,dy)), reach=(tall?bh:bw)*.79
        const offset=(i===2?1:-1)*.075
        const tx=tall?offset:-horizontal*reach/W, ty=tall?-vertical*reach/H:offset
        target[i-1]=position(clamp(a.x+dx/distance*reach/W*.56+tx*.44,.13,.87),
          clamp(a.y+dy/distance*reach/H*.56+ty*.44,.14,.86),0)
      }
    }
    display(); coast+=dt
    if(!moving||coast>1650)stop()
  }
  function guide(x,y){
    api.stop();manual=true;coast=0;aim=position(clamp(x,.09,.91),clamp(y,.09,.91),0)
    if(api.reduced)solve(1,true)
    else if(!raf)raf=api.frame((_,dt)=>solve(min(dt,30),false))
  }
  function point(e){
    const r=field.getBoundingClientRect()
    guide((e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1))
  }
  function advance(){
    if(n<2){seek((t+.33)%1);return}
    index=(index+1)%n;photos()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:(index+2)%n},bubbles:true,composed:true}))
  }
  api.on(field,'pointerdown',e=>{down=e;point(e)})
  api.on(field,'pointermove',point)
  api.on(field,'pointercancel',()=>{down=null})
  api.on(field,'pointerup',e=>{
    if(down&&hypot(e.clientX-down.clientX,e.clientY-down.clientY)<7)advance()
    down=null
  })
  api.on(field,'keydown',e=>{
    const d={ArrowLeft:[-.11,0],ArrowRight:[.11,0],ArrowUp:[0,-.11],ArrowDown:[0,.11]}[e.key]
    if(d)guide(aim.x+d[0],aim.y+d[1])
    else if(e.key==='Home'){api.stop();seek(0)}
    else if(e.key==='Enter'||e.key===' ')advance()
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    W=max(1,w);H=max(1,h);tall=W<H
    bw=min(W*(tall?.54:.313),H*(tall?.315:.66));bh=bw*(tall?.95:1.36)
    panes.flat().forEach(({plate})=>{plate.style.width=bw+'px';plate.style.height=bh+'px'})
    manual?display():seek(t)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
