export const meta={
  id:'press-bed',title:'Press bed',kind:'component',ratio:1.75,
  tags:['printing','paper utilization','imposition','area'],
  use:'Compare poster yields on a press sheet. The mixed option searches all complete horizontal rows in both orientations. Coverage is trimmed area divided by full sheet area.',
  interaction:'Choose an arrangement, or press the sheet to turn to the next one. Use the arrow keys to compare yields.',
  defaults:{paper:'#ed4939',ink:'#171416',accent:'#fffbed',font:'Anton, Impact, sans-serif',duration:5100,
    images:['@prints/5'],sheet:[700,520],trim:[140,200],margin:10,gutter:5,unit:'mm',arrangements:['Straight','Turned','Mixed'],label:'copies',coverage:'coverage'}
}
export function mount(root,p,api){
  const pos=(n,d)=>Math.min(5000,Math.max(1,Number(n)||d))
  const W=pos(p.sheet?.[0],700),H=pos(p.sheet?.[1],520),a=pos(p.trim?.[0],140),b=pos(p.trim?.[1],200)
  const margin=Math.max(0,Number(p.margin)||0),gap=Math.max(0,Number(p.gutter)||0)
  const fit=(size,cut)=>Math.max(0,Math.floor((size-2*margin+gap)/(cut+gap)))
  const across=[fit(W,a),fit(W,b)],down=[fit(H,b),fit(H,a)]
  const plan=(u,v)=>({rows:[u,v],total:u*across[0]+v*across[1]})
  let mixed=plan(down[0],0)
  for(let i=0;i<=down[0];i++){
    const alt=plan(i,fit(H-i*(b+gap),a))
    if(alt.total>mixed.total)mixed=alt
  }
  const sets=[plan(down[0],0),plan(0,down[1]),mixed]
  api.css(`
    .press{position:absolute;inset:5% 4%;display:grid;grid-template-columns:30% 67%;column-gap:3%;align-items:center}
    .stock{position:relative;width:100%;height:100%;padding:0;cursor:pointer;background:transparent;border:none}
    .stock svg{width:100%;height:100%;display:block;filter:drop-shadow(.36cqmin 1.65cqmin 1.4cqmin #40271335)}
    .yield{font-size:min(19cqw,35cqh);font-variant-numeric:tabular-nums;letter-spacing:-.05em;line-height:1}
    .notation{font:600 min(2.2cqw,4.2cqh)/1.2 'DM Sans',sans-serif;letter-spacing:-.035em;margin-top:1.6cqh;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .methods{display:flex;flex-direction:column;align-items:flex-start;margin:5cqh 0 0;gap:1cqh}
    .methods button{font:600 min(2.65cqw,5.2cqh)/1.1 'DM Sans',sans-serif;letter-spacing:-.055em;cursor:pointer;padding:0 0 .11em;background:none;border:none;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .methods button[aria-pressed=true]{color:var(--accent);text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:.07em}
    .methods button:hover{color:var(--accent)}
    .caption{overflow:hidden;min-width:0}
    @container(aspect-ratio < 1.2){
      .press{grid-template-columns:100%;grid-template-rows:26% 62% 12%;grid-template-areas:'info' 'bed' 'keys';inset:4% 5%}
      .caption{display:contents}.results{grid-area:info;display:flex;align-items:center;gap:5cqw;justify-content:center}
      .yield{font-size:min(20cqw,18cqh)}.notation{font-size:min(4.4cqw,4.2cqh);margin-top:.18em}
      .methods{grid-area:keys;flex-direction:row;align-items:center;justify-content:center;gap:6cqw;margin:0}
      .methods button{font-size:min(5.1cqw,4.8cqh)}
      .stock{grid-area:bed}
    }
  `)
  const caption=api.el('div',{class:'press'},root)
  const details=api.el('div',{class:'caption'},caption)
  const results=api.el('div',{class:'results'},details)
  const copies=api.el('div',{class:'yield'},results)
  const notes=api.el('div',{},results)
  const quantity=api.el('div',{class:'notation'},notes)
  const area=api.el('div',{class:'notation'},notes)
  const methods=api.el('div',{class:'methods',role:'group','aria-label':'Poster arrangement'},details)
  const stock=api.el('button',{class:'stock',type:'button'},caption)
  const s=api.svg,svg=s('svg',{viewBox:`0 0 ${W} ${H}`,'aria-hidden':true},stock)
  const defs=s('defs',{},svg)
  const art=s('g',{id:'press-bed-print'},defs)
  s('rect',{width:a,height:b,fill:p.ink},art)
  if(p.images?.[0])s('image',{width:a,height:b,href:p.images[0],preserveAspectRatio:'xMidYMid slice'},art)
  for(let i=0;i<2;i++){
    const width=i?b:a,height=i?a:b
    const pattern=s('pattern',{id:'press-bed-row-'+i,width:width+gap,height:height+gap,patternUnits:'userSpaceOnUse'},defs)
    s('use',{href:'#press-bed-print',transform:i?`translate(${b} 0) rotate(90)`:''},pattern)
  }
  s('rect',{width:W,height:H,fill:p.accent},svg)
  const layouts=sets.map(({rows})=>{
    const g=s('g',{},svg)
    let y=(H-rows[0]*(b+gap)-rows[1]*(a+gap)+gap)/2
    rows.forEach((amount,i)=>{
      if(!amount||!across[i])return
      const w=across[i]*((i?b:a)+gap)-gap,h=amount*((i?a:b)+gap)-gap
      const block=s('g',{transform:`translate(${(W-w)/2} ${y})`},g)
      s('rect',{width:w,height:h,fill:`url(#press-bed-row-${i})`},block)
      const span=Math.min(margin*.68,Math.max(0,gap*.47))
      for(const x of [0,w])for(const yy of [0,h]){
        s('path',{d:`M${x} ${yy}h${x?span:-span}M${x} ${yy}v${yy?span:-span}`,stroke:p.ink,'stroke-width':W/850},block)
      }
      y+=h+gap
    })
    return g
  })
  let current=2
  const buttons=sets.map((option,i)=>{
    const button=api.el('button',{type:'button'},methods,p.arrangements?.[i]||meta.defaults.arrangements[i])
    api.on(button,'click',()=>choose(i))
    return button
  })
  function render(i,turn=0){
    current=i
    const {total}=sets[i],pct=(100*total*a*b/(W*H)).toFixed(1)
    copies.textContent=String(total)
    copies.style.fontSize=String(total).length>2?'min('+Math.min(11,41/String(total).length)+'cqw,14cqh)':''
    quantity.textContent=`${a} × ${b} ${p.unit}`
    area.textContent=`${pct}% ${p.coverage}`
    stock.setAttribute('aria-label',`${W} × ${H} ${p.unit} sheet, ${total} ${p.label} at ${a} × ${b} ${p.unit}. Press to change arrangement.`)
    buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
    layouts.forEach((g,j)=>g.setAttribute('display',j===i?'inline':'none'))
    svg.style.transform=`perspective(120cqw) rotateY(${turn*72}deg) rotateZ(${turn*2.7}deg)`
  }
  const flip=(from,to,t)=>render(t<.5?from:to,(t<.5?1:-1)*Math.sin(t*Math.PI)**2)
  function choose(i){
    const from=current
    if(from===i){api.stop();render(i);return}
    api.tween(540,t=>flip(from,i,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(stock,'click',()=>choose((current+1)%3))
  api.on(caption,'keydown',e=>{
    const k={ArrowRight:1,ArrowDown:1,ArrowUp:2,ArrowLeft:2}[e.key]
    if(typeof k==='number'){
      e.preventDefault();const i=(current+k)%3
      if(e.target!==stock)buttons[i].focus({preventScroll:true})
      choose(i)
    }
  })
  function seek(t){
    const k=t*2
    if(k<=.5)render(0)
    else if(k<1)flip(0,1,(k-.5)*2)
    else if(k<=1.5)render(1)
    else flip(1,2,(k-1.5)*2)
  }
  render(2)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
