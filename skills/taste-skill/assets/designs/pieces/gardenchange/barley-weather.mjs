export const meta = {
  id:'barley-weather', title:'Barley weather', kind:'transition',
  tags:['harvest','wind','field'],
  use:'Carry a gust of wind through a grain grower or bakery feature.',
  interaction:'Heads of barley rise in staggered rows. A gust lays them over and lifts the field out of view.',
  ratio:1.75,
  defaults:{paper:'#fff4cd',ink:'#323a1b',accent:'#f2b83c',straw:'#df7031',duration:1850}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  api.css('.cropland{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}')
  const land=svg('svg',{class:'cropland','aria-hidden':'true','stroke-linejoin':'round'},root)
  const rows=svg('g',{},land)
  const blades=svg('path',{fill:p.ink},land)
  const edge=svg('path',{fill:p.accent},land)
  to.style.zIndex='2'
  function barley(i,near) {
    const group=svg('g',{},rows)
    const color=near?[p.accent,p.paper,p.accent,p.straw][i%4]:p.ink
    const stem=svg('path',{fill:'none',stroke:color,'stroke-width':near?.91:.64},group)
    const leaf=svg('path',{fill:color},group)
    const ear=svg('g',{},group)
    let grain='',beards='',fold=''
    for(let n=0;n<9;n++) {
      const j=n%2?-1:1,y=-2.4*n
      const x=j*(3.25-.12*n)
      grain+=`M0 ${y} Q${x*1.22} ${y-1.6} ${x} ${y-7} Q${-x*.13} ${y-5.3} 0 ${y}Z`
      beards+=`M${x} ${y-7} q${1.7*j} -6 ${2.6*j} ${-11-n*.22}`
      fold+=`M0 ${y-1} L${x*.76} ${y-5.7}`
    }
    svg('path',{d:grain,fill:color,stroke:p.ink,'stroke-width':.28},ear)
    svg('path',{d:beards+'M0 0 V-41',fill:'none',stroke:color,'stroke-width':.3},ear)
    if(near) svg('path',{d:fold,stroke:p.ink,'stroke-width':.22},ear)
    return {group,stem,leaf,ear,i,near}
  }
  const plants=[...Array.from({length:24},(_,i)=>barley(i,false)),...Array.from({length:16},(_,i)=>barley(i,true))]
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.61
    to.inert=t<=.61
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    land.style.display=t===0||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1)return
    const unit=Math.min(w*.92,h)/100
    const wind=u=>Math.exp(-((t-.34-u*.27)**2)/.013)
    const bank=u=>h*(1.63-1.91*ease((t+.03-.135*u)/.955))+
      unit*(8*Math.sin(6*u-5*t)+3*Math.sin(14*u+4*t))
    for(const {group,stem,leaf,ear,i,near} of plants) {
      const u=(i-2+(near?.1:.56))/(near?11.5:19)
      const size=(near?1.13:.84)*(.87+.16*Math.sin(41*i+.3))
      const bent=wind(u)
      const baseX=w*u
      const baseY=bank(u)
      const tilt=(near?25:38)*bent-7+10*Math.sin(i*9.3+t*4)
      const x=tilt*.46,y=-19-(near?2:11)-6*Math.sin(i*4.12)+7*bent
      group.setAttribute('transform',`translate(${baseX} ${baseY}) scale(${unit*size})`)
      stem.setAttribute('d',`M0 19 Q${-x*.25} -4 ${x} ${y}`)
      leaf.setAttribute('d',`M0 8 Q${-7+bent*5} -11 ${-17+bent*26} -15 Q${-3+bent*7} -13 0 8 M0 6 Q7 -11 ${15+bent*8} -11 Q9 -10 0 6`)
      ear.setAttribute('transform',`translate(${x} ${y}) rotate(${tilt})`)
    }
    function field(level,teeth) {
      let d=`M-3 ${h+3}`
      for(let j=0;j<=104;j++) {
        const u=j/104
        const y=bank(u)+unit*(level+(j%2?teeth*(1+.6*Math.sin(j*4)):0))
        d+=`L${((w+6)*u-3).toFixed(2)} ${y.toFixed(2)}`
      }
      return d+`L${w+3} ${h+3}Z`
    }
    blades.setAttribute('d',field(2,-8))
    edge.setAttribute('d',field(5,-3))
    to.style.clipPath=`path("${field(6,0)}")`
    land.style.opacity=String(ease(t/.12)*(1-ease((t-.88)/.12)))
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
