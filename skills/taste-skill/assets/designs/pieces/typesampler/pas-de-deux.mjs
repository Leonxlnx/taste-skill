export const meta = {
  id:'pas-de-deux',title:'Pas de deux',kind:'text',
  tags:['invitation','ampersand','names'],
  use:'Share top billing between the names on an invitation. Separate the names with an ampersand.',
  interaction:'Tap the invitation or press Space to exchange places. Left and right move through the turn.',
  ratio:1.55,
  defaults:{text:'Inès & Jules',paper:'#361124',ink:'#ffefdc',accent:'#f08291',font:'Instrument Serif, Georgia, serif',duration:1640}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim()||meta.defaults.text
  let names=copy.split(/\s*(?:&|\+|\n| and )\s*/i).filter(Boolean)
  if(names.length===1&&/\s/.test(copy)){
    const parts=copy.split(/\s+/),mid=Math.ceil(parts.length/2)
    names=[parts.slice(0,mid).join(' '),parts.slice(mid).join(' ')]
  }
  api.css(`
    .pas{position:absolute;inset:0;width:100%;height:100%;padding:0;background:none;border:0;cursor:pointer;touch-action:manipulation}
    .pas:focus-visible{outline-offset:-6px}
    svg{display:block;width:100%;height:100%}
    text{font-family:var(--font);fill:var(--ink);font-weight:400;letter-spacing:-.043em;text-anchor:middle}
    text:not(.join){paint-order:stroke;stroke-width:.01em;stroke:var(--paper)}
    text.join{font-family:"Bodoni Moda",Georgia,serif;font-style:italic;fill:var(--accent);letter-spacing:0;font-variation-settings:"opsz" 88}
    .slip{stroke:var(--accent);stroke-width:1.45;fill:none}
  `)
  const button=api.el('button',{class:'pas',type:'button','aria-label':'Exchange names on invitation for '+copy},root)
  const art=api.svg('svg',{'aria-hidden':true},button)
  const single=names.length<2
  const trail=api.svg('path',{class:'slip'},art)
  const join=api.svg('text',{class:'join',lengthAdjust:'spacingAndGlyphs'},art,single?'*':'&')
  const partners=[names[0]||copy,names.slice(1).join(' & ')].map(str=>({
    node:api.svg('text',{lengthAdjust:'spacingAndGlyphs'},art,str),
    width:[...str].reduce((n,c)=>n+(/[ijlrtI ]/.test(c)?.221:/[WMmw]/.test(c)?.71:.449),0)
  }))
  let h=650,at=0,dest=0
  function pose(t){
    at=t
    const a=Math.PI*(.5-.5*Math.cos(t*Math.PI)), s=Math.sin(a), c=Math.cos(a)
    const size=h*(.701-.28*s*s),cx=495,cy=h*.50
    const aw=Math.min(size*.866,404-198*s*s)
    join.setAttribute('font-size',size)
    join.setAttribute('textLength',aw)
    join.setAttribute('transform','translate('+cx+' '+cy+') rotate('+(-12+22*c)+') translate(0 '+size*.345+')')
    // A pinched, tilted figure of eight follows the two names through the turn.
    const tip=h*.343,open=404
    trail.setAttribute('d','M 0 0 C '+open+' '+(-tip*1.41)+' '+(open*1.3)+' '+(tip*.07)+' 0 0 C '+(-open)+' '+(tip*1.41)+' '+(-open*1.3)+' '+(-tip*.07)+' 0 0')
    trail.setAttribute('transform','translate(500 '+cy+') rotate('+(12+180*t)+') scale('+(1-.40*s)+')')
    trail.setAttribute('opacity',.72-.39*s)
    for(let i=0;i<partners.length;i++){
      const {node,width}=partners[i]
      if(!width)continue
      const dir=i===0?-1:1
      const shift=dir*(132*c+301*s)
      const x=500+shift
      const wLimit=Math.min(636,2*Math.min(x-42,958-x))
      const fontSize=Math.min(h*(.375-.167*s*s),wLimit/width*1.23)
      const y=cy+dir*h*.237*c
      node.setAttribute('x',x)
      node.setAttribute('y',y+fontSize*.301)
      node.setAttribute('font-size',fontSize)
      node.setAttribute('textLength',Math.min(wLimit,fontSize*width))
    }
    button.setAttribute('aria-pressed',String(t>=.5))
  }
  api.resize((w,height)=>{
    h=Math.max(440,Math.min(876,1000*height/(w||1)))
    art.setAttribute('viewBox','0 0 1000 '+h)
    pose(at)
  })
  function turn(end){
    dest=end
    const from=at
    api.tween(p.duration*Math.abs(end-from),f=>pose(from+(end-from)*f))
  }
  api.on(button,'click',()=>turn(dest>.5?0:1))
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    turn(Math.max(0,Math.min(1,dest+(e.key==='ArrowRight'?.125:-.125))))
  })
  return {seek(t){dest=t;pose(t)},play(){dest=1;api.tween(p.duration,pose)}}
}
