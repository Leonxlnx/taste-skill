export const meta={
  id:'summer-drift',title:'Summer drift',kind:'component',
  tags:['photography','landscape','poetry','panorama'],
  use:'Arrange seven photographs as a continuous, horizontally browsable field of memories.',
  interaction:'Pull the landscape left or right, tap a photograph, or step with the arrow keys. Tap the selected print again to step back.',
  ratio:2.17,
  defaults:{
    paper:'#F9FAF7',ink:'#152A2D',accent:'#3D7978',font:'"Newsreader", Georgia, serif',
    images:['@coast/4','@people/1','@garden/1','@coast/1','@coast/3','@people/7','@coast/7'],
    lines:['Waiting for a wave','Lunch by the window','A handful of sun','There was still time','The path back','Father, turning','Beyond the breakwater'],
    duration:1030
  }
}

export function mount(root,p,api){
  api.css(`
    .drift {position:absolute;inset:0;overflow:clip;background:var(--paper);color:var(--ink);
      cursor:grab;touch-action:pan-y;user-select:none;-webkit-tap-highlight-color:transparent}
    .drift:active,.drift:active .memory {cursor:grabbing}
    .memory {position:absolute;display:block;padding:0;border:0;margin:0;
      background:var(--accent);cursor:pointer;transform:translate(-50%,-50%);color:inherit}
    .memory:focus-visible {outline:max(1px,.35cqmin) solid var(--ink);outline-offset:.62cqmin}
    .memory img {display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .memory::before {content:"";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
      width:max(24px,100%);height:max(24px,100%)}
    .memory span {display:block;position:absolute;top:calc(100% + 1.7cqmin);left:0;text-align:left;
      line-height:1.04;letter-spacing:-.028em;overflow-wrap:anywhere;pointer-events:none;
      font:400 min(2.4cqw,4.2cqh)/1.07 var(--font);width:max-content;max-width:130%;text-wrap:balance}
    .memory[aria-pressed=true] span {left:50%;translate:-50% 0;text-align:center;padding:0 .24em .04em;background:var(--caption-paper,var(--paper))}
    .drift i {position:absolute;transform:translate(-50%,-50%);pointer-events:none}
  `)
  const stage=api.el('div',{class:'drift',role:'group','aria-label':'Summer photographs'},root)
  if(p.captionPaper)stage.style.setProperty('--caption-paper',p.captionPaper)
  // Coordinates describe an unrolled strip. The cropped prints at its edge reappear on the other side.
  const layout=[
    [42.5,60,21,30],[8.8,17,26,45],[14,54.2,8,13.2],[45.5,41.7,8.2,14.4],
    [71.4,81,8.1,13.5],[92.3,55,12,22],[114,28,17,27]
  ]
  const sequence=[1,2,0,3,4,5,6]
  const prints=layout.map((_,i)=>{
    const caption=String(p.lines?.[i%(p.lines.length||1)]??meta.defaults.lines[i])
    const btn=api.el('button',{class:'memory',type:'button','aria-label':caption},stage)
    api.el('img',{src:p.images?.[i%p.images.length]||null,alt:'',draggable:false},btn)
    const line=api.el('span',{'aria-hidden':true},btn,caption)
    if(caption.length>26)line.style.fontSize='min(2cqw,3.2cqh)'
    api.on(btn,'click',e=>{if(!dragged||!e.detail)focusOn(focus===i?null:i)})
    api.on(btn,'focus',()=>{if(!holding&&btn.matches(':focus-visible'))focusOn(i)})
    return {btn,line}
  })
  const chips=[[26.8,69,2.1,'#55727A'],[60.1,40.5,4,'var(--accent)'],[59.6,73.6,1.9,'#C09252'],[105,78.5,3,'var(--accent)']].map(([x,y,size,color])=>{
    const node=api.el('i',{'aria-hidden':true},stage)
    node.style.cssText='width:'+size+'%;height:'+size*1.52+'%;background:'+color
    return {node,x,y}
  })
  const period=129
  const distance=x=>x-period*Math.round(x/period)
  const smooth=x=>x*x*(3-2*x)
  let state={x:0,y:0,weights:[.12,0,0,0,0,0,0]},focus=null,holding=null,dragged=false,aspect=1,reported=-1
  function destination(i){
    if(i===null)return {x:0,y:0,weights:[.12,0,0,0,0,0,0]}
    return {x:layout[i][0]-50,y:layout[i][1]-46,weights:layout.map((_,j)=>i===j?1:0)}
  }
  function draw(model){
    state=model
    const strength=Math.max(...model.weights)
    const active=strength>.5?model.weights.indexOf(strength):0
    if(reported!==active){
      reported=active
      root.dispatchEvent(new CustomEvent('summer-change',{bubbles:true,composed:true,detail:{index:active}}))
    }
    prints.forEach(({btn,line},i)=>{
      const [x,y,w,h]=layout[i]
      const left=50+distance(x-model.x-50)
      const top=y-model.y
      const a=model.weights[i]
      const width=(w+(.95*Math.min(42,72/Math.max(1,aspect))-w)*a)*(1-(strength-a)*.22)
      const height=(h+(54-h)*a)*(1-(strength-a)*.22)
      const style=btn.style
      style.left=left+'%';style.top=top+'%'
      style.width=width+'%';style.height=Math.min(height,width*aspect*1.55)+'%'
      style.zIndex=String(a>.23?8:i===3?3:2)
      btn.setAttribute('aria-pressed',String(a>.5))
      line.style.opacity=String(Math.max(a,i===0?1-strength:0))
      line.style.transform='translateY('+((1-a)*.08)+'em)'
    })
    chips.forEach(({node,x,y})=>{
      node.style.left=50+distance(x-model.x-50)+'%'
      node.style.top=(y-model.y*.8)+'%'
    })
  }
  function blend(from,to,t){
    const b=smooth(t)
    draw({x:from.x+distance(to.x-from.x)*b,y:from.y+(to.y-from.y)*b,
      weights:from.weights.map((a,i)=>a+(to.weights[i]-a)*b)})
  }
  function focusOn(i){
    focus=i
    const start=state,target=destination(i)
    api.tween(p.duration,t=>blend(start,target,t))
  }
  function step(dir){
    const j=sequence.indexOf(focus??0)
    focusOn(sequence[(j+dir+sequence.length)%sequence.length])
  }
  api.resize((w,h)=>{aspect=w/Math.max(1,h);draw(state)})
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    dragged=false
    holding={id:e.pointerId,x:e.clientX,from:state,w:Math.max(1,stage.clientWidth)}
  })
  api.on(stage,'pointermove',e=>{
    if(holding?.id!==e.pointerId)return
    const dx=e.clientX-holding.x
    if(Math.abs(dx)<5&&!dragged)return
    if(!dragged){stage.setPointerCapture(e.pointerId);api.stop();dragged=true}
    const f=holding.from
    const flatten=1-Math.min(1,Math.abs(dx)/(holding.w*.23))
    draw({x:f.x-dx*100/holding.w,y:f.y*flatten,weights:f.weights.map(a=>a*flatten)})
  })
  function release(e){
    if(holding?.id!==e.pointerId)return
    holding=null
    if(!dragged)return
    const nearest=layout.map(s=>Math.abs(distance(s[0]-state.x-50)))
    focusOn(nearest.indexOf(Math.min(...nearest)))
  }
  api.on(stage,'pointerup',release);api.on(stage,'pointercancel',release)
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'){focusOn(null);return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault();step(e.key==='ArrowRight'?1:-1)
  })
  return {seek(t){focus=t>=.5?5:null;blend(destination(null),destination(5),t)},play(){focusOn(focus===5?null:5)}}
}
