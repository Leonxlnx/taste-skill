export const meta={
  id:'lee-valley',title:'Lee valley',kind:'component',ratio:1.9,
  tags:['mountains','wave','gliding','wind'],
  use:'Fly a glider through a cross section of an idealised mountain wave. Vertical airspeed equals the horizontal wind in m/s times the local slope of the streamline.',
  interaction:'Scrub across the peaks or use arrow keys to find lift and sink along the route. Home and End return to its limits.',
  defaults:{paper:'#fab99b',ink:'#48162b',accent:'#ba2821',cloud:'#fff3bb',rock:'#d95137',font:'Archivo, Arial, sans-serif',wind:21,wavelength:2800,amplitude:148,position:.465,duration:7700}
}
export function mount(root,p,api) {
  api.css('.lee{width:100%;height:100%;display:block;touch-action:pan-y;cursor:ew-resize;outline-offset:-4px}')
  const air=api.el('canvas',{class:'lee',role:'slider',tabindex:0,'aria-label':'Position along a ten kilometre flight','aria-valuemin':0,'aria-valuemax':10},root)
  const c=air.getContext('2d')
  const clip=(v,l,r)=>Math.min(r,Math.max(l,v))
  const lambda=clip(+p.wavelength||2800,1500,6000)/10000
  const amplitude=clip(Number.isFinite(+p.amplitude)?+p.amplitude:148,0,210)
  const wind=clip(Number.isFinite(+p.wind)?+p.wind:21,0,80)
  let w=1,h=1,s=1,u=clip(+p.position||0,0,1),pointer=null
  const axis=.23,pi=Math.PI
  // Height is measured in metres and the route coordinate covers 10 km.
  function profile(a) {
    const v=a-axis,pass=1/(1+Math.exp(-v*60))
    return amplitude*(Math.exp(-((v/.124)**2))*(1-pass)+pass*Math.cos(2*pi*v/lambda)*Math.exp(-v*.81))
  }
  function poly(points,tone) {
    c.fillStyle=tone;c.beginPath()
    for(const [a,b] of points)c.lineTo(a*w,b*h)
    c.closePath();c.fill()
  }
  function crest(a,b,r) {
    c.save();c.translate(a*w,b*h);c.scale(r*w,Math.min(h*.074,r*w*.48))
    c.fillStyle=p.cloud
    for(let i=0;i<3;i++){
      const radius=[.5,1,.76][i],dy=i*.34-.15
      c.beginPath();c.moveTo(-radius,dy)
      c.bezierCurveTo(-.53*radius,dy-.43,.5*radius,dy-.36,radius,dy)
      c.bezierCurveTo(.56*radius,dy+.14,-.46*radius,dy+.07,-radius,dy)
      c.fill()
    }
    c.restore()
  }
  function draw() {
    c.clearRect(0,0,w,h)
    const paths=(a,layer)=>h*(.337+layer*.042-profile(a)/1320*(1+.027*layer))
    c.lineCap='round';c.lineJoin='round'
    c.strokeStyle=p.accent
    for(let j=-5;j<10;j++){
      c.globalAlpha=j===0?.97:.32
      c.lineWidth=Math.max(.56,(j===0?.0032:.0018)*s)
      if(j!==0&&j%3===0){c.setLineDash([.061*s,.014*s,.011*s,.013*s]);c.lineDashOffset=-u*s*.64}
      c.beginPath()
      for(let i=0;i<=235;i++){
        const a=(i/235-.044)/.912
        c.lineTo(i/235*w,paths(a,j))
      }
      c.stroke();c.setLineDash([])
    }
    c.globalAlpha=1
    for(let j=1;axis+j*lambda<1.09;j++){
      const a=axis+j*lambda
      crest(.044+.912*a,paths(a,0)/h-.12,lambda*.912*(.319-.021*j))
    }
    // A cut-paper relief of the upwind peak and its two descending ridges.
    poly([[0,.64],[.072,.596],[.109,.643],[axis,.403],[.306,.565],[.36,.522],[.48,.711],[.609,.602],[.71,.673],[.783,.558],[.803,.599],[.837,.555],[.91,.677],[1,.556],[1,1],[0,1]],p.rock)
    poly([[0,.767],[.092,.633],[.115,.671],[.23,.403],[.194,.596],[.226,.592],[.164,.721],[.269,.646],[.225,.835],[0,.943]],p.accent)
    poly([[.146,.574],[.23,.403],[.306,.565],[.276,.544],[.258,.549],[.223,.459],[.214,.532],[.201,.513],[.18,.601],[.183,.527]],p.cloud)
    poly([[.284,.626],[.36,.522],[.435,.643],[.372,.574],[.35,.61],[.351,.571]],p.cloud)
    poly([[.447,.74],[.609,.602],[.559,.73],[.578,.703],[.536,.877],[.357,.87]],p.accent)
    poly([[.718,.681],[.781,.56],[.804,.603],[.839,.554],[.91,.682],[.844,.605],[.854,.647],[.805,.616],[.779,.595]],p.cloud)
    poly([[0,.844],[.094,.756],[.146,.827],[.236,.703],[.274,.724],[.374,.655],[.429,.68],[.514,.79],[.594,.731],[.675,.787],[.747,.723],[.838,.752],[1,.623],[1,1],[0,1]],p.ink)
    c.strokeStyle=p.paper;c.globalAlpha=.52;c.lineWidth=Math.max(.5,s*.0017)
    for(let i=0;i<18;i++){
      const a=.198+.0088*i,b=.804-.005*i
      c.beginPath();c.moveTo(a*w,b*h);c.lineTo((a-.035)*w,(b+.067)*h);c.lineTo((a-.021)*w,(b+.058)*h);c.lineTo((a-.091)*w,h);c.stroke()
    }
    c.globalAlpha=1
    const rate=(profile(u+.0001)-profile(u-.0001))/2*wind
    const x=(.044+.912*u)*w
    // Keep the entire aircraft visible at both route limits.
    const inset=.044*w,scale=(w-2*inset)/w
    const at=a=>inset+a*w*scale
    const y=paths(u,0)
    c.save();c.translate(x,y)
    c.rotate(Math.atan2(paths(u+.0005,0)-paths(u-.0005,0),at(u+.0005)-at(u-.0005)))
    const size=.128*s;c.scale(size,size)
    c.fillStyle=p.ink
    c.beginPath();c.moveTo(-.57,-.04);c.lineTo(-.64,-.26);c.lineTo(-.55,-.26);c.lineTo(-.395,-.049)
    c.lineTo(.048,-.067);c.quadraticCurveTo(.303,-.231,.488,-.034)
    c.quadraticCurveTo(.605,.055,.162,.065);c.lineTo(-.52,.012);c.closePath();c.fill()
    c.fillStyle=p.cloud;c.beginPath();c.moveTo(-.054,-.032);c.lineTo(-.379,.273);c.lineTo(-.206,.273)
    c.lineTo(.24,-.03);c.fill();c.strokeStyle=p.ink;c.lineWidth=.024;c.stroke()
    c.restore()
    const value=(rate>.049?'+':'')+(Math.abs(rate)<.05?0:rate).toFixed(1),font=Math.min(.128*h,.145*w)
    c.fillStyle=p.cloud;c.textBaseline='middle'
    c.textAlign='right';c.font='800 '+font+'px '+p.font;c.fillText(value,w*.782,h*.897,w*.41)
    c.textAlign='left';c.font='500 '+font*.39+'px '+p.font;c.fillText('m/s',w*.795,h*.91,w*.14)
    air.setAttribute('aria-valuenow',(10*u).toFixed(2))
    air.setAttribute('aria-valuetext',(10*u).toFixed(2)+' kilometres along the route, '+value+' metres per second vertical airspeed')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h)
    const d=Math.min(2,1680/Math.max(w,h))
    air.width=Math.round(w*d);air.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);draw()
  })
  function go(x){u=clip(x,0,1);draw()}
  function fly(e){const r=air.getBoundingClientRect();go(((e.clientX-r.left)/r.width-.044)/.912)}
  api.on(air,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();pointer=e.pointerId;air.setPointerCapture(pointer);fly(e)
  })
  api.on(air,'pointermove',e=>{if(pointer===e.pointerId)fly(e)})
  api.on(air,'lostpointercapture',()=>{pointer=null})
  api.on(air,'keydown',e=>{
    const jump={Home:0,End:1,ArrowRight:u+.005,ArrowLeft:u-.005,ArrowUp:u+.005,ArrowDown:u-.005}[e.key]
    if(jump!=null){e.preventDefault();api.stop();go(jump)}
  })
  function seek(t){go(t*t*(3-2*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
