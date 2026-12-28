export const meta={
  id:'scrap-sort',title:'Scrap sort',kind:'component',ratio:1.9,
  tags:['materials','mass balance','recovery','annual report'],
  use:'Follow each metal through a mixed scrap stream. Every illustrated strand represents part of the editable sample mass.',
  interaction:'Pick an output or trace its strands back to the mixed input. Arrow keys move between the metal fractions.',
  defaults:{paper:'#101416',ink:'#f7f5eb',accent:'#caf754',font:'Archivo, Arial, sans-serif',duration:5900,
    label:'Mixed scrap',unit:'t',fractions:[{name:'Steel',mass:56,color:'#90b0ff'},{name:'Aluminium',mass:28,color:'#f9a4f3'},{name:'Copper',mass:16,color:'#f78c62'}]}
}
export function mount(root,p,api){
  const outputs=p.fractions?.length?p.fractions:meta.defaults.fractions,n=outputs.length
  const amounts=outputs.map(o=>Math.max(0,+o.mass||0)),sum=amounts.reduce((x,y)=>x+y,0)
  const display=m=>Number(m.toFixed(2)).toLocaleString('en-US')+' '+p.unit
  const stage=api.el('div',{class:'sort',role:'group','aria-label':p.label},root)
  const svg=api.svg('svg',{'aria-hidden':true},stage)
  api.css(`
  .sort,.sort>svg{position:absolute;width:100%;height:100%;inset:0}
  .sort{user-select:none;isolation:isolate}
  .source,.out{position:absolute;display:flex;flex-direction:column;justify-content:center;text-align:left;overflow:hidden;font-weight:600;letter-spacing:-.025em;font-size:min(2.1cqw,3.8cqh);line-height:1.2}
  .source{top:50%;left:3%;transform:translateY(-50%);width:21%;pointer-events:none}
  .out{background:none;border:0;padding:0 0 0 2%;right:1%;width:26%;cursor:pointer;color:var(--tone)}
  .source b,.out b{font-size:min(5.85cqw,11cqh);letter-spacing:-.068em;line-height:1.02;font-weight:600;font-variant-numeric:tabular-nums}
  .source span,.source b,.out span,.out b{white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .out[aria-pressed=true]{color:var(--accent)}
  .out:focus-visible{outline-offset:-3px}
  .sort path{cursor:pointer}
  @container(aspect-ratio < 1){.source{top:5%;left:4%;width:92%;transform:none;align-items:center}.source b{font-size:min(11.8cqw,8cqh)}.out,.source{font-size:min(3.55cqw,2.4cqh)}
  .out{bottom:4%;height:14%;padding:0 .5%;align-items:center;right:auto}.out b{font-size:min(6.7cqw,5.6cqh)}}
  `)
  const source=api.el('div',{class:'source'},stage)
  api.el('b',{},source,display(sum));api.el('span',{},source,p.label)
  const buttons=outputs.map((o,i)=>{
    const el=api.el('button',{class:'out',type:'button'},stage)
    el.style.setProperty('--tone',o.color||p.ink)
    api.el('b',{},el,display(amounts[i]));api.el('span',{},el,o.name)
    api.on(el,'click',()=>pick(i))
    api.on(el,'keydown',e=>{
      const to={ArrowRight:(i+1)%n,ArrowDown:(i+1)%n,ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();buttons[to].focus({preventScroll:true});pick(to)}
    })
    return el
  })
  // Interleave material at the intake, preserving the total ink width of each fraction.
  const packets=[]
  for(let i=0;i<n;i++){
    const count=Math.ceil(54*amounts[i]/(sum||1))
    for(let j=0;j<count;j++)packets.push({i,j,count,weight:amounts[i]/count/sum,order:(j+.5)/count+.034*Math.sin(i*9+j*2)})
  }
  packets.sort((a,b)=>a.order-b.order)
  let strands=[],position=(n-1)/2,index=-1,phase=.28
  function build(w,h){
    const tall=w<h,long=tall?h:w,short=tall?w:h
    svg.replaceChildren();strands=[]
    const A=long*(tall?.195:.247),B=long*(tall?.8:.735),thick=short*.41
    let inlet=short*.5-thick/2
    const map=(x,y)=>tall?[y,x]:[x,y]
    buttons.forEach((b,i)=>{
      b.style.left=tall?100*i/n+'%':''
      b.style.top=tall?'':100*(.04+i*.92/n)+'%'
      b.style.height=tall?'':92/n+'%'
      b.style.width=tall?100/n+'%':''
    })
    packets.forEach(({i,j,count,weight},k)=>{
      const width=thick*weight,start=inlet+width/2
      inlet+=width
      const center=short*(tall?(i+.5)/n:.04+(i+.5)*.92/n)
      const end=center+(j-(count-1)*.5)*width
      const points=[map(A,start),map(A+.42*(B-A),start),map(A+.66*(B-A),end),map(B,end)]
      const d='M'+points[0]+' C'+points.slice(1).join(' ')
      const path=api.svg('path',{d,fill:'none','stroke-width':Math.max(.7,width*.89),'data-stream':i},svg)
      const shuttle=api.svg('path',{d,fill:'none',stroke:p.paper,'pointer-events':'none','stroke-width':Math.max(.4,width*.53),pathLength:1,'stroke-dasharray':'.041 .959'},svg)
      strands.push({i,k,path,shuttle})
    })
    paint(position,phase)
  }
  function paint(x,travel){
    position=x;phase=travel
    const i=Math.round(x)
    for(const s of strands){
      const on=s.i===i,weight=Math.max(0,1-Math.abs(x-s.i))
      s.path.setAttribute('stroke',on?p.accent:outputs[s.i].color||p.ink)
      s.path.setAttribute('opacity',.47+weight*.53)
      s.shuttle.setAttribute('stroke-dashoffset',-(travel+s.k*.014)%1)
      s.shuttle.setAttribute('opacity',weight)
    }
    if(i===index)return
    const last=index;index=i
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
    if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function pick(i){
    const x=position,t=phase
    api.tween(1060,q=>paint(x+(i-x)*(1-(1-Math.min(1,3*q))**3),t+q))
  }
  api.on(svg,'click',e=>{const i=e.target.getAttribute('data-stream');if(i!==null)pick(+i)})
  api.resize(build)
  function seek(t){paint(Math.min(n-1,Math.max(0,t*n-.5)),t*n+.21)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
