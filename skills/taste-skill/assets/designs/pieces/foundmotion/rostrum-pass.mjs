export const meta={
  id:'rostrum-pass',title:'Rostrum pass',kind:'component',ratio:1.9,
  tags:['documentary','camera path','photography','storyboard'],
  use:'Plot a camera move through a still. The enlarged projection tracks the path at constant speed between the opening and closing holds.',
  interaction:'Trace a path on the wide view. Scrub on the close view. Arrows steer, Enter adds a point, Space plays, and Escape restores the original move.',
  defaults:{images:['@people/1'],paper:'#120f09',ink:'#ffeed2',accent:'#feca4a',duration:6200,
    path:[[.17,.37],[.205,.39],[.25,.47],[.34,.59],[.45,.56],[.51,.5],[.55,.403],[.623,.382],[.698,.425],[.802,.455]],zoom:3.85}
}
export function mount(root,p,api){
  api.css(`
    .rostrum{display:block;width:100%;height:100%;cursor:crosshair;touch-action:pan-y}
    .rostrum:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'rostrum',tabindex:'0',role:'group','aria-label':'Camera track. Arrows position the crop. Enter sets a waypoint. Space plays. Escape restores.'},root)
  const c=canvas.getContext('2d'),image=api.el('img',{alt:''})
  const clamp=(n,max=1)=>Math.min(max,Math.max(0,n))
  const initial=p.path?.length?p.path.map(([x,y])=>[clamp(x),clamp(y)]):[[.25,.5],[.75,.5]]
  let track=initial.slice(),point=track[track.length-1],W=1,H=1,wide,detail,edit=false,drag
  function locate(t){
    const dist=track.map(([x,y],i)=>i?Math.hypot((x-track[i-1][0])*wide.w,(y-track[i-1][1])*wide.h):0)
    let d=t*dist.reduce((a,b)=>a+b,0)
    for(let i=1;i<track.length;i++){
      if(dist[i]&&d<=dist[i]){
        const a=track[i-1],b=track[i]
        return a.map((v,k)=>v+(b[k]-v)*d/dist[i])
      }
      d-=dist[i]
    }
    return track[track.length-1]
  }
  function draw(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    if(!image.naturalWidth)return
    const ix=image.naturalWidth,iy=image.naturalHeight
    const {w,h}=wide
    const width=Math.max(w/ix,h/iy)*ix,height=width*iy/ix
    const dx=(w-width)/2,dy=(h-height)/2
    const zoom=Math.max(1.3,Math.min(10,+p.zoom||3.85))
    const r=Math.min(w/detail.w,h/detail.h,Math.max(w/detail.w,h/detail.h)/zoom)
    const bw=detail.w*r,bh=detail.h*r
    const x=clamp(point[0]*w-bw/2,w-bw),y=clamp(point[1]*h-bh/2,h-bh)
    c.save()
    c.beginPath();c.rect(0,0,w,h);c.clip()
    c.drawImage(image,dx,dy,width,height)
    c.fillStyle=p.paper;c.globalAlpha=.31
    c.beginPath();c.rect(0,0,w,h);c.rect(x,y,bw,bh);c.fill('evenodd')
    c.globalAlpha=1
    const pen=Math.max(1.4,Math.min(w,h)*.0043)
    c.strokeStyle=p.accent;c.fillStyle=p.accent
    c.lineJoin='round';c.lineCap='round';c.lineWidth=pen
    c.beginPath()
    track.forEach(([u,v],i)=>i?c.lineTo(u*w,v*h):c.moveTo(u*w,v*h))
    c.stroke()
    for(const mark of [track[0],track[track.length-1],point]){
      c.beginPath();c.arc(mark[0]*w,mark[1]*h,pen*2.35,0,Math.PI*2);c.fill()
    }
    c.strokeStyle=p.ink;c.lineWidth=pen*.65;c.strokeRect(x,y,bw,bh)
    c.restore()
    c.drawImage(image,(x-dx)*ix/width,(y-dy)*iy/height,bw*ix/width,bh*iy/height,detail.x,detail.y,detail.w,detail.h)
  }
  function scrub(t){point=locate(clamp(t));draw()}
  function seek(t){
    const u=clamp((t-.05)/.90)
    const t0=.12
    const d=u<t0?u*u/(2*t0):u>1-t0?1-t0-(1-u)*(1-u)/(2*t0):u-t0/2
    scrub(d/(1-t0))
  }
  function play(){edit=false;api.tween(p.duration,seek)}
  function move(e){
    if(drag?.id!==e.pointerId)return
    const x=W*(e.clientX-drag.r.left)/drag.r.width,y=H*(e.clientY-drag.r.top)/drag.r.height
    if(drag.crop){
      scrub((x-detail.x)/detail.w)
      return
    }
    const next=[clamp(x/wide.w),clamp(y/wide.h)]
    if(track.length&&Math.hypot((next[0]-point[0])*wide.w,(next[1]-point[1])*wide.h)<Math.min(W,H)*.012)return
    point=next
    if(track.length>=450)track=track.filter((_,i)=>!(i%2))
    track.push(point)
    draw()
  }
  api.on(canvas,'pointerdown',e=>{
    if(drag||e.button!==0)return
    api.stop();edit=false
    const r=canvas.getBoundingClientRect()
    const crop=(e.clientX-r.left)*W/r.width>wide.w||(e.clientY-r.top)*H/r.height>wide.h
    drag={r,id:e.pointerId,crop,old:track,from:point}
    if(!crop)track=[]
    canvas.setPointerCapture(e.pointerId)
    move(e)
  })
  api.on(canvas,'pointermove',move)
  api.on(canvas,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const run=!drag.crop&&track.length>2
    drag=null
    if(run)play()
  })
  api.on(canvas,'lostpointercapture',e=>{
    if(e.pointerId!==drag?.id)return
    track=drag.old;point=drag.from;drag=null;draw()
  })
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Escape','Enter',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' ')return play()
    if(e.key==='Escape'){track=initial.slice();point=track[track.length-1];edit=false}
    else if(e.key==='Enter'){track=edit?[...track,point]:[point];edit=true}
    else {
      const d=e.shiftKey ? .01 : .045
      point=[clamp(point[0]+d*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))),clamp(point[1]+d*((e.key==='ArrowDown')-(e.key==='ArrowUp')))]
    }
    draw()
  })
  api.resize((w,h)=>{
    const d=Math.min(1.55,1750/Math.max(1,w,h))
    W=canvas.width=Math.max(8,Math.round(w*d));H=canvas.height=Math.max(8,Math.round(h*d))
    const row=w>h*1.24,gap=Math.max(1,Math.floor(Math.min(W,H)*.006))
    wide={w:row?Math.round(.65*W):W,h:row?H:Math.round(.54*H)}
    detail=row?{x:wide.w+gap,y:0,w:W-wide.w-gap,h:H}:{x:0,y:wide.h+gap,w:W,h:H-wide.h-gap}
    draw()
  })
  api.on(image,'load',draw)
  if(p.images?.[0])image.src=p.images[0]
  return {seek,play}
}
