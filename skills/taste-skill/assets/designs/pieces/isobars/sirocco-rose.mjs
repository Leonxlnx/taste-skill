export const meta={
  id:'sirocco-rose',title:'Sirocco rose',kind:'component',ratio:1.28,
  tags:['wind rose','frequency','direction','engraving'],
  use:'Compare the share of wind observations from each bearing. Supply sixteen counts clockwise from north. The radial length of each engraved fan is proportional to its count.',
  interaction:'Turn around the hub or tap a fan to read its share. Use the arrows to visit adjacent bearings and Enter to find the prevailing wind.',
  defaults:{paper:'#ed6046',ink:'#451427',accent:'#fff7d6',font:'Barlow Condensed, Impact, sans-serif',counts:[14,8,7,9,13,22,32,49,41,22,14,24,36,26,12,10],bearing:7,duration:6200}
}
export function mount(root,p,api) {
  const names=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']
  const values=names.map((_,i)=>Math.min(1e9,Math.max(0,Number(p.counts?.[i])||0)))
  const total=values.reduce((a,b)=>a+b,0),highest=Math.max(...values),main=values.indexOf(highest)
  const turn=Math.PI/8,ring=k=>((k%16)+16)%16
  const getShare=i=>total?100*values[i]/total:0
  api.css('.rose{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab;outline-offset:-4px}.rose:active{cursor:grabbing}')
  const dial=api.el('canvas',{class:'rose',role:'slider',tabindex:0,'aria-label':'Wind from bearing','aria-valuemin':0,'aria-valuemax':15},root)
  const c=dial.getContext('2d')
  let angle=ring(Math.round(+p.bearing||0)),last=angle,d=1,w=1,h=1,R=1,cx=0,cy=0,grab=null
  function frame(q){
    angle=q
    const focus=ring(Math.round(q))
    c.clearRect(0,0,w,h);c.save();c.translate(cx,cy)
    c.lineCap='round'
    c.strokeStyle=p.ink
    for(let i=0;i<96;i++){
      const a=i*turn/6,major=i%6===0
      c.save();c.rotate(a)
      c.globalAlpha=major?.7:.4;c.lineWidth=Math.max(.56,R*(major?.007:.003))
      c.beginPath();c.moveTo(0,-.974*R);c.lineTo(0,-(major?1.014:.989)*R);c.stroke()
      c.restore()
    }
    for(let i=0;i<16;i++){
      const a=i*turn,len=.641*(values[i]/(highest||1)),base=.284
      const strength=Math.max(0,1-Math.abs(ring(q-i+8)-8))
      const selected=i===focus
      c.save();c.rotate(a);c.scale(R,R)
      c.strokeStyle=selected?p.accent:p.ink;c.fillStyle=selected?p.accent:p.ink
      c.lineWidth=.004
      if(len>0){
        // Each strand starts tangent to the hub and turns towards its measured bearing.
        const count=21
        for(let j=0;j<count;j++){
          const v=j/(count-1)*2-1,span=len*(.97-.11*v*v+.03*v)
          const b=.162*v,g=.17*v
          c.beginPath();c.moveTo(base*Math.sin(b),-base*Math.cos(b))
          c.bezierCurveTo(.072*v+.074*len,-base-.18*span,(base+.6*span)*Math.sin(g)+.042*len,-base-.6*span,(base+span)*Math.sin(g*.82),-(base+span)*Math.cos(g*.82))
          c.lineWidth=(j===0||j===count-1?.006:.0038)+strength*.0018
          c.stroke()
        }
        c.beginPath()
        for(let j=0;j<=32;j++){
          const v=j/16-1,span=len*(.97-.11*v*v+.03*v),g=.17*v
          c.lineTo((base+span)*Math.sin(g*.82),-(base+span)*Math.cos(g*.82))
        }
        c.lineWidth=.006;c.stroke()
      }
      if(strength>0){
        c.globalAlpha=strength;c.fillStyle=p.accent
        c.beginPath();c.moveTo(-.025,-.953);c.lineTo(0,-.921);c.lineTo(.025,-.953);c.fill()
      }
      c.restore()
    }
    c.fillStyle=p.ink;c.textBaseline='middle';c.textAlign='center'
    for(let i=0;i<16;i+=4){
      c.font='600 '+.098*R+'px '+p.font
      c.fillText(names[i],Math.sin(i*turn)*1.103*R,-Math.cos(i*turn)*1.103*R,.166*R)
    }
    // A rotating cartouche links the value to its source.
    c.fillStyle=p.ink;c.beginPath();c.arc(0,0,.261*R,0,Math.PI*2);c.fill()
    c.save();c.rotate(q*turn);c.fillStyle=p.accent
    c.beginPath();c.moveTo(-.028*R,-.24*R);c.lineTo(0,-.288*R);c.lineTo(.028*R,-.24*R);c.fill();c.restore()
    c.fillStyle=p.accent;c.font='600 '+.187*R+'px '+p.font
    c.fillText(names[focus],0,-.044*R,.37*R)
    c.font='500 '+.096*R+'px '+p.font
    const share=total?getShare(focus).toFixed(1)+'%':'—'
    c.fillText(share,0,.094*R,.357*R)
    c.restore()
    dial.setAttribute('aria-valuenow',focus)
    dial.setAttribute('aria-valuetext',names[focus]+', '+values[focus]+' observations, '+share)
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);d=Math.min(2.4,1840/Math.max(w,h))
    R=Math.min(w,h)*.418;cx=w/2;cy=h/2
    dial.width=Math.round(w*d);dial.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);frame(angle)
  })
  function choose(n,ease=false){
    const target=ring(Math.round(n)),from=angle,to=from+ring(target-from+8)-8
    api.stop()
    if(ease)api.tween(245,t=>frame(from+(to-from)*(1-(1-t)**3)))
    else frame(target)
    if(last!==target){
      last=target
      root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
    }
  }
  function point(e,first){
    const r=dial.getBoundingClientRect()
    const x=(e.clientX-r.left)*w/r.width-cx,y=(e.clientY-r.top)*h/r.height-cy
    if(Math.hypot(x,y)>.23*R)choose(Math.atan2(x,-y)/turn,first)
    else if(first)choose(main,true)
  }
  api.on(dial,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    grab=e.pointerId;dial.setPointerCapture(grab);point(e,true)
  })
  api.on(dial,'pointermove',e=>{if(e.pointerId===grab)point(e,false)})
  api.on(dial,'lostpointercapture',()=>{grab=null})
  api.on(dial,'keydown',e=>{
    const jump={ArrowLeft:last-1,ArrowDown:last-1,ArrowRight:last+1,ArrowUp:last+1,Home:0,End:15,Enter:main}[e.key]
    if(jump!=null){e.preventDefault();choose(jump,true)}
  })
  function seek(t){const q=main-11+11*(.5-.5*Math.cos(t*Math.PI));last=ring(Math.round(q));frame(q)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
