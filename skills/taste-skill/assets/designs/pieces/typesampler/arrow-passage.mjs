export const meta = {
  id:'arrow-passage',title:'Arrow passage',kind:'text',
  tags:['project link','headline','pagination'],
  use:'Carry a forward arrow through the titles of a project sequence. Put each title on a new line.',
  interaction:'Tap or press Enter for the next project. Left and right step through the titles.',
  ratio:2.13,
  defaults:{text:'PORTO\nBILBAO\nTURIN',paper:'#d83826',ink:'#ffeed8',accent:'#231c1c',font:'Anton, Impact, sans-serif',duration:1010}
}

export function mount(root,p,api) {
  const titles=String(p.text||'').split(/\n|\|/).map(x=>x.trim()).filter(Boolean)
  if(!titles.length)titles.push('PORTO')
  const count=titles.length
  api.css(`
    .next{position:absolute;inset:0;width:100%;height:100%;border:none;padding:0;background:none;cursor:pointer;touch-action:manipulation}
    .next:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
    text{font-family:var(--font);letter-spacing:-.031em;fill:var(--ink);font-weight:400}
    .flight{fill:none;stroke:var(--accent);stroke-linejoin:miter;stroke-linecap:square}
  `)
  const button=api.el('button',{class:'next',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button)
  const defs=api.svg('defs',{},svg)
  const face=idx=>{
    const clip=api.svg('clipPath',{id:'passage-mask-'+idx},defs)
    const shape=api.svg('polygon',{},clip)
    const g=api.svg('g',{'clip-path':'url(#passage-mask-'+idx+')'},svg)
    const title=api.svg('text',{lengthAdjust:'spacingAndGlyphs'},g)
    return {shape,title}
  }
  const old=face(0),fresh=face(1)
  const first=api.svg('path',{class:'flight'},svg),second=api.svg('path',{class:'flight'},svg)
  let A=0,B=1%count,active=0,phase=0,H=500
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function paint(k) {
    phase=k
    const front=smooth((k-.106)/.86)
    const height=Math.min(275,H*.61),y=H/2
    const half=height*.399,thickness=height*.144
    const end=923
    const x=-42+front*(end+42)
    const shoulder=x-half
    // Extend the two flanks to the edges of the composition while they cross a title.
    const corners=shoulder+',0 '+shoulder+','+(y-half)+' '+x+','+y+' '+shoulder+','+(y+half)+' '+shoulder+','+H
    old.shape.setAttribute('points','1001,0 '+corners+' 1001,'+H)
    fresh.shape.setAttribute('points','-1,0 '+corners+' -1,'+H)
    function title(node,i,dx){
      const label=titles[i]
      const fs=Math.min(height*1.03,1790/Math.max(3,label.length))
      const w=Math.min(660,Math.max(270,fs*label.length*.50))
      node.textContent=label
      node.setAttribute('x',48+dx)
      node.setAttribute('y',y+fs*.424)
      node.setAttribute('textLength',w)
      node.setAttribute('font-size',fs)
    }
    title(old.title,A,24*front)
    title(fresh.title,B,-50*(1-front))
    function arrow(node,tip,tail,span){
      const h=half*span
      node.setAttribute('stroke-width',thickness)
      node.setAttribute('d','M '+(tip-h)+' '+(y-h)+' L '+tip+' '+y+' L '+(tip-h)+' '+(y+h)+' M '+(tip-12)+' '+y+' H '+(tip-tail))
    }
    const depart=smooth(k/.286)
    arrow(first,end+316*depart,Math.min(142,half*1.49),1)
    arrow(second,x,10+(Math.min(142,half*1.49)-10)*smooth((k-.743)/.235),1)
    active=front<.5?A:B
    button.setAttribute('aria-label',titles[active]+'. Next project, '+titles[(active+1)%count])
  }
  function change(step){
    A=active
    B=(A+count+step)%count
    api.tween(p.duration,paint)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:B},bubbles:true,composed:true}))
  }
  api.on(button,'click',()=>change(1))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      change(e.key==='ArrowRight'?1:-1)
    }
  })
  api.resize((w,h)=>{H=Math.max(309,Math.min(508,1000*h/(w||1)));svg.setAttribute('viewBox','0 0 1000 '+H);paint(phase)})
  function seek(t){A=0;B=1%count;paint(t)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
