export const meta={
  id:'rain-chain',title:'Rain chain',kind:'component',ratio:1.36,
  tags:['rainfall','water','volume','architecture'],
  use:'Convert storm depth in millimetres to collected litres using roof area in square metres and a collection fraction. The jar is sized for the maximum storm and fills according to its curved profile.',
  interaction:'Pull down on the rain chain to add rain, or press Up and Down for 1 mm steps. Home empties the jar and End fills it.',
  defaults:{paper:'#cfe1dd',ink:'#142e47',accent:'#006f70',copper:'#b94729',font:'DM Sans, Arial, sans-serif',rainfall:24,maximum:40,area:28,collection:.82,duration:6300}
}
export function mount(root,p,api) {
  api.css('.cistern{width:100%;height:100%;display:block;touch-action:pan-x;cursor:ns-resize;outline-offset:-4px}')
  const max=Math.min(300,Math.max(1,Math.round(+p.maximum||40)))
  const area=Math.min(1e4,Math.max(.1,+p.area||28)),collection=Math.min(1,Math.max(0,+p.collection||0))
  const stage=api.el('canvas',{class:'cistern',role:'slider',tabindex:0,'aria-label':'Rainfall in millimetres','aria-valuemin':0,'aria-valuemax':max},root)
  const c=stage.getContext('2d')
  const clamp=k=>Math.min(max,Math.max(0,k))
  let w=1,h=1,s=1,depth=clamp(+p.rainfall||0),grab=null
  // Integrate circular slices from the foot to the lip for a nonlinear water line.
  const contour=[[0,.4],[.056,.43],[.128,.52],[.26,.59],[.5,.648],[.62,.632],[.72,.59],[.785,.51],[.89,.32],[.935,.313],[.951,.39],[1,.39]]
  function radius(y) {
    const i=contour.findIndex(v=>y<=v[0])
    if(i<=0)return contour[0][1]
    const [a,r]=contour[i-1],[b,q]=contour[i]
    return r+(q-r)*(y-a)/(b-a)
  }
  const areas=[0]
  for(let i=1;i<=360;i++)areas.push(areas[i-1]+radius((i-.5)/360)**2)
  function water(f){
    const target=f*areas[360],i=areas.findIndex(v=>v>=target)
    if(i<=0)return 0
    return (i-1+(target-areas[i-1])/(areas[i]-areas[i-1]))/360
  }
  function line(points,width,color){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    for(const [a,b] of points)c.lineTo(a,b)
    c.stroke()
  }
  function roof(x,y){
    c.save();c.translate(x,y)
    c.fillStyle=p.ink;c.beginPath();c.moveTo(-.292*s,-.073*s)
    c.quadraticCurveTo(.074*s,-.007*s,.566*s,-.311*s);c.lineTo(w,-h);c.lineTo(w,.065*s)
    c.lineTo(-.245*s,-.004*s);c.closePath();c.fill()
    c.save();c.clip()
    for(let i=0;i<43;i++){
      const a=s*(-.31+i*.046)
      line([[a,.004*s],[a+.15*s,-.26*s]],.003*s,p.paper)
    }
    c.restore()
    c.fillStyle=p.ink;c.beginPath();c.moveTo(-.294*s,-.056*s);c.lineTo(w,-.019*s);c.lineTo(w,.104*s)
    c.lineTo(-.235*s,.016*s);c.closePath();c.fill()
    line([[-.275*s,-.044*s],[w,-.006*s]],.005*s,p.paper)
    line([[-.219*s,.007*s],[w,.088*s]],.004*s,p.copper)
    for(let i=0;i<23;i++){
      const a=(-.224+.058*i)*s,b=-.019*s+.04*a
      c.beginPath();c.arc(a,b,.0212*s,0,Math.PI*2);c.strokeStyle=p.paper;c.lineWidth=.0023*s;c.stroke()
      c.fillStyle=p.copper;c.beginPath();c.arc(a,b,.0075*s,0,Math.PI*2);c.fill()
    }
    c.restore()
  }
  function link(x,y,r,wet){
    c.save();c.translate(x,y);c.scale(r,r)
    c.fillStyle=p.copper;c.beginPath();c.moveTo(-1,-.34)
    c.bezierCurveTo(-.49,-.02,-.64,.56,-.224,.68);c.lineTo(.224,.68)
    c.bezierCurveTo(.64,.56,.49,-.02,1,-.34);c.closePath();c.fill()
    c.beginPath();c.ellipse(0,-.34,1,.161,0,0,2*Math.PI)
    c.fillStyle=wet?p.accent:p.ink;c.fill()
    line([[-.56,-.1],[-.22,.545]],.052,p.paper)
    line([[.56,-.1],[.22,.545]],.052,p.paper)
    c.restore()
  }
  function draw(){
    c.clearRect(0,0,w,h)
    const f=depth/max,amount=area*collection*depth,level=water(f)
    const slim=w<h*.92,x=w*(slim?.606:.646),y=.107*h,z=Math.min(.404*h,.528*w),foot=.93*h
    const radiusJar=.65*z
    c.lineJoin='round'
    c.strokeStyle=p.accent;c.lineWidth=Math.max(.56,s*.0021)
    for(let i=0;i<125;i++){
      const a=((i*.61803398875)%1)*w,b=(i*.4179+f*(.93+.126*(i%4)))%1*h
      if(a<x*.67&&b>h*.211&&b<h*.513)continue
      c.globalAlpha=Math.min(1,Math.max(0,125*f-i))*(.19+.26*(i%3)/2)
      const l=(.029+.044*f+i%3*.009)*s
      c.beginPath();c.moveTo(a,b);c.lineTo(a-l*.127,b+l);c.stroke()
    }
    c.globalAlpha=1
    roof(x,y)
    const gap=foot-z-y,count=6,spacing=gap/(count+.33),size=Math.min(.044*s,.63*spacing)
    line([[x,y],[x,foot-z]],.005*s,p.ink)
    for(let i=0;i<count;i++){
      const a=y+(i+.73)*spacing
      const step=(f*6.37+i*.67)%1
      if(depth>0){
        c.fillStyle=p.accent
        c.beginPath();c.ellipse(x+size*.24*Math.sin(i+f*10),a+spacing*(.21+step*.6),size*(.04+f*.08),size*(.083+f*.208),0,0,Math.PI*2);c.fill()
      }
      link(x,a,size,f>0)
    }
    c.save();c.translate(x,foot)
    c.fillStyle=p.ink;c.beginPath()
    for(const [v,r] of contour)c.lineTo(-r*z,-v*z)
    for(let i=contour.length-1;i>=0;i--)c.lineTo(contour[i][1]*z,-contour[i][0]*z)
    c.closePath();c.fill();c.clip()
    if(f>0){
      const waterline=-level*z
      c.fillStyle=p.accent;c.beginPath();c.moveTo(-z,z)
      for(let i=-38;i<=38;i++){
        const a=i/38
        c.lineTo(a*z,waterline+.012*z*Math.sin(16*a+f*41)*Math.sin(f*Math.PI))
      }
      c.lineTo(z,z);c.closePath();c.fill()
      c.strokeStyle=p.paper;c.lineWidth=.005*z;c.beginPath()
      for(let i=-38;i<=38;i++){
        const a=i/38
        c.lineTo(a*z,waterline+.012*z*Math.sin(16*a+f*41)*Math.sin(f*Math.PI))
      }
      c.globalAlpha=.76;c.stroke();c.globalAlpha=1
    }
    for(const a of [.056,.099,.875,.929,.968])line([[-radiusJar,-a*z],[radiusJar,-a*z]],.008*z,p.paper)
    c.fillStyle=p.paper;c.textAlign='center';c.textBaseline='middle'
    c.font='500 '+z*.207+'px '+p.font;c.fillText(amount.toFixed(amount<100?1:0)+' L',0,-z*.496,1.04*z)
    c.restore()
    c.fillStyle=p.ink;c.textBaseline='alphabetic'
    c.font='500 '+Math.min(.194*w,.183*h)+'px '+p.font;c.fillText(Math.round(depth),.224*w,h*.393,.33*w)
    c.font='500 '+Math.min(.06*w,.058*h)+'px '+p.font;c.fillText('mm',.224*w,h*.477,.21*w)
    stage.setAttribute('aria-valuenow',depth.toFixed(1))
    stage.setAttribute('aria-valuetext',depth.toFixed(1)+' millimetres, '+amount.toFixed(1)+' litres collected')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h)
    const d=Math.min(2.2,1650/Math.max(w,h))
    stage.width=Math.round(w*d);stage.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);draw()
  })
  function place(a){depth=clamp(a);draw()}
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    grab={y:e.clientY,id:e.pointerId,v:depth}
  })
  api.on(stage,'pointermove',e=>{
    if(grab?.id===e.pointerId)place(Math.round(grab.v+(e.clientY-grab.y)*max/(.53*h)))
  })
  api.on(stage,'lostpointercapture',()=>{grab=null})
  api.on(stage,'keydown',e=>{
    const jump={ArrowRight:depth+1,ArrowUp:depth+1,ArrowLeft:depth-1,ArrowDown:depth-1,Home:0,End:max}[e.key]
    if(jump!=null){e.preventDefault();api.stop();place(jump)}
  })
  function seek(t){place(max*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
