export const meta = {
  id:'paddy-descent', title:'Paddy descent', kind:'transition',
  tags:['agriculture','terraces','irrigation'],
  use:'Travel downhill between two views of a rice-growing region.',
  interaction:'Scrub to open the sluices. Water fans out across each planted basin and spills into the terraces below.',
  ratio:1.75,
  defaults:{paper:'#edfad6',ink:'#103d37',accent:'#afd340',water:'#65c5bd',duration:2060}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='1'
  api.css('.rice{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}')
  const hill=svg('svg',{class:'rice','aria-hidden':'true','stroke-linejoin':'round','stroke-linecap':'round'},root)
  const {water,paper,ink,accent}=p
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>clamp(x)**2*(3-2*clamp(x))

  // Elevations of each shared embankment, from west to east.
  const beds=[
    Array(9).fill(-14),
    [166,113,97,125,81,54,94,62,20],
    [251,217,167,213,216,142,152,138,108],
    [360,351,295,270,318,247,205,248,241],
    [488,453,405,432,390,376,351,316,356],
    [605,550,559,530,539,486,448,488,432],
    Array(9).fill(656)
  ]
  // Compress the elevation differences on portrait displays so even the
  // narrow paddies retain their shelf shape.
  const level=[-14,91,187,284,399,516,656]
  let relief=1
  function height(i,x) {
    const row=beds[i]
    const z=8*clamp(x/1000),k=Math.min(7,Math.floor(z)),u=z-k
    const a=row[k],b=row[k+1]
    const da=(b-row[Math.max(0,k-1)])*.5,db=(row[Math.min(8,k+2)]-a)*.5
    const y=a+(b-a)*ease(u)+u*(1-u)*((1-u)*da-u*db)
    return level[i]+(y-level[i])*relief
  }

  // Each sluice has its own opening time and flow direction. The third
  // coordinate of a divider bows its centre away from the straight chord.
  const plan=[
    [[[251,319,-43],[630,731,22]], [[.156,-1],[.051,-1],[.000, 1]]],
    [[[338,243, 65],[742,630,56]], [[.252,-1],[.138,-1],[.093, 1]]],
    [[[187,265,-26],[539,587,42],[862,813,48]], [[.346,-1],[.268,-1],[.181,-1],[.207, 1]]],
    [[[350,295, 64],[673,738,38]], [[.469,-1],[.364,-1],[.257, 1]]],
    [[[250,307, 30],[658,578,62]], [[.539,-1],[.463,-1],[.347,-1]]],
    [[[420,357,-22],[774,826,47]], [[.635,-1],[.559,-1],[.453, 1]]]
  ]
  let w=1,h=1,last=0
  const path=(g,fill,stroke,opacity=1)=>svg('path',{fill,stroke,opacity},g)
  const pools=plan.flatMap(([walls,times],i)=>{
    const edges=[[-12,-12,0],...walls,[1012,1012,0]]
    return times.map(([delay,dir],j)=>{
      const g=svg('g',{},hill)
      const bank=path(g,ink,ink)
      const lip=path(g,'none',accent)
      const pool=path(g,water,ink)
      const wash=path(g,[ink,paper,accent,ink,paper][(i+2*j)%5],null,[.53,.54,.36,.15,.09][(i+2*j)%5])
      const lines=path(g,'none',paper,.85)
      const shoots=path(g,ink,null)
      const tip=path(g,'none',accent)
      const border=([a,b,bow],v)=>a+v*(b-a)+2.1*v*(1-v)*bow
      function xy(t,v) {
        const a=border(edges[j],v),b=border(edges[j+1],v)
        const f=t+dir*.215*t*(1-t)*4*v*(1-v)
        const x=a+(b-a)*f
        const y=height(i,x)*(1-v)+height(i+1,x)*v
        return [x*w/1000,y*h/640]
      }
      return {delay,dir,i,j,g,bank,lip,pool,wash,lines,shoots,tip,xy}
    })
  })
  const pt=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
  function seek(t) {
    last=t
    from.inert=t>.54
    to.inert=t<=.54
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    to.style.background=t>0&&t<1?'var(--paper)':''
    hill.style.display=!t||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1)return
    const scale=Math.min(w/755,h/640)
    let revealed='',complete=true
    for(const {delay,dir,i,j,g,bank,lip,pool,wash,lines,shoots,tip,xy} of pools) {
      const flow=t-delay
      const lead=ease(flow/.14),tail=ease((flow-.197)/.155)
      if(tail<1)complete=false

      // Each pool fills from its inlet, rounds the sill and lets the next
      // image through in its wake. All subpaths have the same winding.
      function perimeter(l,r,pad=0) {
        let d='',corner=''
        const loc=(s,v)=>{
          const [x,y]=xy(l+s*(r-l),v)
          return pt(x+pad*(2*s-1),y+pad*(2*v-1))
        }
        for(let k=0;k<4;k++) {
          const n=k%2?12:Math.max(5,Math.ceil(34*(r-l)))
          const trim=pad?0:k%2?.14:Math.min(.2,.049/(r-l))
          for(let m=0;m<=n;m++) {
            const a=trim+(1-2*trim)*m/n
            const u=k<2?a:1-a
            const point=loc(k%2?k===1?1:0:u,k%2?u:k===0?0:1)
            if(!d)corner=point
            d+=!d?'M'+point:m||pad?'L'+point:'Q'+loc(k===1||k===2?1:0,k>=2?1:0)+' '+point
          }
        }
        return d+(pad?'':'Q'+loc(0,0)+' '+corner)+'Z'
      }
      if(tail>0)revealed+=dir>0?perimeter(0,tail,.95):perimeter(1-tail,1,.95)
      g.style.display=lead===tail?'none':''
      if(lead===tail)continue
      const l=dir>0?tail:1-lead,r=dir>0?lead:1-tail
      const fade=ease((lead-tail)*8)
      const d=perimeter(l,r)
      const weight=Math.max(.56,scale*(1.8+i*.23))
      g.setAttribute('opacity',fade)
      for(const node of [bank,lip,pool,wash])node.setAttribute('d',d)
      bank.setAttribute('transform',`translate(0 ${weight*3.1})`)
      bank.setAttribute('stroke-width',weight*2.9)
      lip.setAttribute('transform',`translate(0 ${weight*1.55})`)
      lip.setAttribute('stroke-width',weight*2.5)
      pool.setAttribute('stroke-width',weight*1.24)

      let shine='',rice='',fleck=''
      for(const [a,b,v] of [[.04,.91,.085],[.14,.63,.14],[.66,.86,.14],[.17,.49,.21],[.07,.94,.91]]) {
        for(let k=0;k<=17;k++) {
          const u=a+(b-a)*k/17
          shine+=(k?'L':'M')+pt(...xy(l+u*(r-l),v))
        }
      }
      // Plantings stay rooted in the field as the two water fronts pass.
      for(let row=0;row<1+(i+j)%2;row++) for(let k=0;k<9;k++) {
        const u=.14+.083*k+.037*row
        const opened=ease(21*Math.min(u-l,r-u))
        if(!opened)continue
        const [x,y]=xy(u,.55+.19*row)
        const s=opened*scale*(.77+i*.12)*(.86+.16*Math.cos(k*11+i+row*2))
        const reed=(a,b)=>pt(x+s*a,y+s*b)
        rice+=`M${reed(-1,1)}Q${reed(-2,-4)} ${reed(-6,-7)}Q${reed(-2,-7)} ${reed(0,-3)}Q${reed(1,-8)} ${reed(6,-11)}Q${reed(2,-5)} ${reed(1,1)}Z`
        fleck+=`M${reed(-4,1)}L${reed(5,1)}`
      }
      if((i+j)%2===0&&r-l>.27) {
        const [cx,cy]=xy(.5*(r+l),.73)
        const phase=(flow-.09)/.16
        const reach=scale*ease((r-l-.27)/.6)*(16+9*phase)
        for(const z of [.48,1]) {
          const rx=reach*z,ry=rx*.168
          shine+='M'+pt(cx-rx,cy)+'a'+pt(rx,ry)+' 0 1 1 '+pt(rx*2,0)+'a'+pt(rx,ry)+' 0 0 1 '+pt(-rx*1.83,ry*.55)
        }
      }
      lines.setAttribute('d',shine)
      lines.setAttribute('stroke-width',weight*.51)
      shoots.setAttribute('d',rice)
      tip.setAttribute('d',fleck)
      tip.setAttribute('stroke-width',weight*.59)
    }
    to.style.clipPath=complete?'none':revealed?`path("${revealed}")`:'inset(50%)'
  }
  api.resize((a,b)=>{
    w=a||1;h=b||1
    relief=Math.min(1,.13+.56*w/h)
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
