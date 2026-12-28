import { motion, clamp, tau } from '../_core/motion.mjs'
import { projection } from '../_core/projection.mjs'

// Rest positions in the source hero, followed by width, roll, pitch and streak.
const scene=[
  [.05,.31,.123,104,.31,.48],[.266,.145,.082,218,.35,0],[.515,.075,.093,5,.06,.33],
  [.412,.305,.088,153,1.31,.57],[.655,.35,.091,-34,.35,.64],[.963,.19,.132,-119,.57,.27],
  [.30,.46,.089,-83,.18,.38],[.783,.511,.061,-88,.64,0],[.12,.64,.084,73,.21,0],
  [.313,.816,.09,137,.62,.03],[.468,.733,.104,189,1.3,.57],[.642,.76,.105,134,.32,.49],
  [.844,.763,.10,126,.18,0],[.708,-.01,.077,109,.72,.44],[.54,1.033,.096,-45,.25,.49]]
export function mount(root, options = {}) {
  return motion(root,options,'crossing-images',ctx=>{
    const mesh=projection(ctx)
    const {node,el}=ctx
    node.style.fontFamily=options.font||'"Inter Tight",sans-serif'
    const title=el('h1',node,'ci-title')
    const left=el('span',title,'ci-left'),right=el('span',title,'ci-right')
    left.textContent=options.left||''
    const pre=el('span',right)
    pre.textContent=options.right||''
    const word=el('span',right,'ci-word')
    const letters=Array.from(options.word||'')
    word.setAttribute('aria-label',letters.join(''))
    const spans=letters.map(l=>{
      const span=el('span',word);span.textContent=l;span.setAttribute('aria-hidden','true')
      return span
    })
    const sub=el('div',node,'ci-notes')
    for(const text of options.notes||[])el('p',sub).textContent=text
    let rx=0,ry=0
    return {
      move(s,x){s.target+=x/s.w*2.35},
      release(s,vx){s.target+=vx*.25},
      step(s,d){s.target+=d*.18},
      advance(s,dt){s.target+=dt*(options.speed??.10)},
      draw(s){
        const {w,h,reduced}=s,portrait=w<h*.87
        const lag=1-Math.exp(-s.dt*6)
        rx+=(s.focusX-rx)*lag;ry+=(s.focusY-ry)*lag
        mesh.begin(w,h,w*1.6,1)
        const n=Math.min(scene.length,options.count??scene.length)
        for(let i=0;i<n;i++){
          const [u,v,width,roll,tilt,blur]=scene[i]
          if(portrait&&i%3===0)continue
          const t=s.x*(i%2?1:-1)*(.42+i%5*.11),c=Math.cos(t),d=Math.sin(t)
          const steer=reduced?0:(options.parallax??.046)*(.6+i%3*.45)
          const x=((u-.5)*c-(v-.5)*d+steer*rx)*(portrait?1.18:1)
          const y=((v-.5)*c+(u-.5)*d+steer*ry)*(portrait?.93:1)
          const size=(options.size??1)*Math.min(w*(portrait?2.45:1),h*1.85)*width
          const angle=roll*tau/360+t*2.7
          const ca=Math.cos(angle),sa=Math.sin(angle)
          const pitch=tilt+Math.sin(t*2)*.7+ry*steer*3
          const a=Math.cos(pitch),b=Math.sin(pitch)
          const ph=size*1.29
          mesh.card(i,size,ph,(u,v)=>{
            const dx=(u-.5)*size,dy=(v-.5)*ph
            return [x*w+dx*ca-dy*a*sa,y*h+dy*a*ca+dx*sa,b*dy+i*.22]
          },{streak:clamp((options.streak??.91)*blur,0,.84)})
        }
        mesh.end()
        const slide=reduced?0:Math.pow(Math.max(0,Math.sin(s.x*11-.8)),4)
        const end=letters.length-1
        for(let i=0;i<spans.length;i++){
          const offset=i===0?end:-1
          spans[i].style.transform='translate3d('+slide*offset*100+'%,'+slide*(i===0?-20:6)+'%,0)'
        }
        return !reduced&&(Math.abs(rx-s.focusX)>.001||Math.abs(ry-s.focusY)>.001)
      },
      dispose:mesh.dispose
    }
  })
}
