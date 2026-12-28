export const meta = {
  "id": "slipstream-pace",
  "title": "Slipstream pace",
  "kind": "component",
  "tags": [
    "cyclist",
    "posture",
    "airflow",
    "road"
  ],
  "use": "Illustrate the change in torso angle and hand position from the brake hoods to the drops.",
  "interaction": "Press the rider or use Space to switch between the two positions.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#a8d7f0",
    "ink": "#15232e",
    "accent": "#fa3627",
    "font": "Archivo, sans-serif",
    "actions": [
      "Take the drops",
      "On the hoods"
    ],
    "upright": 40,
    "tucked": 19,
    "duration": 1900
  }
}

export function mount(root,p,api){
  api.css(`
    .rider{display:block;position:absolute;inset:0;cursor:pointer;background:transparent;padding:0;border:0;text-align:left;overflow:hidden}
    .rider:focus-visible{outline-offset:-4px}
    .cyclist{width:100%;height:100%;display:block}
    .position{position:absolute;left:5.2%;top:44%;transform:translateY(-50%);width:29%;font-weight:630;line-height:1}
    .position strong{font-size:min(13cqw,26cqh);letter-spacing:-.095em;font-weight:710;font-variant-numeric:tabular-nums}
    .position span{display:flex;align-items:center;margin-top:1.3cqh;gap:.45em;font-size:min(2.4cqw,4.9cqh);letter-spacing:-.045em;line-height:1.1}
    .position i{font-style:normal;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .position svg{width:1.08em;height:1.08em;flex-shrink:0}
    .rider[aria-pressed=true] .position svg{transform:rotate(-90deg)}
    @container (aspect-ratio < 1.15){
      .position{top:15%;left:7%;width:60%}
      .position strong{font-size:min(20cqw,17cqh)}
      .position span{font-size:min(4.6cqw,4.7cqh)}
      .cyclist{height:81%;position:absolute;bottom:0}
    }
  `)
  const {svg:s}=api
  const {paper,ink,accent}=p
  const shirt='#fbefda',dark='#0b1520'
  const scene=api.el('button',{class:'rider',type:'button'},root)
  const art=s('svg',{class:'cyclist','aria-hidden':'true',preserveAspectRatio:'xMidYMin slice'},scene)
  const path=(a,d,fill,props={})=>s('path',{d,fill,...props},a)
  const line=(a,d,stroke,w=1,props={})=>path(a,d,'none',{stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...props})
  const group=(a,props={})=>s('g',props,a)
  const badge=api.el('span',{class:'position','aria-hidden':true},scene)
  const degrees=api.el('strong',{},badge)
  const message=api.el('span',{},badge)
  line(s('svg',{viewBox:'0 0 20 20'},message),'M3 3L17 17 M4 17H17V4','currentColor',2)
  const label=api.el('i',{},message)
  const gradient=s('linearGradient',{id:'pace-wind',x1:0,x2:1},s('defs',{},art))
  for(const [offset,o] of [[0,0],[.27,.1],[.55,.91],[1,.59]])s('stop',{offset,'stop-color':shirt,'stop-opacity':o},gradient)
  const stream=Array.from({length:28},(_,i)=>line(art,'','url(#pace-wind)',i%7===1?4.7:1.5,{opacity:i%4===0?.85:.75}))
  const streaks=Array.from({length:11},(_,i)=>line(art,'',shirt,i%2?2:4.2,{opacity:.78}))
  for(const x of [251,1081]){
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      line(art,`M${x} 770 l${216*Math.cos(a)} ${216*Math.sin(a)}`,ink,1.3)
    }
    for(const [r,w,col] of [[238,25,ink],[223,4,shirt],[205,29,ink],[195,2,shirt]])s('circle',{cx:x,cy:770,r,fill:'none',stroke:col,'stroke-width':w},art)
  }
  path(art,'M246 770 L488 546 L500 552 L264 778Z',ink)
  line(art,'M581 833L475 440',ink,25)
  line(art,'M489 504 L903 492',ink,20)
  line(art,'M498 502L897 490',shirt,2)
  line(art,'M585 826L918 541',ink,40)
  line(art,'M896 460L918 546L1080 770',ink,29)
  path(art,'M393 434Q407 418 437 430L544 435Q564 434 564 444Q506 439 466 453Q405 463 393 434Z',dark)
  line(art,'M895 464L883 425H939C977 425 989 462 979 490Q971 512 919 514',ink,19)
  line(art,'M909 425H939C977 425 989 462 979 490Q971 512 919 514',shirt,15,{'stroke-dasharray':'1 8',opacity:.67})
  path(art,'M926 421Q944 407 954 383L976 389L967 442H946Z',ink)
  line(art,'M966 404L984 426L991 466',ink,5)
  path(art,'M398 383Q398 441 446 472L542 630L612 664L566 463L476 381Z',dark)
  path(art,'M483 365C558 384 652 427 705 485Q739 511 705 565L652 739L565 729L622 537C551 514 436 472 395 428Z',ink)
  path(art,'M571 398Q660 437 699 480L666 477L624 519L590 501Z',dark)
  path(art,'M622 532L643 535Q662 547 646 591L595 731L557 726Z',dark)
  line(art,'M640 426Q613 454 590 500',shirt,5)
  line(art,'M646 432Q619 463 597 505',shirt,1.8)
  const farArm=line(art,'',dark,40)
  const jersey=group(art)
  path(jersey,'M-49 -7C-19 -66 122 -87 214 -86Q315 -93 378 -54L361 26Q302 84 219 68Q145 43 76 63L-24 34Z',accent)
  path(jersey,'M64 -56Q219 -94 299 -76Q155 -72 103 -42Z',shirt,{opacity:.8})
  path(jersey,'M20 5C94 20 106 48 190 44Q279 44 338 1Q294 90 208 68Q116 43 51 71Z',ink,{opacity:.41})
  path(jersey,'M19 -44L118 -58L132 21L42 34Z',accent)
  line(jersey,'M18 -41L115 -55M34 12L128 -3L117 -52',ink,2.4,{opacity:.69})
  path(jersey,'M-54 -22Q-29 -70 71 -62L102 67Q46 83 16 79Q-88 65 -54 -22Z',ink)
  line(jersey,'M76 -52L97 46',dark,5)
  const head=group(art)
  path(head,'M-88 -10L-27 -25L24 36L-37 99L-98 59Z',ink)
  path(head,'M-61 -20Q-11 -86 44 -42L71 -3L68 16L80 34L61 38L58 53L40 72L7 58L-48 21Z',ink)
  path(head,'M-40 5L-6 28L24 63L7 58L-13 37Z',shirt)
  path(head,'M-75 1Q-33 -23 20 -13L87 -18L75 4L54 21L11 7L-25 16Z',accent)
  path(head,'M10 -7L80 -15L69 -5L46 0Z',shirt)
  path(head,'M-119 -4Q-105 -60 -48 -76Q20 -101 71 -51L90 -27Q62 -11 14 -13L-39 6L-95 16Z',shirt)
  path(head,'M-112 -5Q-67 -50 59 -51Q-29 -39 -57 -10L-86 10Z',ink)
  path(head,'M-81 -45Q-19 -90 46 -61Q-25 -65 -81 -45Z',ink)
  path(head,'M-40 -5Q-13 -32 59 -40L30 -22L7 -22Z',ink)
  const arm=line(art,'',ink,50)
  const glint=line(art,'',shirt,3)
  const sleeve=group(art)
  path(sleeve,'M-16 -46Q-52 -34 -44 20L-35 111L36 111L46 4Q45 -33 15 -44Z',accent)
  path(sleeve,'M-33 -31C-22 60 -34 59 14 111L-38 111Q-52 28 -33 -31Z',ink,{opacity:.32})
  line(sleeve,'M-36 98H36',shirt,6)
  line(sleeve,'M-36 108H36',shirt,2)
  const glove=group(art)
  path(glove,'M-22 -15Q-11 -46 15 -21L42 2L38 19L10 27L-18 17Z',ink)
  line(glove,'M18 -13L33 2M14 -8L29 8',shirt,2)
  let current=0
  const high=Math.min(43,Math.max(28,Number(p.upright)||40))
  const low=Math.min(high-5,Math.max(12,Number(p.tucked)||19))
  const transform=(a,x,y,r=0)=>a.setAttribute('transform',`translate(${x} ${y}) rotate(${r})`)
  function render(t){
    current=t
    const angle=high+(low-high)*t
    const rad=angle*Math.PI/180
    const sx=450+344*Math.cos(rad),sy=380-344*Math.sin(rad)
    const hx=sx+82+t*13,hy=sy-66+23*t
    transform(jersey,450,380,-angle)
    transform(head,hx,hy,-4+8*t)
    const wx=931+8*t+36*Math.sin(Math.PI*t),wy=413+89*t
    const dx=wx-sx,dy=wy-sy
    const length=Math.hypot(dx,dy)
    const bend=Math.sqrt(Math.max(0,187**2-length**2/4))
    const ex=(sx+wx)/2-dy/length*bend,ey=(sy+wy)/2+dx/length*bend
    arm.setAttribute('d',`M${sx} ${sy}L${ex} ${ey}L${wx} ${wy}`)
    farArm.setAttribute('d',`M${sx+37} ${sy}L${ex+47} ${ey-36}L${wx+7} ${wy-17}`)
    glint.setAttribute('d',`M${ex+4} ${ey+18}Q${ex+25} ${ey+18} ${wx-21} ${wy+16}`)
    transform(sleeve,sx,sy,Math.atan2(ey-sy,ex-sx)*180/Math.PI-90)
    transform(glove,wx,wy,22*t)
    // Illustrative streamlines track the changing envelope of the helmet and shoulders.
    stream.forEach((v,i)=>{
      const u=i/27
      const y=-18+u*591
      const crown=hy-78-(1-u)*110
      v.setAttribute('d',`M-260 ${y+34} C${hx-627} ${y+35} ${hx-274} ${crown+(y-crown)*.065} ${hx-80} ${crown} S${hx+137} ${y} 1330 ${y}`)
    })
    streaks.forEach((streak,i)=>{
      const right=1049+((i*71+t*219)%196),y=78+41*i
      streak.setAttribute('d',`M${right} ${y}h${i%2?41:93}`)
    })
    degrees.textContent=`${Math.round(angle)}°`
    const state=t>.5?1:0
    const action=p.actions?.[state]||meta.defaults.actions[state]
    label.textContent=action
    scene.setAttribute('aria-pressed',String(state===1))
    scene.setAttribute('aria-label',`${action} · Torso angle ${Math.round(angle)} degrees`)
  }
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function seek(t){render(ease(t))}
  api.on(scene,'click',()=>{
    const from=current,index=current>.5?0:1
    api.tween(1070,t=>render(from+(index-from)*ease(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  })
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    if(ratio<1.15)art.setAttribute('viewBox','288 -12 772 822')
    else art.setAttribute('viewBox',`0 -12 1150 ${Math.max(531,1150/ratio)}`)
  })
  render(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
