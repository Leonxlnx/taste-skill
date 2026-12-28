import { motion, mod, clamp, smooth } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'inset-reveal',({pic,items})=>{
    const frames=Array.from({length:5},(_,i)=>{
      const el=pic(i)
      Object.assign(el.style,{position:'absolute',top:'50%',left:'50%',objectFit:'cover'})
      return {el,id:i}
    })
    const ratio=clamp(options.ratio??.74,.4,1.65)
    const start=options.start??.52
    const jump=(s,d)=>s.target=Math.round(s.target)+d
    return {
      step:jump,tap(s){jump(s,1)},
      move(s,dx){s.target-=dx/(s.w*.68)},
      release(s,x){s.target=Math.round(s.target-x*.13)},
      advance(s,dt){s.target+=dt/Math.max(1,options.interval??2.3)},
      resize(s){
        const h=Math.min(s.w/ratio,s.h)*(options.zoom??.94)
        frames.forEach(({el})=>{el.style.height=h+'px';el.style.width=ratio*h+'px'})
      },
      draw(s){
        const p=s.x+start,a=Math.floor(p),t=p-a
        for(let i=0;i<frames.length;i++){
          const frame=frames[i],id=mod(a-2+i,items.length)
          if(frame.id!==id){frame.el.src=items[id].src;frame.id=id}
          const age=2-i+t
          const scale=age<0?.02+.98*smooth(clamp(age+1)):1+age*(options.growth??.146)
          const tilt=age<0?(1-scale)*(options.tilt??3.2):0
          const trans=age<0?smooth(clamp((age+1)*8)):1-smooth(clamp((age-.05)/1.94))
          frame.el.style.opacity=trans
          frame.el.style.transform='translate3d(-50%,-50%,0) rotate('+tilt+'deg) scale('+scale+')'
        }
      }
    }
  })
}
