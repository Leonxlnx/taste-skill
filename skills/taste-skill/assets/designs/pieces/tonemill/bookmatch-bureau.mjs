export const meta={
  id:'bookmatch-bureau',title:'Bookmatch bureau',kind:'component',ratio:1.43,
  tags:['material study','furniture','wood grain','bookmatching'],
  use:'Find a mirrored joint in a material photograph and see the pair of doors against a lacquer finish.',
  interaction:'Pull either door sideways to slide the grain. Click to open the cabinet. Left and right move the joint. Enter opens or closes the doors.',
  defaults:{paper:'#dde6dd',ink:'#481019',accent:'#ba2727',images:['@material/9'],position:.18,duration:3900}
}
export function mount(root,p,api){
  api.css(`
    .room{position:absolute;inset:0;display:grid;place-items:center;user-select:none;background:radial-gradient(ellipse at 18% 0%,#ffffff57,transparent 58%),linear-gradient(164deg,transparent 39%,#1729141f)}
    .room::before{content:'';position:absolute;inset:82% 0 0;background:linear-gradient(178deg,#fffffe40,#ffffff82)}
    .bureau{position:relative;width:min(78cqw,102cqh);aspect-ratio:1.305;cursor:ew-resize;touch-action:pan-y;outline-offset:3cqmin;--unit:min(.78cqw,1.02cqh)}
    .bureau>*{position:absolute;pointer-events:none}
    .shadow{left:6%;right:-17%;bottom:-1.6%;height:14%;background:radial-gradient(ellipse,#30130d6b,transparent 72%);transform:skewX(-38deg);filter:blur(calc(.62 * var(--unit)))}
    .cast{inset:13% -7% 14% 9%;background:#4f331626;filter:blur(calc(5 * var(--unit)))}
    .foot{bottom:0;height:28%;width:7%;background:linear-gradient(90deg,#0005,transparent 32%,#fff3 39%,transparent 48%,#0007),var(--ink);clip-path:polygon(0 0,100% 0,69% 100%,30% 100%);transform-origin:50% 0}
    .foot::after{content:'';position:absolute;inset:86% 0 0;background:linear-gradient(90deg,#753929,#e3b381 35%,#fae3aa 48%,#5f3326 71%)}
    .contact{bottom:-.7%;width:16%;height:1.6%;border-radius:50%;background:#33170470;filter:blur(calc(.46 * var(--unit)))}
    .rail{left:6%;right:6%;bottom:21%;height:4%;background:linear-gradient(#000c,#0003),var(--ink)}
    .case{inset:0 0 23%;background:var(--ink);border-radius:calc(1.35 * var(--unit));box-shadow:inset 0 .28cqmin .34cqmin #fff6,inset 0 -.36cqmin .6cqmin #0009,.4cqmin 1.1cqmin 2cqmin #31130326}
    .interior{position:absolute;inset:2.3% 1.3%;background:var(--accent);box-shadow:inset 0 2cqmin 3cqmin #1d0001a8;display:grid;grid-template-rows:1fr 1fr 1fr;gap:2%;padding:2.2% 5% 2.2%}
    .drawer{position:relative;background:var(--accent);box-shadow:inset 0 1px 2px #fff4,inset 0 -.24cqmin .29cqmin #260505aa,0 .3cqmin .45cqmin #300803b0}
    .drawer::after{content:'';position:absolute;left:41%;width:18%;top:44%;height:10%;border-radius:2px;background:linear-gradient(90deg,#855224,#fce59f 36%,#bb8b51 85%,#f8e4ae);box-shadow:0 .47cqmin .26cqmin #3b0f09a6}
    .doors{inset:1.65% 1.14% 24.9%;perspective:calc(240 * var(--unit));transform-style:preserve-3d}
    .door{position:absolute;top:0;bottom:0;width:49.72%;background:var(--ink);overflow:hidden;border-radius:calc(.58 * var(--unit));transform-origin:0 50%;box-shadow:.17cqmin .15cqmin .16cqmin #2e171299}
    .door:last-child{right:0;transform-origin:100% 50%}
    .door img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.89) contrast(1.08);transform-origin:center}
    .door:last-child img{transform:scaleX(-1)}
    .door::before,.door::after{content:'';position:absolute;inset:0;z-index:1;pointer-events:none}
    .door::before{background:linear-gradient(105deg,#fff1,transparent 50%,#3e0c0a23),var(--ink);opacity:.28;mix-blend-mode:multiply}
    .door::after{box-shadow:inset .2cqmin .16cqmin .19cqmin #ffe6bcaa,inset -.22cqmin -.27cqmin .22cqmin #320e0085;background:rgba(31,8,2,var(--shade))}
    .handle{position:absolute;z-index:2;right:2%;top:50%;transform:translateY(-50%);width:14%;aspect-ratio:.5;border-radius:100% 0 0 100%/50% 0 0 50%;background:linear-gradient(130deg,#fff4,transparent 44%,#0006),var(--accent);box-shadow:inset .2cqmin .25cqmin .24cqmin #ffd5b762,inset -.32cqmin -.32cqmin .32cqmin #23040875,.22cqmin .61cqmin .66cqmin #210502af}
    .door:last-child .handle{left:2%;border-radius:0 100% 100% 0/0 50% 50% 0}
    @container(max-aspect-ratio:1){.bureau{width:86cqw;--unit:.86cqw}.room::before{top:calc(50% + 24cqw)}}
  `)
  const room=api.el('div',{class:'room'},root)
  const bureau=api.el('div',{class:'bureau',role:'slider',tabindex:0,'aria-label':'Position of the mirrored grain. Press Enter to open the doors.','aria-valuemin':0,'aria-valuemax':100},room)
  const item=(name,parent=bureau)=>api.el('div',{class:name},parent)
  item('cast');item('shadow')
  for(const x of [10,83]){
    const foot=item('foot')
    foot.style.left=x+'%';foot.style.transform='rotate('+(x<50?9:-9)+'deg)'
    item('contact').style.left=(x<50?3:80)+'%'
  }
  item('rail')
  const cavity=item('interior',item('case'))
  for(let i=0;i<3;i++)item('drawer',cavity)
  const front=item('doors')
  const doors=[-1,1].map(side=>{
    const door=item('door',front)
    const photo=api.el('img',{src:p.images?.[0],alt:'',draggable:false},door)
    item('handle',door)
    return {door,photo,side}
  })
  const clamp=x=>Math.max(0,Math.min(1,x))
  const initial=clamp(Number(p.position)||0)
  let grain=initial,open=0,grab
  function pose(a,b){
    grain=clamp(a);open=clamp(b)
    for(const {door,photo,side} of doors){
      photo.style.objectPosition=grain*100+'% '+grain*100+'%'
      photo.style.transform=(side>0?'scaleX(-1) ':'')+'translateX('+((.5-grain)*12)+'%) scale(1.14)'
      door.style.transform='rotateY('+side*76*open+'deg)'
      door.style.setProperty('--shade',open*(side<0?.12:.42))
    }
    bureau.setAttribute('aria-valuenow',Math.round(grain*100))
    bureau.setAttribute('aria-valuetext',Math.round(grain*100)+' percent along the grain, doors '+(open>.5?'open':'closed'))
  }
  function commit(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(grain*100),position:grain,open:open>.5},bubbles:true,composed:true}))
  }
  function swing(){
    const a=open,b=open>.5?0:1
    api.tween(670,t=>{pose(grain,a+(b-a)*(.5-.5*Math.cos(t*Math.PI)));if(t===1)commit()})
  }
  api.on(bureau,'pointerdown',e=>{
    if(e.button||grab)return
    api.stop()
    const box=bureau.getBoundingClientRect()
    grab={id:e.pointerId,x:e.clientX,dir:e.clientX<box.left+box.width*.5?-1:1,span:box.width*.4,a:grain,b:open,moved:false}
    bureau.setPointerCapture(e.pointerId)
  })
  api.on(bureau,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const d=e.clientX-grab.x
    if(Math.abs(d)>4)grab.moved=true
    if(grab.moved)pose(grab.a+d*grab.dir/grab.span,grab.b*Math.max(0,1-Math.abs(d)*4/grab.span))
  })
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(bureau,name,e=>{
    if(grab?.id!==e.pointerId)return
    const {a,b,moved}=grab
    grab=null
    if(name!=='pointerup')pose(a,b)
    else if(moved)commit()
    else swing()
  })
  api.on(bureau,'keydown',e=>{
    if(['Enter',' '].includes(e.key)){e.preventDefault();swing();return}
    const step=e.shiftKey?.01:.05
    const value={ArrowRight:grain+step,ArrowLeft:grain-step,ArrowUp:grain+step,ArrowDown:grain-step,Home:0,End:1,Escape:initial}[e.key]
    if(value==null)return
    e.preventDefault();api.stop();pose(value,0);commit()
  })
  function seek(t){
    const shift=.5-.5*Math.cos(Math.min(1,t/.58)*Math.PI)
    const lift=Math.sin(Math.PI*clamp((t-.37)/.63))**2
    pose(initial+(.85-initial)*shift,lift)
  }
  pose(initial,0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
