import { motion, mod, smooth, clamp } from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'print-grid',({pic,items})=>{
    const aspect=clamp(options.ratio??.76,.35,2.4)
    const gutter=clamp(options.gap??.04,.002,.25)
    const zoom=clamp(options.zoom??.86,.3,1)
    let w,h,dx,dy,cards=[],clock=0,count=0
    const scatter=options.stride??3
    function resetClock(){clock=0;count=0}
    function navigate(s,dir,key){
      resetClock()
      if(key==='ArrowUp'||key==='ArrowDown')s.row=Math.round(s.row)+dir
      else s.target=Math.round(s.target)+dir
    }
    const position=(s,x,y)=>{s.target-=x/dx;s.row-=y/dy}
    return {
      axis:'both',step:navigate,start:resetClock,reset:resetClock,
      move:position,
      release(s,vx,vy){position(s,vx*120,vy*120);s.target=Math.round(s.target);s.row=Math.round(s.row)},
      tap:s=>navigate(s,1),
      advance(s,dt){
        const duration=Math.max(options.interval??3,1)
        const a=smooth(clamp((clock/duration-.58)/.42))
        clock+=dt
        const b=smooth(clamp((clock/duration-.58)/.42))
        if(count%3===0){s.target+=b-a;s.row-=b-a}
        else if(count%3===1)s.row+=b-a
        else s.target+=b-a
        if(clock>=duration){clock=0;count++}
      },
      resize(s){
        w=Math.min(s.h*aspect,s.w)*zoom;h=w/aspect
        dx=w*(1+gutter);dy=h+gutter*w
        const nx=Math.ceil(.5*s.w/dx+.9),ny=Math.ceil(.5*s.h/dy+.9)
        for(const c of cards)c.el.remove()
        cards=[]
        for(let j=-ny;j<=ny;j++)for(let i=-nx;i<=nx;i++){
          const img=pic(i+j*scatter)
          Object.assign(img.style,{position:'absolute',top:'0',left:'0',width:w+'px',height:h+'px',objectFit:'cover'})
          cards.push({el:img,id:mod(i+j*scatter,items.length),i,j})
        }
      },
      draw(s){
        const x=Math.round(s.x),y=Math.round(s.y)
        for(const c of cards){
          const col=c.i+x,row=c.j+y,id=mod(col+row*scatter,items.length)
          if(c.id!==id){c.id=id;c.el.src=items[id].src}
          const px=(s.w-w)*.5+(col-s.x)*dx,py=(s.h-h)*.5+(row-s.y)*dy
          c.el.style.transform='translate3d('+px+'px,'+py+'px,0)'
        }
      }
    }
  })
}
