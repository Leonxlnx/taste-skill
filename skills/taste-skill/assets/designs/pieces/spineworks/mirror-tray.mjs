export const meta = {
  id:'mirror-tray', title:'Mirror tray', kind:'component', ratio:1.55,
  tags:['music','compact disc','liner notes','photography'],
  use:'Explore a compact disc release, from the portrait under the clear lid to the titles inside.',
  interaction:'Click the lid to turn it over. Drag the disc, tap it or use the arrow keys to mark a track on the insert.',
  defaults:{ paper:'#a8a9b3', ink:'#131416', accent:'#e1fd57', font:'Anton, Impact, sans-serif',
    images:['@fashion/4'], title:'OPTIC', artist:'MIRROR UNIT',
    tracks:['Near field','In rotation','Frost glass','Cold socket','Second wind','Halogen'], duration:3150 }
}
export function mount(root,p,api){
  const tracks=(p.tracks?.length?p.tracks:meta.defaults.tracks).slice(0,9)
  const title=String(p.title||'').slice(0,20)
  api.css(`
    .table{position:absolute;inset:0;user-select:none;background:linear-gradient(120deg,#fff3,transparent 58%,#2422341c);touch-action:pan-y}
    .lens,.case{position:absolute;left:50%;top:50%;width:0;height:0;perspective:2900px;transform-style:preserve-3d}
    .case{perspective:none}
    .case *{position:absolute;display:block}
    .case button{padding:0;border:none;appearance:none;background:none;cursor:pointer;text-align:left}
    .case button:focus-visible{outline:4px solid var(--accent);outline-offset:6px}
    .base{left:-36px;top:-219px;width:478px;height:438px;background:#1a1b1f;border-radius:4px;
      box-shadow:inset 0 0 0 2px #ffffff6b,inset 0 0 0 6px #16161a,inset 0 0 0 7px #ffffff5e,1px 5px #535453,1px 6px #1a1a1b,3px 12px 12px #07091455,12px 32px 38px #19142042}
    .well{left:45px;top:10px;width:418px;height:418px;border-radius:50%;background:#111216;box-shadow:0 2px 2px #fff5,inset 0 2px 7px #000}
    .rail{width:35px;inset:2px auto 2px 1px;border-right:2px solid #111;
      background:repeating-linear-gradient(90deg,#141519 0 2px,#535458 2px 3px,#2a2a2e 3px 4px);box-shadow:inset 0 -12px 4px #0009,inset 0 8px 4px #ffffff1a}
    .catch{width:34px;height:9px;left:6px;border-radius:4px;background:linear-gradient(180deg,#eee9,#101216 48%,#ddde 59%,#121216);box-shadow:0 2px #000}
    .base:before,.base:after{content:'';position:absolute;right:9px;height:35px;width:35px;border-radius:50%;background:#111115;box-shadow:inset 0 1px 5px #030306,0 1px #fff6;top:10px}
    .base:after{bottom:10px;top:auto}
    .case .disc{inset:4px;border-radius:50%;overflow:hidden;cursor:grab;color:var(--ink);
      background:repeating-radial-gradient(circle,#fff1 0 .7px,#12131e0a 1.2px 1.7px),conic-gradient(from var(--light),#9c9b9f,#f7f5ea 12deg,#a4e8d9 16deg,#b4cde8 20deg,#c8afc2 24deg,#777784 33deg,#e1e2e4 62deg,#e9e9ee 90deg,#888b93 124deg,#ffecd6 140deg,#c9d6ff 145deg,#c7ffdf 149deg,#f6eed8 151deg,#93969a 178deg,#e9ebee 205deg,#a6a6b0 212deg,#e5eaed 243deg,#b4b1b8 267deg,#c6f7e3 280deg,#ffe6bc 284deg,#f3ced7 287deg,#b6aeda 291deg,#9297a3 305deg,#e7e7ec 332deg,#9c9b9f);
      box-shadow:inset 0 0 0 1px #fff9,inset 0 0 0 3px #61646d,inset 0 0 0 4px #fff,0 2px 5px #000}
    .disc:active{cursor:grabbing}
    .disc *,.lid *{pointer-events:none}
    .disc i{inset:0;font-style:normal}
    .disc b,.face b,.list b{display:block;white-space:nowrap;letter-spacing:-.043em;font-weight:400;line-height:1;text-align:center;overflow:hidden;text-overflow:ellipsis}
    .disc b{left:45px;right:45px;top:48px}
    .disc strong{left:72px;right:72px;bottom:65px;text-align:center;font:700 19px/1 'Archivo',sans-serif;letter-spacing:.035em;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .disc .aperture{inset:136px;border-radius:50%;box-shadow:0 0 0 1px #3338,0 0 0 4px #fff5,0 0 0 6px #ffffff73;
      background:radial-gradient(circle,#101015 0 34%,#28272a 35%,#979697 36%,#2d2c32 37% 44%,#19191e 45% 55%,#c9cacf 56%,#393b42 58% 60%,#cacccf 62% 66%,#e0e0e5 67%);border:1px solid #888}
    .aperture:after{content:'';position:absolute;inset:36px;border-radius:100%;
      background:radial-gradient(circle,#15161b 0 36%,transparent 40%),repeating-conic-gradient(#28292b 0 16deg,#6b6b72 17deg 19deg,#05050a 20deg 30deg);box-shadow:inset 0 2px 6px #000,0 1px 3px #fff5}
    .disc em{left:30px;top:194px;font:700 15px/1.3 'IBM Plex Mono',monospace}
    .disc .marks{right:33px;left:auto;top:178px;width:59px;height:55px}
    .case .lid{left:0;top:-219px;width:442px;height:438px;transform-origin:0 50%;transform-style:preserve-3d}
    .leaf{inset:0;background:#e8eaf09e;backface-visibility:hidden;border-radius:4px;box-shadow:inset 0 0 0 2px #fff9,inset 0 0 0 3px #0009,inset 0 0 0 5px #ffffff97,0 0 0 1px #21222e8c}
    .leaf:after{content:'';position:absolute;inset:1px;border:2px solid #ffffff8a;border-bottom-color:#22263066;
      background:linear-gradient(var(--shine),#fff1,transparent 34%,#fff3 34.2%,#fff1 50%,transparent 58%,transparent 94%,#fff2 94.2%)}
    .recto{transform:translateZ(4px)}
    .verso{transform:rotateY(180deg) translateZ(1px)}
    .face,.list{inset:9px 10px;background:var(--accent);color:var(--ink);box-shadow:0 1px 3px #000a;overflow:hidden}
    .face img{inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%;filter:grayscale(1) contrast(1.13)}
    .face b{left:0;right:0;bottom:21px;color:var(--accent)}
    .face small{top:12px;left:13px;font:800 21px 'Archivo',Arial,sans-serif;background:var(--accent);padding:4px 7px;max-width:92%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .list b{top:19px;left:17px;max-width:73%}
    .marks{width:80px;height:79px;right:22px;top:24px;
      background:repeating-radial-gradient(ellipse at center,currentColor 0 4%,transparent 5% 10%);border-radius:100%;transform:skew(-12deg) scaleX(.85)}
    .songs{inset:127px 23px 24px;display:grid;align-content:stretch;gap:0}
    .songs span{position:relative;display:flex;align-items:center;font:600 var(--size)/1 'Archivo',Arial,sans-serif;letter-spacing:-.045em;border-top:2px solid currentColor;overflow:hidden;white-space:nowrap}
    .songs span:before{content:attr(data-no);width:40px;font:500 14px/1 'IBM Plex Mono',monospace;letter-spacing:0}
    .songs span[data-active]{background:var(--ink);color:var(--accent)}
    .songs span[data-active]:after{content:'';position:absolute;right:10px;width:15px;height:15px;border-radius:50%;background:currentColor}
    .tongue{width:53px;height:14px;border:2px solid #fff9;background:linear-gradient(#fff6,#52576533);border-radius:0 0 8px 8px;box-shadow:0 1px 2px #05051588}
  `)
  const add=(parent,cl)=>api.el('span',{class:cl},parent)
  const table=api.el('div',{class:'table',role:'group','aria-label':p.title+' · '+p.artist},root)
  const lens=add(table,'lens'),body=add(lens,'case'),base=add(body,'base')
  add(base,'rail')
  for(const y of [5,423])add(base,'catch').style.top=y+'px'
  const well=add(base,'well'),disc=api.el('button',{class:'disc',type:'button'},well),printing=api.el('i',{},disc)
  const size=(n,w)=>Math.min(n,w/Math.max(1,title.length*.595))+'px'
  api.el('b',{},printing,title).style.fontSize=size(80,251)
  api.el('strong',{},printing,p.artist)
  api.el('em',{},printing,'STEREO')
  add(printing,'marks')
  add(disc,'aperture')
  const lid=api.el('button',{class:'lid',type:'button','aria-label':'Open or close the jewel case'},body)
  const front=add(lid,'leaf recto'),back=add(lid,'leaf verso'),face=add(front,'face'),list=add(back,'list')
  if(p.images?.length)api.el('img',{src:p.images[0],alt:'',draggable:false},face)
  api.el('small',{},face,p.artist)
  api.el('b',{},face,title).style.fontSize=size(173,393)
  add(list,'marks')
  api.el('b',{},list,title).style.fontSize=size(92,271)
  const songs=add(list,'songs')
  songs.style.setProperty('--size',Math.min(32,194/tracks.length)+'px')
  const rows=tracks.map((name,i)=>api.el('span',{'data-no':String(i+1).padStart(2,'0')},songs,String(name).slice(0,23)))
  for(const side of [front,back])for(const x of [51,331])for(const y of [2,422]){
    const tab=add(side,'tongue')
    Object.assign(tab.style,{left:x+'px',top:y+'px',transform:y===2?'none':'rotate(180deg)'})
  }
  let scale=1,portrait=false,open=1,turn=0,chosen=0,grip
  const bound=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*bound(x))
  function pose(a,k){
    open=bound(a);turn=k
    const angle=open*166, edge=-Math.min(0,Math.cos(angle*Math.PI/180))
    const room=1-.18*Math.sin(angle*Math.PI/180)**2
    lens.style.transform='scale('+(scale*(1.15-.15*edge)*room)+')'
    body.style.transform='rotateZ('+(portrait?87:-7)+'deg) rotateX(11deg) translateX('+(-202+201*edge)+'px)'
    lid.style.transform='translateZ(5px) rotateY('+-angle+'deg)'
    lid.style.setProperty('--shine',(123+open*39)+'deg')
    lid.setAttribute('aria-expanded',String(open>.51))
    disc.inert=open<.56
    printing.style.transform='rotate('+(360*k/tracks.length-(portrait?90:0))+'deg)'
    disc.style.setProperty('--light',(-24+Math.sin(k*1.6)*11)+'deg')
    const n=((Math.round(k)%tracks.length)+tracks.length)%tracks.length
    rows.forEach((row,i)=>row.toggleAttribute('data-active',i===n))
    disc.setAttribute('aria-label','Select track. '+tracks[n])
  }
  function commit(){
    const n=((Math.round(turn)%tracks.length)+tracks.length)%tracks.length
    if(n===chosen)return
    chosen=n
    root.dispatchEvent(new CustomEvent('select',{detail:{index:n},bubbles:true,composed:true}))
  }
  function move(a,k,ms){
    const from=open,start=turn
    api.tween(ms,t=>{
      const v=ease(t)
      pose(from+(a-from)*v,start+(k-start)*v)
      if(t===1)commit()
    })
  }
  api.resize((w,h)=>{
    portrait=h>w*1.1
    scale=portrait?Math.min(w/674,h/1050):Math.min(w/1040,h/682)
    face.style.transform=list.style.transform=portrait?'rotate(-90deg)':'none'
    pose(open,turn)
  })
  api.on(lid,'click',()=>move(open>.5?0:1,Math.round(turn),p.duration*.32))
  api.on(disc,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();disc.setPointerCapture(e.pointerId)
    const b=disc.getBoundingClientRect()
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,cx:b.left+b.width/2,cy:b.top+b.height/2,drag:false}
    grip.angle=Math.atan2(e.clientY-grip.cy,e.clientX-grip.cx)
  })
  api.on(disc,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    if(Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>4)grip.drag=true
    const a=Math.atan2(e.clientY-grip.cy,e.clientX-grip.cx),d=a-grip.angle
    if(grip.drag)pose(1,turn+Math.atan2(Math.sin(d),Math.cos(d))*tracks.length/(2*Math.PI))
    grip.angle=a
  })
  function end(e){
    if(!grip||grip.id!==e.pointerId)return
    const jump=!grip.drag&&e.type==='pointerup'?1:0
    grip=null;move(1,Math.round(turn)+jump,p.duration*.15)
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])api.on(disc,event,end)
  api.on(disc,'click',e=>{if(!e.detail)move(1,Math.round(turn)+1,p.duration*.15)})
  api.on(table,'keydown',e=>{
    if(e.key==='Escape'){lid.focus({preventScroll:true});move(0,Math.round(turn),p.duration*.32);return}
    if(!/^Arrow(Left|Right|Down|Up)$/.test(e.key))return
    e.preventDefault()
    move(1,Math.round(turn)+(/Left|Up/.test(e.key)?-1:1),p.duration*(open>.5?.14:.34))
  })
  function seek(t){pose(ease(t/.52),ease((t-.43)/.57)*Math.min(3,tracks.length-1))}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
