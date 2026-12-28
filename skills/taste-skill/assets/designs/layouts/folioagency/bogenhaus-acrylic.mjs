export const meta={
  id:'bogenhaus-acrylic',title:'Light and substance',brand:'Bogenhaus',kind:'layout',role:'feature',
  ratio:1.55,parts:['prism-throw'],tags:['graphic design','transparency','acrylic','poster','colour'],
  use:'Rearrange three translucent sheets on a light table and compare their overlaps with the finished poster.',
  interaction:'Pull a sheet or use its arrow keys. Press it to separate the pieces or put them back. Compare the composition with the flat print without losing a placement.',
  defaults:{
    brandName:'Bogenhaus',paper:'#f4f3ea',ink:'#131511',accent:'#0272bb',font:'Archivo, Arial, sans-serif',
    title:'Light and substance',images:['@prints/11'],duration:5100,
    colours:['#ffbe31','#e14838'],materials:['Blue ellipse','Amber square','Red triangle'],
    notes:['Move the sheets to mix their colours.','We kept the shadows and the cut edges in the final print.']
  }
}

export function mount(root,p,api){
  const e=api.el,s=api.svg
  const brandName=String(p.brandName??'').trim()||meta.brand
  const title=String(p.title||meta.defaults.title)
  const notes=meta.defaults.notes.map((v,i)=>String(p.notes?.[i]||v))
  const names=meta.defaults.materials.map((v,i)=>String(p.materials?.[i]||v))
  const colours=[p.accent,...meta.defaults.colours.map((v,i)=>p.colours?.[i]||v)]
  api.css(`
    .study,.light,.paper,.film,.flat{position:absolute;inset:0}
    .study{overflow:hidden;background:var(--paper);isolation:isolate}
    .light{bottom:23%}
    .paper,.flat{width:100%;height:100%;background:var(--paper)}
    .paper{isolation:isolate;user-select:none;background:radial-gradient(ellipse at 42% 23%,#ffffff9c,transparent 71%),var(--paper)}
    .film{width:100%;height:100%;overflow:visible}
    .piece{cursor:grab;outline:none;touch-action:none;mix-blend-mode:multiply}
    .piece:active{cursor:grabbing}
    .piece:focus-visible .rim{stroke:var(--ink);stroke-width:3px;stroke-dasharray:6 5}
    .flat{display:grid;place-items:center;overflow:hidden;background:radial-gradient(ellipse at 50% 34%,#ffffffbf,transparent 66%),var(--paper)}
    .flat img{display:block;width:93%;height:90%;position:absolute;left:3.5%;top:5%;object-fit:contain;filter:drop-shadow(.15cqmin .2cqmin .15cqmin #141c1c56) drop-shadow(1cqmin 1.8cqmin 1.2cqmin #1d27232b)}
    .subject{position:absolute;bottom:4.7%;left:4.15%;width:40%;height:20%;display:flex;align-items:flex-end;pointer-events:none}
    h2{margin:0;font:585 min(6.6cqw,10.15cqh)/.92 var(--font);letter-spacing:-.081em;overflow-wrap:anywhere;text-wrap:balance}
    .action{position:absolute;right:4.15%;bottom:4.2%;width:45%;height:17%;display:flex;flex-direction:column;justify-content:center;gap:1.55cqh}
    p{margin:0;max-width:38ch;text-wrap:pretty;overflow-wrap:anywhere;font:455 clamp(15px,min(2.04cqw,3.35cqh),44px)/1.13 var(--font);letter-spacing:-.034em}
    .tools{display:flex;align-items:center;gap:3.5cqw}
    button{display:inline-flex;align-items:center;gap:.48em;padding:0;min-height:44px;background:transparent;border:0;cursor:pointer;font:630 clamp(14px,min(1.63cqw,2.85cqh),39px)/1.14 var(--font);letter-spacing:-.029em}
    button[hidden]{display:none}
    button svg{width:1.43em;height:1.43em;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;transition:transform .26s ease}
    button:hover span,button:focus-visible span{text-decoration:underline;text-underline-offset:.18em}
    button:hover svg{transform:translate(.12em,-.08em)}
    button:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
    @container(max-aspect-ratio:6/5){
      .subject{bottom:7%}.action{bottom:5%;width:46%}.tools{gap:2.5cqw}
    }
    @container(max-aspect-ratio:1/1){
      .light{bottom:36%}
      .subject{left:6.3%;bottom:22%;height:15%;width:87.4%}
      h2{font-size:min(12.7cqw,7.65cqh);line-height:.95}
      .action{left:6.3%;width:87.4%;bottom:3.6%;height:16.5%;justify-content:space-between;gap:1cqh}
      .tools{justify-content:space-between;gap:3cqw}
      button{font-size:max(14px,min(4.1cqw,2.45cqh));gap:.3em}
      p{font-size:max(15px,min(5.1cqw,2.9cqh))}
    }
    @container(max-height:500px) and (min-aspect-ratio:1/1){
      .light{bottom:28%}
      .action{bottom:3%;height:23%;width:48%;gap:0}
      .tools{gap:2cqw}button{font-size:max(12px,min(1.9cqw,4cqh))}
      p{font-size:max(13px,min(2.1cqw,4.2cqh))}
    }
  `)
  const stage=e('div',{class:'study',role:'group','aria-label':title+' by '+brandName},root)
  const slot=e('div',{class:'light'},stage)
  const bed=e('div',{class:'paper'}),flat=e('div',{class:'flat'})
  const canvas=s('svg',{class:'film',viewBox:'-500 -300 1000 600',role:'group','aria-label':'Move the acrylic sheets with the arrow keys'},bed)
  const defs=s('defs',{},canvas)
  const glow=s('filter',{id:'diffuse',x:'-22%',y:'-22%',width:'144%',height:'144%'},defs)
  s('feGaussianBlur',{stdDeviation:6},glow)
  const path=[
    'M-171 0A171 208 0 1 0 171 0A171 208 0 1 0 -171 0Z',
    'M-160 -160H160V160H-160Z',
    'M-196 38L137 -163L140 162Z'
  ]
  function wash(id,stops){
    const fill=s('linearGradient',{id,x1:'10%',x2:'90%',y1:'5%',y2:'100%'},defs)
    for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity},fill)
    return 'url(#'+id+')'
  }
  const glint=wash('bevel',[[0,'#fff',.8],[.25,'#613a1a',.24],[.3,'#fff',.88],[.67,'#fff',.27],[.71,'#160d08',.2],[1,'#fafdf6',.81]])
  let current=[],portrait=false,separated=false,view=0,printing=false,drag=null
  const pieces=path.map((d,i)=>{
    const colour=colours[i],base=s('g',{class:'piece',tabindex:0,role:'button','aria-label':names[i]+'. Arrow keys move it. Enter spreads or stacks the sheets.'},canvas)
    const cut=attrs=>s('path',{d,'stroke-linejoin':'round',...attrs},base)
    const tint=wash('tint-'+i,[[0,colour,.68],[.29,colour,.82],[.68,colour,.9],[1,colour,.75]])
    const cast=cut({fill:'#312519',opacity:.21,filter:'url(#diffuse)'})
    cut({fill:colour,opacity:.26,transform:'translate(3 5)'})
    cut({fill:'none',stroke:colour,'stroke-width':6,transform:'translate(2 3)',opacity:.66})
    cut({fill:tint,stroke:colour,'stroke-width':1.4})
    cut({fill:'none',stroke:glint,'stroke-width':4.4})
    cut({class:'rim',fill:'none',stroke:'#182720','stroke-width':.85,transform:'scale(.978)',opacity:.66})
    cut({fill:'none',stroke:'#fff','stroke-width':.85,transform:'scale(.97)',opacity:.67})
    return {base,cast}
  })
  e('img',{src:p.images?.[0],alt:title+' poster',draggable:false},flat)
  const prism=api.transition('prism-throw',slot,bed,flat,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const subject=e('div',{class:'subject'},stage)
  const heading=e('h2',{},subject,title)
  const action=e('div',{class:'action'},stage)
  const note=e('p',{'aria-live':'polite'},action,notes[0])
  const tools=e('div',{class:'tools'},action)
  function tool(d,copy){
    const button=e('button',{type:'button'},tools)
    s('path',{d},s('svg',{viewBox:'0 0 28 28','aria-hidden':true},button))
    return {button,label:e('span',{},button,copy)}
  }
  const split=tool('M11 5L2 14L11 23M17 5L26 14L17 23','Pull apart')
  const compare=tool('M5 23L23 5M6 5H23V22','View poster')
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
  function poses(apart){
    if(portrait)return apart?
      [[-151,4,-21,.71],[126,-210,11,.67],[116,202,-7,.76]]:
      [[-89,-37,-20,1],[80,-136,18,1],[85,122,-6,1]]
    return apart?
      [[-309,-10,-15,.82],[0,13,5,.8],[308,-11,-5,.81]]:
      [[-118,-7,-24,1],[82,-77,18,1],[97,97,-6,1]]
  }
  function draw(state){
    current=state
    pieces.forEach(({base,cast},i)=>{
      const [x,y,a,z]=current[i]
      base.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+z+')')
      cast.setAttribute('transform','translate('+(6+i*2)+' '+(10+i*2)+')')
    })
  }
  function mix(before,after,t){draw(before.map((a,i)=>a.map((v,j)=>v+(after[i][j]-v)*ease(t))))}
  function mode(apart){
    separated=apart
    split.label.textContent=apart?'Restack':'Pull apart'
  }
  function publish(index){
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function arrange(){
    interrupt()
    const start=current,to=poses(!separated)
    mode(!separated)
    api.tween(p.duration*.157,t=>mix(start,to,t))
    publish(separated?1:0)
  }
  function reveal(t){
    view=t
    prism.seek(t)
    const back=t>=.5
    split.button.hidden=back
    const copy=notes[+back]
    if(note.textContent!==copy)note.textContent=copy
    compare.label.textContent=back?'Back to the sheets':'View poster'
  }
  function turn(){
    const start=view
    printing=!printing
    api.tween(p.duration*.207,t=>reveal(start+(+printing-start)*t))
    publish(printing?2:+separated)
  }
  api.on(split.button,'click',arrange)
  api.on(compare.button,'click',turn)
  api.on(stage,'keydown',ev=>{if(ev.key==='Escape'&&printing){ev.preventDefault();turn()}})
  function point(ev){
    const v=canvas.createSVGPoint()
    v.x=ev.clientX;v.y=ev.clientY
    return v.matrixTransform(canvas.getScreenCTM().inverse())
  }
  function interrupt(){
    api.stop()
    printing=false
    if(view!==0)reveal(0)
  }
  function move(i,x,y){
    const [, ,angle,z]=current[i]
    const keep=(a,b)=>Math.max(-b,Math.min(b,a))
    const dx=(portrait?318:500)-z*[178,191,187][i]
    const dy=(portrait?405:300)-z*[205,202,166][i]
    current[i]=[keep(x,dx),keep(y,dy),angle,z]
    draw(current)
    mode(true)
  }
  pieces.forEach(({base},i)=>{
    api.on(base,'pointerdown',ev=>{
      if(!ev.isPrimary||ev.button!==0||drag)return
      interrupt()
      const a=point(ev)
      drag={i,id:ev.pointerId,a,x:current[i][0],y:current[i][1],moved:false}
      base.setPointerCapture(ev.pointerId)
    })
    api.on(base,'pointermove',ev=>{
      if(!drag||drag.id!==ev.pointerId||i!==drag.i)return
      const a=point(ev),dx=a.x-drag.a.x,dy=a.y-drag.a.y
      if(!drag.moved&&Math.hypot(dx,dy)<5)return
      drag.moved=true
      move(i,drag.x+dx,drag.y+dy)
    })
    api.on(base,'pointerup',ev=>{
      if(ev.pointerId!==drag?.id)return
      const tap=!drag.moved
      drag=null
      if(tap)arrange()
      else publish(1)
    })
    api.on(base,'lostpointercapture',ev=>{if(drag?.id===ev.pointerId)drag=null})
    api.on(base,'click',ev=>{if(ev.detail===0)arrange()})
    api.on(base,'keydown',ev=>{
      const keys={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
      if(!Object.hasOwn(keys,ev.key)&&![' ','Enter','Home'].includes(ev.key))return
      ev.preventDefault();interrupt()
      if(ev.key==='Home'){mode(true);arrange();return}
      if(ev.key===' '||ev.key==='Enter'){if(!ev.repeat)arrange();return}
      const [x,y]=current[i],step=ev.shiftKey?40:12
      move(i,x+keys[ev.key][0]*step,y+keys[ev.key][1]*step)
    })
  })
  function fit(){
    heading.style.fontSize=''
    if(subject.clientHeight&&heading.offsetHeight>subject.clientHeight){
      const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(heading).fontSize)
      heading.style.fontSize=size*.975*subject.clientHeight/heading.offsetHeight+'px'
    }
  }
  api.resize((w,h)=>{
    const tall=w<=h
    if(!current.length||portrait!==tall){
      portrait=tall
      canvas.setAttribute('viewBox',portrait?'-318 -405 636 810':'-500 -300 1000 600')
      draw(poses(separated))
    }
    fit()
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  function seek(t){
    const spread=clamp((t-.05)/.29)-clamp((t-.39)/.28)
    mix(poses(false),poses(true),spread)
    mode(spread>.5)
    const page=clamp((t-.708)/.235)
    printing=page>=.5
    reveal(page)
  }
  reveal(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
