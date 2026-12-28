export const meta = {
  id:'reading-trail',title:'Reading trail',kind:'component',ratio:1.55,
  tags:['accessibility','reading order','publication','editorial'],
  use:'Change the actual Tab and document order of four editorial fragments while their positions on the page remain fixed.',
  interaction:'Drag a fragment onto another to exchange places in the reading order. Tap or press Enter to move it to the front. Repeat to send it to the back. Arrow keys move it by one place. Escape resets the sequence.',
  defaults:{
    paper:'#f3eef7',ink:'#48172e',accent:'#3041df',font:'Bodoni Moda, Times New Roman, serif',duration:3700,
    images:['@garden/0','@garden/3'],alts:['Light in the pink throat of a calla lily','Folded petals of a burgundy peony'],
    title:'Petal\nstudies',text:'From the single curl of a calla lily to the crowded folds of a peony, light settles in the creases.',
    order:[1,0,3,2]
  }
}

export function mount(root,p,api){
  const indices=[0,1,2,3]
  const initial=Array.from(new Set([...(p.order||[]),...indices])).filter(i=>indices.includes(i))
  api.css(`
    .sheet{position:absolute;inset:0;isolation:isolate;user-select:none;touch-action:pan-y}
    .fragment{position:absolute;padding:0;background:transparent;border:none;text-align:left;cursor:grab;overflow:visible}
    .fragment:active{cursor:grabbing}
    .fragment img{width:100%;height:100%;display:block;object-fit:cover;pointer-events:none}
    .f0{left:5%;top:6%;width:41%;height:40%}
    .f0 img{border-radius:0 45% 45% 0 / 0 50% 50% 0}
    .f1{left:52%;top:4%;height:41%;width:43%;white-space:pre-line;font-size:min(12.9cqw,20.3cqh);line-height:.91;letter-spacing:-.08em}
    .f2{left:5%;top:67%;height:28%;width:41%;font:500 min(2.94cqw,4.72cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.045em;text-wrap:pretty}
    .f1 .copy,.f2 .copy{display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;overflow-wrap:anywhere;-webkit-line-clamp:2;padding-bottom:.07em}
    .f2 .copy{-webkit-line-clamp:5}
    .f3{left:52%;top:67%;height:28%;width:43%}
    .copy{pointer-events:none}
    .route{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
    .route path{stroke-linecap:round;stroke-linejoin:round;fill:none}
    .knot{position:absolute;display:grid;place-items:center;width:min(5.5cqw,9cqh);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;font:650 min(3cqw,5.6cqh)/1 'DM Sans',Arial,sans-serif;background:var(--paper);color:var(--accent);box-shadow:0 0 0 1.8px var(--accent);letter-spacing:0;z-index:2;touch-action:none}
    .knot.start,.fragment:hover .knot,.fragment:focus-visible .knot,.fragment.over .knot{background:var(--accent);color:var(--paper)}
    .fragment.over{outline:2px solid var(--accent);outline-offset:3px}
    .fragment.dragging{cursor:grabbing;opacity:.65}
    @container(max-aspect-ratio:1.1){
      .f0{height:42%}.f0 img{border-radius:48% 48% 0 0 / 29% 29% 0 0}
      .f2{font-size:min(3.68cqw,4.1cqh)}.f2 .copy{-webkit-line-clamp:7}
      .knot{width:7.4cqw;font-size:4.1cqw}
    }
  `)
  const frame=api.el('div',{class:'sheet','aria-label':'Reading sequence',role:'group'},root)
  const route=api.svg('svg',{class:'route',viewBox:'0 0 1000 600',preserveAspectRatio:'none','aria-hidden':true},frame)
  const trails=[0,1,2].map(()=>{
    const back=api.svg('path',{stroke:'var(--paper)','stroke-width':12},route)
    const line=api.svg('path',{stroke:'var(--accent)','stroke-width':3},route)
    const arrow=api.svg('path',{stroke:'var(--accent)','stroke-width':4,d:'M-10 -8L2 0L-10 8'},route)
    return {line,back,arrow}
  })
  const leader=api.svg('path',{stroke:'var(--accent)','stroke-width':3,'stroke-dasharray':'6 8'},route)
  const labels=[p.alts?.[0],p.title,p.text,p.alts?.[1]]
  const points=[[171,308],[809,305],[361,372],[629,369]]
  const fragments=indices.map(i=>{
    const button=api.el('button',{class:'fragment f'+i,type:'button'},frame)
    if(i===0||i===3){
      if(p.images?.length)api.el('img',{src:p.images[(i===0?0:1)%p.images.length],alt:labels[i],draggable:false},button)
    }else api.el('span',{class:'copy'},button,labels[i])
    const knot=api.el('span',{class:'knot','aria-hidden':true},button)
    api.on(button,'keydown',e=>{
      const dir=({ArrowUp:-1,ArrowLeft:-1,ArrowRight:1,ArrowDown:1})[e.key]
      if(!dir&&e.key!=='Escape')return
      e.preventDefault()
      if(e.key==='Escape'){commit(initial.slice(),i);return}
      const place=order.indexOf(i),next=order.slice()
      next.splice(place,1)
      next.splice(Math.min(3,Math.max(0,place+dir)),0,i)
      commit(next,i)
    })
    api.on(button,'click',e=>{
      if(cancelClick&&e.detail){cancelClick=false;return}
      commit(order[0]===i?[...order.slice(1),i]:[i,...order.filter(n=>n!==i)],i)
    })
    api.on(button,'pointerdown',e=>{
      if(e.button!==0)return
      api.stop()
      cancelClick=false
      drag={i,x:e.clientX,y:e.clientY,id:e.pointerId,to:-1}
      button.setPointerCapture(e.pointerId)
    })
    return {button,knot}
  })
  let order=[],drag=null,cancelClick=false
  function place(){
    const r=frame.getBoundingClientRect()
    if(!r.width||!r.height)return
    fragments.forEach(({button,knot},i)=>{
      const b=button.getBoundingClientRect()
      knot.style.left=(r.width*points[i][0]/1000+r.left-b.left)+'px'
      knot.style.top=(r.height*points[i][1]/600+r.top-b.top)+'px'
    })
  }
  function draw(next,fraction=1){
    if(next.join()!==order.join()){
      order=next
      const focused=fragments.find(f=>f.button.matches(':focus'))
      for(let j=0;j<4;j++){
        const i=next[j],{button,knot}=fragments[i]
        frame.appendChild(button)
        knot.textContent=String(j+1)
        knot.classList.toggle('start',!j)
        button.setAttribute('aria-label',(j+1)+' of 4. '+labels[i])
      }
      focused?.button.focus({preventScroll:true})
      trails.forEach(({line,back,arrow},j)=>{
        const [x,y]=points[next[j]],[u,v]=points[next[j+1]]
        const bend=(y+v)/2+(Math.abs(y-v)>30 ? 0 : y<340 ? -12 : 14)
        const d='M'+x+' '+y+'C'+(x+(u-x)*.35)+' '+bend+' '+(x+(u-x)*.65)+' '+bend+' '+u+' '+v
        back.setAttribute('d',d)
        line.setAttribute('d',d)
        arrow.setAttribute('transform','translate('+((x+u)/2)+' '+((y+v)/8+.75*bend)+')rotate('+(Math.atan2((v-y)*.75,(u-x)*.975)*180/Math.PI)+')')
      })
    }
    trails.forEach(({line,arrow},j)=>{
      const k=Math.max(0,Math.min(1,fraction*3-j))
      line.style.opacity=.43+.57*k
      arrow.style.opacity=.47+.53*k
      line.setAttribute('stroke-dasharray',k===1?'none':'10 7')
      line.setAttribute('stroke-dashoffset',-k*54)
    })
  }
  function commit(next,index){
    api.tween(Math.min(620,p.duration*.24),t=>draw(next,t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(frame,'pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!cancelClick)return
    cancelClick=true
    const box=frame.getBoundingClientRect()
    const x=(e.clientX-box.left)*1000/box.width,y=(e.clientY-box.top)*600/box.height
    const [a,b]=points[drag.i]
    leader.setAttribute('d','M'+a+' '+b+'L'+x+' '+y)
    drag.to=-1
    fragments.forEach(({button},j)=>{
      const r=button.getBoundingClientRect()
      const inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
      const over=j!==drag.i&&(inside||Math.hypot(x-points[j][0],y-points[j][1])<35)
      button.classList.toggle('over',over)
      button.classList.toggle('dragging',j===drag.i)
      if(over)drag.to=j
    })
  })
  function end(e){
    if(!drag||drag.id!==e.pointerId)return
    const {i,to}=drag
    drag=null
    fragments.forEach(({button})=>button.classList.remove('dragging','over'))
    leader.removeAttribute('d')
    if(to>=0&&e.type==='pointerup')commit(order.map(id=>id===i?to:id===to?i:id),i)
  }
  api.on(frame,'pointerup',end)
  api.on(frame,'pointercancel',end)
  function seek(t){
    const stages=[initial,[0,1,2,3],[1,0,2,3]]
    const phase=Math.min(2,Math.floor(t*3))
    draw(stages[phase],Math.min(1,(t*3-phase)*1.23))
  }
  draw(initial)
  api.resize(place)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
