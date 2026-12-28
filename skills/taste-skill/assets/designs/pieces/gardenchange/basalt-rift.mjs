export const meta = {
  id:'basalt-rift', title:'Basalt rift', kind:'transition',
  tags:['geology','fracture','stone'],
  use:'Cut between quarry studies, mountain images or material samples.',
  interaction:'Fine fissures race to the edges. Five stone plates separate, exposing striated rock faces.',
  ratio:1.72,
  defaults:{paper:'#fff4db',ink:'#28222f',accent:'#ba4f47',mineral:'#ed9a76',duration:1480}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='2'
  to.style.zIndex='0'
  api.css('.fault{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}.fault.survey{z-index:3}')
  const layer=className=>svg('svg',{class:className,'aria-hidden':'true',viewBox:'0 0 1000 640',preserveAspectRatio:'none'},root)
  const stone=layer('fault'),traces=layer('fault survey')
  const core=[461,302]
  const seams=[
    [[462,225],[402,192],[428,161],[400,93],[352,79],[329,-40]],
    [[547,274],[602,188],[648,182],[731,124],[747,75],[791,61],[887,-40]],
    [[513,349],[645,310],[681,341],[737,315],[811,331],[861,289],[926,305],[1040,274]],
    [[495,387],[486,417],[562,519],[593,518],[611,611],[651,680]],
    [[394,341],[326,331],[299,376],[197,396],[175,428],[108,418],[49,479],[-40,482]]
  ]
  const bounds=[[],[[1040,-40]],[[1040,680]],[[-40,680]],[[-40,-40]]]
  const vectors=[[100,-316],[552,-241],[552,309],[-128,350],[-475,-175]]
  const fmt=points=>'M'+points.map(pair=>pair.join(' ')).join('L')
  const plates=seams.map((edge,i)=>{
    const outline=[core,...edge,...bounds[i],...seams[(i+1)%5].slice().reverse()]
    const g=svg('g',{},stone)
    const cut=svg('path',{d:fmt([core,...edge]),fill:'none',stroke:i%2?p.paper:p.mineral,'stroke-width':2.8,pathLength:1},traces)
    const faces=outline.map(([x,y],j)=>{
      const [u,v]=outline[(j+1)%outline.length]
      const fill=[p.ink,p.accent,p.mineral,p.ink,p.accent][(i+j)%5]
      const face=svg('path',{fill,stroke:fill,'stroke-width':1},g)
      const lines=svg('path',{fill:'none',stroke:fill===p.ink?p.mineral:p.ink,'stroke-width':1.2},g)
      return {x,y,u,v,face,lines}
    })
    return {i,g,outline,faces,cut}
  })
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.58
    to.inert=t<=.58
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    from.style.clipPath='none'
    stone.style.display=traces.style.display=t===0||t===1?'none':''
    if(!t||t===1) return
    let mask=''
    const split=ease((t-.155)/.16)
    traces.style.opacity=String(1-split)
    for(const {i,g,outline,faces,cut} of plates) {
      const [dx,dy]=vectors[i]
      const delay=[.015,.078,.115,.056,0][i]
      const open=ease((t-.17-delay)/(.804-.85*delay))
      const turn=open*[.091,.23,-.145,.077,-.23][i]
      const a=Math.cos(turn),b=Math.sin(turn)
      const tx=core[0]+open*dx,ty=core[1]+open*dy
      g.setAttribute('transform',`translate(${tx} ${ty}) rotate(${turn*180/Math.PI}) translate(-461 -302)`)
      cut.setAttribute('stroke-dasharray',`${ease((t-i*.014)/.174)} 2`)
      mask+=fmt(outline.map(([x,y])=>[
        ((tx+a*(x-461)-b*(y-302))*w/1000).toFixed(2),
        ((ty+b*(x-461)+a*(y-302))*h/640).toFixed(2)
      ]))+'Z'
      const depth=.145*Math.sin(Math.PI*open)
      const vx=-dx*depth,vy=-dy*depth
      g.style.display=depth<.0002?'none':''
      for(const {x,y,u,v,face,lines} of faces) {
        face.setAttribute('d',fmt([[x,y],[u,v],[u+vx,v+vy],[x+vx,y+vy]])+'Z')
        let marks=''
        for(const z of [.11,.24,.63,.69,.89]) {
          marks+=`M${x+vx*z} ${y+vy*z}L${u+vx*z} ${v+vy*z}`
        }
        lines.setAttribute('d',marks)
      }
    }
    if(t>.17)from.style.clipPath=`path("${mask}")`
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
