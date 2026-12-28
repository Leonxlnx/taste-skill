import { motion, clamp, tau } from '../_core/motion.mjs'
import { projection } from '../_core/projection.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'angled-index',ctx=>{
    const mesh=projection(ctx)
    const gap=clamp(options.gap??.135,.015,.6)
    const a=-(options.slant??25)*tau/360,b=(options.pitch??50)*tau/360
    const cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
    const aspect=clamp(options.ratio??.73,.45,1.9)
    const width=s=>Math.min(s.w,s.h*1.14)/clamp(options.columns??4.5,2.1,9)
    const drag=(s,dx,dy)=>{
      const w=width(s)
      s.target-=(cs*dx+sn*dy/cb)/(w*(1+gap))
      s.row-=(cs*dy/cb-sn*dx)/(w*(1/aspect+gap))
    }
    return {
      axis:'both',move:drag,release(s,x,y){drag(s,x*180,y*180)},
      step(s,d,key){if(key==='ArrowDown'||key==='ArrowUp')s.row+=d;else s.target+=d},
      advance(s,dt){s.row+=dt*(options.speed??.14)},
      draw(s){
        const pw=width(s),ph=pw/aspect
        const camera=Math.max(s.w,s.h)*2.12
        const ww=pw*(1+gap),hh=ph+gap*pw
        const ax=s.w*.67,ay=s.h*.73/cb
        const cols=Math.ceil((cs*ax-sn*ay)/ww)+1,rows=Math.ceil((cs*ay-sn*ax)/hh)+1
        mesh.begin(s.w,s.h,camera,options.fringe??3.4)
        const x0=Math.floor(s.x),y0=Math.floor(s.y)
        for(let i=x0-cols;i<=x0+cols;i++)for(let j=y0-rows;j<=y0+rows;j++){
          const x=(i-s.x)*ww,y=(j-s.y)*hh
          const xx=x*cs-y*sn,yy=x*sn+y*cs
          const m=1-yy*sb/camera
          if(m<.35 || Math.abs(xx)>s.w*m*.5+pw || Math.abs(yy*cb)>s.h*m*.5+ph)continue
          mesh.card(i*5+j*3,pw,ph,(u,v)=>{
            const dx=(u-.5)*pw,dy=(v-.5)*ph
            const r=yy+sn*dx+cs*dy
            return [xx+cs*dx-sn*dy,r*cb,sb*r]
          },{radius:pw*.052,blur:.19})
        }
        mesh.end()
      },dispose:mesh.dispose
    }
  })
}
