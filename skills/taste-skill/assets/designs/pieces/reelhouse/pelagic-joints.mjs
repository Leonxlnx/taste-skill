export const meta={
  id:'pelagic-joints',title:'Pelagic joints',kind:'component',ratio:1.19,
  tags:['seascape','sphere','triptych','collage'],
  use:'Make a new seascape by combining the sky, horizon and foreground of three different photographs.',
  interaction:'Pull each band of the globe independently. Up and Down choose a band, Left and Right turn it. Tap a band or press Enter to match the other two to it.',
  defaults:{paper:'#dde7eb',ink:'#041d2e',accent:'#fa5833',images:['@coast/7','@coast/0','@coast/6','@coast/4','@coast/9','@coast/3','@coast/2','@coast/8','@coast/5','@coast/1'],duration:2500}
}
export function mount(root,p,api){
  api.css(`.ocean{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline-offset:-4px;user-select:none}.ocean:active{cursor:grabbing}.ocean:focus-visible{outline-color:var(--ink)}`)
  const n=p.images.length,cycle=i=>(i%n+n)%n,angles=[-Math.PI/2,-.33,.33,Math.PI/2]
  const sea=api.el('canvas',{class:'ocean',role:'slider',tabindex:0,'aria-label':'Horizon photograph','aria-valuemin':1,'aria-valuemax':n},root)
  const c=sea.getContext('2d')
  if(!n||!c)return {seek(){},play(){}}
  const cache=api.el('div',{hidden:''},root)
  let r=1,x=0,y=0,px=1,q=[0,1,2],active=1,selected=cycle(1),drag,focus=false
  const scene=p.images.map(src=>{
    const im=api.el('img',{src,alt:''},cache)
    api.on(im,'load',()=>render(q));return im
  })
  const pitch=.2,co=Math.cos(pitch),si=Math.sin(pitch),arc=Math.PI*2/3
  function select(index){
    index=cycle(index)
    const changed=index!==selected;selected=index
    sea.setAttribute('aria-valuenow',index+1)
    sea.setAttribute('aria-label',['Sky','Horizon','Foreground'][active]+' photograph')
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index,band:active},bubbles:true,composed:true}))
  }
  function triangle(photo,A,B,C,U,V,du,dv){
    const a=(B[0]-A[0])/du,b=(B[1]-A[1])/du,d=(C[0]-A[0])/dv,e=(C[1]-A[1])/dv
    const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3
    c.save();c.beginPath()
    for(const pt of [A,B,C]){
      const dx=pt[0]-cx,dy=pt[1]-cy,f=1+.8/Math.max(1,Math.hypot(dx,dy))
      c.lineTo(cx+dx*f,cy+dy*f)
    }
    c.closePath();c.clip();c.setTransform(a,b,d,e,A[0]-U*a-V*d,A[1]-U*b-V*e)
    c.drawImage(photo,0,0);c.restore()
  }
  function render(next){
    q=next;c.clearRect(0,0,sea.width,sea.height)
    for(let k=2;k>=0;k--){
      const by=y+(k-1)*r*.159,top=angles[k],bottom=angles[k+1]
      function sphere(a,v){
        const radius=r*Math.cos(v),depth=radius*Math.cos(a)
        return [x+radius*Math.sin(a),by+co*r*Math.sin(v)+si*depth,co*depth-si*r*Math.sin(v)]
      }
      if(k>0){
        const rx=r*Math.cos(top),cy=by+r*Math.sin(top)*co
        c.fillStyle=p.accent;c.beginPath();c.ellipse(x,cy,rx,rx*si,0,0,Math.PI*2);c.fill()
        const g=c.createLinearGradient(x-r,0,x+r,0)
        g.addColorStop(0,'#0007');g.addColorStop(.31,'#0001');g.addColorStop(1,'#0005')
        c.fillStyle=g;c.fill()
        c.beginPath();c.ellipse(x,cy,rx*.83,rx*si*.83,0,0,Math.PI*2)
        c.lineWidth=Math.max(.6,r*.0025);c.strokeStyle=p.ink;c.stroke()
      }
      const cols=16,rows=5
      for(let index=Math.round(q[k])-1;index<=Math.round(q[k])+1;index++){
        const im=scene[cycle(index)],w=im.naturalWidth,h=im.naturalHeight
        const height=Math.min(h,w/1.055),width=height*1.055,u=(w-width)/2,v=(h-height)/2
        for(let i=0;i<cols;i++){
          const a=(index-q[k]-.5+i/cols)*arc,a1=a+arc/cols
          let A=sphere(a,top),B=sphere(a1,top)
          for(let j=0;j<rows;j++){
            const start=top+(bottom-top)*j/rows,finish=start+(bottom-top)/rows
            const D=sphere(a,finish),C=sphere(a1,finish)
            const light=(A[2]+B[2]+C[2]+D[2])/(4*r)
            if(light>-.009){
              const sy=v+(1+Math.sin(start))*height*.5,dv=(Math.sin(finish)-Math.sin(start))*height*.5
              if(width>0){
                triangle(im,A,B,D,u+i*width/cols,sy,width/cols,dv)
                triangle(im,C,D,B,u+(i+1)*width/cols,sy+dv,-width/cols,-dv)
              }
              c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.lineTo(C[0],C[1]);c.lineTo(D[0],D[1]);c.closePath()
              c.fillStyle=p.ink;c.globalAlpha=width?Math.max(0,.42*(1-light)**1.85):1;c.fill();c.globalAlpha=1
              if(i===0){
                c.strokeStyle=p.accent;c.lineWidth=Math.max(.75,r*.006)
                c.beginPath();c.moveTo(...A.slice(0,2));c.lineTo(...D.slice(0,2));c.stroke()
              }
            }
            A=D;B=C
          }
        }
      }
      if(focus&&k===active){
        c.beginPath();c.arc(x-r*1.096,by+(k-1)*r*.45,Math.max(2,r*.017),0,Math.PI*2)
        c.fillStyle=p.accent;c.fill()
      }
    }
  }
  api.resize((w,h)=>{
    px=Math.min(2,1550/Math.max(1,w,h))
    sea.width=Math.max(1,w*px);sea.height=Math.max(1,h*px)
    x=sea.width/2;y=sea.height/2;r=Math.max(1,Math.min(x*.834,y*.728))
    render(q)
  })
  select(1)
  function move(next){
    const from=q.slice()
    api.tween(750,t=>{
      const u=1-(1-t)**3
      render(from.map((v,i)=>v+(next[i]-v)*u))
      if(t===1)select(next[active])
    })
  }
  function match(){
    const target=Math.round(q[active])
    move(q.map(a=>target+Math.round((a-target)/n)*n))
  }
  api.on(sea,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();sea.setPointerCapture(e.pointerId)
    const h=(e.offsetY*px-y)/r
    active=h<-.24?0:h>.56?2:1
    drag={id:e.pointerId,x:e.clientX,from:q[active],vel:0,stamp:e.timeStamp}
    focus=false
  })
  api.on(sea,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(!drag.moved&&Math.abs(dx)<4)return
    drag.moved=true
    const next=q.slice()
    next[active]=drag.from-dx*px/(r*1.26)
    drag.vel=.46*drag.vel+.54*(next[active]-q[active])/Math.max(10,e.timeStamp-drag.stamp)
    drag.stamp=e.timeStamp
    render(next)
  })
  function release(e){
    if(drag?.id!==e.pointerId)return
    const d=drag;drag=null
    if(e.type==='pointerup'&&!d.moved)match()
    else move(q.map((v,i)=>Math.round(v+(i===active&&e.timeStamp-d.stamp<70?Math.min(2,Math.max(-2,d.vel*149)):0))))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(sea,name,release)
  api.on(sea,'blur',()=>{focus=false;render(q)})
  api.on(sea,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.key))return
    e.preventDefault();focus=true
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      active=(active+(e.key==='ArrowUp'?2:1))%3
      select(Math.round(q[active]));render(q)
    }else if(e.key==='Enter')match()
    else move(q.map((v,i)=>Math.round(v)+(i===active?(e.key==='ArrowLeft'?-1:1):0)))
  })
  function seek(t){
    function sweep(a){const z=Math.max(0,Math.min(1,(t-a)/.76));return z*z*(3-2*z)}
    render([3*sweep(0),1-2*sweep(.12),2+2*sweep(.24)])
    if(t===0||t===1)select(Math.round(q[active]))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
