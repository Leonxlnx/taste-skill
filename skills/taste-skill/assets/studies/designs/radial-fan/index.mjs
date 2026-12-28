import { motion, clamp, tau } from '../_core/motion.mjs'
import { projection, rotate } from '../_core/projection.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'radial-fan',ctx=>{
    const mesh=projection(ctx)
    const n=clamp(Math.round(options.count ?? 32),8,72)
    const inner=clamp(options.inner ?? .48,.22,.85)
    const slide=(s,x)=>s.target-=x*n/(Math.min(s.w,s.h)*2.1)
    return {
      move:(s,x)=>slide(s,x),release:(s,vx)=>slide(s,155*vx),
      advance(s,dt){s.target+=dt*(options.speed ?? .72)},
      step:(s,d)=>s.target+=d,
      draw(s){
        const r=Math.min(s.w*.43,s.h*.66)*(options.zoom ?? 1),pw=(1-inner)*r,ph=pw/(options.ratio||.76)
        const turn=rotate(-(options.pitch ?? 17)*tau/360)
        mesh.begin(s.w,s.h,r*3.8,options.fringe ?? 2.8)
        const start=Math.floor(s.x)-Math.floor(n/2)
        for(let i=start;i<start+n;i++){
          const angle=(i-s.x+.2)*tau/n,a=Math.cos(angle),b=Math.sin(angle)
          const edge=Math.abs(b)
          mesh.card(i,pw,ph,(u,v)=>{
            const radius=inner*r+pw*(b<0?1-u:u)
            return turn(b*radius,(v-.5)*ph,a*radius)
          },{radius:pw*.042,light:.82+.18*edge,blur:Math.pow(1-edge,2)*(options.fringe??2.8)})
        }
        mesh.end()
      },
      dispose:mesh.dispose
    }
  })
}
