export const meta = {
  id:'split-diopter', title:'Split diopter', kind:'transition',
  tags:['rack focus','cinematography','optics'],
  use:'Trade the foreground of an editorial portrait for the next subject in a different focal plane.',
  interaction:'A half lens turns into the optical path. Focus passes across its polished flat edge as the glass seats.',
  ratio:1.72,
  defaults:{paper:'#15191c',ink:'#f1fff8',accent:'#8cbcb8',duration:1500}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .objective,.cut,.chrome,.glaze{position:absolute;inset:0}
    .cut,.chrome,.glaze{pointer-events:none}
    .chrome{width:100%;height:100%;fill:none}
    .cut{
      transform-origin:0 50%;inset:auto;
      background:linear-gradient(90deg,var(--paper),var(--accent) 10%,var(--ink) 12%,transparent 23% 60%,var(--accent) 67%,transparent 72%);
      backdrop-filter:blur(.28cqmin) saturate(.35)
    }
    .glaze{mix-blend-mode:screen}
  `)
  const glass=api.el('div',{class:'objective'},root)
  glass.appendChild(to)
  const glaze=api.el('div',{class:'glaze','aria-hidden':'true'},glass)
  const chrome=api.svg('svg',{class:'chrome','aria-hidden':'true'},root)
  const arc=(stroke,opacity)=>api.svg('path',{stroke,opacity},chrome)
  const rim=arc(p.paper,.82),inside=arc(p.accent,.98),thread=arc(p.ink,.97)
  const cut=api.el('div',{class:'cut','aria-hidden':'true'},root)
  let w=1,h=1,last=0
  const ramp=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    glass.style.pointerEvents=to.inert?'none':'auto'
    glass.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    glass.style.opacity=t===0?'0':'1'
    const active=t>0&&t<1
    cut.hidden=!active
    if(!active) {
      to.style.filter=from.style.filter=to.style.transform=from.style.transform=glass.style.clipPath='none'
      chrome.style.opacity=glaze.style.opacity='0'
      return
    }
    const a=ramp(t),b=ramp((t-.18)/.64)
    const focus=ramp((t-.31)/.36)
    const diag=Math.hypot(w,h),s=Math.min(w,h)
    const angle=.76-1.09*b
    const c=Math.cos(angle),v=Math.sin(angle)
    // Seat the half lens while focus changes, then enlarge it around the subject.
    const seat=ramp(t/.52), expand=ramp((t-.61)/.39)
    const distance=.585*diag*(1-seat-expand)
    const cx=w*.5+c*distance,cy=h*.5+v*distance
    const radius=diag*(.24+.10*seat+.83*expand)
    const point=(r,k)=>[cx+r*v*k,cy-r*c*k].join(' ')
    const arcAt=r=>'M'+point(r,1)+'A'+r+' '+r+' 0 0 1 '+point(r,-1)
    const path=arcAt(radius)
    glass.style.clipPath='path("'+path+'Z")'
    chrome.style.opacity=String(Math.sin(t*Math.PI))
    const edge=s*.019
    rim.setAttribute('d',path)
    inside.setAttribute('d',arcAt(radius-.42*edge))
    thread.setAttribute('d',arcAt(radius-.69*edge))
    rim.setAttribute('stroke-width',edge*1.6)
    inside.setAttribute('stroke-width',edge*.5)
    thread.setAttribute('stroke-width',Math.max(.7,edge*.11))
    cut.style.width=(.055*s)+'px'
    cut.style.height=(2*radius)+'px'
    cut.style.left=cx+'px'
    cut.style.top=(cy-radius)+'px'
    cut.style.transform='rotate('+angle+'rad)'
    const blur=Math.min(11,s*.017)
    from.style.filter='blur('+(blur*focus)+'px) brightness('+(1-.16*focus)+')'
    from.style.transform='scale('+(1+.125*focus)+')'
    to.style.filter='blur('+(blur*(1-focus))+'px)'
    to.style.transform='scale('+(1+.34*(1-a))+') translateX('+(2*(1-a))+'%)'
    glaze.style.background='radial-gradient(circle '+radius+'px at '+cx+'px '+cy+'px,transparent 71%,var(--accent) 94%,var(--ink))'
    glaze.style.opacity=String(.43*Math.sin(Math.PI*t))
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
