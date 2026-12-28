export const meta = {
  id:'gale-engraver', title:'Gale engraver', kind:'component', ratio:1.55,
  tags:['pressure','weather','map','isobars'],
  use:'Move a model low across an engraved sea chart. Read the pressure at the fixed buoy from the same field that draws the two-hectopascal contours.',
  interaction:'Place the eye by dragging or tapping the chart. Arrows move it in two dimensions. Enter restores the original position.',
  defaults:{paper:'#0b4345',ink:'#f3f5d9',accent:'#ff8d6a',land:'#062c2f',font:'Newsreader, Georgia, serif',core:976,ambient:1024,buoy:[0.24,0.65],eye:[0.61,0.4],duration:6400}
}

export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;touch-action:none;cursor:crosshair;outline-offset:-4px}')
  const chart=api.el('canvas',{role:'slider',tabindex:0,'aria-label':'Pressure at buoy. Arrow keys move the low.'},root)
  const c=chart.getContext('2d'),tau=2*Math.PI
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const value=(n,f)=>Number.isFinite(+n)?+n:f
  const base=clamp(value(p.core,976),860,1040)
  const high=clamp(value(p.ambient,1024),base+6,base+84)
  chart.setAttribute('aria-valuemin',base)
  chart.setAttribute('aria-valuemax',high)
  const start=[clamp(value(p.eye?.[0],.61),.13,.87),clamp(value(p.eye?.[1],.4),.15,.85)]
  const buoy=[clamp(value(p.buoy?.[0],.24),.135,.865),clamp(value(p.buoy?.[1],.65),.14,.86)]
  let w=1,h=1,s=1,x=start[0],y=start[1],coasts=[],pointer=null
  // A pair of reversible shears produces a slanted pressure trough.
  const shearX=v=>.26*v+.053*Math.sin(v*7)
  const shearY=u=>-.39*u+.042*Math.sin(u*6)
  const reach=a=>1+.076*Math.sin(a*3+1)+.035*Math.cos(a*5)
  function project(radius,a) {
    const r=radius*reach(a),v=.77*r*Math.sin(a),u=r*Math.cos(a)+shearX(v)
    return [x*w+u*s,y*h+(v+shearY(u))*s]
  }
  function pressure() {
    const u=(buoy[0]-x)*w/s,v=(buoy[1]-y)*h/s-shearY(u)
    const a=u-shearX(v),b=v/.77
    const radius=Math.hypot(a,b)/reach(Math.atan2(b,a))
    return high-(high-base)*Math.exp(-2.85*radius*radius)
  }
  function coast(points) {
    const out=[]
    function split(a,b,n,seed) {
      if(!n){out.push(b);return}
      const d=Math.sin(seed*90.15)*.27,mid=[.5*(a[0]+b[0])+(b[1]-a[1])*d,.5*(a[1]+b[1])-(b[0]-a[0])*d]
      split(a,mid,n-1,seed*2)
      split(mid,b,n-1,seed*2+1)
    }
    const vertices=points.map(([a,b])=>[w*a,h*b])
    out.push(vertices[0])
    for(let i=1;i<vertices.length;i++)split(vertices[i-1],vertices[i],4,i+3)
    return out
  }
  function render() {
    if(w<2||h<2)return
    c.clearRect(0,0,w,h)
    c.lineJoin='round'
    c.lineCap='round'
    c.strokeStyle=p.ink;c.globalAlpha=.22;c.lineWidth=.65
    c.beginPath()
    for(let i=w/2%(.218*s);i<w;i+=s*.218){c.moveTo(i,0);c.lineTo(i,h)}
    for(let i=h/2%(.218*s);i<h;i+=s*.218){c.moveTo(0,i);c.lineTo(w,i)}
    c.stroke()
    for(const shape of coasts){
      c.beginPath()
      shape.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b))
      c.closePath()
      c.globalAlpha=1;c.fillStyle=p.land;c.fill()
      c.globalAlpha=.29;c.strokeStyle=p.accent;c.lineWidth=.014*s;c.stroke()
      c.globalAlpha=.95;c.lineWidth=Math.max(.65,s*.002);c.stroke()
    }
    const f=Math.max(.031*s,Math.min(11,.044*s)),bx=buoy[0]*w,by=buoy[1]*h
    c.textAlign='center';c.textBaseline='middle'
    for(let i=1;base+2*i<high;i++){
      const level=base+2*i,r=Math.sqrt(-Math.log((high-level)/(high-base))/2.85)
      const heavy=i%4===0
      c.beginPath()
      for(let j=0;j<=152;j++){
        const [u,v]=project(r,j*tau/152)
        j?c.lineTo(u,v):c.moveTo(u,v)
      }
      c.closePath();c.globalAlpha=heavy?.95:.64
      c.lineWidth=Math.max(.6,(heavy?.0027:.00135)*s)
      c.strokeStyle=p.ink;c.stroke()
      if(!heavy)continue
      const angle=-2.13+(i%12)*.038
      for(const a of [angle,angle+Math.PI]){
        const [u,v]=project(r,a),[u1,v1]=project(r,a+.004)
        if(u<f*1.6||v<f||u>w-f*1.6||v>h-f||Math.hypot(u-bx,v-by)<.19*s)continue
        c.save();c.translate(u,v)
        const turn=Math.atan2(v1-v,u1-u)
        c.rotate(turn+(Math.cos(turn)<0?Math.PI:0))
        c.fillStyle=p.paper;c.fillRect(-1.3*f,-f*.57,2.6*f,1.14*f)
        c.font='500 '+f+'px '+p.font;c.fillStyle=p.ink;c.fillText(level.toFixed(0),0,f*.09,2.4*f);c.restore()
      }
    }
    // A pressure reading stays out of the eye even as the two points meet.
    const dist=Math.hypot(bx-x*w,by-y*h)
    if(dist>.12*s){
      c.globalAlpha=clamp((dist/s-.12)/.12,0,1)
      c.font='600 '+s*.133+'px '+p.font;c.fillStyle=p.accent
      c.fillText('L',x*w,y*h+.012*s,.145*s)
    }
    c.globalAlpha=1
    const current=pressure().toFixed(1),tx=bx<.5*w?bx+s*.033:bx-s*.033
    c.textAlign=bx<.5*w?'left':'right'
    const dir=bx<.5*w?1:-1,offset=(x*w-tx)*dir>0&&Math.abs(y*h-by)<.125*s? (by>.5*h?-.108:.108)*s:0
    c.strokeStyle=p.paper;c.fillStyle=p.ink;c.lineWidth=.016*s
    c.font='600 '+s*.071+'px '+p.font
    c.strokeText(current,tx,by+offset,.208*s);c.fillText(current,tx,by+offset,.208*s)
    c.font='500 '+f+'px '+p.font
    c.strokeText('hPa',tx,by+offset+s*.047);c.fillText('hPa',tx,by+offset+s*.047)
    c.beginPath();c.moveTo(bx,by+offset);c.lineTo(bx,by)
    c.strokeStyle=p.accent;c.lineWidth=.003*s;c.stroke()
    c.beginPath();c.arc(bx,by,s*.017,0,tau);c.fillStyle=p.paper;c.fill();c.stroke()
    c.beginPath();c.arc(bx,by,s*.0063,0,tau);c.fillStyle=p.accent;c.fill()
    chart.setAttribute('aria-valuenow',current)
    chart.setAttribute('aria-valuetext',current+' hectopascals at the buoy, low centred at '+Math.round(x*100)+' percent across, '+Math.round(y*100)+' percent down')
  }
  api.resize((a,b)=>{
    w=a;h=b;s=Math.max(1,Math.min(w,h))
    const d=Math.min(2,1700/Math.max(1,w,h))
    chart.width=Math.round(w*d);chart.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0)
    coasts=[
      coast([[-.1,-.1],[.31,-.1],[.27,.064],[.16,.104],[.205,.162],[.128,.204],[.154,.288],[.04,.245],[.073,.347],[-.1,.42]]),
      coast([[1.1,.53],[.966,.601],[.91,.714],[.966,.757],[.896,.791],[.849,.726],[.807,.829],[.869,.876],[.716,.89],[.667,1.14],[1.13,1.12]]),
      coast([[.014,.88],[.053,.827],[.134,.904],[.081,.964],[-.018,.993]])
    ];render()
  })
  function place(a,b){x=clamp(a,.085,.915);y=clamp(b,.1,.9);render()}
  function point(e){
    const r=chart.getBoundingClientRect()
    place((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
  api.on(chart,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    pointer=e.pointerId;chart.setPointerCapture(pointer);api.stop();point(e)
  })
  api.on(chart,'pointermove',e=>{if(pointer===e.pointerId)point(e)})
  api.on(chart,'lostpointercapture',()=>{pointer=null})
  api.on(chart,'keydown',e=>{
    const deltas={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}
    if(!deltas[e.key]&&e.key!=='Enter')return
    e.preventDefault();api.stop()
    if(e.key==='Enter')place(...start)
    else {const [u,v]=deltas[e.key];place(x+u,y+v)}
  })
  function seek(t){
    const k=.5-.5*Math.cos(t*Math.PI)
    place(.17+.62*k,.74-.45*k-.19*Math.sin(Math.PI*k))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
