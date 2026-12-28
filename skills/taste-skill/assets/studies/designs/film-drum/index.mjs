import { motion, tau, clamp, smooth } from '../_core/motion.mjs'
import { projection } from '../_core/projection.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'film-drum',ctx=>{
    const mesh=projection(ctx)
    const n=Math.round(clamp(options.panels??4,3,9))
    const step=tau/n
    const arc=step*(1-clamp(options.gap??.024,0,.24))
    const ratio=clamp(options.ratio??.74,.4,1.8)
    let elapsed=0
    const rewind=()=>{elapsed=0}
    const stepTo=(s,d)=>{s.target=Math.round(s.target)+d;rewind()}
    function drag(s,dx,dy){s.target-=dy/(s.h*.79)}
    return {
      axis:'y',start:rewind,reset:rewind,step:stepTo,move:drag,
      release(s,vx,vy){drag(s,0,vy*140);s.target=Math.round(s.target)},
      tap:s=>stepTo(s,1),
      advance(s,dt){
        const period=Math.max(options.interval??3.2,1.2)
        const time=t=>smooth(clamp((t-period*.6)/(period*.4)))
        s.target+=time(elapsed+dt)-time(elapsed)
        elapsed+=dt
        if(elapsed>period)elapsed=0
      },
      draw(s){
        const height=Math.min(s.w/ratio,s.h)*(options.zoom??.89)
        const r=height/(2*Math.sin(arc*.5)),pw=height*ratio
        mesh.begin(s.w,s.h,r*4,0)
        const first=Math.round(s.x)-Math.floor(n/2)
        for(let i=first;i<first+n;i++){
          const a=(i-s.x)*step
          if(Math.cos(a)<-.58)continue
          mesh.card(i,pw,r*arc,(u,v)=>{
            const th=a+(v-.5)*arc
            return [(u-.5)*pw,r*Math.sin(th),r*(Math.cos(th)-1)]
          },{rows:46,light:.87+.13*Math.cos(a)})
        }
        mesh.end()
      },dispose:mesh.dispose
    }
  })
}
