import { motion, clamp, mod, mix, smooth } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'depth-field',ctx=>{
    const n=Math.round(clamp(options.count??100,15,175))
    const {pic}=ctx
    const pictures=Array.from({length:n},(_,i)=>{
      const el=pic(i)
      Object.assign(el.style,{position:'absolute',top:'50%',left:'50%',width:'1px',height:'1px',objectFit:'cover'})
      // Different prime strides spread the distant layers without jittering on resize.
      const a=i*2.399963, r=.09+.91*Math.sqrt(mod(i*.37363+.061,1))
      return {el,x:Math.cos(a)*r,y:Math.sin(a)*r}
    })
    let fx=0,fy=0
    const drift=(s,x,y)=>s.target+=(Math.abs(x)>Math.abs(y)?-x/s.w:-y/s.h)*8
    return {
      axis:'both',move:drift,release(s,x,y){drift(s,120*x,120*y)},
      step(s,d){s.target+=d*2},
      tap(s){s.target+=2},
      advance(s,dt){s.target+=dt*(options.speed??.62)},
      resize(s){
        const size=Math.min(s.w,s.h)*.31
        for(const {el} of pictures){el.style.width=size*.73+'px';el.style.height=size+'px'}
      },
      draw(s){
        const lag=s.reduced?1:1-Math.exp(-s.dt*6)
        fx=mix(fx,s.reduced?0:s.focusX,lag);fy=mix(fy,s.reduced?0:s.focusY,lag)
        const min=Math.min(s.w,s.h)
        for(let i=0;i<n;i++){
          const {el,x,y}=pictures[i]
          const z=mod(i-s.x+.48,n),q=z/n
          const size=(.083+.995/(1+z*.098+z*z*.0028))*(options.zoom??1)
          const opacity=smooth(clamp(z*2.5))*smooth(clamp((1-q)*4))*(.96-.47*q)
          const radius=mix(.015,.87,smooth(clamp(q*3.9)))
          const dx=x*(min*.19+(s.w*.74-min*.19)*radius)-(options.parallax??.13)*min*size*fx
          const dy=y*(min*.17+(s.h*.73-min*.17)*radius)-(options.parallax??.13)*min*size*fy
          el.style.transform='translate3d(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px),0) scale('+size+')'
          el.style.opacity=opacity
          el.style.zIndex=n-Math.floor(z)
        }
        return !s.reduced&&(Math.abs(fx-s.focusX)>.001||Math.abs(fy-s.focusY)>.001)
      }
    }
  })
}
