import { motion, clamp, tau, mod } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'double-orbit',ctx=>{
    const {node,el,pic}=ctx
    const bands=[Math.round(clamp(options.outer??18,8,36)),Math.round(clamp(options.inner??8,3,16))]
    const gap=clamp(options.gap??.11,.02,.4)
    const rings=bands.map((count,k)=>{
      const ring=el('div',node)
      Object.assign(ring.style,{position:'absolute',top:'50%',left:'50%',width:'0',height:'0'})
      const cards=Array.from({length:count},(_,i)=>{
        const image=pic(i+k*5,ring)
        Object.assign(image.style,{position:'absolute',objectFit:'cover',willChange:'transform'})
        return image
      })
      return {ring,cards}
    })
    let lastAngle
    const angle=s=>Math.atan2(s.focusY*s.h,s.focusX*s.w)
    return {
      axis:'both',
      start(s){lastAngle=angle(s)},
      move(s,dx,dy){
        const a=angle(s)
        if(Math.hypot(s.focusX,s.focusY)<.18)s.target+=dx/s.w
        else s.target+=(mod(a-lastAngle+Math.PI,tau)-Math.PI)/tau
        lastAngle=a
      },
      step:(s,d)=>s.target+=d/bands[0],
      advance:(s,dt)=>s.target+=dt*(options.speed??.021),
      resize(s){
        const diameter=Math.min(s.w,s.h)*(options.zoom??.91)
        rings.forEach(({cards},k)=>{
          const r=diameter*(k?.226:.405)
          const pw=Math.min((r-diameter*.09)*2*Math.tan(Math.PI/cards.length)*(1-gap),diameter*.145)
          const ph=diameter*.182
          cards.forEach((card,i)=>{
            const a=tau*i/cards.length
            Object.assign(card.style,{width:pw+'px',height:ph+'px',left:-pw/2+'px',top:-ph/2+'px',
              transform:'rotate('+a+'rad) translateY('+-r+'px)'})
          })
        })
      },
      draw(s){
        rings[0].ring.style.transform='rotate('+(s.x+.05)+'turn)'
        rings[1].ring.style.transform='rotate('+(s.x*-(options.relativeSpeed??1.8)-.023)+'turn)'
      }
    }
  })
}
