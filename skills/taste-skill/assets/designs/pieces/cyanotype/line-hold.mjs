export const meta = {
  id:'line-hold', title:'Vertical hold', kind:'transition',
  tags:['interlaced','analogue video','signal'],
  use:'Cut between archive footage and a live performance with the roll of a tube monitor.',
  interaction:'Two fields lose sync. The first locks from the top and the second catches up behind a bright retrace line.',
  ratio:1.33,
  defaults:{paper:'#0d1315',ink:'#f7fffe',accent:'#71bbc1',duration:1240}
}

let serial=0
export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .tube,.fields,.scan,.line{position:absolute;inset:0}
    .tube{overflow:hidden}
    .scan,.line{pointer-events:none}
    .scan{
      background:repeating-linear-gradient(180deg,var(--paper) 0 1px,transparent 1px 3px);
      mix-blend-mode:multiply
    }
    .line{
      background:linear-gradient(to bottom,transparent 5%,var(--accent) 56%,var(--ink) 57% 63%,var(--paper) 67%,transparent 100%);
      bottom:auto;height:5.8%;mix-blend-mode:screen
    }
  `)
  const tube=api.el('div',{class:'tube'},root)
  tube.appendChild(from)
  const fields=api.el('div',{class:'fields'},tube)
  fields.appendChild(to)
  const line=api.el('div',{class:'line','aria-hidden':'true'},tube)
  const mesh=api.el('div',{class:'scan','aria-hidden':'true'},root)
  const id='line-hold-'+(++serial)
  const svg=api.svg('svg',{width:0,height:0,'aria-hidden':'true'},root)
  const filter=api.svg('filter',{id,x:'-8%',width:'116%',y:'-4%',height:'108%','color-interpolation-filters':'sRGB'},api.svg('defs',{},svg))
  // Vertically correlated line timing. A neutral green channel leaves Y untouched.
  const wave=api.svg('feTurbulence',{type:'fractalNoise',numOctaves:2,seed:217,result:'wobble'},filter)
  api.svg('feColorMatrix',{in:'wobble',type:'matrix',values:'1 0 0 0 0  0 0 0 0 .5  0 0 0 0 0  0 0 0 0 1',result:'timebase'},filter)
  const drift=api.svg('feDisplacementMap',{in:'SourceGraphic',in2:'timebase',xChannelSelector:'R',yChannelSelector:'G'},filter)
  let w=1,h=1,last=0
  const ramp=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)))
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    fields.style.pointerEvents=to.inert?'none':'auto'
    fields.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    fields.style.opacity=t===0?'0':'1'
    if (t===0||t===1) {
      tube.style.filter=tube.style.transform='none'
      fields.style.maskImage=fields.style.clipPath='none'
      to.style.transform=from.style.transform='none'
      mesh.style.opacity=line.style.opacity='0'
      return
    }
    const a=ramp(t)
    const voltage=4*a*(1-a)
    const lead=ramp(t/.78),follow=ramp((t-.22)/.78)
    const pitch=Math.max(2,Math.round(h/114))
    fields.style.clipPath='inset(0 0 '+(100-100*lead)+'% 0)'
    fields.style.maskImage='linear-gradient(black '+100*follow+'%,transparent '+100*follow+'%),'+
      'repeating-linear-gradient(black 0 '+pitch+'px,transparent '+pitch+'px '+2*pitch+'px)'
    const slip=.114*voltage
    to.style.transform='translateY('+(-100*slip)+'%) scaleY('+(1+2*slip)+')'
    from.style.transform='translateY('+(74*slip)+'%) scaleY('+(1+1.5*slip)+')'
    line.style.top=(100*follow-3.52)+'%'
    line.style.opacity=String(.88*voltage)
    mesh.style.opacity=String(.48*voltage)
    mesh.style.backgroundPosition='0 '+Math.round(9*a)+'px'
    const wobble=voltage*(.056+.03*Math.sin(33*t)+.028*Math.cos(21*t))
    drift.setAttribute('scale',w*wobble)
    wave.setAttribute('baseFrequency',(.23/w)+' '+((8.5+1.4*Math.cos(10*t))/h))
    tube.style.filter='url(#'+id+') saturate('+(1-.46*voltage)+') contrast('+(1+.34*voltage)+')'
    tube.style.transform='scaleX('+(1+.131*voltage)+')'
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
