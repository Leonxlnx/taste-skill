export const meta={
  id:'belay-call',title:'Belay call',kind:'component',
  tags:['mountaineering','rope','vertical drag','chapters'],
  use:'Connect three climbing photographs to a hand-tied figure eight.',
  interaction:'Pull the knot down to pay out rope, move it up to take in slack, or use the arrow keys. Tap the photograph to advance.',
  ratio:1.43,
  defaults:{paper:'#eef1f3',ink:'#161d20',accent:'#ed4e29',font:'Barlow Condensed, Impact, sans-serif',
    images:['@alpine/6','@alpine/8','@alpine/2'],calls:['Traverse','Ascent','Crossing'],duration:2750}
}
export function mount(root,p,api){
  api.css(`
   .wall{position:absolute;inset:0;user-select:none;overflow:hidden}
   .pitch{position:absolute;right:5.7%;top:7%;height:86%;width:51%;border:0;padding:0;cursor:pointer;background:var(--ink);overflow:hidden}
   .panel{position:absolute;inset:0;display:block;overflow:hidden;pointer-events:none}
   .panel img{position:absolute;inset:-9%;width:118%;height:118%;object-fit:cover}
   .call{position:absolute;left:5.7%;top:73%;width:33%;letter-spacing:-.036em;font-weight:600;line-height:.95;text-transform:uppercase;white-space:nowrap;pointer-events:none}
   .tie{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
   .hand{position:absolute;background:transparent;cursor:ns-resize;touch-action:none;transform:translate(-50%,-50%);border:none;outline-offset:3px}
   .hand:active{cursor:grabbing}
   @container (max-aspect-ratio:1/1){
      .pitch{width:69%;height:72%;right:5%;top:6%}
      .call{left:10%;width:77%;top:82%}
   }
  `)
  const {el,on,svg}=api,wall=el('div',{class:'wall'},root)
  const rear=svg('svg',{class:'tie','aria-hidden':true},wall)
  const pitch=el('button',{class:'pitch',type:'button'},wall)
  const panels=meta.defaults.calls.map((fallback,i)=>{
    const word=String(p.calls?.[i]||fallback)
    const panel=el('span',{class:'panel'},pitch)
    const img=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},panel)
    img.style.objectPosition=['50% 62%','63% 46%','50% 50%'][i]
    const call=el('span',{class:'call','aria-hidden':true},wall,word)
    return {panel,img,call,word}
  })
  const front=svg('svg',{class:'tie','aria-hidden':true},wall)
  const hand=el('div',{class:'hand',role:'slider',tabindex:0,'aria-label':'Climbing route','aria-orientation':'vertical','aria-valuemin':1,'aria-valuemax':3},wall)
  let w=1,h=1,pos=0,index=0,grab,slack=0,scale=1,phone=false
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function cord(parent){
    const g=svg('g',{'stroke-linejoin':'round','stroke-linecap':'round',fill:'none'},parent)
    const paths=[
      ['#291509',11.4,.48],['var(--accent)',10,1],['#321002',9,.21,'1.2 6.7'],['#fff2c6',3.3,.52,'.8 7.1']
    ].map(([stroke,width,opacity,dash])=>svg('path',{stroke,'stroke-width':width,opacity,'stroke-dasharray':dash},g))
    return (d,offset=0)=>{
      paths.forEach((v,i)=>{v.setAttribute('d',d);if(i>1)v.setAttribute('stroke-dashoffset',offset+(i===3?1.4:0))})
    }
  }
  const returning=cord(rear),standing=cord(front)
  const knot=svg('g',{},front)
  // Separate continuous runs make real underpasses at each crossover.
  const turns=[
    'M-6 -46 C-5 -23 27 -17 23 3 C20 15 -18 13 -25 36 C-32 58 -12 96 5 97 C29 98 43 50 32 34 C21 17 -13 20 -15 5 C-18 -9 5 -19 6 -46',
    'M-8 -41 C-10 -25 -34 -21 -33 0 C-32 28 24 11 21 41 C20 64 11 85 5 85 C-5 85 -18 55 -15 41 C-13 25 36 23 35 1 C34 -25 4 -29 6 -48',
    'M-26 13 C-15 19 2 19 13 25',
    'M3 -21 C13 -14 22 -8 23 3 Q23 10 5 15',
    'M-23 32 Q-20 23 1 17'
  ]
  turns.forEach((path,i)=>cord(knot)(path,i*3))
  function tie(q){
    const x=(phone?.189:.331)*w+slack*.081*w+Math.sin(q*Math.PI)*.032*w
    const y=(.197+q*.196)*h
    const rot=-.25+slack*.31+Math.sin(q*2.7)*.09
    const localX=x/scale,localY=y/scale,W=w/scale,H=h/scale
    const co=Math.cos(rot),si=Math.sin(rot)
    const point=(u,v)=>[localX+co*u-si*v,localY+si*u+co*v]
    const start=point(-6,-45),end=point(6,-45)
    const sag=(.22+slack*.09)*W
    standing('M'+(-.06*W)+' -36 C'+(sag*.62)+' '+(-.02*H)+' '+(start[0]-37)+' '+(start[1]-117)+' '+start,q*90)
    returning('M'+end+' C'+(end[0]+35)+' '+(end[1]-194)+' '+(.66*W)+' '+(.04*H)+' '+(.61*W)+' '+(.48*H)+
      ' S'+(.76*W)+' '+(.93*H)+' '+(1.11*W)+' '+(.92*H),-q*86)
    knot.setAttribute('transform','translate('+localX+' '+localY+') rotate('+(rot*180/Math.PI)+')')
    Object.assign(hand.style,{left:(x-si*22*scale)+'px',top:(y+co*22*scale)+'px',width:Math.max(48,112*scale)+'px',height:Math.max(56,175*scale)+'px'})
  }
  function draw(q){
    pos=q;tie(q)
    const base=Math.floor(q),incoming=q-base
    panels.forEach(({panel,img,call},i)=>{
      const d=i-q,a=Math.abs(d)
      panel.style.visibility=call.style.visibility=a<1?'visible':'hidden'
      if(a>=1)return
      panel.style.clipPath=i===base?'none':'inset(0 0 '+(100*(1-incoming))+'% 0)'
      img.style.transform='translateY('+(-6*d)+'%) scale('+(1+.13*a)+')'
      call.style.transform='translateY('+(-37*d)+'%)'
      call.style.opacity=clamp(1-a*2.4)
    })
    const i=Math.round(q)
    hand.setAttribute('aria-valuenow',String(i+1));hand.setAttribute('aria-valuetext',panels[i].word)
    pitch.setAttribute('aria-label',panels[i].word+'. Next photograph')
  }
  api.resize((W,H)=>{
    w=W||1;h=H||1;phone=w<h
    scale=Math.min(w*(phone?.00152:.00112),h*.00138)
    for(const node of [front,rear])node.setAttribute('viewBox','0 0 '+w/scale+' '+h/scale)
    for(const {word,call} of panels)call.style.fontSize=Math.min(w*(phone?.165:.105),h*.124,w*(phone?1.45:.66)/Math.max(1,word.length))+'px'
    draw(pos)
  })
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function pull(i){
    const a=pos,s=slack
    commit(i)
    api.tween(p.duration*(.185+.13*Math.abs(a-i)),t=>{
      slack=s*Math.cos(t*9)*(1-t)**3+.16*Math.sin(t*Math.PI)*(i-a)
      draw(a+(i-a)*smooth(t))
    })
  }
  on(pitch,'click',()=>pull((index+1)%3))
  on(wall,'keydown',e=>{
    const i=({ArrowUp:Math.max(0,index-1),ArrowDown:Math.min(2,index+1),ArrowRight:Math.min(2,index+1),ArrowLeft:Math.max(0,index-1),Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();pull(i)}
  })
  on(hand,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,y:e.clientY,q:pos};hand.setPointerCapture(e.pointerId)
  })
  on(hand,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    slack=2*clamp(.5+(e.clientX-grab.x)/(.43*w))-1
    draw(2*clamp((grab.q+(e.clientY-grab.y)/(.196*h))/2))
  })
  on(hand,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dy=e.clientY-grab.y
    grab=null;pull(Math.abs(dy)<5?(index+1)%3:Math.round(pos))
  })
  on(hand,'pointercancel',()=>{if(grab){grab=null;pull(index)}})
  function seek(t){slack=0;draw(2*smooth(t));index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{slack=.29*Math.sin(t*2*Math.PI);draw(2*smooth(t));commit(Math.round(pos))})}
  return {seek,play}
}
