export const meta={
  id:'orchard-poise',title:'Orchard poise',kind:'component',ratio:1.55,
  tags:['food','mass','comparison','balance'],
  use:'Compare the mass of two batches at editable per-fruit weights. A level beam means equal weight. Its tilt follows the relative difference.',
  interaction:'Press a pan to add fruit, wrapping after six. Focus either pan and use the arrows or number keys to set its count.',
  defaults:{paper:'#fff4c4',ink:'#19271f',accent:'#df3925',pear:'#799348',font:'Fraunces, Georgia, serif',duration:4300,
    unit:'g',fruit:[{label:'Apples',mass:120,count:5},{label:'Pears',mass:180,count:2}]}
}

export function mount(root,p,api){
  const count=x=>Math.min(6,Math.max(1,Math.round(Number(x)||1)))
  const data=meta.defaults.fruit.map((f,i)=>{
    const val=p.fruit?.[i]||f
    return {label:val.label||f.label,mass:Math.max(.01,Math.round((Number(val.mass)||f.mass)*100)/100),count:count(val.count)}
  })
  const fmt=x=>String(Math.round(x*100)/100)
  api.css(`
    .weigh{position:absolute;inset:2% 2% 17%;width:96%;height:81%;overflow:visible}
    .pan{position:absolute;top:3%;bottom:3%;width:46%;cursor:pointer;outline-offset:-3px;user-select:none;touch-action:manipulation;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
    .reading{font-size:min(7.5cqw,10cqh);line-height:1.1;letter-spacing:-.07em;font-weight:500;max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .reading small{font-size:.51em;font-weight:400;letter-spacing:-.02em;margin-left:.14em}
    .recipe{font:500 min(2.4cqw,3.8cqh)/1.45 'DM Sans',sans-serif;letter-spacing:-.025em;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
    .pan:hover .recipe,.pan:focus-visible .recipe{text-decoration:underline;text-underline-offset:.2em}
    @container(aspect-ratio < 1.15){.weigh{inset:15% 1% 20%;width:98%;height:65%}.pan{top:9%;bottom:8%;flex-direction:column-reverse;justify-content:space-between}.recipe{font-size:3.6cqw}.reading{font-size:11.4cqw}}
    @container(aspect-ratio > 2.2){.pan{bottom:1%}.weigh{height:81%}}
  `)
  const s=api.svg,svg=s('svg',{class:'weigh',viewBox:'0 -18 880 460','aria-hidden':true},root)
  const defs=s('defs',{},svg)
  const apple=s('g',{id:'orchard-poise-apple'},defs)
  s('path',{d:'M0 -34C-44 -52 -55 -8 -33 24C-19 46 -10 34 1 36C25 44 38 22 42 -6C46 -37 23 -47 0 -34Z',fill:p.accent},apple)
  s('path',{d:'M0 -31Q-3 -49 13 -57M3 -39Q-20 -39 -23 -57Q-3 -60 3 -39',stroke:p.ink,'stroke-width':3,fill:p.ink},apple)
  s('path',{d:'M-24 -20Q-34 -12 -30 3',stroke:p.paper,'stroke-width':5,'stroke-linecap':'round',fill:'none'},apple)
  const pear=s('g',{id:'orchard-poise-pear'},defs)
  s('path',{d:'M-9 -44Q-16 -42 -19 -23C-23 -3 -46 1 -42 25C-37 60 32 61 39 28C44 6 25 -4 19 -24C15 -41 9 -49 -9 -44Z',fill:p.pear},pear)
  s('path',{d:'M-2 -41L6 -62M3 -51Q13 -67 31 -55Q16 -44 3 -51',stroke:p.ink,'stroke-width':3,fill:p.ink},pear)
  for(const [x,y] of [[-19,25],[-25,12],[-15,14],[-27,21],[-10,22],[-13,33],[-23,31],[-30,17]])s('circle',{cx:x,cy:y,r:1.65,fill:p.ink},pear)
  const base=s('g',{fill:p.ink},svg)
  s('path',{d:'M440 247L510 430H370Z'},base)
  s('path',{d:'M440 306L402 418H427Z',fill:p.paper},base)
  s('rect',{x:344,y:426,width:192,height:5},base)
  const beam=s('g',{fill:p.ink},svg)
  s('path',{d:'M190 245Q440 225 690 245V253Q440 267 190 253Z'},beam)
  s('circle',{cx:440,cy:249,r:27},beam)
  s('circle',{cx:440,cy:249,r:15,fill:p.paper},beam)
  s('path',{d:'M433 249H447',stroke:p.ink,'stroke-width':4},beam)
  const positions=[
    [[0,-24]],
    [[-44,-24],[44,-24]],
    [[-87,-24],[0,-24],[87,-24]],
    [[-87,-24],[0,-24],[87,-24],[-40,-96]],
    [[-87,-24],[0,-24],[87,-24],[-44,-96],[44,-96]],
    [[-87,-24],[0,-24],[87,-24],[-44,-96],[44,-96],[0,-165]]
  ]
  const pans=data.map((f,i)=>{
    const pan=s('g',{},svg)
    const fruit=Array.from({length:6},(_,j)=>s('use',{href:i?'#orchard-poise-pear':'#orchard-poise-apple'},pan))
    s('path',{d:'M-168 -24H168Q158 24 0 24T-168 -24Z',fill:p.ink},pan)
    s('path',{d:'M-152 -12H152',stroke:p.paper,'stroke-width':3},pan)
    const control=api.el('div',{class:'pan',role:'spinbutton',tabindex:'0','aria-label':f.label,'aria-valuemin':1,'aria-valuemax':6},root)
    control.style.left=(i?55:-1)+'%'
    const total=api.el('div',{class:'reading'},control)
    const mass=api.el('span',{},total)
    api.el('small',{},total,p.unit)
    const label=api.el('div',{class:'recipe'},control)
    return {pan,fruit,control,mass,label}
  })
  let state=data.map(f=>f.count),goal=state.slice()
  function draw(values){
    state=values.slice()
    const [a,b]=state.map((v,i)=>v*data[i].mass)
    const angle=Math.max(-.25,Math.min(.25,Math.atan(.5*(b-a)/(a+b))))
    beam.setAttribute('transform',`rotate(${angle*180/Math.PI} 440 249)`)
    pans.forEach(({pan,fruit,control,mass,label},i)=>{
      const sign=i?1:-1
      pan.setAttribute('transform',`translate(${440+sign*250*Math.cos(angle)} ${249+sign*250*Math.sin(angle)})`)
      const n=state[i],lo=positions[Math.floor(n)-1],hi=positions[Math.ceil(n)-1],u=n%1
      fruit.forEach((g,j)=>{
        const to=hi[j],from=lo[j]||to
        if(!to){g.setAttribute('visibility','hidden');g.setAttribute('transform','scale(0)');return}
        g.setAttribute('visibility','visible')
        const scale=lo[j]?1:u
        const x=from[0]+u*(to[0]-from[0]),y=from[1]+u*(to[1]-from[1])-(1-scale)*22
        g.setAttribute('transform',`translate(${x} ${y-(i?12:5)}) rotate(${[-9,6,12,-14,9,3][j]}) scale(${(i?.88:1)*scale})`)
      })
      const shown=count(n),f=data[i]
      const text=fmt(shown*f.mass)
      label.textContent=`${f.label} · ${shown} × ${f.mass} ${p.unit}`
      mass.textContent=text
      control.setAttribute('aria-valuenow',shown)
      control.setAttribute('aria-valuetext',`${shown} × ${f.mass} ${p.unit}, total ${text} ${p.unit}`)
    })
  }
  function change(i,v){
    const from=state.slice()
    goal[i]=count(v)
    api.tween(460,t=>draw(from.map((k,j)=>k+(goal[j]-k)*(.5-.5*Math.cos(t*Math.PI)))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,counts:goal.slice()},bubbles:true,composed:true}))
  }
  pans.forEach(({control},i)=>{
    api.on(control,'click',e=>change(i,e.shiftKey?goal[i]-1:goal[i]%6+1))
    api.on(control,'keydown',e=>{
      const v={Home:1,End:6,ArrowLeft:goal[i]-1,ArrowRight:goal[i]+1,ArrowUp:goal[i]+1,ArrowDown:goal[i]-1,' ':goal[i]%6+1,Enter:goal[i]%6+1}[e.key]??(/^[1-6]$/.test(e.key)?Number(e.key):null)
      if(v!=null){e.preventDefault();change(i,v)}
    })
  })
  const frames=[[2,3],[3,2],[5,4],data.map(f=>f.count)]
  function seek(t){
    const k=t*3,a=frames[Math.floor(k)],b=frames[Math.ceil(k)],u=.5-.5*Math.cos(Math.PI*(k%1))
    const values=a.map((v,i)=>v+(b[i]-v)*u)
    goal=values.map(count);draw(values)
  }
  draw(state)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
