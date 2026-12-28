export const meta = {
  id:'paddy-descent', title:'Paddy descent', kind:'transition',
  tags:['agriculture','contours','landscape'],
  use:'Step down a flooded hillside between two views of a growing region.',
  interaction:'Curved terraces catch the light in sequence. Water drains from each field into the one below.',
  ratio:1.75,
  defaults:{paper:'#edfad6',ink:'#103d37',accent:'#afd340',water:'#65c5bd',duration:1740}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='1'
  api.css('.rice{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}')
  const hill=svg('svg',{class:'rice','aria-hidden':'true','stroke-linejoin':'round'},root)
  const palette=[p.water,p.ink,p.accent,p.ink,p.paper,p.water,p.ink,p.accent]
  const steps=Array.from({length:15},(_,i)=>{
    const fill=palette[i%palette.length]
    const g=svg('g',{},hill)
    const field=svg('path',{fill},g)
    const lines=svg('path',{fill:'none',stroke:fill===p.ink?p.accent:p.ink,opacity:.66},g)
    const bank=svg('path',{fill:'none',stroke:fill===p.ink?p.paper:p.ink},g)
    return {i,g,field,bank,lines}
  })
  let w=1,h=1,last=0
  // Continuous cubic contours share horizontal tangents at each return.
  const stops=[-.04,.13,.29,.44,.555,.68,.87,1.04]
  const depth=[.08,.14,.08,-.06,-.1,-.035,-.125,-.09]
  const bias=[.65,.3,-.25,-.59,-.76,-.3,.58,.64]
  function contour(q,reverse=false,offset=0) {
    const point=(k,x)=>`${(w*x).toFixed(2)} ${(h*(q+depth[k]+bias[k]*.067*Math.sin(7*q+1.6))+offset).toFixed(2)}`
    const a=reverse?-1:1,first=reverse?7:0
    let d=point(first,stops[first])
    for(let i=first;i+a>=0&&i+a<8;i+=a) {
      const x=stops[i],end=stops[i+a]
      d+=`C${point(i,x+(end-x)*.43)} ${point(i+a,x+(end-x)*.57)} ${point(i+a,end)}`
    }
    return d
  }
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.5
    to.inert=t<=.5
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    hill.style.display=!t||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1)return
    let revealed=''
    const weight=Math.max(.48,Math.min(w,h)*.0014)
    for(const {i,g,field,bank,lines} of steps) {
      const start=(i-2.25)*.1
      const delay=i*.042+[.04,.002,.081,0,.043][i%5]
      const rise=ease((t-delay)/.148)
      const ebb=ease((t-delay-.151)/.164)
      const front=start+.1*rise,back=start+.1*ebb
      if(ebb>0) revealed+=`M${contour(start,false,-.64)}L${contour(back,true,.64)}Z`
      g.style.display=rise===ebb?'none':''
      if(rise===ebb) continue
      field.setAttribute('d',`M${contour(back,false,-.4)}L${contour(front,true,.4)}Z`)
      const delta=front-back
      const marks=i%3===0?[.06,.12,.18,.24,.3,.36,.42,.48,.54,.6,.66,.72,.78,.84,.9]
        :i%3===1?[.14,.2,.26,.88]:[.06,.76,.82,.88,.94]
      lines.setAttribute('d',marks.map(u=>'M'+contour(back+u*delta)).join(''))
      lines.setAttribute('stroke-width',weight*rise*(1-ebb)*.74)
      bank.setAttribute('d','M'+contour(front))
      bank.setAttribute('stroke-width',weight*1.72*rise*(1-ebb))
    }
    to.style.clipPath=revealed?`path("${revealed}")`:'inset(50%)'
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
