export const meta = {
  id:'bellows-push', title:'Bellows push', kind:'transition',
  tags:['large format','studio camera','perspective'],
  use:'Travel through the folded leather of a field camera into the next plate.',
  interaction:'The camera extends off axis, catches light along its creases and straightens as the back standard fills the frame.',
  ratio:1.4,
  defaults:{paper:'#0b0d0e',ink:'#eadfc4',accent:'#496062',duration:1710}
}

export function mount(root,p,api) {
  const {from,to}=api
  const gate=api.el('div',{},root)
  gate.style.cssText='position:absolute;inset:0'
  gate.appendChild(to)
  const hood=api.svg('svg',{width:'100%',height:'100%','aria-hidden':'true'},root)
  hood.style.cssText='position:absolute;inset:0;pointer-events:none;stroke-linejoin:round'
  const path=attrs=>api.svg('path',attrs,hood)
  const backing=path({fill:p.paper,'fill-rule':'evenodd'})
  const facets=[]
  const n=14
  for(let i=0;i<n;i++) {
    facets.push(Array.from({length:4},(_,j)=>{
      const lift=[.78,.44,.28,.62][j]*(i%2?.23:1)
      const tone='color-mix(in srgb,var(--accent) '+(lift*(34+2.9*i))+'%, var(--paper))'
      return path({fill:tone,stroke:tone,'stroke-width':.45})
    }))
  }
  const corner=path({fill:p.accent,opacity:.59})
  const creases=path({fill:'none',stroke:p.ink,'stroke-opacity':.36})
  const brass=path({fill:'none',stroke:p.ink,'stroke-opacity':.9})
  const ramp=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  const coord=([x,y])=>x.toFixed(2)+' '+y.toFixed(2)
  const poly=points=>'M'+points.map(coord).join('L')+'Z'
  const toward=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.56
    to.inert=t<=.56
    gate.style.pointerEvents=to.inert?'none':'auto'
    gate.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    gate.style.opacity=t===0?'0':'1'
    if(t===0||t===1) {
      hood.style.opacity='0'
      gate.style.clipPath=from.style.filter=to.style.transform='none'
      return
    }
    const a=ramp(t),out=ramp(t/.98)
    const s=Math.min(w,h),power=Math.sin(Math.PI*t)
    const inner=1.17*Math.pow(out,1.35)
    const spread=.43*power*power
    const baseX=w*(.5+.18*(1-a)),baseY=h*(.5-.13*(1-a))
    const cornerSigns=[[-1,-1],[1,-1],[1,1],[-1,1]]
    // Each valley is a little farther from the plate than the preceding ridge.
    function quad(i) {
      const z=i/n,r=inner+spread*(.64*z+.36*z*z)
      const cant=power*(.137-.10*z)
      const pivotX=baseX-.09*w*z*power*power
      const pivotY=baseY+.085*h*z*power*power
      return cornerSigns.map(([u,v])=>[
        pivotX+r*(.5*w*u+cant*s*(.51*v-.18*u*v)),
        pivotY+r*(.5*h*v-cant*s*(.43*u-.24*u*v))
      ])
    }
    const origin=quad(0),edge=quad(n)
    const throat=poly(origin)
    gate.style.clipPath='path("'+throat+'")'
    to.style.transformOrigin=baseX+'px '+baseY+'px'
    to.style.transform='scale('+(1+.36*(1-a))+')'
    from.style.filter='brightness('+(1-.46*power)+')'
    hood.style.opacity=String(ramp(t/.18))
    backing.setAttribute('d',throat+poly(edge))
    let folds='',mitres=''
    let before=origin
    for(let i=0;i<n;i++) {
      const after=quad(i+1)
      const fold=Math.min(.18,.049*spread/(inner+spread*(i+1)/n))
      for(let j=0;j<4;j++) {
        const k=(j+1)%4
        const a=before[j],b=before[k],c=after[k],d=after[j]
        const start=i%2?toward(a,b,fold):a
        const stop=i%2?toward(b,a,fold):b
        const tip=i%2?d:toward(d,c,fold)
        const tail=i%2?c:toward(c,d,fold)
        facets[i][j].setAttribute('d',poly([start,stop,tail,tip]))
        if(j%2===0) mitres+=poly([a,start,tip,d])+poly([b,stop,tail,c])
      }
      if(!(i%2)) folds+=poly(after)
      before=after
    }
    corner.setAttribute('d',mitres)
    creases.setAttribute('d',folds)
    brass.setAttribute('d',throat+poly(edge))
  }
  api.resize((x,y)=>{
    w=Math.max(1,x);h=Math.max(1,y)
    const s=Math.min(w,h)
    creases.setAttribute('stroke-width',Math.max(.5,s*.0011))
    brass.setAttribute('stroke-width',Math.max(.8,s*.0032))
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
