export const meta={
  id:'eye-of-the-line',title:'Eye of the line',kind:'component',ratio:1.75,
  tags:['cursor','pointer','trail','hover','type','poetry','embroidery','calligraphy'],
  use:'Thread a line of verse through a silver needle. As the hand turns, the lettering tightens in the loops.',
  interaction:'Pull with a pointer, touch or the arrow keys. Press Enter or tap to sew the line back into a loop.',
  defaults:{paper:'#171622',ink:'#f3ede6',accent:'#fa6251',font:'Newsreader, Georgia, serif',
    text:'What the hands remember',duration:4100}
}

export function mount(root,p,api){
  api.css(`
    .linen{width:100%;height:100%;position:absolute;inset:0;cursor:crosshair;touch-action:pan-y;
      background:repeating-linear-gradient(86deg,#fff1 0,.3px,transparent .6px,transparent 3px),repeating-linear-gradient(0deg,#0001 0,.5px,transparent .7px,transparent 4px)}
    .linen:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'linen',role:'group',tabindex:'0','aria-label':p.text+'. '+meta.interaction},root)
  const c=canvas.getContext('2d')
  const {min,max,hypot,sin,cos,PI}=Math, tau=2*PI
  const phrase=Array.from(String(p.text||' ').replace(/\s+/gu,' ').trim()).slice(0,160)
  let W,H,U,t=0,path=[],start,moving=false,raf,widths=[],measure=1
  function weigh(){
    c.font='italic 100px '+p.font
    widths=phrase.map(s=>max(5,c.measureText(s).width)+.8)
    measure=max(1,widths.reduce((sum,w)=>sum+w,0))
  }
  function draw(){
    c.clearRect(0,0,W,H)
    let arc=0
    const spine=path.map(({x,y},i)=>{
      if(i)arc+=hypot((x-path[i-1].x)*W,(y-path[i-1].y)*H)
      return {x:x*W,y:y*H,d:arc}
    })
    function at(d){
      let lo=0,hi=spine.length-1
      while(hi-lo>1){
        const m=(lo+hi)>>1
        if(spine[m].d>d)hi=m;else lo=m
      }
      const a=spine[lo], b=spine[hi], s=max(0,min(1,(d-a.d)/(b.d-a.d||1)))
      return {x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*s}
    }
    function angle(d,r){
      const a=at(d-r),b=at(d+r)
      return Math.atan2(b.y-a.y,b.x-a.x)
    }
    // Offset the two edge fibres around the centreline. Use fewer, longer stitches on the return.
    for(let i=0;i<3;i++){
      c.beginPath()
      for(let j=0;j<spine.length;j++){
        const a=spine[j], b=spine[min(j+1,spine.length-1)],f=spine[max(0,j-1)]
        const dx=b.x-f.x,dy=b.y-f.y,k=U*(i-1)*.0032/(hypot(dx,dy)||1)
        c.lineTo(a.x-dy*k,a.y+dx*k)
      }
      c.lineCap='round';c.lineJoin='round'
      c.lineWidth=max(.7,U*[.002,.005,.0015][i])
      c.strokeStyle=i===2?p.ink:p.accent
      c.globalAlpha=[.6,1,.62][i]
      if(i===2)c.setLineDash([U*.006,U*.024])
      c.stroke();c.setLineDash([])
    }
    c.globalAlpha=1
    const length=min(arc*.915,measure*.0019*U), size=length/measure
    const begin=max(0,arc-length-.055*U)
    let startAt=begin
    c.fillStyle=p.ink;c.textAlign='center';c.textBaseline='alphabetic'
    c.font='italic 100px '+p.font
    phrase.forEach((s,i)=>{
      const step=widths[i]*size, d=startAt+step/2
      const pt=at(d), a=angle(d,step*.6), aa=angle(d-step*.55,step*.55)
      const curve=.72+.28*cos(a-aa)
      c.save();c.translate(pt.x,pt.y);c.rotate(a)
      c.scale(size*curve,size*curve*(.84+.26*sin((d-begin)/length*PI)))
      c.fillText(s,0,-13);c.restore()
      startAt+=step
    })
    const eye=at(arc)
    c.save();c.translate(eye.x,eye.y);c.rotate(angle(arc,U*.102))
    c.scale(U/460,U/460)
    const metal=c.createLinearGradient(0,-3.6,0,3.6)
    ;[[0,'#616173'],[.27,'#edeff5'],[.39,'#fff'],[.76,'#7f8392'],[1,'#dbdfe3']].forEach(([n,v])=>metal.addColorStop(n,v))
    c.fillStyle=metal
    c.beginPath();c.moveTo(-7,-3.3);c.quadraticCurveTo(102,-3.1,153,0)
    c.quadraticCurveTo(102,3, -7,3.3);c.bezierCurveTo(-15,3.3,-15,-3.3,-7,-3.3)
    c.closePath();c.moveTo(12,0);c.ellipse(2,0,10,1.42,0,0,tau)
    c.fill('evenodd')
    c.strokeStyle=p.accent;c.lineWidth=1.6;c.beginPath();c.moveTo(-24,0);c.lineTo(1,0);c.bezierCurveTo(4,17,-24,14,-30,23);c.stroke()
    c.restore()
  }
  function seek(q){
    moving=false;t=q;raf?.();raf=null
    const a=tau*q
    path=Array.from({length:235},(_,i)=>{
      const f=i/234, z=f*tau
      return {x:.044+.735*f+.137*sin(z+.055*sin(a)*PI),
        y:.578-.257*sin(z-.48)+.062*sin(a+z*2)-.08*f}
    })
    draw()
  }
  function stitch(x,y){
    api.stop();moving=true
    x=min(.974,max(.023,x));y=min(.96,max(.04,y))
    const a=path.at(-1),d=hypot((a.x-x)*W,(a.y-y)*H)
    if(d<U*.003)return
    const count=max(1,Math.ceil(d/(U*.009)))
    for(let i=1;i<=count;i++)path.push({x:a.x+(x-a.x)*i/count,y:a.y+(y-a.y)*i/count})
    let dist=0
    for(let i=path.length-1;i>0;i--){
      dist+=hypot((path[i].x-path[i-1].x)*W,(path[i].y-path[i-1].y)*H)
      if(dist>1.27*max(W,H)){path.splice(0,i-1);break}
    }
    if(path.length>560)path.splice(0,path.length-560)
    for(let k=0;k<2;k++){
      for(let i=max(1,path.length-count-31);i<path.length-1;i++){
        const b=path[i-1],s=path[i],e=path[i+1]
        s.x=.27*(b.x+e.x)+.46*s.x;s.y=.27*(b.y+e.y)+.46*s.y
      }
    }
    if(api.reduced)draw()
    else if(!raf)raf=api.frame(()=>{raf();raf=null;draw()})
  }
  function touch(e){
    const r=canvas.getBoundingClientRect()
    stitch((e.clientX-r.left)/(r.width||1),(e.clientY-r.top)/(r.height||1))
  }
  function tie(){
    api.stop()
    const old=path.slice(), q=(t+.255)%1
    seek(q)
    const end=path
    api.tween(560,s=>{
      const k=1-(1-s)**3
      path=end.map((e,i)=>{
        const b=old[Math.floor((old.length-1)*i/(end.length-1))]
        return {x:b.x+(e.x-b.x)*k,y:b.y+(e.y-b.y)*k}
      })
      draw()
    })
  }
  api.on(canvas,'pointermove',touch)
  api.on(canvas,'pointerdown',e=>{start=e;touch(e)})
  api.on(canvas,'pointerup',e=>{
    if(start&&hypot(start.clientX-e.clientX,start.clientY-e.clientY)<6)tie()
    start=null
  })
  api.on(canvas,'pointercancel',()=>{start=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d)stitch(path.at(-1).x+.067*d[0],path.at(-1).y+.067*d[1])
    else if(e.key==='Enter'||e.key===' ')tie()
    else return
    e.preventDefault()
  })
  api.resize((w,h)=>{
    W=max(1,w);H=max(1,h);U=min(W,H)
    const k=min(2.2,1750/max(W,H))
    canvas.width=max(1,Math.round(k*W));canvas.height=max(1,Math.round(k*H))
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
    weigh()
    moving?draw():seek(t)
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted){weigh();draw()}})
  return {seek,play(){api.tween(p.duration,seek)}}
}
