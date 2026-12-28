export const meta={
  id:'contre-pente',title:'Contre-pente',kind:'component',ratio:1.72,
  tags:['timetable','railway','direction','identity'],
  use:'Select an uphill or downhill departure on a mountain railway’s paired arrows.',
  interaction:'Press the rails to reverse the trip. Press Up to travel to the summit or Down to return.',
  defaults:{paper:'#003d34',ink:'#f3f5e8',accent:'#ceff39',font:'Archivo, Arial, sans-serif',stations:['Mont','Lac'],ascent:['09:26','09:18'],descent:['09:30','09:38'],duration:880}
}
export function mount(root,p,api) {
  api.css(`
    .line{position:absolute;inset:0;width:100%;height:100%;padding:0;background:none;border:0;text-align:left;cursor:pointer;overflow:hidden}
    .line:focus-visible{outline-offset:-5px}
    .rails{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .halt{position:absolute;display:flex;flex-direction:column;justify-content:center;max-width:49%;font-size:min(14cqw,20cqh);font-weight:700;line-height:.98;letter-spacing:-.07em}
    .halt span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:.035em}
    .high{top:4%;left:3.6%}
    .low{right:3.6%;bottom:4%;text-align:right;align-items:flex-end}
    .halt .time{font-size:.54em;letter-spacing:-.045em;font-variant-numeric:tabular-nums;padding:.035em .055em .12em 0;line-height:1}
    .low .time{order:-1}
    @container (aspect-ratio < 11/10){
      .halt{font-size:min(25cqw,16cqh);max-width:88%}
      .high{left:5%}
      .low{right:5%}
      .rails{inset:14% 0;height:72%}
    }
  `)
  const toggle=api.el('button',{class:'line',type:'button'},root)
  const art=api.svg('svg',{class:'rails',viewBox:'0 0 1000 600',preserveAspectRatio:'none','aria-hidden':'true'},toggle)
  const band=api.svg('g',{transform:'translate(500 300) rotate(-23)'},art)
  const stations=[0,1].map(i=>{
    const unit=api.svg('g',{transform:i?'rotate(180)':'rotate(0)'},band)
    const shaft=api.svg('path',{},unit)
    const lugs=Array.from({length:3},()=>api.svg('path',{fill:'var(--paper)'},unit))
    const cell=api.el('span',{class:i?'halt low':'halt high'},toggle)
    const stop=String(p.stations?.[i]||meta.defaults.stations[i])
    const label=api.el('span',{},cell,stop)
    label.style.fontSize=Math.min(1,5.3/Math.max(1,stop.length))+'em'
    const time=api.el('span',{class:'time'},cell)
    return {shaft,lugs,cell,time,stop}
  })
  let progress=0,target=0,display=-1
  const soft=u=>u*u*(3-2*u)
  function draw(v) {
    progress=v
    stations.forEach(({shaft,lugs,cell},i)=>{
      const power=i?1-v:v
      const color=`color-mix(in srgb,var(--ink),var(--accent) ${power*100}%)`
      const depth=58+67*power
      const shoulder=depth+68
      shaft.setAttribute('d',`M-505 -9L-304 ${-shoulder}V${-depth}H408V-9Z`)
      shaft.setAttribute('fill',color)
      // The teeth are the gaps between coaches. Both sets move towards their respective point.
      lugs.forEach((gap,j)=>{
        const x=-224+j*48+420*(1-power)
        gap.setAttribute('d',`M${x} -6L${x+depth*.62} ${-depth-2}h14L${x+14} -6Z`)
      })
      cell.style.color=color
      cell.style.transform=`translateY(${(i?1:-1)*Math.sin(v*Math.PI)*4}%)`
    })
    const showing=+(v>=.5)
    if(showing!==display){
      display=showing
      const times=showing?p.descent:p.ascent
      stations.forEach(({time},i)=>{time.textContent=times?.[i]||(showing?meta.defaults.descent:meta.defaults.ascent)[i]})
      const from=stations[1-showing],to=stations[showing]
      toggle.setAttribute('aria-label',from.stop+' '+from.time.textContent+' to '+to.stop+' '+to.time.textContent+'. Reverse trip')
      toggle.setAttribute('aria-pressed',String(!!showing))
    }
  }
  function change(index){
    target=index
    const a=progress
    api.tween(p.duration,t=>draw(a+(index-a)*soft(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(toggle,'click',()=>change(1-target))
  api.on(toggle,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    change(+['ArrowDown','ArrowLeft'].includes(e.key))
  })
  function seek(t){target=+(t>=.5);draw(soft(t))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
