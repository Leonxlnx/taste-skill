export const meta={
  id:'runout-groove',title:'Runout groove',kind:'text',
  tags:['vinyl','circular type','rotary'],
  use:'Cut a title around the grooves of an oversized record.',
  interaction:'Scrub the record and release to cue the next impression. Tap, press Enter, or use the arrow keys to advance.',
  ratio:1.55,defaults:{text:'B–SIDE',paper:'#f3ede1',ink:'#18181b',accent:'#eb4336',font:'Unbounded, Arial Black, sans-serif',duration:2200}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}')
  const vinyl=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+'. Rotate the record.'},root)
  const c=vinyl.getContext('2d')
  const base=document.createElement('canvas'), a=base.getContext('2d')
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const pieces=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter().segment(word)].map(item=>item.segment):Array.from(word)
  const type='800 180px '+p.font
  const turn=Math.PI*2,third=turn/3
  let w=0,h=0,ox=0,oy=0,radius=0,angle=0,drag=null,letters=[],size=1
  function cut(){
    if(!w||!h)return
    ox=w*.5; radius=Math.min(.472*w,.728*h)
    oy=Math.max(h*.5,h*.075+radius)
    a.fillStyle=p.paper;a.fillRect(0,0,w,h)
    a.save();a.translate(ox,oy)
    const ring=(r,col,opacity,lw=0)=>{
      a.beginPath();a.arc(0,0,radius*r,0,turn)
      a.globalAlpha=opacity
      if(lw){a.strokeStyle=col;a.lineWidth=lw;a.stroke()}
      else{a.fillStyle=col;a.fill()}
    }
    ring(1,p.ink,1)
    ring(.991,p.paper,.18,radius*.0024)
    for(let i=0;i<82;i++){
      const d=.391+i*.0071
      ring(d,p.paper,i%17===2?.2:.078+.035*Math.cos(i*.51),Math.max(.45,radius*.0019))
    }
    a.save();a.beginPath();a.arc(0,0,radius*.994,0,turn);a.clip()
    const glare=a.createConicGradient(-.36,0,0)
    for(const [x,y] of [[0,0],[.052,0],[.135,.19],[.18,.075],[.23,0],[.57,0],[.65,.17],[.72,0],[1,0]])glare.addColorStop(x,'rgba(249,250,255,'+y+')')
    a.globalAlpha=1;a.fillStyle=glare;a.fillRect(-radius,-radius,2*radius,2*radius);a.restore()
    ring(.373,p.paper,.42,radius*.003);ring(.357,p.accent,1);ring(.334,p.ink,.49,radius*.0035)
    ring(.201,p.ink,.21,radius*.0022);ring(.198,p.paper,.51,radius*.0025)
    ring(.043,p.ink,.12);ring(.026,p.ink,1);ring(.019,p.paper,1)
    a.restore()
    a.font=type
    const widths=pieces.map(g=>a.measureText(g).width)
    const total=widths.reduce((sum,z)=>sum+z,0)+Math.max(0,pieces.length-1)*3
    size=Math.min(.294*radius/180,1.756*.765*radius/Math.max(1,total))
    let off=-total/2
    letters=pieces.map((char,i)=>{
      const arc=(off+widths[i]/2)*size/(.765*radius)
      off+=widths[i]+3
      return {char,arc}
    })
    draw(angle)
  }
  function draw(rotation){
    angle=rotation
    if(!radius)return
    c.drawImage(base,0,0)
    c.save();c.translate(ox,oy);c.rotate(angle)
    c.fillStyle=p.paper;c.font=type;c.textAlign='center'
    for(let j=0;j<3;j++){
      for(const {char,arc} of letters){
        c.save();c.rotate(arc)
        c.translate(0,-radius*.664);c.scale(size,size);c.fillText(char,0,0);c.restore()
      }
      c.save();c.rotate(third/2)
      c.fillStyle=p.accent;c.beginPath();c.arc(0,-.766*radius,.031*radius,0,turn);c.fill();c.restore()
      c.rotate(third)
    }
    c.restore()
  }
  function seek(t){draw(third*t*t*(3-2*t))}
  function play(){drag=null;api.tween(p.duration,seek)}
  function cue(direction){
    const from=angle,to=(Math.round(angle/third)+direction)*third
    api.tween(p.duration*.68,t=>draw(from+(to-from)*(1-(1-t)**3)))
  }
  api.resize((a,b)=>{
    if(a<=0||b<=0)return
    const d=Math.min(devicePixelRatio||1,2,1610/Math.max(a,b))
    vinyl.width=base.width=w=Math.max(1,Math.round(a*d));vinyl.height=base.height=h=Math.max(1,Math.round(b*d))
    cut()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted)cut()}).catch(()=>{})
  function pointer(e){
    const b=vinyl.getBoundingClientRect()
    return Math.atan2((e.clientY-b.top)*h/b.height-oy,(e.clientX-b.left)*w/b.width-ox)
  }
  api.on(vinyl,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();vinyl.setPointerCapture(e.pointerId)
    drag={bearing:pointer(e),distance:0,speed:0,time:e.timeStamp}
  })
  api.on(vinyl,'pointermove',e=>{
    if(!drag||!e.isPrimary)return
    const next=pointer(e),diff=next-drag.bearing
    const delta=Math.atan2(Math.sin(diff),Math.cos(diff))
    drag.distance+=Math.abs(delta);drag.bearing=next
    drag.speed=.43*drag.speed+.57*delta/Math.max(8,e.timeStamp-drag.time)
    drag.time=e.timeStamp
    draw(angle+delta)
  })
  function release(e){
    if(!drag||!e.isPrimary)return
    const {distance,speed,time}=drag
    drag=null
    if(distance<.025&&e.type==='pointerup'){cue(1);return}
    const carry=e.timeStamp-time<98?Math.max(-third,Math.min(third,168*speed)):0
    const from=angle,to=Math.round((angle+carry)/third)*third
    api.tween(790,t=>draw(from+(to-from)*(1-(1-t)**3)))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(vinyl,name,release)
  api.on(vinyl,'keydown',e=>{
    if([' ','Enter','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();cue(e.key==='ArrowLeft'?-1:1)}
  })
  return {seek,play}
}
