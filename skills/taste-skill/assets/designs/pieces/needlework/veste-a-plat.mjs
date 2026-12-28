export const meta={
  id:'veste-a-plat',title:'Veste à plat',kind:'component',ratio:1.55,
  tags:['garment','drafting','measurements','fashion'],
  use:'Pair a campaign image with an adjustable technical flat of a single-breasted jacket.',
  interaction:'Drag the shoulder, waist and hem diamonds. Tab to a measurement and adjust with the arrow keys.',
  defaults:{paper:'#19396c',ink:'#f0f3ff',accent:'#dff76d',font:'IBM Plex Mono, monospace',images:['@fashion/8'],alt:'Orange blazer against the Manhattan skyline',unit:'cm',shoulder:48,waist:43,length:76,duration:3200}
}
export function mount(root,p,api) {
  api.css(`
    .study{position:absolute;inset:0;display:grid;grid-template-columns:42% 58%;user-select:none;overflow:hidden}
    .muslin{position:relative;overflow:hidden}
    .muslin img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:47% 47%;pointer-events:none}
    .paper{position:relative;min-width:0;min-height:0;
      background:linear-gradient(126deg,#fff1,transparent 58%,#02133124),
      repeating-linear-gradient(90deg,transparent 0 calc(3.2cqmin - 1px),#f6fcff0d calc(3.2cqmin - 1px) 3.2cqmin),
      repeating-linear-gradient(transparent 0 calc(3.2cqmin - 1px),#f6fcff0d calc(3.2cqmin - 1px) 3.2cqmin),var(--paper)}
    .paper svg{display:block;width:100%;height:100%;position:absolute;inset:0;overflow:visible}
    .paper text{font:500 17px var(--font);fill:var(--accent);stroke:var(--paper);stroke-width:6px;paint-order:stroke;letter-spacing:-.7px}
    .clothes{stroke:var(--ink);stroke-linejoin:round;stroke-linecap:round;stroke-width:1.65;fill:none}
    .chalk{stroke-dasharray:3 4;stroke-width:.95;opacity:.82}
    .measure{stroke:var(--accent);stroke-width:1.15;fill:none}
    .grip{outline:none;cursor:ew-resize;touch-action:pan-y}
    .grip:last-child{cursor:ns-resize;touch-action:pan-x}
    .grip:focus-visible .hilite,.grip:hover .hilite,.grip:active .hilite{stroke:var(--accent);stroke-width:1.5px}
    @container(aspect-ratio < 19/20){.study{grid-template-columns:1fr;grid-template-rows:clamp(34%,53cqw,48%) 1fr}
      .muslin img{object-position:50% 95%}
      .paper svg{top:-3%;height:106%}
      .paper text{font-size:24px}
      .grip .hilite{r:29px}}
    @container(aspect-ratio > 2/1){.study{grid-template-columns:53% 47%}}
  `)
  const frame=api.el('div',{class:'study'},root),cloth=api.el('div',{class:'muslin'},frame)
  api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false},cloth)
  const paper=api.el('div',{class:'paper'},frame)
  const svg=api.svg,plate=svg('svg',{viewBox:'-258 -42 540 584',role:'group','aria-label':'Jacket flat measurements'},paper)
  const art=svg('g',{class:'clothes','aria-hidden':'true'},plate)
  const line=(parent,attrs={})=>svg('path',attrs,parent)
  const draw=(node,d)=>node.setAttribute('d',d)
  const pieces=Array.from({length:2},(_,i)=>{
    const g=svg('g',{transform:'scale('+(i?-1:1)+' 1)'},art)
    const sleeve=line(g,{fill:'var(--paper)'}),seam=line(g,{class:'chalk'}),outline=line(g,{fill:'var(--paper)'})
    const dart=line(g),stitch=line(g,{class:'chalk'}),pocket=line(g),lapel=line(g,{fill:'var(--paper)'}),roll=line(g,{class:'chalk'})
    return {sleeve,seam,outline,dart,stitch,pocket,lapel,roll}
  })
  const patch=line(art),neck=line(art,{fill:'var(--paper)'}),notch=line(art,{class:'chalk'})
  svg('path',{d:'M-40 62 L-22 98 L0 105 L22 98 L40 62 M0 105V221',class:'chalk'},art)
  for(const y of [267,313]) {
    svg('path',{d:'M-9 '+y+'h23'},art)
    svg('circle',{cx:3,cy:y,r:6,fill:'var(--paper)'},art)
    svg('path',{d:'M1 '+(y-2)+'l4 4m0 -4l-4 4'},art)
  }
  const specs=[
    {name:'Shoulder width',min:36,max:55,val:p.shoulder,defaultVal:48,scale:2.55},
    {name:'Waist width laid flat',min:35,max:54,val:p.waist,defaultVal:43,scale:2.55},
    {name:'Jacket length',min:58,max:90,val:p.length,defaultVal:76,scale:5.1}
  ]
  const bounds=(i,x)=>Math.min(specs[i].max,Math.max(specs[i].min,x))
  const initial=specs.map(({val,defaultVal},i)=>bounds(i,Number(val)||defaultVal))
  const marks=specs.map(()=>({line:line(plate,{class:'measure'}),text:svg('text',{'text-anchor':'middle'},plate)}))
  const grips=specs.map(({name,min,max},i)=>{
    const g=svg('g',{class:'grip',role:'slider',tabindex:0,'aria-label':name,'aria-valuemin':min,'aria-valuemax':max,'aria-orientation':i===2?'vertical':'horizontal'},plate)
    svg('circle',{r:24,fill:'transparent',class:'hilite'},g)
    svg('path',{d:'M-11 0L0 -11L11 0L0 11Z',fill:'var(--accent)',stroke:'var(--paper)','stroke-width':2},g)
    svg('circle',{r:2.25,fill:'var(--paper)'},g)
    return g
  })
  let state=[...initial],held=null
  function redraw(values) {
    state=values.slice()
    const [S,W,H]=values.map((v,i)=>v*specs[i].scale)
    const b=H+49,c=104+.24*(S-110),a=W+13
    for(const piece of pieces) {
      const {sleeve,seam,outline,dart,stitch,pocket,lapel,roll}=piece
      draw(sleeve,`M ${S} 86 Q ${S+17} 95 ${S+20} 145 L ${S+58} 408 l-54 9 -34 -196 -13 -88Z`)
      draw(seam,`M ${S+4} 98 Q ${S+6} 141 ${S+13} 171 L ${S+46} 409 M ${S+1} 410 l55 -9 m-6 -27l-5 -3m4 -6l-5 -3m3 -6l-5 -3`)
      draw(outline,`M-9 260 L38 52 L ${S} 86 Q ${S-12} 152 ${c} 191 Q ${W-4} 236 ${W} 270 L ${a} ${b-5} L47 ${b} Q-10 ${b} -9 ${b-51} Z`)
      draw(stitch,`M ${S-6} 85 Q ${S-19} 159 ${c-6} 191 M ${a-2} ${b-11} L47 ${b-6} Q-3 ${b-6} -3 ${b-51} V258 M46 61L${S-8} 90`)
      draw(dart,`M ${c} 191 Q ${W-34} 250 ${W-21} 319 L ${a-18} ${b-5} M54 191 L58 262 L51 306 L52 259Z`)
      draw(pocket,`M ${W-79} 302 l69 -6 2 21 q0 3 -4 3l-61 5 q-5 0 -5 -5Z M ${W-78} 307l68 -6`)
      draw(lapel,`M-8 261 Q18 153 38 52 L76 86 L51 97 L81 99 Q20 193 -8 261Z`)
      draw(roll,`M-2 238 Q18 183 73 103 L46 100 M54 91L69 85 L43 62`)
    }
    draw(patch,'M47 164l48 -10 1 11 -48 9Z')
    draw(neck,'M-49 61 Q-39 34 -28 34H28 Q39 34 49 61 L38 52 Q0 44 -38 52Z')
    draw(notch,'M-39 45 Q0 36 39 45')
    const pos=[[S,86],[W,270],[a,b-5]]
    const d=[
      `M${-S} 79 V15 M${S} 79 V15 M${-S} 21 H${S}`,
      `M${-W} 270H${W} M${-W} 264v12`,
      `M${S+6} 86H225 M216 86V${b-5}H${a+8} M211 86h10 M211 ${b-5}h10`
    ]
    const labels=[[0,26],[W*.5,275],[244,(b+81)/2]]
    marks.forEach(({line,text},i)=>{
      const value=Number(values[i].toFixed(1)),copy=value+' '+String(p.unit).slice(0,5)
      draw(line,d[i])
      text.textContent=copy
      text.setAttribute('transform','translate('+labels[i]+')'+(i===2?' rotate(-90)':''))
      grips[i].setAttribute('transform','translate('+pos[i]+')')
      grips[i].setAttribute('aria-valuenow',value)
      grips[i].setAttribute('aria-valuetext',copy)
    })
  }
  redraw(initial)
  function change(i,v) {
    const next=state.slice()
    next[i]=bounds(i,Math.round(v*2)/2)
    redraw(next)
  }
  grips.forEach((g,i)=>{
    api.on(g,'pointerdown',e=>{
      if(!e.isPrimary||e.button)return
      api.stop()
      g.setPointerCapture(e.pointerId)
      held={i,start:i===2?e.clientY:e.clientX,value:state[i],unit:(plate.getScreenCTM()?.a||1)*specs[i].scale}
    })
    api.on(g,'pointermove',e=>{
      if(held?.i!==i||!g.hasPointerCapture(e.pointerId))return
      change(i,held.value+((i===2?e.clientY:e.clientX)-held.start)/held.unit)
    })
    api.on(g,'lostpointercapture',()=>held=null)
    api.on(g,'keydown',e=>{
      const v=state[i],amount=e.shiftKey?2:.5
      const keys={Home:specs[i].min,End:specs[i].max,ArrowRight:v+amount,ArrowLeft:v-amount,ArrowDown:v+(i===2?amount:-amount),ArrowUp:v+(i===2?-amount:amount),' ':initial[i]}
      if(Object.hasOwn(keys,e.key)){e.preventDefault();api.stop();change(i,keys[e.key])}
    })
  })
  function seek(t) {
    const cues=[initial,[39,37,61],[54,51,87],[44,39,81]]
    const i=Math.min(2,Math.floor(t*3))
    redraw(cues[i].map((v,j)=>{
      const k=Math.max(0,Math.min(1,(t*3-i-.08*j)/.84))
      return v+(cues[i+1][j]-v)*k*k*(3-2*k)
    }))
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
