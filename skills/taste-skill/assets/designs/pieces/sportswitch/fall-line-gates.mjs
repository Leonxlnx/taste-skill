export const meta = {
  id:'fall-line-gates',title:'Fall-line gates',kind:'transition',ratio:1.26,
  tags:['slalom','skiing','alpine','carve','trail'],
  use:'Link two downhill runs or successive layers of an alpine kit.',
  interaction:'A carved S clips the red gate and then the blue. The twin ski tracks widen into the next run.',
  defaults:{paper:'#fffef7',ink:'#163baf',accent:'#f92524',duration:1450}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const piste=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':true},root)
  piste.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'
  const paint=fill=>svg('path',{fill},piste)
  const snow=paint(p.paper),outside=paint(p.accent),inside=paint(p.ink)
  const skiL=paint(p.ink),skiR=paint(p.accent)
  const gates=[p.accent,p.ink].map(fill=>{
    const gate=svg('g',{},piste)
    svg('path',{fill,d:'M0 0V-22H1.5V-20L19 -15V-17H20.5V4H19V-4L1.5 -9V0Z'},gate)
    svg('path',{fill:p.paper,d:'M3 -18L17 -14L17 -12L3 -16Z'},gate)
    return gate
  })
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    from.inert=t>=.58
    to.inert=t<.58
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=.277?'hidden':'visible'
    piste.style.visibility=t>0&&t<1?'visible':'hidden'
    const track=y=>50+23*Math.cos(Math.PI*2*(y+.206))
    const marks=[]
    for(let i=0;i<=52;i++){
      const y=i/52
      const bite=ease((t-.404*y)/.114)
      const burst=ease((t-.292-.216*y)/.358)
      const reveal=ease((t-.277-.242*y)/.481)
      // Broad cuts at the gates, a thin edge across the fall line.
      const bend=track(y)
      const side=bite*(9+.316*Math.abs(50-bend))+74*burst
      const opening=82*reveal
      marks.push({y:y*100,bend,side,opening})
    }
    const edge=(row,fraction)=>{
      const x=row.bend+Math.sign(fraction)*(row.opening+Math.abs(fraction)*Math.max(0,row.side-row.opening))
      return [+x.toFixed(3),row.y]
    }
    function rail(path,l,r) {
      const a=marks.map(row=>edge(row,l)),b=marks.map(row=>edge(row,r)).reverse()
      path.setAttribute('d','M'+a.concat(b).map(v=>v.join(' ')).join('L')+'Z')
    }
    rail(snow,-1,1)
    rail(outside,-.96,-.64)
    rail(inside,.64,.96)
    rail(skiL,-.36,-.29)
    rail(skiR,.29,.36)
    const cut=marks.map(m=>(m.bend-m.opening)+'% '+m.y+'%')
    for(let i=marks.length-1;i>=0;i--){
      const m=marks[i]
      cut.push((m.bend+m.opening)+'% '+m.y+'%')
    }
    to.style.clipPath=t<=.277||t>=1?'none':'polygon('+cut.join(',')+')'
    gates.forEach((g,i)=>{
      const s=i?1:-1,y=.294+.50*i
      const hit=ease((t-y*.404+.048)/.17)
      const pass=ease((t-.355-.173*i)/.27)
      const x=track(y)+s*(10+33*pass)
      g.setAttribute('transform','translate('+x+' '+(100*y+3)+') scale('+s*hit+' '+hit+') skewX('+(-15+27*hit)+')')
    })
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
