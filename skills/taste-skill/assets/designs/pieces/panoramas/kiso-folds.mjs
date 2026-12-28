export const meta={
  id:'kiso-folds',title:'Kiso folds',kind:'component',ratio:1.75,
  tags:['woodcut','folding fan','panorama','paper'],
  use:'Display a landscape on a pleated paper leaf with a lacquer frame.',
  interaction:'Trace an arc about the brass pin to close and reopen the fan. Tap for another print or use the arrow keys.',
  defaults:{paper:'#861e1b',ink:'#211b19',accent:'#e6c88b',images:['@woodcut/0','@woodcut/6','@woodcut/2','@woodcut/8','@woodcut/4'],duration:1560}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;outline-offset:-4px}canvas:active{cursor:grabbing}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Folding fan. '+meta.interaction},root)
  const c=view.getContext('2d'),n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n
  const leaves=p.images.map(()=>api.el('img',{alt:'',crossorigin:'anonymous'}))
  let w=1,h=1,R=1,ox=0,oy=0,side=false,current=0,pose=0,hold=null
  const PI=Math.PI,folds=34,span=1.255
  const point=(angle,r)=>[Math.sin(angle)*r,-Math.cos(angle)*r]
  function path(points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath()
  }
  function fill(color){c.fillStyle=color;c.fill()}
  function line(color,width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  function gradient(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function scene(){
    c.setTransform(view.width/w,0,0,view.height/h,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    c.fillStyle=gradient(0,0,w,h,'#ffc69730','#52131300','#16070087');c.fillRect(0,0,w,h)
    c.save()
    c.translate(ox,oy)
    if(side)c.rotate(PI/2)
    c.scale(R,R)
    // Reflected shoji on the lacquer. A pair of wider battens breaks the rhythm.
    c.save();c.transform(1,-.28,.6,1,0,0)
    for(let i=-6;i<6;i++){
      const x=i*.38-.09
      c.fillStyle=gradient(x,-1.7,x,.8,'#ffded416','#fff3e309','#ffeed100')
      c.fillRect(x,-2,.357,3.8)
    }
    c.restore()
    const which=wrap(Math.floor(pose+.5)),img=leaves[which]?.naturalWidth?leaves[which]:leaves.find(f=>f.naturalWidth)
    const phase=pose-Math.floor(pose),closed=Math.sin(PI*phase)**4,spread=span*(1-.935*closed)
    c.rotate(-.048+Math.sin(2*PI*phase)*.34)
    const ang=k=>spread*(k*2/folds-1),tip=(k,r)=>point(ang(k),r*(k%2?.995:1))
    const outline=[[0,.015],...Array.from({length:folds+1},(_,k)=>tip(k,1))]
    c.save();c.translate(.033,.054);path(outline.slice(1).concat(Array.from({length:folds+1},(_,k)=>tip(folds-k,.355))))
    c.shadowColor='#210705c0';c.shadowBlur=R*.055;fill('#2307004d');c.restore()
    // Lacquered bamboo sticks spread from one pivot, always behind the leaf.
    for(let j=0;j<=folds;j+=2){
      c.save();c.rotate(ang(j))
      path([[-.011,.013],[-.008,-.46],[.008,-.46],[.011,.013]])
      c.shadowBlur=R*.009;c.shadowColor='#13040680';c.shadowOffsetY=R*.012
      fill(gradient(-.009,0,.009,0,p.ink,'#553b29',p.ink))
      c.shadowBlur=0;c.shadowOffsetY=0
      c.fillStyle='#ffdc9750';c.fillRect(-.006,-.437,.0018,.34);c.restore()
    }
    // A continuous photograph is affinely folded about the common tip of each facet.
    const ih=.928,iw=1.97
    let sw=1,sh=1,sx=0,sy=0
    if(img){
      sw=Math.min(img.naturalWidth*.928,img.naturalHeight*.928*iw/ih)
      sh=sw*ih/iw;sx=(img.naturalWidth-sw)/2;sy=(img.naturalHeight-sh)*.245
    }
    for(let k=0;k<folds;k++){
      const A=tip(k,1),B=tip(k+1,1),a=tip(k,.355),b=tip(k+1,.355)
      path([a,A,B,b]);fill('#ecddba')
      c.save();c.clip()
      const [x,y]=point(span*(2*k/folds-1),1),[u,v]=point(span*(2*(k+1)/folds-1),1),d=x*v-y*u
      c.save()
      c.transform((A[0]*v-B[0]*y)/d,(A[1]*v-B[1]*y)/d,(B[0]*x-A[0]*u)/d,(B[1]*x-A[1]*u)/d,0,0)
      if(img)c.drawImage(img,sx,sy,sw,sh,-iw/2,-1.006,iw,ih)
      else{
        c.fillStyle=gradient(0,-1,0,-.25,'#385974','#e9d8b8',p.accent)
        c.fillRect(-1,-1.02,2,1.02)
        path([[-1,-.4],[-.32,-.62],[.14,-.94],[.8,-.52],[1,-.31],[1,0],[-1,0]]);fill(p.ink)
      }
      c.restore()
      const dark=k%2
      c.fillStyle=gradient(A[0]*.78,A[1]*.78,B[0]*.78,B[1]*.78,...(dark?['#210e0520','#17060050']:['#240a0014','#fff4cf29']))
      c.fillRect(-1.1,-1.1,2.2,1.3)
      for(const rad of [.357,.368,.986,.998]){
        c.beginPath();c.moveTo(...tip(k,rad));c.lineTo(...tip(k+1,rad))
        line(rad===.986?'#66462490':p.accent,rad===.357?.008:.0028)
      }
      c.restore()
      c.beginPath();c.moveTo(...a);c.lineTo(...A)
      line(dark?'#fffad057':'#2414064a',.00145)
    }
    for(const sign of [-1,1]){
      c.save();c.rotate(sign*spread)
      path([[-.013,.018],[-.012,-.24],[-.014,-.64],[-.011,-1.009],[.011,-1.009],[.014,-.64],[.012,-.24],[.013,.018]])
      fill(gradient(-.014,0,.014,0,'#100d0b','#584033',p.ink,'#0e1114'))
      for(let j=0;j<3;j++){c.fillStyle=p.accent;c.fillRect(-.011,-.992+.008*j,.022,.003)}
      c.restore()
    }
    for(const [r,col] of [[.031,p.ink],[.023,p.accent],[.017,'#513620'],[.0145,'#c89e5e'],[.0065,p.ink]]){
      c.beginPath();c.arc(0,0,r,0,PI*2);fill(col)
    }
    c.restore()
  }
  function render(value){
    pose=value;scene()
    const index=wrap(Math.floor(value+.5))
    if(index!==current){
      current=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function move(to){
    const start=pose
    api.tween(p.duration*Math.min(1,Math.abs(to-start)**.68),t=>render(start+(to-start)*(.5-.5*Math.cos(t*PI))))
  }
  function bearing(e){
    const rect=view.getBoundingClientRect(),x=e.clientX-rect.left-ox,y=e.clientY-rect.top-oy
    return side?Math.atan2(y,x):Math.atan2(x,-y)
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={id:e.pointerId,x:e.clientX,y:e.clientY,a:bearing(e),v:pose}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    const a=bearing(e),d=a-hold.a;hold.a=a
    hold.v+=Math.atan2(Math.sin(d),Math.cos(d))/2.16
    render(hold.v)
  })
  function release(e){
    if(e.pointerId!==hold?.id)return
    const tap=e.type==='pointerup'&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<7
    hold=null;move(tap?Math.floor(pose+.5)+1:Math.round(pose))
  }
  api.on(view,'pointerup',release);api.on(view,'pointercancel',release)
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return
    e.preventDefault();move(Math.floor(pose+.5)+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1))
  })
  api.resize((W,H)=>{
    w=Math.max(W,1);h=Math.max(H,1);side=w<h*.91
    const d=Math.min(1.7,1900/Math.max(w,h))
    view.width=Math.max(1,Math.round(w*d));view.height=Math.max(1,Math.round(h*d))
    R=Math.min((side?h:w)*.488,(side?w:h)*.82);ox=side?w*.5-.46*R:w*.51;oy=side?h*.51:h*.5+.46*R
    scene()
  })
  leaves.forEach((f,i)=>{
    api.on(f,'load',scene)
    api.on(f,'error',()=>{if(f.hasAttribute('crossorigin')){f.removeAttribute('crossorigin');f.src=p.images[i]}else scene()})
    f.src=p.images[i]
  })
  function seek(t){const q=t*t*(3-2*t);render(q-.092*Math.sin(Math.PI*q))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
