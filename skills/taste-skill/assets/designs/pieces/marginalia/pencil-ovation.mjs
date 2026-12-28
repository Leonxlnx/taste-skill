export const meta={
  id:'pencil-ovation',title:'Pencil ovation',kind:'text',ratio:1.88,
  tags:['editorial','pencil','encircle'],
  use:'Circle a pull quote or a name with two turns of a blue pencil.',
  interaction:'Click the type or press Enter to draw the loop again.',
  defaults:{text:'Encore!',font:'"Newsreader",Georgia,serif',ink:'#201939',paper:'#dcd6f8',accent:'#264af1',duration:1740}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim().replace(/\s+/g,' ')||meta.defaults.text
  api.css('.ovation{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:none;cursor:pointer;outline-offset:-4px}.ovation svg{display:block;width:100%;height:100%}')
  const button=api.el('button',{class:'ovation',type:'button','aria-label':copy+' — draw a pencil circle'},root)
  const s=api.svg('svg',{'aria-hidden':true},button)
  const type=api.svg('text',{'font-size':114,'font-weight':535,'letter-spacing':-5.3,'text-anchor':'middle',fill:'var(--ink)'},s,copy)
  const chalk=api.svg('g',{fill:'var(--accent)'},s)
  const ctx=api.el('canvas').getContext('2d')
  const strokes=[],clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>clamp(t)**2*(3-2*clamp(t))
  let phase=1,lean=1
  // Each anchor carries the pressure of the lead. Only the graphite along one edge catches.
  function pencil(start,duration,anchors,stretch,offset,weight){
    const points=[]
    let dist=0
    const [x0,y0,r0]=anchors[0]
    points.push({x:x0*stretch+offset,y:y0,r:r0,d:0})
    let x=x0,y=y0,r=r0
    for(const [a,b,c,d,e,f,g] of anchors.slice(1)){
      const n=Math.max(9,Math.ceil((Math.hypot(a-x,b-y)+Math.hypot(c-a,d-b)+Math.hypot(e-c,f-d))/3))
      for(let j=1;j<=n;j++){
        const t=j/n,u=1-t
        const X=(x*u*u*u+3*a*u*u*t+3*c*u*t*t+e*t*t*t)*stretch+offset,Y=y*u*u*u+3*b*u*u*t+3*d*u*t*t+f*t*t*t
        const prev=points.at(-1)
        dist+=Math.hypot(X-prev.x,Y-prev.y)
        points.push({x:X,y:Y,r:(r*u+g*t)*weight,d:dist})
      }
      x=e;y=f;r=g
    }
    const bands=[[0,1,.92],[-1.28,.19,.68],[1.16,.16,.51],[-1.8,.066,.36],[1.92,.1,.56]].map(([k,thick,opacity],j)=>{
      const left=[],right=[]
      for(let i=0;i<points.length;i++){
        const pt=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
        const len=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=(b.y-a.y)/len,ny=(a.x-b.x)/len
        const grain=Math.sin(i*12.23+j*7.4)*Math.sin(i*4.74+j),base=pt.r*(1+grain*.19)
        const drift=.53*Math.sin(i*.14)+.46*Math.cos(i*.073+j)+grain*.37+k*(base+.36)
        const size=base*thick*(j===0?1:1+grain*.87)
        const point=q=>(pt.x+nx*q).toFixed(2)+' '+(pt.y+ny*q).toFixed(2)
        left.push(point(drift-size));right.unshift(point(drift+size))
      }
      return {left,right,node:api.svg('path',{opacity,'fill-rule':'nonzero'},chalk)}
    })
    let last=-1
    strokes.push(t=>{
      const v=clamp((t-start)/duration),limit=dist*(v+.074*Math.sin(v*Math.PI*2-.5)*Math.sin(v*Math.PI))
      let n=0
      while(n<points.length && points[n].d<=limit)n++
      if(n===last)return
      last=n
      for(const b of bands)b.node.setAttribute('d',n<2?'M0 0':'M'+b.left.slice(0,n).join('L')+'L'+b.right.slice(-n).join('L')+'Z')
    })
  }
  function fit(){
    ctx.font='535 114px '+p.font
    const m=ctx.measureText(copy)
    const w=Math.max(88,type.getComputedTextLength()+9)
    type.setAttribute('y',((m.actualBoundingBoxAscent||74)-(m.actualBoundingBoxDescent||4))/2+2)
    lean=Math.min(1,930/w)
    const scale=(w+56)/420,margin=210*scale
    s.setAttribute('viewBox',[-margin-41,-120,w+156,232].join(' '))
    chalk.replaceChildren();strokes.length=0
    pencil(0,.71,[
      [86,-65,.08],[6,-81,-169,-51,-207,1,1.3],[-244,57,-109,80,-13,70,2.4],
      [107,58,224,23,213,-28,3.8],[202,-77,73,-80,-42,-58,2.95],
      [-148,-37,-218,5,-191,42,1.1],[-167,75,11,78,140,32,.08]
    ],scale,0,1)
    pencil(.57,.30,[[-157,89,.06],[-85,56,66,54,170,57,2.2],[207,58,158,66,102,79,.16]],scale,0,1)
    pencil(.76,.11,[[-11,-57,.18],[-8,-67,-1,-83,5,-94,2.05]],1,margin-18,1)
    pencil(.83,.095,[[0,-46,.38],[12,-54,22,-68,37,-72,2.35]],1,margin-7,1)
    pencil(.91,.09,[[8,-36,.05],[22,-40,32,-40,44,-43,1.85]],1,margin-3,1)
    seek(phase)
  }
  function seek(t){
    phase=t
    const press=Math.sin(Math.PI*clamp((t-.05)/.7)),release=Math.sin(Math.PI*clamp((t-.72)/.28))
    const pull=1-ease((t-.11)/.66)
    type.setAttribute('transform','translate(0 '+(press*6-release*3)+') skewY('+((1.6*pull-.8*press)*lean)+') scale('+(1+.049*pull)+' '+(1-.12*press+.045*release)+')')
    for(const stroke of strokes)stroke(t)
  }
  function play(){api.tween(p.duration,seek)}
  fit()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  api.on(button,'click',play)
  return {seek,play}
}
