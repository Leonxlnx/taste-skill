export const meta = {
  id:'leave-it-long', title:'Leave it long', kind:'layout', brand:'Long Grass Club',
  role:'chooser', parts:['dew-tally'], ratio:1.55,
  tags:['garden','proportion','land use','calculator'],
  use:'Plan how much of a lawn to leave uncut, in square metres.',
  interaction:'Enter the size of your lawn, then sweep the dots or use the arrow keys to divide it. Press the centre to see a percentage.',
  defaults:{
    paper:'#e7f46a', ink:'#113622', accent:'#f1f938', font:'Archivo, Arial, sans-serif',
    images:['@garden/2'], area:40, uncut:7, divisions:10, duration:1420
  }
}

export function mount(root,p,api) {
  // Rounded teeth echo the path left by each pass of the mower.
  const scallop = vertical => {
    const pts = vertical ? ['100% 0','100% 100%'] : ['0 0','100% 0']
    const lobes = vertical ? 6 : 5
    for (let i=0;i<=lobes*24;i++) {
      const a=100-i*100/(lobes*24), d=4.8*(1-Math.sin(i*Math.PI/24%Math.PI))
      pts.push(vertical ? d+'% '+a+'%' : a+'% '+(100-d)+'%')
    }
    return 'polygon('+pts.join(',')+')'
  }
  api.css(`
    .lawn{position:absolute;inset:0;isolation:isolate;color:var(--ink);background:var(--paper)}
    .lot{position:absolute;inset:0 0 0 42%;z-index:2;clip-path:${scallop(true)}}
    .writing{position:absolute;inset:5.7% 58.2% 16.8% 4.2%;display:flex;flex-direction:column;justify-content:center;gap:6.3cqh}
    .promise{font:740 min(13.45cqw,20.8cqh)/.834 var(--font);letter-spacing:-.056em;
      margin:0 0 0 -.046em;white-space:nowrap;display:block}
    .verb,.amount,.adj{display:block;width:max-content}
    .amount{font-size:calc(1em * var(--compact,1));line-height:.98;font-variant-numeric:lining-nums}
    .unit{letter-spacing:-.079em;font-size:.73em;margin-left:.09em}
    .sq{display:inline-block;font-size:.57em;vertical-align:top;line-height:1.28;letter-spacing:0;margin-left:.045em}
    .plan{font:500 min(2.07cqw,3.55cqh)/1.29 var(--font);letter-spacing:-.047em;text-wrap:pretty}
    .plan label,.plan output{display:block}
    .plan input{color:inherit;background:transparent;border:0;border-bottom:.07em solid currentColor;
      padding:0;text-align:center;min-width:2.1em;font-size:1em;font-weight:720;letter-spacing:-.035em;
      font-variant-numeric:tabular-nums;line-height:1.01;cursor:text;border-radius:0}
    input:focus-visible{outline:2px solid currentColor;outline-offset:2px}
    .plan input::selection{background:var(--ink);color:var(--paper)}
    .grass{position:absolute;bottom:-1px;left:-.5%;display:block;width:46%;height:14.8%;pointer-events:none}
    @container (max-aspect-ratio: 1/1){
      .lot{inset:0 0 46.5%;clip-path:${scallop(false)}}
      .writing{inset:54.3% 5.8% 10.5% 5.8%;gap:3.1cqh}
      .promise{font-size:min(19.2cqw,11.8cqh);line-height:.91}
      .amount,.adj{display:inline-block;vertical-align:baseline}
      .adj{margin-left:.18em}
      .plan{font-size:min(5.2cqw,3.15cqh)}
      .grass{width:102%;height:9.1%}
    }
    @container (aspect-ratio > 1/1) and (max-aspect-ratio: 6/5) {
      .writing{gap:7.8cqh}
      .plan{font-size:2.45cqw}
      .grass{height:16.5%}
    }
    @container (max-aspect-ratio: 7/20) {
      .lot{bottom:51%}
      .writing{top:48.6%}
      .promise{font-size:min(31cqw,8.5cqh)}
      .amount,.adj{display:block;margin-left:0}
      .plan{font-size:6.1cqw}
    }
  `)
  const limit=(v,min,max)=>Math.max(min,Math.min(max,Math.round(Number(v)||0)))
  const total=limit(p.divisions,1,96)
  let count=limit(p.uncut,0,total), area=limit(p.area,1,9999)
  const page=api.el('section',{class:'lawn','aria-label':'Lawn planner'},root)
  const writing=api.el('div',{class:'writing'},page)
  const promise=api.el('h2',{class:'promise'},writing)
  api.el('span',{class:'verb'},promise,'Leave ')
  const amount=api.el('span',{class:'amount'},promise)
  const value=api.el('span',{},amount)
  const unit=api.el('span',{class:'unit','aria-hidden':true},amount,'m')
  api.el('span',{class:'sq'},unit,'2')
  api.el('span',{class:'adj'},promise,'long.')
  const plan=api.el('div',{class:'plan'},writing)
  const label=api.el('label',{},plan,'My lawn is ')
  const input=api.el('input',{type:'text',inputmode:'numeric',pattern:'[0-9]*',maxlength:4,
    autocomplete:'off','aria-label':'Lawn area in square metres, 1 to 9999',value:area},label)
  api.el('span',{},label,' m².')
  const result=api.el('output',{'aria-live':'polite'},plan)
  const blade=api.svg('svg',{class:'grass',viewBox:'0 0 630 130',preserveAspectRatio:'none',
    fill:'currentColor','aria-hidden':true},page)
  // The cut line moves with the selected share. Each plant has a short and tall profile.
  const plants=[]
  const vary=(i,n)=>.5+.5*Math.sin(i*31.4+n*21.57+Math.cos(i*1.72+n)*18)
  for(let i=0;i<78;i++) {
    const x=i*8.2
    const h=46+vary(i,4)*62
    const bend=-27+vary(i,2)*43
    const stem=api.svg('g',{},blade)
    const d='M-6 2 Q-6 '+(-h*.39)+' '+bend+' '+(-h)+' Q'+(bend*.13+5)+' '+(-h*.43)+' 5 2Z'
    api.svg('path',{d},stem)
    if(i%8===2) {
      const top=-h-4
      api.svg('path',{d:'M0 0 Q1 '+(top*.53)+' '+bend+' '+(top+9),fill:'none',stroke:'currentColor','stroke-width':2.2},stem)
      api.svg('ellipse',{cx:bend,cy:top,rx:4.7,ry:14.5,transform:'rotate('+(bend*.89)+' '+bend+' '+top+')'},stem)
    }
    plants.push({stem,x,stubble:.16+.12*vary(i,8)})
  }
  const lot=api.el('div',{class:'lot'},page)
  const format=new Intl.NumberFormat('en-GB',{maximumFractionDigits:2,useGrouping:false})
  function show() {
    const fraction=count/total
    const uncut=Math.round(area*fraction*100)/100
    const long=format.format(uncut)
    value.textContent=long
    promise.setAttribute('aria-label','Leave '+long+' square metres long.')
    promise.style.setProperty('--compact',Math.min(1,2.22/(.55*long.length+.99-(long.includes('.')?.355:0))))
    input.style.width=(Math.max(2,input.value.length)+.8)+'ch'
    result.textContent=uncut===area?'No mowing left.':format.format(area-uncut)+' m² left to mow.'
    plants.forEach(({stem,x,stubble})=>{
      const growth=Math.max(0,Math.min(1,(fraction*630-x+3)/32))
      stem.setAttribute('transform','translate('+x+' 130) scale(1 '+(stubble+(1-stubble)*growth)+')')
    })
  }
  api.on(input,'input',()=>{
    input.value=input.value.replace(/[^0-9]/g,'').slice(0,4)
    if(+input.value>0){area=limit(input.value,1,9999);show()}
  })
  api.on(input,'focus',()=>input.select())
  api.on(input,'blur',()=>{input.value=String(area);show()})
  api.on(input,'keydown',e=>{if(e.key==='Enter'||e.key==='Escape')input.blur()})
  api.on(lot,'dew-change',e=>{count=e.detail.count;show()})
  const wheel=api.part('dew-tally',lot,{
    paper:p.ink,ink:'#fffef7',accent:p.accent,font:p.font,images:p.images,
    count,total,joiner:'of',label:'Share of lawn to leave long',duration:p.duration
  })
  show()
  return {seek:t=>wheel.seek(t),play:()=>wheel.play()}
}
