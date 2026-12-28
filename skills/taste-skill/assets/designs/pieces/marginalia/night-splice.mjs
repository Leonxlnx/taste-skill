export const meta={
  id:'night-splice',title:'Night splice',kind:'text',ratio:1.55,
  tags:['masking tape','music','collage'],
  use:'Lay down two torn strips of a title, one line per strip.',
  interaction:'Press Enter or click to unroll the labels from opposite ends. Left and right step through the join.',
  defaults:{text:'NIGHT\nSHIFT',paper:'#21172c',ink:'#251727',accent:'#ff855e',font:'"Archivo","Arial Black",sans-serif',duration:1580}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim()||meta.defaults.text
  let lines=copy.split(/\n+/).map(a=>a.trim()).filter(Boolean)
  if(lines.length===1 && copy.includes(' ')){
    const parts=copy.split(/\s+/),mid=Math.ceil(parts.length/2)
    lines=[parts.slice(0,mid).join(' '),parts.slice(mid).join(' ')]
  }
  if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')]
  api.css('.splice{position:absolute;inset:0;background:none;width:100%;height:100%;padding:0;border:none;cursor:pointer;outline-offset:-5px}.splice svg{display:block;width:100%;height:100%}.splice text{font-weight:890;font-size:110px;letter-spacing:-.061em;font-stretch:94%}')
  const button=api.el('button',{class:'splice',type:'button','aria-label':copy+' — unroll the tape'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button),defs=api.svg('defs',{},svg)
  const gradient=(id,stops)=>{
    const g=api.svg('linearGradient',{id},defs)
    for(const [offset,color,opacity] of stops)api.svg('stop',{offset,'stop-color':color,'stop-opacity':opacity},g)
  }
  gradient('splice-fold',[[0,'#000',.24],[.17,'#000',.17],[.4,'#fff',.27],[.58,'#fff',.63],[.68,'#fff',.18],[.88,'#441935',.32],[1,'#0e0613',.76]])
  gradient('splice-tail',[[0,'#110619',.64],[1,'#100619',0]])
  const linen=api.svg('pattern',{id:'splice-linen',patternUnits:'userSpaceOnUse',width:92,height:59},defs)
  let seed=2178
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const f=n=>n.toFixed(2)
  for(const color of ['#301829','#fff']){
    let d=''
    for(let i=0;i<164;i++)d+='M'+f(rand()*92)+' '+f(rand()*59)+'l'+f(rand()**3*16+1)+' '+f(rand()-.5)
    api.svg('path',{d,fill:'none',stroke:color,'stroke-width':.45,opacity:.145},linen)
  }
  const cloth=lines.map((text,i)=>{
    const host=api.svg('g',{},svg)
    const shape=api.svg('path',{id:'splice-cut'+i},defs)
    const clip=api.svg('clipPath',{id:'splice-reveal'+i},defs),gate=api.svg('rect',{y:-83,height:182},clip)
    const face=api.svg('g',{'clip-path':'url(#splice-reveal'+i+')'},host)
    const sheet=(fill,opacity=1,dy=0)=>api.svg('use',{href:'#splice-cut'+i,fill,opacity,y:dy},face)
    sheet('#0b0512',.34,6)
    sheet('#fffbe5',.7,1.8)
    sheet(i?'#e7e8d1':'var(--accent)')
    const glint=api.svg('path',{stroke:'#fff8eb',opacity:.45,'stroke-width':1.2,fill:'none'},face)
    const glyphs=api.svg('text',{fill:'var(--ink)','text-anchor':'middle',y:39},face,text)
    sheet('url(#splice-linen)')
    const wrinkles=api.svg('path',{stroke:'#543345',fill:'none',opacity:.18,'stroke-width':1},face)
    const roller=api.svg('g',{},host)
    api.svg('path',{fill:'url(#splice-tail)',d:'M-14 -65L58 -60 65 79 -15 76Z'},roller)
    const bobbin='M-42 -68Q-21 -81 0 -70Q5 -2 0 69Q-23 62 -42 68L-42 -68Z'
    api.svg('path',{fill:i?'#e7e8d1':'var(--accent)',d:bobbin},roller)
    api.svg('path',{fill:'url(#splice-fold)',d:bobbin},roller)
    api.svg('path',{fill:'url(#splice-linen)',d:bobbin},roller)
    api.svg('path',{fill:'#251126',opacity:.55,d:'M-42 68Q-24 50 0 69C-8 80 -37 78 -42 68Z'},roller)
    api.svg('path',{d:'M-42 68Q-21 61 0 69M-42 -68Q-18 -81 0 -70',stroke:'#fff',opacity:.56,fill:'none','stroke-width':1.5},roller)
    return {shape,glint,glyphs,wrinkles,host,gate,roller}
  })
  let position=1
  const ctx=api.el('canvas').getContext('2d')
  function fit(){
    seed=9713
    ctx.font='890 110px '+p.font
    let widest=1
    for(const [i,tape] of cloth.entries()){
      const m=ctx.measureText(lines[i])
      tape.glyphs.setAttribute('y',((m.actualBoundingBoxAscent||78)-(m.actualBoundingBoxDescent||0))/2+2)
      const w=tape.glyphs.getComputedTextLength()/2+47
      tape.w=w
      widest=Math.max(widest,w)
      // Thin fibre pullouts interrupt the two torn ends.
      const edge=(x,sign)=>{
        let d=''
        for(let j=1;j<=56;j++){
          const tooth=rand()*6+(j%13===1?10:0)
          d+='L'+f(x+sign*(tooth+3*Math.sin(j/9)+4*Math.cos(j/4)))+' '+f(sign*(68-j*136/56))
        }
        return d
      }
      const top='M'+(-w)+' -68Q'+(-w*.8)+' -66 0 -68T'+w+' -68'
      tape.shape.setAttribute('d',top+edge(w,-1)+'Q0 66 '+(-w)+' 68'+edge(-w,1)+'Z')
      tape.glint.setAttribute('d',top)
      tape.wrinkles.setAttribute('d','M'+(w-32)+' 67q-5 -9 3 -24m-2 6q-1 7 3 12M'+(-w+35)+' -67q4 5 -5 16m2 -1l-6 7')
    }
    const a=cloth[0].w,b=cloth[1]?.w||a
    const base=lines.length===1?0:Math.min(25,widest*.13)
    for(const [i,t] of cloth.entries()){
      const sign=i?1:-1
      t.x=sign*(base+.45*(widest-t.w));t.y=lines.length===1?0:sign*68
      t.angle=sign*Math.min(i?4.7:6.5,1240/widest)
    }
    const extent=Math.max(a,b)+base+39
    svg.setAttribute('viewBox',[-extent,lines.length===1?-122:-181,extent*2,lines.length===1?244:362].join(' '))
    seek(position)
  }
  function seek(t){
    position=t
    for(const [i,a] of cloth.entries()){
      const sign=i?-1:1
      const u=Math.max(0,Math.min(1,(t-i*.338)/(cloth.length>1?.662:1)))
      const laid=(i?0:.18)+(i?1:.82)*(u*u*(3-2*u))
      const w=a.w+14,end=(2*laid-1)*w
      const flutter=Math.sin(3.9*Math.PI*u)*Math.sin(Math.PI*u)
      a.host.setAttribute('opacity',i?Math.min(u*12,1):1)
      a.host.setAttribute('transform','translate('+a.x+' '+(a.y-(1-u)*11)+') rotate('+(a.angle+sign*flutter*490/w)+')')
      a.gate.setAttribute('x',i?-end:-w)
      a.gate.setAttribute('width',Math.max(0,w+end))
      const curl=Math.min(1,(1-u)*5)
      a.roller.setAttribute('transform','translate('+sign*end+' 0) scale('+(sign*curl)+' 1)')
      a.roller.setAttribute('opacity',Math.min(1,curl*3))
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop()
    seek(Math.max(0,Math.min(1,position+(e.key==='ArrowLeft'?-.08:.08))))
  })
  fit()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}
