export const meta = {
  id:'rising-link',title:'Rising link',kind:'transition',
  tags:['stairs','axonometric','levels','architecture'],
  use:'Move up one level between floor plans, exhibition rooms or chapters in an architectural walk.',
  interaction:'The plan tips into an oblique view. A stair joins two landings as the camera travels to the next floor.',
  ratio:1.69,defaults:{paper:'#edefe5',ink:'#162249',accent:'#bddeff',duration:1840}
}

export function mount(root,p,api) {
  const {from,to}=api
  from.style.transformOrigin=to.style.transformOrigin='0 0'
  from.style.zIndex=to.style.zIndex='1'
  const structure=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},root)
  structure.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0'
  const face=(color,opacity=1)=>api.svg('path',{fill:color,stroke:color,'stroke-width':.55,opacity},structure)
  const underside=face('var(--ink)'),edge=face('var(--accent)')
  const foundation=face('var(--ink)')
  const apron=face('var(--accent)')
  const cheek=face('var(--ink)')
  const stairs=Array.from({length:7},()=>[face('var(--paper)'),face('var(--ink)')])
  const add=([x,y],[u,v])=>[x+u,y+v]
  const by=([x,y],s)=>[x*s,y*s]
  const polygon=(...pts)=>'M'+pts.map(([x,y])=>x+' '+y).join('L')+'Z'
  const slab=(pt,u,v)=>polygon(pt,add(pt,u),add(add(pt,u),v),add(pt,v))
  let W=1,H=1,last=0
  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    const flying=t>0&&t<1
    structure.style.display=flying?'block':'none'
    for(const view of [from,to]) {
      view.style.visibility=!flying&&view.inert?'hidden':'visible'
      view.style.opacity=!flying&&view.inert?'0':'1'
      if(!flying) view.style.transform='none'
    }
    if(!flying) return
    const q=t*t*(3-2*t)
    const tip=Math.sin(Math.PI*t)**2
    const walk=q*.62+(.5-.5*Math.cos(Math.PI*q))*.38
    // Draw the two plans in the same oblique basis. Their separation is exactly
    // one plan depth plus the run and rise of the intervening staircase.
    const u=[W*(1-.255*tip),.152*H*tip]
    const v=[-.272*W*tip,H*(1-.66*tip)]
    const run=[-.114*W*tip,.061*H*tip]
    const drop=[0,.113*H*tip]
    const pitch=add(run,drop)
    const start=add([W/2,H/2],by(add(u,v),-.5))
    const lower=add(start,by(add(v,pitch),walk))
    const upper=add(start,by(add(v,pitch),walk-1))
    const foot=add(upper,v)
    function landing(node,[x,y]) {
      node.style.transform=`matrix(${u[0]/W},${u[1]/W},${v[0]/H},${v[1]/H},${x},${y})`
    }
    landing(from,lower)
    landing(to,upper)
    const fascia=by(drop,.385)
    underside.setAttribute('d',slab(add(lower,v),u,fascia))
    edge.setAttribute('d',slab(add(lower,u),v,fascia)+slab(add(upper,u),v,drop))
    foundation.setAttribute('d',slab(foot,u,drop))
    apron.setAttribute('d',slab(add(foot,drop),u,run))
    const first=add(foot,by(u,.218))
    const width=by(u,.52)
    const tread=by(run,1/stairs.length),riser=by(drop,1/stairs.length)
    const side=[add(add(first,width),drop),add(first,width)]
    for(let i=0;i<stairs.length;i++) {
      const base=add(first,by(pitch,i/stairs.length))
      const nose=add(base,tread)
      side.push(add(nose,width),add(add(nose,width),riser))
      stairs[i][0].setAttribute('d',slab(base,width,tread))
      stairs[i][1].setAttribute('d',slab(nose,width,riser))
    }
    cheek.setAttribute('d',polygon(...side))
    structure.style.opacity=String(Math.min(1,tip*18))
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    structure.setAttribute('viewBox',`0 0 ${W} ${H}`)
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
