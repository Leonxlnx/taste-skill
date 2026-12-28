export const meta={
  id:'rose-lathe',title:'Rose lathe',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','guilloche','spirograph','wordmark'],
  use:'Cut an engraved oval around a name. The last turns of the tool leave deeper scallops in the line.',
  interaction:'Circle the name to guide the cutter. Move inward for a tighter turn. Arrows adjust the angle and depth. Tap or press Space to reverse the cut.',
  defaults:{paper:'#eaf1bb',ink:'#193f2e',accent:'#ba3828',font:'Instrument Serif, Georgia, serif',text:'Fleuret',lobes:23,duration:5600}
}

export function mount(root,p,api){
  api.css(`
    .lathe,.cut{position:absolute;inset:0;width:100%;height:100%}
    .lathe{display:grid;place-items:center;touch-action:pan-y;cursor:crosshair;user-select:none}
    .lathe:focus-visible{outline-offset:-4px}
    .name{display:block;position:absolute;left:50%;top:50%;translate:-50% -50%;line-height:1;letter-spacing:-.043em;white-space:nowrap;pointer-events:none}
  `)
  const stage=api.el('div',{class:'lathe',tabindex:'0',role:'group','aria-label':p.text+'. '+meta.interaction},root)
  const canvas=api.el('canvas',{class:'cut','aria-hidden':true},stage)
  const label=api.el('span',{class:'name','aria-hidden':true},stage,p.text)
  const ctx=canvas.getContext('2d')
  const {min,max,cos,sin,abs,round,PI,hypot}=Math, tau=2*PI
  const n=round(max(9,min(42,+p.lobes||23)))
  let w,h,X,Y,t=0,a=0,depth=.4,history=[],reverse=1,raf,live=false,touch
  // Six turns about the plate. Advance the rolling wheel by a whole number of teeth.
  let gear=6
  while(gear>1&&Array.from({length:gear-1},(_,i)=>i+2).some(k=>gear%k===0&&n%k===0))gear--
  const count=n*58, phase=new Float32Array(count+1)
  const table=Array.from({length:count+1},(_,i)=>{
    const u=i/count*tau*gear,b=i/count*tau*(n-gear)
    return {x:cos(u),y:sin(u),c:cos(b),s:sin(b),u}
  })
  function cut(){
    ctx.clearRect(0,0,w,h)
    ctx.save();ctx.translate(w*.5,h*.5)
    const pen=max(.55,min(w,h)*.00165)
    const stamps=history.map(q=>({x:cos(q.a),y:sin(q.a),d:q.d}))
    for(let i=0;i<=count;i++){
      const {x,y,u}=table[i]
      let pulse=0
      stamps.forEach((v,j)=>{
        const dist=(x*v.x+y*v.y)
        if(dist>.72)pulse+=(dist-.72)**2*v.d*(1-j/stamps.length)
      })
      phase[i]=.293+.032*sin(3*u-a)+.018*cos(7*u+2*a)+min(.124,pulse*.36)
    }
    function rosette(side,dr,theta,pigment,opacity,thickness){
      ctx.beginPath();ctx.strokeStyle=pigment;ctx.globalAlpha=opacity;ctx.lineWidth=pen*thickness
      const C=cos(theta),S=sin(theta)
      for(let i=0;i<=count;i++){
        const {x,y,c,s}=table[i],f=side*phase[i]+dr
        const U=x+(C*c-S*s)*f, V=y-(S*c+C*s)*f
        ctx.lineTo(X*U,Y*V)
      }
      ctx.closePath();ctx.stroke()
    }
    const theta=a*reverse
    rosette(1,.043,theta,p.ink,.87,1.05)
    rosette(1,.02,theta-.069,p.ink,.88,1.05)
    rosette(1,0,theta-.128,p.ink,.91,1.05)
    rosette(1,-.027,theta-.168,p.ink,.8,1)
    rosette(-.51,-.066,-theta,p.accent,.97,1.25)
    rosette(-.51,-.041,-theta+.055,p.accent,.88,.92)
    ctx.globalAlpha=1
    ctx.beginPath();ctx.ellipse(0,0,X*.57,Y*.57,0,0,tau)
    ctx.strokeStyle=p.ink;ctx.lineWidth=pen*.84;ctx.stroke()
    ctx.restore()
  }
  function sizeName(){
    label.style.fontSize=min(h*.28,w*.21)+'px'
    const k=min(1,X*1.03/max(1,label.offsetWidth),Y*.91/max(1,label.offsetHeight))
    label.style.transform='scale('+k+')'
  }
  function seek(q){
    raf?.();raf=null;t=q;live=false;reverse=1
    a=tau*q-.42;depth=.54+.42*sin(a*3)
    history=Array.from({length:12},(_,i)=>({a:a-i*.138,d:.52+.45*sin(a*3-i*.26)}))
    cut()
  }
  function aim(angle,d){
    api.stop();live=true;a=angle;depth=max(.05,min(1,d))
    history.unshift({a,d:depth});history.length=min(history.length,12)
    if(api.reduced)cut()
    else if(!raf)raf=api.frame(()=>{raf();raf=null;cut()})
  }
  function trace(e){
    const b=stage.getBoundingClientRect()
    const x=(e.clientX-b.left)/(b.width||1)-.5,y=(e.clientY-b.top)/(b.height||1)-.5
    aim(Math.atan2(y,x),hypot(x,y)*2.1)
  }
  api.on(stage,'pointermove',trace)
  api.on(stage,'pointerdown',e=>{touch=e;trace(e)})
  api.on(stage,'pointerup',e=>{
    if(touch&&hypot(touch.clientX-e.clientX,touch.clientY-e.clientY)<6){reverse*=-1;cut()}
    touch=null
  })
  api.on(stage,'pointercancel',()=>{touch=null})
  api.on(stage,'keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')aim(a+(e.key==='ArrowLeft'?-.21:.21),depth)
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')aim(a,depth+(e.key==='ArrowDown'?-.16:.16))
    else if(e.key===' '||e.key==='Enter'){reverse*=-1;aim(a,depth)}
    else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    w=max(1,W);h=max(1,H)
    X=min(.323*w,.605*h);Y=min(.319*h,.477*w)
    const dpi=min(2.35,2000/max(w,h))
    canvas.width=max(1,round(w*dpi));canvas.height=max(1,round(h*dpi))
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    sizeName();live?cut():seek(t)
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)sizeName()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
