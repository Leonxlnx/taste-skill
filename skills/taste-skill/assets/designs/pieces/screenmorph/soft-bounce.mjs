export const meta = {
  id:'soft-bounce', title:'Soft bounce', kind:'transition',
  tags:['elasticity','impact','gel'],
  use:'Drop a product detail into a beauty or fashion edit and let it rebound to full size.',
  interaction:'The incoming image falls in a capsule of gel. It dents the first image, flattens against it and balloons back up.',
  ratio:1.45,
  defaults:{paper:'#291126', ink:'#fffdf3', accent:'#ffb2b7', rebound:46, duration:1680}
}

let serial=0
export function mount(root,p,api) {
  const {el,svg,from,to}=api
  const id='soft-bounce-'+(++serial)
  api.css(`
    .gel,.specular,.contact{position:absolute;inset:0}
    .contact,.specular{width:100%;height:100%;pointer-events:none}
    .gel{isolation:isolate}
    .specular{fill:none;stroke-linecap:round}
  `)
  const contact=svg('svg',{class:'contact','aria-hidden':'true'},root)
  const defs=svg('defs',{},contact)
  const shade=svg('radialGradient',{id:id+'-shade'},defs)
  svg('stop',{'stop-color':p.paper,offset:0},shade)
  svg('stop',{'stop-color':p.paper,'stop-opacity':0,offset:1},shade)
  const shadow=svg('ellipse',{fill:'url(#'+id+'-shade)'},contact)
  const ripples=[p.ink,p.accent].map(stroke=>svg('ellipse',{stroke,fill:'none'},contact))
  const f=svg('filter',{id,x:0,y:0,filterUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'},defs)
  const image=svg('feImage',{x:0,y:0,preserveAspectRatio:'none',result:'dent'},f)
  const strike=svg('feDisplacementMap',{in:'SourceGraphic',in2:'dent',xChannelSelector:'R',yChannelSelector:'G'},f)
  const gel=el('div',{class:'gel'},root)
  gel.appendChild(to)
  const glass=svg('svg',{class:'specular','aria-hidden':'true'},root)
  const gloss=svg('radialGradient',{id:id+'-colour',cx:'.43',cy:'.405',r:'.61'},defs)
  for(const [where,color,alpha] of [[0,p.ink,.09],[.55,p.ink,0],[.76,p.accent,.09],[.9,p.paper,.29],[.98,p.accent,.97],[1,p.ink,.85]]){
    svg('stop',{offset:where,'stop-color':color,'stop-opacity':alpha},gloss)
  }
  const rim=svg('path',{fill:'url(#'+id+'-colour)',stroke:p.ink},glass)
  const glint=svg('path',{fill:p.ink},glass)
  const edge=svg('path',{stroke:p.accent},glass)
  const rebound=Math.max(.16,Math.min(.63,(Number(p.rebound)||46)/100))
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  let w=1,h=1,last=0,base=1

  function impactField(){
    const c=el('canvas')
    c.width=156;c.height=136
    const g=c.getContext('2d')
    const field=g.createImageData(156,136)
    for(let i=0,k=0;i<136;i++)for(let j=0;j<156;j++,k+=4){
      const u=(j+.5)/156,v=(i+.5)/136
      const x=(u-.408)*w/base,y=(v-.79)*h/base
      // Taper the displacement and its slope at all four edges. The rebound
      // can then change direction without folding the bottom row back on itself.
      const pin=ease(Math.min(u,1-u)/.18)*ease(Math.min(v,1-v)/.22)
      const delta=Math.exp(-3.65*(x*x+y*y))*pin
      field.data[k]=127.5-116*x*delta
      field.data[k+1]=127.5-123*delta
      field.data[k+3]=255
    }
    g.putImageData(field,0,0)
    for(const node of [image,f]){
      node.setAttribute('width',w)
      node.setAttribute('height',h)
    }
    image.setAttribute('href',c.toDataURL())
  }

  function seek(t) {
    last=t
    from.inert=t>=.686
    to.inert=t<.686
    gel.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?'0':'1'
    gel.style.opacity=t===0?'0':'1'
    if(!t||t===1){
      from.style.filter=from.style.transform=gel.style.clipPath=to.style.transform='none'
      gel.style.background='transparent'
      glass.style.opacity=contact.style.opacity='0'
      return
    }
    const fall=Math.min(1,t/.292)
    const squash=ease((t-.276)/.064)*ease((.434-t)/.094)
    const rise=Math.min(1,Math.max(0,(t-.344)/.244))
    const fling=rise*(2-rise)
    const open=ease((t-.54)/.397)
    const hit=ease((t-.26)/.099)*ease((.621-t)/.262)
    const shock=Math.sin((t-.255)*26)*hit
    const weight=ease(t/.39)*ease((.76-t)/.365)
    const seed=base*(.159+.085*fling)
    const tension=1+.64*squash-.151*Math.sin(Math.PI*rise)-.122*fall*(1-squash)*(1-fling)
    const rx=seed*tension*(1-open)+.843*w*open
    const ry=seed/tension*(1-open)+.83*h*open
    const x=(.18+.23*fall+.187*rise)*(1-open)+.5*open
    const y=(-.263+1.155*fall*fall-ry/h*fall+.042*squash)*(1-fling)
      +(.88-rebound)*fling
    const X=x*w,Y=h*(y*(1-open)+.5*open)
    const lean=(.22*(1-ease((t-.205)/.135))-.106*Math.sin(Math.PI*rise))*(1-open)
    const pt=(a,b)=>(X+rx*(a+lean*b)).toFixed(2)+' '+(Y+ry*b).toFixed(2)
    const q=.55+.19*squash
    const outline='M'+pt(0,-1)+'C'+pt(q,-1)+' '+pt(1,-q)+' '+pt(1,0)+
      'C'+pt(1,q)+' '+pt(q,1)+' '+pt(0,1)+'C'+pt(-q,1)+' '+pt(-1,q)+' '+pt(-1,0)+
      'C'+pt(-1,-q)+' '+pt(-q,-1)+' '+pt(0,-1)+'Z'
    gel.style.background='var(--paper)'
    gel.style.clipPath='path("'+outline+'")'
    // The liquid rim stretches farther than the image suspended inside it.
    const magnification=1+(tension-1)*(.46+.42*squash)
    const sx=Math.max((1-open)*(.59*magnification+.13)+open, Math.min(2.02*rx*(1+Math.abs(lean))/w,1+2*Math.abs(X/w-.5)))
    const sy=Math.max((1-open)*(.59/magnification+.13)+open, Math.min(2.02*ry/h,1+2*Math.abs(Y/h-.5)))
    to.style.transform='translate('+(X-w*.5)+'px,'+(Y-h*.5)+'px) scale('+sx+','+sy+')'
    from.style.filter=hit?'url(#'+id+')':'none'
    from.style.transform=hit?'scale('+(1+.004*hit)+')':'none'
    strike.setAttribute('scale',base*.205*shock)
    contact.style.opacity=String(weight)
    shadow.setAttribute('cx',X)
    shadow.setAttribute('cy',h*.902)
    shadow.setAttribute('rx',base*(.32-.042*fling))
    shadow.setAttribute('ry',base*.056)
    const bounce=ease((t-.276)/.352)
    ripples.forEach((ellipse,i)=>{
      ellipse.setAttribute('cx',w*.407)
      ellipse.setAttribute('cy',h*.91)
      ellipse.setAttribute('rx',base*(.05+bounce*(.63-i*.115)))
      ellipse.setAttribute('ry',base*(.01+.133*bounce))
      ellipse.setAttribute('opacity',Math.sin(Math.PI*bounce)*.88)
      ellipse.setAttribute('stroke-width',Math.max(.7,base*(i ? .003 : .0018)))
    })
    rim.setAttribute('d',outline)
    rim.setAttribute('stroke-width',Math.max(.8,.0034*base))
    glint.setAttribute('d','M'+pt(-.86,-.25)+'Q'+pt(-.77,-.85)+' '+pt(-.14,-.877)+
      'Q'+pt(-.654,-.69)+' '+pt(-.86,-.25)+'Z')
    edge.setAttribute('d','M'+pt(.87,.19)+'Q'+pt(.782,.775)+' '+pt(.16,.88))
    edge.setAttribute('stroke-width',base*.011)
    glass.style.opacity=String(ease(t/.075)*ease((.935-t)/.295))
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1)
    base=Math.min(w,h)
    impactField()
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
