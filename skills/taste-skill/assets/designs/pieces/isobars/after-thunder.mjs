export const meta={
  id:'after-thunder',title:'After thunder',kind:'component',ratio:1.55,
  tags:['lightning','sound','propagation','weather'],
  use:'Visualise how far a pulse of sound travels in a chosen interval. The illustration uses a fixed speed in metres per second and an accelerated clock.',
  interaction:'Press and hold the storm or the space bar to send a pulse. Release to stop it. Arrows adjust the elapsed time in tenths of a second.',
  defaults:{paper:'#303269',ink:'#101734',accent:'#faf6b6',mist:'#979ada',font:'Anton, Impact, sans-serif',speed:343,delay:5.7,duration:5750}
}
export function mount(root,p,api) {
  api.css('.storm{display:block;width:100%;height:100%;outline-offset:-4px;cursor:pointer;touch-action:pan-y}.storm:focus-visible{outline-color:var(--accent)}')
  const face=api.el('canvas',{class:'storm',tabindex:0,role:'slider','aria-label':'Sound travel time in seconds','aria-valuemin':0,'aria-valuemax':12},root)
  const back=api.el('canvas'),land=api.el('canvas')
  const c=face.getContext('2d'),sky=back.getContext('2d'),hill=land.getContext('2d')
  const speed=Math.max(1,Math.min(1500,+p.speed||343)),clamp=v=>Math.min(12,Math.max(0,v))
  let w=1,h=1,s=1,x=0,y=0,d=1,delay=clamp(+p.delay||0),pressed=null,branches=[]
  function build() {
    let seed=1273
    function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
    x=w*(w<h?.26:.315);y=.737*h
    sky.fillStyle=p.mist
    sky.beginPath();sky.moveTo(0,.63*h)
    for(let i=0;i<50;i++){
      const u=i/49
      sky.lineTo(w*u,h*(.56+.09*Math.sin(u*4.9)+.04*Math.sin(13*u)+random()*.021))
    }
    sky.lineTo(w,h);sky.lineTo(0,h);sky.closePath();sky.globalAlpha=.41;sky.fill()
    // Storm bands are clipped to successive, scalloped cloud fronts.
    for(let j=0;j<3;j++){
      sky.globalAlpha=1
      sky.fillStyle=j===1?p.paper:j===2?p.ink:p.mist
      sky.beginPath();sky.moveTo(0,0)
      for(let i=-1;i<=17;i++){
        const a=i/16,b=h*(.12+.128*Math.cos(a*4.8-.9)+.03*random()-.045*j)
        sky.quadraticCurveTo(w*(a-.04),b+.09*h,a*w,b)
      }
      sky.lineTo(w,0);sky.closePath();sky.fill()
    }
    sky.strokeStyle=p.mist
    const rain=Math.round(w/s*84)
    for(let i=0;i<rain;i++){
      const a=w*random(),b=h*(.08+random()*.55),l=h*(.08+.22*random())
      if(a>.52*w&&a<.925*w)continue
      sky.globalAlpha=.11+random()*.2;sky.lineWidth=.002*s
      sky.beginPath();sky.moveTo(a,b);sky.lineTo(a-l*.29,b+l);sky.stroke()
    }
    const ridge=u=>y+h*(.12*Math.sin((u-x/w)*5.72)+.024*Math.sin((u-x/w)*24))
    hill.fillStyle=p.ink;hill.beginPath();hill.moveTo(0,h)
    for(let i=0;i<=150;i++)hill.lineTo(w*i/150,ridge(i/150))
    hill.lineTo(w,h);hill.closePath();hill.fill()
    function fir(u,v,z){
      hill.beginPath();hill.moveTo(u,v-z)
      for(const sign of [-1,1]){
        hill.moveTo(u,v-z)
        for(let i=1;i<=7;i++){
          const m=i/7
          hill.lineTo(u+sign*(.023+.18*m)*z,v-z+z*.91*m)
          hill.lineTo(u+sign*.063*m*z,v-z+z*.84*m)
        }
        hill.lineTo(u+sign*.051*z,v+z*.18);hill.lineTo(u,v+z*.18)
      }
      hill.fill()
    }
    for(let i=0;i<157;i++){
      const u=random()
      if(Math.abs(u-x/w)>.046)fir(u*w,ridge(u),(.016+.127*random()**3)*s)
    }
    // A repeatable fork topology keeps the bolt still while its sound travels.
    branches=[]
    function split(start,end,power,depth){
      const pts=[start]
      function walk(a,b,n,scale) {
        if(!n){pts.push(b);return}
        const m=[(a[0]+b[0])/2+(random()-.5)*scale,(a[1]+b[1])/2+(random()-.5)*scale*.33]
        walk(a,m,n-1,scale*.54);walk(m,b,n-1,scale*.54)
      }
      walk(start,end,depth?5:7,power)
      branches.push({pts,depth})
      if(depth===2)return
      const count=depth?3:12
      for(let j=0;j<count;j++){
        const a=pts[Math.floor((.08+.71*random())*pts.length)],sign=random()<.52?-1:1
        const reach=(.46+random()*.46)*power
        split(a,[a[0]+reach*sign,Math.min(y,a[1]+reach*(.27+random()))],power*.29,depth+1)
      }
    }
    split([x+.081*w,-.03*h],[x,y],.256*s,0)
  }
  function show(k) {
    delay=clamp(k)
    const km=delay*speed/1000
    c.clearRect(0,0,w,h);c.drawImage(back,0,0,w,h)
    c.strokeStyle=p.accent;c.lineJoin='round'
    const radius=km*s*.176
    for(let i=0;i<6;i++){
      const r=radius-i*s*.046
      if(r<=0)continue
      c.lineWidth=(i===0?.0035:.0017)*s;c.globalAlpha=.68/(1+i*.7)
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
    }
    c.globalAlpha=1
    for(const branch of branches){
      c.globalAlpha=branch.depth===0?1:branch.depth===1?.83:.44
      c.lineWidth=Math.max(.44,[.009,.0032,.0013][branch.depth]*s)
      c.beginPath()
      for(const [u,v] of branch.pts)c.lineTo(u,v)
      c.stroke()
    }
    c.globalAlpha=1;c.drawImage(land,0,0,w,h)
    const u=w*.721,v=h*.365,F=Math.min(.179*w,.258*h)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=p.accent;c.strokeStyle=p.paper;c.lineWidth=.028*F
    function word(txt,x,y,max){
      c.strokeText(txt,x,y,max);c.fillText(txt,x,y,max)
    }
    c.font=F+'px '+p.font;word(km.toFixed(2),u,v,.4*w)
    c.font=.26*F+'px '+p.font;word('km',u,v+F*.716,.12*w)
    const count=delay.toFixed(1)+' s'
    c.font=.077*s+'px '+p.font
    c.fillText(count,w*.5,h-.092*s,.234*w)
    for(let i=0;i<2;i++){
      c.beginPath()
      for(let j=0;j<105;j++){
        const a=j/104,fall=Math.exp(-a*3.1)
        const pulse=Math.sin(a*80-delay*2.7)*Math.sin(31*a+delay)*fall
        c.lineTo(w*(.5+(i?1:-1)*(.136+.298*a)),h-s*(.092+.048*pulse))
      }
      c.lineWidth=.0025*s;c.strokeStyle=p.accent;c.stroke()
    }
    face.setAttribute('aria-valuenow',delay.toFixed(1))
    face.setAttribute('aria-valuetext',delay.toFixed(1)+' seconds, '+km.toFixed(2)+' kilometres')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h);d=Math.min(2,1460/Math.max(w,h))
    for(const el of [face,back,land]){
      el.width=Math.max(1,Math.round(w*d));el.height=Math.max(1,Math.round(h*d))
      el.getContext('2d').setTransform(d,0,0,d,0,0)
    }
    build();show(delay)
  })
  function seek(t){show(12*t)}
  function hold(id){
    api.stop();pressed=id
    if(api.reduced)show(delay>=12?0:delay+1)
    else api.tween(p.duration,seek)
  }
  function release(id){if(id===pressed){api.stop();pressed=null}}
  api.on(face,'pointerdown',e=>{
    if(e.isPrimary&&e.button===0){face.setPointerCapture(e.pointerId);hold(e.pointerId)}
  })
  api.on(face,'lostpointercapture',e=>release(e.pointerId))
  api.on(face,'keydown',e=>{
    if(e.key===' '){e.preventDefault();if(!e.repeat)hold('key');return}
    const n={ArrowUp:delay+.1,ArrowRight:delay+.1,ArrowDown:delay-.1,ArrowLeft:delay-.1,Home:0,End:12}[e.key]
    if(n==null)return
    api.stop();e.preventDefault();show(n)
  })
  api.on(face,'keyup',e=>{if(e.key===' ')release('key')})
  api.on(face,'blur',()=>release('key'))
  return {seek,play(){api.tween(p.duration,seek)}}
}
