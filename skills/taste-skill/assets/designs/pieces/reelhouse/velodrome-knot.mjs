export const meta={
  id:'velodrome-knot',title:'Velodrome knot',kind:'component',ratio:1.75,
  tags:['Möbius strip','sport','photography','mesh'],
  use:'Review a sequence of action photographs printed along a twisted, gridded track.',
  interaction:'Flick sideways to run the track. Drag up or down to bank it. Tap a frame or press an arrow key to bring a photograph around the twist.',
  defaults:{paper:'#181a1b',ink:'#15181d',accent:'#d8fa44',images:['@motion/0','@motion/4','@motion/5','@motion/7','@motion/8','@motion/9','@motion/2','@motion/3'],duration:2550}
}
export function mount(root,p,api){
  api.css(`.track{display:block;width:100%;height:100%;cursor:grab;outline-offset:-4px;touch-action:pan-y;user-select:none}.track:focus-visible{outline-color:var(--accent)}.track:active{cursor:grabbing}`)
  const n=p.images.length, mod=i=>(i%n+n)%n,clamp=(lo,hi,x)=>Math.max(lo,Math.min(hi,x))
  const canvas=api.el('canvas',{class:'track',tabindex:0,role:'slider','aria-label':'Action photographs','aria-valuemin':1,'aria-valuemax':n},root)
  const c=canvas.getContext('2d')
  if(!c||!n)return {seek(){},play(){}}
  const assets=api.el('div',{hidden:''},root)
  let distance=0,tilt=.54,selected=0,scale=1,cx=0,cy=0,drag,pieces=[],px=1
  const photos=p.images.map(url=>{
    const img=api.el('img',{src:url,alt:''},assets)
    api.on(img,'load',()=>draw(distance,tilt))
    return img
  })
  // One half twist. The near straight is wider in the photograph than the outer turn.
  function point(a,v){
    const twist=v*Math.sin(a/2)
    const x=(1.34+.455*twist)*Math.sin(a),z=(.91+.39*twist)*Math.cos(a)
    const y=.437*v*Math.cos(a/2)-.11*Math.sin(2*a)+.11*Math.sin(3*a)
    const h=y*Math.cos(tilt)+z*Math.sin(tilt),depth=z*Math.cos(tilt)-y*Math.sin(tilt)
    const f=scale*4.8/(4.8-depth)
    return {x:cx+f*(x*.95+h*.312),y:cy+f*(h*.95-x*.312),z:depth}
  }
  function path(points){
    c.beginPath();c.moveTo(points[0].x,points[0].y)
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y)
    c.closePath()
  }
  // Affine pieces share texture coordinates and overlap by a fraction of a pixel.
  function triangle(im,a,b,d,source,x0,y0,dx,dy){
    const xx=(b.x-a.x)/dx, yx=(b.y-a.y)/dx, xy=(d.x-a.x)/dy, yy=(d.y-a.y)/dy
    const u=source.x+x0*source.w,v=source.y+y0*source.h
    const mx=(a.x+b.x+d.x)/3,my=(a.y+b.y+d.y)/3
    c.save()
    path([a,b,d].map(q=>{
      const f=1+.8/Math.max(1,Math.hypot(q.x-mx,q.y-my))
      return {x:mx+(q.x-mx)*f,y:my+(q.y-my)*f}
    }));c.clip()
    c.setTransform(xx/source.w,yx/source.w,xy/source.h,yy/source.h,a.x-xx*u/source.w-xy*v/source.h,a.y-yx*u/source.w-yy*v/source.h)
    c.drawImage(im,0,0);c.restore()
  }
  function draw(d,b){
    distance=d;tilt=b
    c.clearRect(0,0,canvas.width,canvas.height);pieces=[]
    const step=Math.PI/4,start=Math.floor(d-4.5)
    for(let slot=start;slot<=d+4.5;slot++){
      const index=mod(slot),img=photos[index],iw=img.naturalWidth,ih=img.naturalHeight
      const w=Math.min(iw,ih*1.35),h=w/1.35
      const source={w,h,x:(iw-w)/2,y:(ih-h)/2}
      for(let j=0;j<8;j++){
        const s0=(slot-d-.5+j/8)*step,s1=s0+step/8
        if(s0>=Math.PI||s1<=-Math.PI)continue
        const a=Math.max(s0,-Math.PI),z=Math.min(s1,Math.PI)
        const left=[],right=[]
        for(const v of [-1,-.88,0,.88,1]){left.push(point(a,v));right.push(point(z,v))}
        const q=[left[0],right[0],right[4],left[4]]
        const normal=(q[1].x-q[0].x)*(q[3].y-q[0].y)-(q[1].y-q[0].y)*(q[3].x-q[0].x)
        pieces.push({left,right,q,index,slot,img,source,j,s0,s1,a,z,normal,depth:(left[2].z+right[2].z)/2})
      }
    }
    pieces.sort((a,b)=>a.depth-b.depth)
    for(const f of pieces){
      const {left:L,right:R,q,img,source,j,s0,s1,a,z,normal,depth}=f
      path(q);c.fillStyle=c.strokeStyle=p.accent;c.lineWidth=.9;c.fill();c.stroke()
      const photo=normal>0&&j>0&&j<7&&source.w>0
      if(photo){
        const x=(j-1+(a-s0)/(s1-s0))/6,dx=(z-a)/(s1-s0)/6
        for(let l=1;l<3;l++){
          triangle(img,L[l],R[l],L[l+1],source,x,(l-1)/2,dx,.5)
          triangle(img,R[l+1],L[l+1],R[l],source,x+dx,l/2,-dx,-.5)
        }
      }
      c.lineWidth=Math.max(.65,scale*.0036);c.strokeStyle=p.ink;c.beginPath()
      for(let k=0;k<=8;k++){
        if(photo&&k>0&&k<8)continue
        const v=k/4-1,A=point(a,v),B=point(z,v)
        c.moveTo(A.x,A.y);c.lineTo(B.x,B.y)
      }
      if(!photo||j===1){c.moveTo(L[0].x,L[0].y);c.lineTo(L[4].x,L[4].y)}
      c.stroke()
      path(q);c.fillStyle=p.ink;c.globalAlpha=clamp(0,.42,(1-depth)*.16);c.fill();c.globalAlpha=1
    }
  }
  function select(index){
    index=mod(index);const changed=index!==selected;selected=index
    canvas.setAttribute('aria-valuenow',index+1)
    if(changed)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  select(0)
  api.resize((w,h)=>{
    px=Math.min(2,1800/Math.max(1,w,h))
    canvas.width=Math.max(1,w*px);canvas.height=Math.max(1,h*px)
    cx=canvas.width/2;cy=canvas.height*.47
    scale=Math.max(1,Math.min(canvas.width*.283,canvas.height*.414))
    draw(distance,tilt)
  })
  function coast(target,bank=tilt){
    const d=distance,b=tilt
    api.tween(500+Math.min(610,Math.abs(target-d)*154),t=>{
      const u=1-(1-t)**3
      draw(d+(target-d)*u,b+(bank-b)*u)
      if(t===1)select(target)
    })
  }
  api.on(canvas,'pointerdown',e=>{
    if(drag||e.button)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    let hit
    for(const f of pieces){
      path(f.q)
      if(c.isPointInPath(e.offsetX*px,e.offsetY*px))hit=f.slot
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:distance,b:tilt,at:e.timeStamp,v:0,hit}
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const x=(e.clientX-drag.x)*px,y=(e.clientY-drag.y)*px
    if(!drag.moved&&Math.hypot(x,y)<4*px)return
    drag.moved=true
    const d=drag.d-x/scale
    drag.v=.45*drag.v+.55*(d-distance)/Math.max(10,e.timeStamp-drag.at)
    drag.at=e.timeStamp
    draw(d,clamp(.17,.61,drag.b+.52*y/scale))
  })
  function release(e){
    if(drag?.id!==e.pointerId)return
    const a=drag;drag=null
    if(e.type==='pointerup'&&!a.moved)coast(a.hit??Math.round(distance)+1)
    else coast(Math.round(distance+(e.timeStamp-a.at<95?clamp(-4,4,a.v*195):0)))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(canvas,name,release)
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-.1,ArrowDown:.1}[e.key]
    if(!d)return
    e.preventDefault();coast(Math.round(distance)+(Math.abs(d)===1?d:0),Math.abs(d)<1?clamp(.17,.61,tilt+d):tilt)
  })
  function seek(t){
    draw(4*t*t*(3-2*t),.54-.23*Math.sin(Math.PI*t))
    if(t===1||t===0)select(t*4)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
