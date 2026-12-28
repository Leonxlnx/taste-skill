export const meta = {
  id:'linen-takeup', title:'Linen take-up', kind:'transition',
  tags:['linen','drape','fabric'],
  use:'Draw a fringed linen shade between two textile studies or room views.',
  interaction:'Scrub to lift the two gathers. The cloth falls into deep scallops and the knotted fringe swings behind it.',
  ratio:1.32, defaults:{paper:'#e4dbc8',ink:'#28251f',accent:'#a53d2a',duration:1630}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='1'
  to.style.zIndex='0'
  api.css('.linen{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;overflow:hidden}')
  const cloth=svg('svg',{class:'linen','aria-hidden':'true','stroke-linejoin':'round'},root)
  const {paper,ink,accent}=p
  const defs=svg('defs',{},cloth)
  const twill=svg('pattern',{id:'takeup-twill',width:12,height:6,patternUnits:'userSpaceOnUse'},defs)
  svg('path',{d:'M0 0H12 M0 3H12 M1 0V6 M5 0V6 M9 0V6',stroke:ink,'stroke-width':.67,opacity:.32},twill)
  svg('path',{d:'M0 0l6 3 6-3 M0 3l6 3 6-3',fill:'none',stroke:'#fff','stroke-width':1,opacity:.32},twill)
  const shade=svg('linearGradient',{id:'takeup-draw',x1:0,x2:1,y1:0,y2:0},defs)
  for(const [offset,color,alpha] of [
    [0,ink,.87],[.021,ink,.27],[.052,ink,.55],[.087,'#fff',.06],
    [.15,ink,.25],[.265,'#fff',.2],[.54,'#fff',.02],[.68,ink,.09],
    [.79,'#fff',.17],[.9,ink,.18],[.938,ink,.42],[.963,'#fff',.15],[1,ink,.71]
  ])svg('stop',{offset,'stop-color':color,'stop-opacity':alpha},shade)

  const path=(parent,fill,opacity=1,stroke='none')=>svg('path',{fill,opacity,stroke},parent)
  const shadow=path(cloth,ink,.26)
  const fringe=path(cloth,'none',1,paper)
  const yarn=path(cloth,'none',.46,ink)
  const bays=Array.from({length:3},()=>{
    const g=svg('g',{},cloth)
    const fabric=path(g,paper)
    const ridges=[.065,.245,.47,.69].map((at,i)=>({
      at,depth:[.13,.14,.15,.09][i],valley:path(g,ink,.43),
      turn:path(g,ink,.15),face:path(g,'#fff',.33)
    }))
    const stripes=[[.772,.785,ink],[.805,.824,accent],[.834,.915,accent],[.925,.94,accent],[.968,.985,ink]].map(
      ([a,b,fill])=>({a,b,node:path(g,fill)}))
    const stitch=path(g,'none',.89,paper)
    const weave=path(g,'url(#takeup-twill)')
    const pleat=path(g,'url(#takeup-draw)')
    return {fabric,ridges,stripes,stitch,weave,pleat}
  })
  let w=1,h=1,last=0
  const pt=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    const moving=t>0&&t<1
    cloth.style.display=moving?'':'none'
    if(!moving) {
      from.style.clipPath='none'
      return
    }

    // Two draw points lift out of phase. The loose linen between them
    // hangs lower at the hem than it does at the gathered top of each fold.
    const u=t*t*(3-2*t),stretch=Math.sin(Math.PI*u)
    const unit=Math.min(w*.91,h),lift=unit*stretch
    const base=(h+.024*unit)*(1-u)-.12*unit*u-.11*lift
    const gust=Math.sin(t*7.6)*stretch
    const pins=[[-.28*w,base+.126*lift],[(.222+.018*gust)*w,base-.077*lift],
      [(.767-.022*gust)*w,base+.045*lift],[1.27*w,base-.04*lift]]
    const edge=[],hem=[],shadowline=[]
    let tufts='',threads=''
    for(const [i,{fabric,ridges,stripes,stitch,weave,pleat}] of bays.entries()) {
      const [x0,y0]=pins[i],[x1,y1]=pins[i+1]
      const sag=lift*[.21,.297,.237][i]
      const columns=Array.from({length:43},(_,j)=>{
        const v=j/42,a=.5-.5*Math.cos(Math.PI*v)
        const belly=Math.sin(Math.PI*v)**1.39
        const linen=(.187+.076*belly+.012*Math.sin(13*a+t*6))*lift
        const x=x0+(x1-x0)*a
        const y=y0+(y1-y0)*a+sag*belly
        return {x,y,linen,a,belly}
      })
      const at=({x,y,linen,a,belly},q)=>pt(x,y-linen*(1-q)
        +lift*(1-q)*belly*.018*Math.sin(a*7+i+9*t+q*7))
      const line=(q,reverse=false)=>columns.map((col,j)=>at(reverse?columns[42-j]:col,q)).join('L')
      const strip=(a,b)=>`M${line(a)}L${line(b,true)}Z`
      const face=strip(0,1)
      for(const node of [fabric,weave,pleat])node.setAttribute('d',face)
      for(const {at:q,depth,valley,turn,face} of ridges) {
        turn.setAttribute('d',strip(q,q+depth))
        valley.setAttribute('d',strip(q,q+depth*.26))
        face.setAttribute('d',strip(q+depth*.91,q+depth*1.24))
      }
      for(const {a,b,node} of stripes)node.setAttribute('d',strip(a,b))
      stitch.setAttribute('d','M'+line(.871))
      stitch.setAttribute('stroke-dasharray',`${unit*.006} ${unit*.004}`)
      stitch.setAttribute('stroke-width',Math.max(.5,unit*.0026))
      edge.push(line(.43))
      hem.push(line(1,true))
      shadowline.push(line(-.03))
      // Each fringe loop hangs under gravity. The loose ends trail the
      // pull, then settle as the two draw points reach the rail.
      const count=Math.max(9,Math.ceil(w*(i===1 ? .545 : .503)/Math.max(3,unit*.009)))
      for(let j=0;j<count;j++) {
        const a=(j+.5)/count
        const x=x0+(x1-x0)*a
        if(x<-.06*unit||x>w+.06*unit)continue
        const y=y0+(y1-y0)*a+sag*(4*a*(1-a))**.695
        const length=lift*(.036+.009*Math.sin(j*3.46)+.01*Math.sin(j*.72+t*7))
        const dx=lift*(.012*Math.sin(a*11+t*9+i)+.004*Math.cos(j*.8))+.009*unit*gust
        const gap=(x1-x0)/count*.36
        const knot=pt(x,y-.003*lift)
        const end=pt(x+dx,y+length)
        tufts+=`M${pt(x-gap,y-.003*lift)}Q${pt(x,y+length*.31)} ${end}L${pt(x+dx+gap,y+length*.84)}L${pt(x+gap,y-.003*lift)}`
        threads+=`M${knot}Q${pt(x+gap,y+length*.31)} ${end}`
      }
    }
    const width=Math.max(1,unit*.0031)
    fringe.setAttribute('d',tufts)
    fringe.setAttribute('stroke-width',width)
    yarn.setAttribute('d',threads)
    yarn.setAttribute('stroke-width',width*.43)
    twill.setAttribute('patternTransform',`translate(0 ${base}) scale(${Math.max(.5,unit/700)})`)
    shadow.setAttribute('d',`M${shadowline.join('L')}L${hem.reverse().join('L')}Z`)
    shadow.setAttribute('transform',`translate(0 ${.018*lift})`)
    cloth.style.opacity=String(Math.min(1,stretch*14))
    from.style.clipPath=`path("M-2 -2L${edge.join('L')}L${w+2} -2Z")`
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
