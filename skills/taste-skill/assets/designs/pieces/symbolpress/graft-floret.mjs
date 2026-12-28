export const meta = {
  id:'graft-floret',title:'Graft floret',kind:'component',
  tags:['flowers','nursery','repeat','textile','identity'],
  use:'Give a nursery or print label a living repeat based on its split tulip.',
  interaction:'Brush over the print to open flowers. Click the name or press Space to turn the whole repeat.',
  ratio:1.55,
  defaults:{paper:'#133f2d',ink:'#f6acca',accent:'#e4eea1',font:'"Fraunces",Georgia,serif',
    text:'Graft',duration:1970}
}
export function mount(root,p,api){
  api.css(`
    .garden{position:absolute;inset:0;width:100%;height:100%;display:block;padding:0;border:0;background:none;cursor:crosshair;touch-action:pan-y;color:var(--accent)}
    .garden:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
  `)
  const garden=api.el('button',{class:'garden',type:'button','aria-label':p.text+' — open the tulip print'},root)
  const svg=api.svg('svg',{'aria-hidden':'true'},garden)
  const field=api.svg('g',{},svg)
  const mark=api.svg('text',{fill:'var(--accent)','text-anchor':'middle','font-weight':'650','letter-spacing':'-.065em',lengthAdjust:'spacingAndGlyphs'},svg,p.text)
  const modules=[]
  let W=1200,H=805,state=0,mode=0,aim=1,travel=false,initial=null
  function plant(x,y,row,col){
    const reversed=(row+col)%2!==0
    const base=api.svg('g',{transform:`translate(${x} ${y}) rotate(${reversed?180:0})`},field)
    const leaves=api.svg('path',{fill:'var(--accent)',d:'M-5 77Q-63 81 -72 22Q-19 20 -5 77ZM5 77Q63 81 72 22Q19 20 5 77Z'},base)
    const crown=api.svg('g',{fill:'var(--ink)'},base)
    const core=api.svg('path',{},crown)
    const sepals=[1,-1].map(side=>api.svg('path',{transform:`scale(${side} 1)`},crown))
    const offset=Math.min(.46,Math.abs(x)/W*.56+Math.abs(y)/H*.28)
    return {x,y,crown,core,leaves,sepals,offset,q:0,turn:reversed?-1:1}
  }
  function bloom(m,q){
    m.q=q
    const a=26+43*q,y=-77+37*q
    const spread=19+13*q
    // Petals share a bottom point but separate along a widening, crescent-shaped counter.
    m.core.setAttribute('d',`M0 -87Q${-spread*1.55} -59 0 1Q${spread*1.55} -59 0 -87Z`)
    const side=`M6 17 Q${spread+9} -17 ${a} ${y} Q${a+23} ${y+69} 6 17Z`
    m.sepals.forEach(v=>v.setAttribute('d',side))
    m.leaves.setAttribute('transform',`translate(0 76) scale(${.85+.15*q} ${1-.37*q}) translate(0 -76)`)
    m.crown.setAttribute('transform',`translate(0 ${4+17*q}) rotate(${Math.sin(Math.PI*q)*m.turn*16})`)
    m.crown.setAttribute('fill',q>.82?'var(--accent)':'var(--ink)')
    m.leaves.setAttribute('fill',q>.82?'var(--ink)':'var(--accent)')
  }
  function paint(t){
    state=t
    for(const m of modules){
      const u=Math.min(1,Math.max(0,(t-m.offset)/(1-.46)))
      const start=initial?.get(m)??mode
      const q=start+(aim-start)*u*u*(3-2*u)
      bloom(m,q)
    }
    mark.setAttribute('transform',`scale(${1-.055*Math.sin(Math.PI*t)} ${1+.08*Math.sin(Math.PI*t)})`)
    garden.setAttribute('aria-pressed',mode+(aim-mode)*t>.5)
  }
  function arrange(w,h){
    const aspect=w>0&&h>0?w/h:1.55
    W=aspect>=1?Math.min(1900,Math.max(969,790*aspect)):743
    H=W/aspect
    field.replaceChildren()
    modules.length=0
    const cols=Math.ceil(W/352),rows=Math.min(11,Math.ceil(H/370))
    const wide=aspect>=1
    const count=wide?2:1
    const width=Math.min(W*.78,(count*2+1)*175-45)
    const fs=Math.min(wide?244:199,width/Math.max(1,String(p.text).length*.478))
    mark.setAttribute('font-size',fs)
    mark.setAttribute('textLength',width)
    mark.setAttribute('x',-.035*fs)
    mark.setAttribute('y',.307*fs)
    svg.setAttribute('viewBox',`${-W/2} ${-H/2} ${W} ${H}`)
    for(let row=-rows;row<=rows;row++){
      for(let col=-cols;col<=cols;col++){
        if(row===0&&Math.abs(col)<=count)continue
        const x=col*176,y=row*189+Math.sign(row)*(wide?57:29)
        if(Math.abs(x)>W/2+85||Math.abs(y)>H/2+92)continue
        modules.push(plant(x,y,row,col))
      }
    }
    paint(state)
  }
  function seek(t){initial=null;mode=0;aim=1;paint(t)}
  function flip(emit){
    initial=new Map(modules.map(m=>[m,m.q]))
    mode=Number(modules.reduce((sum,m)=>sum+m.q,0)>modules.length/2)
    aim=1-mode
    const target=aim
    api.tween(p.duration,paint)
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(garden,'pointerdown',()=>{travel=false})
  api.on(garden,'pointermove',e=>{
    if(api.reduced||e.pointerType==='touch'&&!e.buttons)return
    const b=garden.getBoundingClientRect()
    const x=((e.clientX-b.left)/Math.max(1,b.width)-.5)*W
    const y=((e.clientY-b.top)/Math.max(1,b.height)-.5)*H
    for(const m of modules){
      const dist=Math.hypot(m.x-x,m.y-y)
      if(dist>112)continue
      const pressure=Math.min(1,(112-dist)/58)
      if(pressure>m.q){api.stop();bloom(m,pressure);travel=!!e.buttons}
    }
  })
  api.on(garden,'click',e=>{if(!travel||!e.detail)flip(true);travel=false})
  api.resize(arrange)
  return {seek,play:()=>flip(false)}
}
