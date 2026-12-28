import { motion, clamp, mod } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'pointer-trail',ctx=>{
    const {pic,items}=ctx
    const n=clamp(Math.round(options.length??9),3,18)
    const frames=Array.from({length:n},(_,i)=>{
      const el=pic(i)
      Object.assign(el.style,{position:'absolute',objectFit:'cover',willChange:'transform'})
      return {el,src:i,x:0,y:0}
    })
    const radius=clamp(options.size??.235,.12,.43)
    let k=0,head,manual=false,seeded=false
    function stamp(x,y){
      const f=frames[k%n]
      const id=k%items.length
      if(f.src!==id){f.el.src=items[id].src;f.src=id}
      f.x=x;f.y=y;head=f;k++
    }
    function place(s,x,y){
      const distance=Math.min(s.w,s.h)*radius*(options.spacing??.44)
      const dx=x-head.x,dy=y-head.y,len=Math.hypot(dx,dy)
      const count=Math.min(n,Math.floor(len/Math.max(1,distance)))
      if(!count)return
      const a=head.x,b=head.y
      for(let j=1;j<=count;j++)stamp(a+dx*j/count,b+dy*j/count)
    }
    const point=s=>{
      if(!head)return
      manual=true;s.hover=true
      place(s,s.w*(.5+s.focusX*.5),s.h*(.5+s.focusY*.5))
    }
    function path(s,angle){
      const r=Math.min(s.w,s.h)*.33
      return [s.w*.5+r*Math.cos(angle),s.h*.45+r*.88*Math.sin(angle)]
    }
    const leave=s=>{manual=false;s.hover=false}
    return {
      cursor:'crosshair',axis:'both',move:point,start:point,point,leave,release:leave,tap:leave,
      step(s,d){stamp(...path(s,(s.target+=d*.39)))},
      advance(s,dt){s.target-=dt*(options.speed??.84)},
      resize(s){
        const w=Math.min(s.w,s.h)*radius
        frames.forEach(({el})=>{el.style.width=w+'px';el.style.height=w*1.38+'px'})
        for(let i=n-1;i>=0;i--)stamp(...path(s,s.x+i*.325))
        seeded=true
      },
      draw(s){
        if(!manual&&seeded)place(s,...path(s,s.x))
        for(let i=0;i<n;i++){
          const f=frames[mod(k-1-i,n)]
          const fade=1-i/n
          f.el.style.zIndex=n-i
          f.el.style.opacity=s.reduced&&manual?Number(i===0):Math.min(1,1.65*fade)
          f.el.style.transform='translate3d(calc('+f.x+'px - 50%),calc('+f.y+'px - 50%),0)'
        }
      }
    }
  })
}
