export const meta={
  id:'calla-single',title:'Calla single',kind:'component',ratio:1.55,
  tags:['vinyl','single','record store','die cut'],
  use:'Compare the two cuts on a translucent single in a die-cut photographic sleeve.',
  interaction:'Pull on the record to slide it free. Click the sleeve or press Space on it to turn the release over. Use Left and Right for the record and Up and Down for sides.',
  defaults:{paper:'#cbacc2',ink:'#171416',accent:'#ba192f',font:'Instrument Serif, Georgia, serif',
    tracks:['Calla','Morning Tide'],artist:'Lina Mora',images:['@garden/1','@garden/3'],duration:3630}
}

export function mount(root,p,api){
  const pair=[0,1].map(i=>String(p.tracks?.[i]??meta.defaults.tracks[i]))
  api.css(`
    .counter{position:absolute;inset:0;touch-action:manipulation;user-select:none;background:radial-gradient(ellipse at 29% 15%,#fff3,transparent 71%)}
    .camera,.release{position:absolute;left:50%;top:50%;width:0;height:0;perspective:2200px;transform-style:preserve-3d}
    .release{perspective:none}
    button{position:absolute;display:block;margin:0;padding:0;border:none;background:none;cursor:pointer;appearance:none}
    button:focus-visible{outline:4px solid currentColor;outline-offset:6px}
    .jacket,.lining,.wax,.print,.press,.label,.shadow{position:absolute;display:block}
    .lining,.jacket{width:472px;height:472px;left:-236px;top:-236px}
    .lining{background:linear-gradient(155deg,#494340,var(--ink) 90%);box-shadow:0 4px 4px #1c000259,8px 20px 32px #27101a42;transform:translateZ(-8px)}
    .jacket{transform:translateZ(5px);color:#fdeddd;cursor:pointer;box-shadow:1px 5px 4px #0005,4px 0 7px #0004}
    .jacket:focus-visible{outline-color:var(--ink)}
    .print{inset:0;overflow:hidden;background:var(--ink);
      mask:radial-gradient(circle,#0000 0 76px,#000 77px);box-shadow:inset 0 1px #fff3,inset 0 -2px #12111877}
    .print img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:saturate(.6)}
    .print:before,.print:after{content:'';position:absolute;inset:0;pointer-events:none;z-index:1}
    .print:before{background:linear-gradient(180deg,#0d0a0a9c,transparent 43%,transparent 71%,#0b0707b0),linear-gradient(90deg,#24181877,#fff4 1%,transparent 1.7%,transparent 99%,#fff3)}
    .print:after{background:radial-gradient(circle,#0007 76px,#fffc 77px,transparent 78px),linear-gradient(145deg,#fff1,transparent 49%,#fff1 99%);box-shadow:inset 1px 1px #fff5}
    .print b,.print small,.print em,.label b,.label em,.label small{position:absolute;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-style:normal;text-align:center;z-index:2}
    .print b{left:10px;right:10px;top:-15px;line-height:1.08;letter-spacing:-.043em;font-weight:400}
    .print small{left:24px;bottom:19px;width:352px;letter-spacing:-.045em;font:500 32px/1 'Archivo',Arial,sans-serif;text-align:left}
    .print em{right:22px;bottom:8px;font-size:53px;line-height:1.2}
    .wax{width:452px;height:452px;left:-226px;top:-226px;border-radius:50%;overflow:hidden;cursor:grab;
      background:repeating-radial-gradient(circle,transparent 0 1px,#15020c40 1px 1.6px,#fff2 1.6px 2px,transparent 2.2px 3.3px),
        radial-gradient(circle,#0004 0 26%,transparent 32%,#0f020936 33% 35%,transparent 35.6% 45%,#22101447 45.4% 46%,transparent 46.5% 56%,#22101438 56.4% 57%,transparent 57.4% 66%,#1607145c 67%),
        conic-gradient(from var(--reflection),transparent,#ffb1b62e 34deg,#ffe7e359 37deg,#fff1 49deg,transparent 60deg,#38001e44 108deg,transparent 116deg,#f8bdd652 132deg,transparent 153deg,#2100164d 184deg,transparent 207deg,#fff4 218deg,transparent 234deg,#1d02063d 280deg,transparent 304deg,#ffd2de44 319deg,transparent 337deg),
        color-mix(in srgb,var(--accent) 83%,transparent);
      box-shadow:inset 0 0 0 1px #360213,inset 0 0 0 3px #ffd0ce70,inset 0 0 0 7px #1d001342,inset 0 0 0 8px #fff4,0 3px 1px #5a011c96,3px 10px 24px #4e0a1d52}
    .wax:active{cursor:grabbing}
    .wax *,.jacket *{pointer-events:none}
    .label{width:153px;height:153px;left:149.5px;top:149.5px;border-radius:50%;background:#faf1de;color:var(--ink);
      box-shadow:0 0 0 1px #0006,0 0 0 5px #fff1,0 0 0 6px #0004,0 0 0 10px #0001,0 0 0 12px #fff2}
    .label:before,.label:after{content:'';position:absolute;inset:17px;border-radius:50%;box-shadow:0 1px 1px #fff,inset 0 1px 1px #57452847}
    .label:after{inset:70px;background:var(--paper);box-shadow:inset 0 1px 4px #241a1bf2,0 2px 2px #fff}
    .label b{top:12px;left:15px;right:15px;line-height:1.1;letter-spacing:-.035em;font-weight:400}
    .label small{left:19px;right:19px;bottom:29px;font:700 13px/1.1 'Archivo',sans-serif;letter-spacing:-.022em}
    .label em{top:66px;left:17px;font:600 19px/1 'Archivo',Arial,sans-serif;color:var(--accent)}
    .label i{position:absolute;right:14px;top:67px;width:24px;height:20px;background:repeating-linear-gradient(90deg,var(--accent) 0 3px,transparent 3px 5px);transform:skewX(-19deg)}
    .shadow{width:460px;height:390px;left:-230px;top:-195px;pointer-events:none;background:#22142066;filter:blur(19px);transform:translateZ(-15px)}
  `)
  const add=(parent,cl)=>api.el('span',{class:cl},parent)
  const counter=api.el('div',{class:'counter',role:'group','aria-label':p.artist+' · '+pair.join(' / ')},root)
  const camera=add(counter,'camera'),release=add(camera,'release'),shade=add(release,'shadow')
  add(release,'lining')
  const disc=api.el('button',{class:'wax',type:'button','aria-label':'Slide the record'},release)
  const jacket=api.el('button',{class:'jacket',type:'button'},release)
  const sides=pair.map((text,i)=>{
    const cover=add(jacket,'print'),label=add(disc,'label'),letter=i?'B':'A'
    if(p.images?.length)api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},cover)
    for(const node of [cover,label]){
      api.el('b',{},node,text).style.fontSize=(node===cover?Math.min(155,910/Math.max(1,text.length)):Math.min(40,221/Math.max(1,text.length)))+'px'
      api.el('small',{},node,p.artist)
      api.el('em',{},node,letter)
    }
    api.el('i',{},label)
    return {cover,label}
  })
  let x=.78,side=0,selected=0,scale=1,portrait=false,grip
  const clamp=v=>Math.min(1,Math.max(0,v)),ease=t=>.5-.5*Math.cos(clamp(t)*Math.PI)
  function pose(a,b){
    x=clamp(a);side=clamp(b)
    const shown=Number(side>=.5),bend=Math.sin(side*Math.PI)
    const angle=(side-shown)*180
    camera.style.transform='scale('+(scale*(1.12-.12*x))+')'
    const translate=portrait?'translateY(':'translateX('
    release.style.transform='rotateZ(-8deg) '+translate+(-213*x)+'px) rotateX('+(angle+6*Math.cos(side*Math.PI))+'deg)'
    disc.style.transform=translate+(426*x)+'px) rotate('+(34*x-29)+'deg)'
    disc.style.setProperty('--reflection',(-48+x*19)+'deg')
    disc.setAttribute('aria-expanded',String(x>.56))
    jacket.setAttribute('aria-label','Side '+(shown?'B':'A')+', '+pair[shown]+'. Turn the sleeve over.')
    sides.forEach(({cover,label},i)=>{cover.style.display=label.style.display=i===shown?'block':'none'})
    shade.style.opacity=String(1-.8*bend)
  }
  function commit(){
    const index=Math.round(side)
    if(index===selected)return
    selected=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function move(a,b){
    const from=x,s=side,turn=Math.abs(s-b)>.1
    api.tween(p.duration*(turn?.43:.22),t=>{
      const v=ease(t)
      pose(from+(a-from)*v-(turn?.24*Math.sin(t*Math.PI):0),s+(b-s)*v)
      if(t===1)commit()
    })
  }
  api.resize((w,h)=>{
    portrait=h>w*1.05
    scale=portrait?Math.min(w/694,h/1050):Math.min(w/1040,h/717)
    disc.style.touchAction=portrait?'pan-x':'pan-y'
    pose(x,side)
  })
  api.on(jacket,'click',()=>move(Math.max(.68,x),Number(side<.5)))
  api.on(disc,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();disc.setPointerCapture(e.pointerId)
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,drag:false}
  })
  api.on(disc,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    const dx=e.clientX-grip.x,dy=e.clientY-grip.y
    const d=portrait&&Math.abs(dy)>Math.abs(dx)?dy:dx
    if(Math.abs(d)>4)grip.drag=true
    if(grip.drag)pose(grip.a+d/(230*scale||1),Math.round(side))
  })
  function end(e){
    if(!grip||grip.id!==e.pointerId)return
    const to=grip.drag||e.type!=='pointerup'?(x>.53?1:.21):(x>.53?.21:1)
    grip=null;move(to,Math.round(side))
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(disc,name,end)
  api.on(disc,'click',e=>{if(!e.detail)move(x>.53?.21:1,Math.round(side))})
  api.on(counter,'keydown',e=>{
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
    e.preventDefault()
    if(/Up|Down/.test(e.key))move(x,Number(e.key==='ArrowDown'))
    else move(e.key==='ArrowLeft'?.21:1,Math.round(side))
  })
  function seek(t){pose(.19+.81*ease(t/.45)-.32*Math.sin(ease((t-.45)/.55)*Math.PI),ease((t-.44)/.56))}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
