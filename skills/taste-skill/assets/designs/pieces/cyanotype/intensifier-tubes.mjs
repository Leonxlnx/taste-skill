export const meta = {
  id: 'intensifier-tubes', title: 'Image intensifier', kind: 'transition',
  tags: ['nocturne','binoculars','phosphor'],
  use: 'Locate a subject in a paired night scope before expanding into full colour.',
  interaction: 'The two fields find each other, the objective pushes in and the phosphor decays.',
  ratio: 1.8,
  defaults: { paper:'#060a0a', ink:'#e1ffd9', accent:'#8bf686', duration:1650 }
}

let serial=0
export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .tube,.screen,.pitch,.eyecup{position:absolute;inset:0}
    .tube{isolation:isolate}
    .screen,.pitch,.eyecup{pointer-events:none}
    .screen{mix-blend-mode:multiply;background:var(--accent)}
    .pitch{
      background:repeating-linear-gradient(0deg,#020b063d 0 1px,transparent 1px 3px),
                 repeating-linear-gradient(90deg,transparent 0 2px,#18322226 2px 3px);
    }
    .eyecup{width:100%;height:100%;fill:none;stroke-linejoin:round}
  `)
  const tube=api.el('div',{class:'tube'},root)
  tube.appendChild(to)
  const screen=api.el('div',{class:'screen','aria-hidden':'true'},tube)
  const pitch=api.el('div',{class:'pitch','aria-hidden':'true'},tube)
  const glass=api.svg('svg',{class:'eyecup','aria-hidden':'true'},root)
  // A concave response lifts the darkest detail without clipping pale subjects.
  const response='intensifier-response-'+(++serial)
  const filter=api.svg('filter',{id:response,x:0,y:0,width:'100%',height:'100%',
    'color-interpolation-filters':'sRGB'},api.svg('defs',{},glass))
  const transfer=api.svg('feComponentTransfer',{},filter)
  const channels=['R','G','B'].map(c=>api.svg('feFunc'+c,{type:'gamma'},transfer))
  const gasket=api.svg('path',{stroke:p.paper},glass)
  const bevel=api.svg('path',{stroke:p.ink,'stroke-opacity':.53},glass)
  const coating=api.svg('path',{stroke:p.accent,'stroke-opacity':.86},glass)
  const roll=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
  let w=1,h=1,last=0

  function seek(t) {
    last=t
    from.inert=t>=.48
    to.inert=t<.48
    tube.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    tube.style.opacity=t===0?'0':'1'
    if (t===0||t===1) {
      to.style.transform=to.style.filter=tube.style.clipPath=from.style.filter='none'
      tube.style.background='transparent'
      for (const layer of [screen,pitch,glass]) layer.style.opacity='0'
      return
    }
    const raise=roll(t/.48), merge=roll((t-.23)/.54), push=roll((t-.49)/.51)
    const gain=roll(t/.2)*roll((1-t)/.32)
    const s=Math.min(w,h)
    const cx=w*.5-.064*w*Math.sin(t*7)*(1-push)
    const cy=h*.5+.09*h*Math.cos(8*t)*(1-push)
    const d=Math.min(w*.21,s*.34)*(1-.88*merge)
    const r=Math.max(.001,raise*.36*s+.59*Math.hypot(w,h)*push)
    // Arc pairs give the exact union. The bridge vanishes when the pupils overlap.
    function outline(radius) {
      const arc='A'+radius+' '+radius+' 0 1 1 '
      if (radius<=d) {
        return [cx-d,cx+d].map(x=>'M'+x+' '+(cy-radius)+arc+x+' '+(cy+radius)+arc+x+' '+(cy-radius)+'Z').join('')
      }
      const dy=Math.sqrt(radius*radius-d*d)
      return 'M'+cx+' '+(cy-dy)+arc+cx+' '+(cy+dy)+arc+cx+' '+(cy-dy)+'Z'
    }
    const path=outline(r)
    tube.style.clipPath='path("'+path+'")'
    tube.style.background='var(--paper)'
    to.style.transform='translate('+(-8*Math.sin(7*t)*(1-push))+'%,'+(4*Math.cos(8*t)*(1-push))+'%) scale('+(1+.52*(1-push))+')'
    for(const channel of channels){
      channel.setAttribute('exponent',1-.45*gain)
      channel.setAttribute('amplitude',1-.045*gain)
      channel.setAttribute('offset',.045*gain)
    }
    to.style.filter='grayscale('+gain+') url(#'+response+')'
    from.style.filter='brightness('+(1-.64*raise)+') saturate('+(1-.55*raise)+')'
    pitch.style.opacity=String(gain*.87)
    screen.style.opacity=String(gain)
    pitch.style.backgroundPosition='0 '+Math.round(17*t)+'px'
    const edge=Math.min(.09*r,.024*s)
    glass.style.opacity=String(gain)
    gasket.setAttribute('d',path)
    gasket.setAttribute('stroke-width',edge*2.7)
    bevel.setAttribute('d',outline(r+edge*.68))
    bevel.setAttribute('stroke-width',Math.max(.7,edge*.108))
    coating.setAttribute('d',outline(r-edge*1.35))
    coating.setAttribute('stroke-width',Math.max(.9,edge*.24))
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
