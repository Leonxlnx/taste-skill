export const meta={
  id:'swallow-press',title:'Swallow press',kind:'component',ratio:1.75,
  tags:['migration','ornithology','relief print','flock'],
  use:'Carry a conservation story across a field of swallows with room for copy below the flock.',
  interaction:'Pull the updraft across the sky to steer the flock. Left and right arrows shift the wind.',
  defaults:{paper:'#c9dfdb',ink:'#142737',accent:'#bf392c',birds:168,lift:.63,duration:7400}
}

export function mount(root,p,api) {
  api.css(`
    .roost{width:100%;height:100%;display:block;cursor:ew-resize;touch-action:pan-y}
    .roost:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'roost',role:'slider','aria-label':'Position of the updraft','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=canvas.getContext('2d',{alpha:false}), stock=api.el('canvas')
  const clip=x=>Math.max(0,Math.min(1,x))
  const tau=Math.PI*2,sin=Math.sin,cos=Math.cos
  let k=1251
  const hash=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}
  const n=Math.max(16,Math.min(370,Math.round(p.birds)))
  const flock=Array.from({length:n},(_,i)=>({
    start:(i+hash())/n, spread:hash()+hash()-1, size:.45+hash()**3*1.52, wing:hash()*tau, altitude:hash()
  }))
  const cut=(ink,x,y,commands)=>{
    c.fillStyle=ink;c.beginPath();c.moveTo(x,y)
    for(let i=0;i<commands.length;i+=6)c.bezierCurveTo(...commands.slice(i,i+6))
    c.closePath();c.fill()
  }
  function wing(scale,front) {
    c.save();c.scale(1,scale)
    c.fillStyle=p.ink;c.beginPath()
    c.moveTo(.21,.02)
    c.bezierCurveTo(.12,-.36,.018,-.53,-.115,-.63)
    c.bezierCurveTo(-.21,-.714,-.451,-.826,-.655,-.873)
    c.bezierCurveTo(-.51,-.749,-.403,-.644,-.337,-.52)
    for(let i=0;i<7;i++){
      const y=-.52+.063*i, x=-.337+.022*i
      c.quadraticCurveTo(x+.069,y+.061,x+.018,y+.055)
      c.lineTo(x+.022,y+.063)
    }
    c.quadraticCurveTo(-.08,.04,.21,.02);c.closePath();c.fill()
    // The white knives follow the primaries out to the wing tip.
    for(let i=0;i<8;i++){
      const u=i/8, x=-.538+.286*u, y=-.799+.409*u
      const a=-.082+.145*u,b=-.465+.248*u
      cut(p.paper,x,y,[x+.155,y+.083,a-.053,b-.046,a,b,a-.092,b-.11,x+.123,y+.091,x,y])
    }
    for(let i=0;i<12;i++){
      const a=i/12, x=-.29+.253*a, y=-.34+.188*a
      cut(p.paper,x,y,[x+.024,y+.014,x+.075,y+.135,x+.065,y+.166,x+.07,y+.092,x+.064,y+.025,x,y])
    }
    if(front) cut(p.paper,.141,-.167,[.025,-.405,-.113,-.554,-.297,-.65,-.13,-.536,-.019,-.408,.141,-.167])
    c.restore()
  }

  function swallow(x,y,size,tilt,beat) {
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(size,size)
    wing(-(.69-.22*sin(beat)),false)
    cut(p.ink,-.24,-.035,[-.431,-.065,-.617,-.069,-.899,-.21,-.769,-.098,-.652,-.021,-.507,.04,
      -.704,.153,-.794,.252,-.896,.375,-.633,.155,-.459,.146,-.186,.066])
    cut(p.ink,.449,-.03,[.396,-.038,.386,-.067,.33,-.107,.249,-.166,.177,-.108,.104,-.104,
      -.092,-.094,-.321,-.036,-.516,.044,-.252,.049,-.09,.139,.104,.126,
      .236,.127,.289,.076,.342,.01,.367,-.017,.413,-.019,.449,-.03])
    cut(p.paper,.225,.059,[.128,.104,-.075,.127,-.25,.04,-.119,-.031,.066,-.075,.225,.059])
    wing(.94+.26*sin(beat),true)
    cut(p.accent,.35,-.021,[.285,-.032,.22,-.007,.191,.021,.236,.045,.273,.056,.35,-.021])
    cut(p.accent,.375,-.056,[.335,-.094,.306,-.109,.283,-.102,.326,-.09,.331,-.064,.375,-.056])
    c.fillStyle=p.paper;c.beginPath();c.arc(.287,-.061,.014,0,tau);c.fill()
    c.fillStyle=p.ink;c.beginPath();c.arc(.291,-.06,.008,0,tau);c.fill()
    c.restore()
  }

  let W,H,S,wind=clip(+p.lift),clock=0
  function fly(){
    c.drawImage(stock,0,0)
    const time=tau*clock, narrow=clip((1.28-W/H)*1.6)
    const rise=(wind-.5)*.49
    const path=u=>.287+.119*sin(6.39*u+rise*3+.44*sin(time))-.087*cos(11.98*u+.5*time*2)+
      .073*sin(3*u+time)-.14*Math.exp(-32*(u-wind)**2)
    for(const f of flock) {
      const t=(clock+f.start)%1
      const x=t+.046*sin(t*tau+.4)+.04*sin(2*tau*t-.4)
      const u=1.19*x-.095
      const y=path(u)+f.spread*(.08+.108*sin(7*u+f.altitude)**2)
      const slope=Math.atan((path(u+.003)-path(u-.003))*H/(.006*W))
      const size=S*.0122*f.size
      const wing=.7+.38*sin(time*7+f.wing+4*u)
      c.save();c.translate(u*W,y*H*(1-.12*narrow));c.rotate(slope*.83+f.spread*.4)
      c.scale(size,size);c.fillStyle=p.ink;c.globalAlpha=.61+f.altitude*.38
      c.beginPath();c.moveTo(.64,-.05)
      c.quadraticCurveTo(.19,-.09,-.43,-wing)
      c.quadraticCurveTo(-.34,-.38,-.16,-.042)
      c.lineTo(-.84,.23);c.lineTo(-.14,.11)
      c.quadraticCurveTo(-.16,.41,-.49,.94*wing)
      c.quadraticCurveTo(.17,.53,.27,.12)
      c.closePath();c.fill();c.restore()
    }
    const a=sin(time),b=cos(time)
    swallow(W*(.364+.052*a+.23*rise),H*(.4+.073*b+.035*narrow),S*.11,-.33+.13*a,time*4+.9)
    swallow(W*(.863+.035*b-.055*narrow),H*(.724+.06*a+.087*narrow),S*.175,.31-.23*b,time*3+1.23)
    swallow(W*(.665-.103*narrow+.055*a+.32*rise),H*(.54+.064*b+.065*narrow-.22*rise),S*.337,-.49-.15*a+.57*rise,time*3-.64)
  }
  function steer(v){
    wind=clip(v);canvas.setAttribute('aria-valuenow',Math.round(100*wind));fly()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,Math.sqrt(1560000/Math.max(1,w*h)),2100/Math.max(w,h,1))
    W=stock.width=canvas.width=Math.max(1,Math.round(w*d))
    H=stock.height=canvas.height=Math.max(1,Math.round(h*d));S=Math.min(W,H)
    const b=stock.getContext('2d')
    b.fillStyle=p.paper;b.fillRect(0,0,W,H)
    const raw=b.getImageData(0,0,W,H);k=8614
    for(let i=0;i<raw.data.length;i+=4){
      const offset=11*(hash()-.5)
      raw.data[i]+=offset;raw.data[i+1]+=offset;raw.data[i+2]+=offset
    }
    b.putImageData(raw,0,0);steer(wind)
  })
  function tug(e){
    api.stop();const b=canvas.getBoundingClientRect()
    steer((e.clientX-b.left)/Math.max(1,b.width))
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);tug(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))tug(e)})
  api.on(canvas,'keydown',e=>{
    const v={ArrowRight:wind+.05,ArrowLeft:wind-.05,ArrowUp:wind+.05,ArrowDown:wind-.05,Home:0,End:1}[e.key]
    if(typeof v==='number'){api.stop();e.preventDefault();steer(v)}
  })
  function seek(t){clock=t;fly()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
