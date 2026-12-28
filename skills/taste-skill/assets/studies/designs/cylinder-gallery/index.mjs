import { motion, clamp, tau } from '../_core/motion.mjs'
import { projection, rotate } from '../_core/projection.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'cylinder-gallery',ctx=>{
    const mesh=projection(ctx)
    const n=clamp(Math.round(options.visible ?? 12),7,36)
    const step=tau/n
    const arc=step*(1-clamp(options.gap ?? .31,.03,.68))
    const turn=rotate(-(options.pitch ?? 10)*tau/360,(options.tilt ?? -7)*tau/360)
    const aspect=clamp(options.ratio ?? .72,.45,1.8)
    const width=s=>Math.min(s.w*.46,s.h/(arc/aspect+1.04))*(options.zoom ?? 1)
    ctx.state.x=ctx.state.target=options.start ?? .62
    const travel=(s,d)=>s.target-=d/(width(s)*step*1.35)
    return {
      move:(s,x)=>travel(s,x),
      release:(s,vx)=>travel(s,vx*160),
      step:(s,d)=>s.target+=d,
      advance(s,dt){s.target+=dt*(options.speed ?? .24)},
      draw(s){
        const radius=width(s),pw=radius*arc,ph=pw/aspect
        mesh.begin(s.w,s.h,radius*3.23,options.fringe ?? 3)
        const first=Math.round(s.x)-Math.floor(n/2)
        for(let i=first;i<first+n;i++){
          const a=(i-s.x)*step
          // The rear half is readable through the gaps between foreground cards.
          const side=Math.cos(a)<.31?-1:1
          mesh.card(i,pw,ph,(u,v)=>{
            const ang=a+side*arc*(u-.5)
            return turn(Math.sin(ang)*radius,(v-.5)*ph,Math.cos(ang)*radius)
          },{columns:16,light:.93+.07*Math.cos(a),blur:.35*(1-Math.cos(a))})
        }
        mesh.end()
      },
      dispose:mesh.dispose
    }
  })
}
