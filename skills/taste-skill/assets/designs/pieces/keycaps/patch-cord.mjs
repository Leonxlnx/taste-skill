export const meta={
  id:'patch-cord',title:'Patch cord',kind:'component',ratio:1.75,
  tags:['routing','cable','patchbay','selection'],
  use:'Route a signal to one of three outputs by physically moving a braided patch cord.',
  interaction:'Drag the plug or click a socket. Use arrow keys to repatch, or Home and End for the outer sockets.',
  defaults:{paper:'#dce3e5',ink:'#252626',accent:'#2344ba',font:'IBM Plex Mono, monospace',outputs:['MAIN','CUE','AUX'],output:1,duration:2360}
}

export function mount(root,p,api){
  api.css(`
  .patch{position:absolute;width:700px;height:400px;left:50%;top:50%;touch-action:pan-y;cursor:pointer;outline:none;user-select:none}
  .patch svg{width:100%;height:100%;display:block;overflow:visible}
  .patch text{font:600 19px var(--font);letter-spacing:1px;text-anchor:middle;fill:var(--ink)}
  .patch:focus-visible .focus{stroke:var(--ink);stroke-width:3}
  .plug{cursor:grab}.plug:active{cursor:grabbing}
  `)
  const names=Array.from({length:3},(_,i)=>String(p.outputs?.[i]||i+1))
  const board=api.el('div',{class:'patch',role:'slider',tabindex:'0','aria-label':'Signal output','aria-valuemin':0,'aria-valuemax':2},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 700 400','aria-hidden':'true'},board)
  const defs=s('defs',{},svg)
  const metal=s('linearGradient',{id:'patch-steel',x2:'.86',y2:'.64'},defs)
  ;['#545759','#eeefed','#bfc4c6','#767a7c','#2b2d2e','#81888a','#f7f8f4','#9a9ea0'].forEach((color,i)=>s('stop',{offset:i/7,'stop-color':color},metal))
  const sleeve=s('linearGradient',{id:'patch-rubber'},defs)
  ;[['#000',.31],['#fff',.28],['#fff',.07],['#000',.16],['#050522',.59],['#151429',.41]].forEach(([c,a],i)=>s('stop',{offset:i/5,'stop-color':c,'stop-opacity':a},sleeve))
  const blur=s('filter',{id:'patch-shadow',x:'-50%',y:'-50%',width:'230%',height:'240%'},defs)
  s('feGaussianBlur',{stdDeviation:9},blur)
  const circle=(par,r,fill,attrs={})=>s('circle',{r,fill,...attrs},par)
  const xFor=i=>154+196*i
  for(let i=0;i<3;i++){
    const g=s('g',{transform:'translate('+xFor(i)+' 154)'},svg)
    const name=s('text',{x:0,y:-92},g,names[i])
    if(names[i].length>10){name.setAttribute('textLength',146);name.setAttribute('lengthAdjust','spacingAndGlyphs')}
    circle(g,58,'#141619',{cy:5,opacity:.27,filter:'url(#patch-shadow)'})
    circle(g,60,'#4c5051',{stroke:'#fff','stroke-width':2,'stroke-opacity':.6})
    circle(g,57,'url(#patch-steel)')
    s('path',{d:'M-24 -42H24L49 0L24 42H-24L-49 0Z',fill:'url(#patch-steel)',stroke:'#414545','stroke-width':1.4,transform:'rotate('+(i*19-3)+')'},g)
    for(const [r,fill] of [[38,'#27282a'],[35,'url(#patch-steel)'],[31,'#646667'],[29,'url(#patch-steel)'],[25,'#151616'],[21,'#060607']])circle(g,r,fill)
    s('path',{d:'M-17 9Q0 24 16 10',fill:'none',stroke:'#9d8b64','stroke-width':3},g)
  }
  const cue=circle(svg,75,'none',{class:'focus',cy:154})
  const strand=[]
  for(const [w,color,opacity,offset,dash] of [[34,'#17192a',.26,22],[29,'#080c18',.5,4],[28,'var(--accent)',1,0],[24,'#171b2d',.13,3],[24,'#151823',.19,0,'1.2 4.1'],[19,'var(--accent)',1,-2],[18,'#fff',.13,-2,'1.6 3.2'],[5,'#fff',.19,-9]]){
    strand.push(s('path',{fill:'none',stroke:color,opacity,'stroke-width':w,'stroke-dasharray':dash,transform:'translate(0 '+offset+')',filter:offset===22?'url(#patch-shadow)':null},svg))
  }
  const shade=circle(svg,54,'#111423',{opacity:.37,filter:'url(#patch-shadow)'})
  const plug=s('g',{class:'plug'},svg)
  circle(plug,48,'#131822')
  circle(plug,45,'url(#patch-steel)')
  circle(plug,40,'var(--accent)')
  circle(plug,38,'url(#patch-rubber)')
  const body='M-31 -4Q-31 -30 0 -30Q31 -30 31 -4V38L21 78Q17 84 0 84Q-17 84 -21 78L-31 38Z'
  s('path',{d:body,fill:'var(--accent)'},plug)
  s('path',{d:body,fill:'url(#patch-rubber)'},plug)
  s('path',{d:'M-21 -12Q-15 -25 1 -23',stroke:'#fff','stroke-width':3.5,opacity:.42,'stroke-linecap':'round',fill:'none'},plug)
  for(let i=0;i<5;i++){
    const y=32+i*9,w=31-i*2.15
    s('path',{d:'M'+(-w)+' '+y+'Q0 '+(y+12)+' '+w+' '+y,fill:'none',stroke:'#090f26',opacity:.43,'stroke-width':4.4},plug)
  }
  const limit=n=>Math.max(0,Math.min(2,Math.round(Number(n)||0)))
  const start=limit(p.output)
  let current=start,lift=0,held=null,index=start
  function pose(u,v){
    current=u;lift=v
    const x=xFor(u),y=154-v*42
    const a=12*(1-u)-32
    plug.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+(1+.125*v)+')')
    shade.setAttribute('cx',x+10+15*v)
    shade.setAttribute('cy',y+17+33*v)
    const rad=a*Math.PI/180
    const tx=x-66*(1+.125*v)*Math.sin(rad),ty=y+66*(1+.125*v)*Math.cos(rad)
    const d='M'+tx+' '+ty+' C'+(tx-87*Math.sin(rad))+' '+(ty+87*Math.cos(rad))+' '+(x+47)+' '+(343-13*v)+' '+(x-22)+' '+(343-13*v)+' C'+(x-147)+' '+(346-13*v)+' 64 278 -700 544'
    strand.forEach(path=>path.setAttribute('d',d))
    const n=limit(u)
    cue.setAttribute('cx',xFor(n))
    board.setAttribute('aria-valuenow',n)
    board.setAttribute('aria-valuetext',names[n])
  }
  function patch(n){
    const from=current,up=lift,to=index=limit(n)
    api.tween(500,t=>{
      const u=t*t*(3-2*t)
      pose(from+(to-from)*u,up*(1-u)+(1-up)*Math.sin(Math.PI*t))
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
  }
  function coord(e){
    const r=board.getBoundingClientRect()
    return Math.max(0,Math.min(2,((e.clientX-r.left)*700/r.width-154)/196))
  }
  api.on(board,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    if(!plug.contains(e.target)){patch(coord(e));return}
    api.stop()
    held=e.pointerId
    board.setPointerCapture(held)
    pose(current,1)
  })
  api.on(board,'pointermove',e=>{if(held===e.pointerId)pose(coord(e),1)})
  api.on(board,'lostpointercapture',e=>{if(held===e.pointerId){held=null;patch(current)}})
  api.on(board,'keydown',e=>{
    const v={Home:0,End:2,ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1}[e.key]
    if(v==null)return
    e.preventDefault()
    patch(v)
  })
  function seek(t){
    const u=t<.51?Math.min(1,t/.42):(t-.51)/.49
    const from=t<.51?start:0,to=t<.51?0:2
    pose(from+(to-from)*u*u*(3-2*u),Math.sin(Math.PI*u))
    index=limit(current)
  }
  api.resize((w,h)=>board.style.transform='translate(-50%,-50%) scale('+Math.min(w/700,h/400)+')')
  pose(start,0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
