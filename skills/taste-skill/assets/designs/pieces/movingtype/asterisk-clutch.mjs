export const meta = {
  id:'asterisk-clutch',title:'Asterisk clutch',kind:'transition',
  tags:['asterisk','radial','publishing','clipping'],
  use:'Carry a typographic mark from one campaign visual to the next.',
  interaction:'Six notches bite into the current scene. The arms lock, turn and retract one by one.',
  ratio:1.55,defaults:{paper:'#fff4e8',ink:'#1a1015',accent:'#ff416e',duration:1530}
}

export function mount(root,p,api) {
  const {from,to}=api
  from.style.zIndex='3'
  const die=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  Object.assign(die.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'2'})
  const edge=api.svg('polygon',{fill:'var(--ink)'},die)
  const lip=api.svg('polygon',{fill:'var(--paper)'},die)
  const fang=api.svg('polygon',{fill:'var(--accent)'},die)
  const pi=Math.PI
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let W=1,H=1,time=0
  function seek(t) {
    time=t
    from.inert=t>.55
    to.inert=t<=.55
    to.style.visibility=t===0?'hidden':'visible'
    from.style.visibility=t===1?'hidden':'visible'
    die.style.display=t>0&&t<1?'block':'none'
    const enter=smooth(t/.48)
    const close=smooth((t-.53)/.46)
    const pull=enter*(1-close)
    const size=Math.min(W,H)
    const X=W*.5+.075*W*pull*Math.cos(t*4.8)
    const Y=H*.5-.062*H*pull*Math.sin(t*7)
    const R=.51*Math.hypot(W,H)
    const angle=-pi*.74+pi*.37*enter+pi*.56*smooth((t-.35)/.65)
    const weight=R*.51*(1-enter)+size*.097*pull
    // Each inner vertex is the intersection of two flat strokes, sixty degrees apart.
    function points(rim,twist) {
      const pairs=[]
      const half=weight+rim
      for(let k=0;k<6;k++) {
        const a=angle+k*pi/3+twist
        const c=Math.cos(a),s=Math.sin(a)
        const delay=(k*5%6)/5
        const recoil=smooth((t-.46-.14*delay)/.4)
        const length=Math.max(half*1.82,R*(1-enter)+size*(.52+.22*delay)*enter*(1-recoil))+rim
        pairs.push([X+length*c+half*s,Y+length*s-half*c],
                   [X+length*c-half*s,Y+length*s+half*c],
                   [X+2*half*Math.cos(a+pi/6),Y+2*half*Math.sin(a+pi/6)])
      }
      return pairs
    }
    const contour=points(0,0)
    edge.setAttribute('points',points(size*.041*pull,-.13*pull).join(' '))
    lip.setAttribute('points',points(size*.012*pull,0).join(' '))
    const tooth=points(size*.035*pull,-.07*pull)
    fang.setAttribute('points',[tooth[17],...tooth.slice(0,3)].join(' '))
    from.style.clipPath=t===0?'none':'polygon('+contour.map(([x,y])=>x+'px '+y+'px').join(',')+')'
    to.style.transform=t===1?'none':'scale('+(1+.11*(1-smooth(t)))+')'
  }
  api.resize((w,h)=>{W=Math.max(w,1);H=Math.max(h,1);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
