export const meta={
  id:'badhaus-tide',title:'Badhaus tide',kind:'component',ratio:1.75,
  tags:['timetable','swimming','toggle','symbol'],
  use:'Switch between the early and late swimming hours of a lakeside bathhouse.',
  interaction:'Press the rising sun or the timetable to change sessions. Left selects morning and right selects evening.',
  defaults:{paper:'#00bbb6',ink:'#092c38',accent:'#fff170',font:'Archivo, Arial, sans-serif',sessions:['Frühbad','Nachtbad'],hours:['06–09 Uhr','19–22 Uhr'],duration:1070}
}
export function mount(root,p,api) {
  api.css(`
    .bad{position:absolute;inset:0;width:100%;height:100%;border:0;background:none;text-align:left;padding:0;cursor:pointer;isolation:isolate}
    .bad:focus-visible{outline:3px solid var(--accent);outline-offset:-5px}
    .bad svg{display:block;position:absolute;inset:0;width:100%;height:100%;z-index:-1}
    .bad span{position:absolute;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1;letter-spacing:-.068em;font-weight:700;left:4%;padding:0 .06em .1em 0;max-width:49%}
    .bad .name{bottom:46%}
    .bad .hours{top:59%;font-variant-numeric:tabular-nums}
    @container (aspect-ratio < 11/10){
      .bad span{left:6%;max-width:88%}
      .bad .name{top:5%;bottom:auto}
      .bad .hours{top:auto;bottom:4%}
    }
  `)
  const toggle=api.el('button',{type:'button',class:'bad'},root)
  const flat=api.svg('svg',{preserveAspectRatio:'none','aria-hidden':'true'},toggle)
  const sun=api.svg('circle',{fill:'var(--accent)'},flat)
  const eclipse=api.svg('circle',{},flat)
  const lake=api.svg('rect',{x:0,width:'100%'},flat)
  const ripples=Array.from({length:10},()=>api.svg('rect',{fill:'var(--accent)'},flat))
  const name=api.el('span',{class:'name'},toggle)
  const hours=api.el('span',{class:'hours'},toggle)
  let W=1000,H=570,phase=0,chosen=0,display=-1
  const label=i=>p.sessions?.[i]||meta.defaults.sessions[i]
  const time=i=>p.hours?.[i]||meta.defaults.hours[i]
  const mix=t=>`color-mix(in srgb,var(--paper),var(--ink) ${t*100}%)`
  function draw(t) {
    phase=t
    const narrow=W<H*1.1
    const x=W*(narrow?.51:.753),y=H*.55,r=Math.min(W*(narrow?.36:.224),H*(narrow?.285:.42))
    const dye=t<.5?t*.28:.72+t*.28
    const sky=mix(dye),water=mix(1-dye),u=1-Math.abs(2*t-1)
    const centerY=y-r*(.09+.13*t-.35*u)
    flat.setAttribute('viewBox',`0 0 ${W} ${H}`)
    flat.style.background=sky
    for(const disc of [sun,eclipse])disc.setAttribute('r',r)
    sun.setAttribute('cx',x)
    sun.setAttribute('cy',centerY)
    eclipse.setAttribute('fill',sky)
    eclipse.setAttribute('cx',x+r*(2.15-1.6*t))
    eclipse.setAttribute('cy',centerY-r*.38)
    lake.setAttribute('fill',water)
    lake.setAttribute('y',y)
    lake.setAttribute('height',H-y)
    // Each reflection is a horizontal chord, displaced as the sun crosses the waterline.
    const step=Math.min(H*(narrow?.223:.38),r*.9)/10
    ripples.forEach((rect,i)=>{
      const s=(i+.5)/10
      const half=r*Math.sqrt(1-s*s)
      const drift=(.07+.15*u)*Math.sin(s*15+Math.PI*2*t)*r
      const width=half*(2-t*(1.15-.4*s))
      rect.setAttribute('x',x-half+drift)
      rect.setAttribute('y',y+(i+.17)*step)
      rect.setAttribute('width',width)
      rect.setAttribute('height',step*(.78-.48*s))
    })
    const i=+(t>=.5)
    if(i!==display){
      display=i
      name.textContent=label(i)
      hours.textContent=time(i)
      toggle.setAttribute('aria-label',label(i)+' · '+time(i)+'. '+label(1-i)+' anzeigen')
      toggle.setAttribute('aria-pressed',String(!!i))
    }
    const size=(narrow?.87:.482)*W
    name.style.fontSize=Math.min(H*(narrow?.143:.23),size/Math.max(3.84,label(i).length*.502))+'px'
    hours.style.fontSize=Math.min(H*(narrow?.14:.18),size/Math.max(5.1,time(i).length*.502))+'px'
    name.style.color=water
    hours.style.color=sky
    const retreat=-u*u*.5
    name.style.transform=`translateY(${retreat*30}%)`
    hours.style.transform=`translateY(${-retreat*30}%)`
  }
  const ease=t=>t*t*(3-2*t)
  function change(index){
    chosen=index
    const start=phase
    api.tween(p.duration*(.25+.75*Math.abs(index-start)),t=>draw(start+(index-start)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(toggle,'click',()=>change(1-chosen))
  api.on(toggle,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    change(+(e.key==='ArrowRight'))
  })
  api.resize((w,h)=>{W=w||1;H=h||1;draw(phase)})
  function seek(t){chosen=+(t>=.5);draw(ease(t))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
