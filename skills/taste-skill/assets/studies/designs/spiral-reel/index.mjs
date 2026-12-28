import {motion,clamp,tau,mod} from '../_core/motion.mjs'

// A turn of the helix moves forward by one complete row in depth and height.
export function mount(root, options = {}) {
  return motion(root,options,'spiral-reel',ctx=>{
    const {pic,el,node,state,items}=ctx
    const light=options.ink||'#ffffff'
    const per=Math.round(clamp(options.perTurn??13,8,22))
    const cards=Array.from({length:per*3+1},(_,i)=>{
      const img=pic(i)
      img.className='sr-shot'
      return {img,id:i}
    })
    node.style.color=light
    const title=el('h2',node,'sr-title')
    const line=el('span',title)
    line.textContent=options.heading||''
    const second=el('span',title)
    const end=el('em',second)
    end.textContent=options.emphasis||''
    second.append(node.ownerDocument.createTextNode(' '+(options.ending||'')))
    state.x=state.target=options.start??0
    const shift=(s,x,y)=>s.target-=x/s.w*per*.55+y/s.h*per*.25
    return {
      axis:'both',step:(s,d)=>s.target+=d,
      move:shift,release:(s,x,y)=>shift(s,x*170,y*140),
      advance(s,dt){s.target+=dt*(options.speed??.31)},
      draw(s){
        const narrow=s.w<s.h*.87
        const camera=narrow?s.w*1.95:s.w*1.35
        const r=narrow?s.w*.416:Math.min(s.w*.411,s.h*.64)
        const height=narrow?s.h*1.09:s.h*.913
        const pitch=height*(options.pitch??1)
        const pw=narrow?Math.min(s.w*.33,s.h*.212):Math.min(s.w*.152,s.h*.22)
        const ph=pw/(options.ratio??.73)
        const center=narrow?.55:.66
        const count=cards.length
        for(let j=0;j<count;j++){
          const i=j+Math.floor(s.x)-Math.floor(count*.5)
          const position=(i-s.x)/per
          const a=position*tau+.09
          const x=r*Math.sin(a),z=r*Math.cos(a)
          const k=camera/(camera-z)
          const y=(center-.5)*s.h+position*pitch
          const px=x*k,py=y*k
          const {img}=cards[mod(i,count)]
          if(Math.abs(py)>s.h*.5+ph*k||Math.abs(px)>s.w*.5+pw*k){img.hidden=true;continue}
          img.hidden=false
          const id=mod(i,items.length)
          if(img.getAttribute('src')!==items[id].src)img.src=items[id].src
          let yaw=mod(a+Math.PI/2,Math.PI)-Math.PI/2
          if(narrow)yaw*=.79
          const tilt=narrow?Math.sin(a+.7)*.34:0
          const shade=.34+.66*((Math.cos(a)+1)*.5)
          Object.assign(img.style,{width:pw+'px',height:ph+'px',zIndex:String(Math.round(z+r+1)),
            filter:'brightness('+shade+')',opacity:clamp((1.45-Math.abs(position))*5),
            transform:'translate(-50%,-50%) perspective('+camera+'px) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+yaw+'rad) rotateZ('+tilt+'rad)'})
        }
      }
    }
  })
}
