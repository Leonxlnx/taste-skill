export const meta = {
  "id": "rolltop-portage",
  "title": "Rolltop portage",
  "kind": "component",
  "tags": [
    "commuting",
    "pannier",
    "packing",
    "bicycle"
  ],
  "use": "Show how three everyday objects nest inside the open mouth of a cycle pannier.",
  "interaction": "Select an item to pack it. Select its empty outline to return it to the table.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#edb6ca",
    "ink": "#251b2f",
    "accent": "#304298",
    "font": "Archivo, sans-serif",
    "mark": "CARRY",
    "items": [
      "Laptop",
      "U-lock",
      "Flask"
    ],
    "flask": "#e64e31",
    "lock": "#efdc54",
    "duration": 2850
  }
}

export function mount(root,p,api){
  api.css(`
    svg{width:100%;height:100%;display:block;user-select:none;touch-action:manipulation}
    .item{cursor:pointer;outline:none}
    .item .trace{opacity:0}
    .item[aria-pressed=true] .trace{opacity:.48}
    .item:focus-visible .trace,.item:hover .trace{opacity:1}
    .item:focus-visible .target{stroke:var(--ink);stroke-width:3}
    .item .action{opacity:0}
    .item:hover .action,.item:focus-visible .action,.item[aria-pressed=true] .action{opacity:1}
  `)
  const {svg:s}=api
  const scene=s('svg',{role:'group','aria-label':'Pack the pannier'},root)
  const {paper,ink,accent}=p
  const defs=s('defs',{},scene)
  const g=(a,props={})=>s('g',props,a)
  const path=(a,d,fill,props={})=>s('path',{d,fill,...props},a)
  const line=(a,d,stroke,w=1,props={})=>path(a,d,'none',{stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round',...props})
  const box=(a,x,y,width,height,fill,rx=0,props={})=>s('rect',{x,y,width,height,rx,fill,...props},a)
  const dot=(a,cx,cy,r,fill)=>s('circle',{cx,cy,r,fill},a)
  function sheen(id,rows,axis=0){
    const l=s('linearGradient',{id:'port-'+id,x1:0,x2:1-axis,y1:0,y2:axis},defs)
    rows.forEach(([offset,color,opacity])=>s('stop',{offset,'stop-color':color,'stop-opacity':opacity},l))
    return `url(#port-${id})`
  }
  const shade=sheen('sheen',[[0,ink,.42],[.1,'white',.08],[.26,'white',.29],[.45,'white',.02],[.82,ink,.16],[1,ink,.43]])
  const fold=sheen('fold',[[0,'white',.18],[.2,ink,.05],[.45,ink,.24],[.85,'white',.12],[1,ink,.29]],1)
  const alu=sheen('aluminium',[[0,'#908b9c',1],[.14,'#efe9e7',1],[.78,'#b3afbf',1],[1,'#928c99',1]])
  const rear=g(scene,{'aria-hidden':'true'})
  line(rear,'M593 229L593 148Q594 92 655 92H796Q855 92 855 148V229',ink,24)
  line(rear,'M592 229V149Q594 93 655 93H796Q855 93 855 149V229','#fff',1.8,{opacity:.44,'stroke-dasharray':'4 5'})
  path(rear,'M491 218Q525 179 695 178Q905 177 966 224L914 556H537Z',accent)
  path(rear,'M493 225Q582 177 715 189Q907 185 964 225L938 330H519Z',ink)
  line(rear,'M500 223Q581 179 721 182Q900 182 953 223',paper,3,{opacity:.63})
  for(const x of [541,866]){
    box(rear,x,150,46,87,ink,8)
    box(rear,x+5,154,36,23,'#524956',5)
    line(rear,`M${x+6} 164h34`,'#dad6de',4)
  }
  const objects=[g(scene,{'aria-hidden':'true'}),g(scene,{'aria-hidden':'true'}),g(scene,{'aria-hidden':'true'})]
  const [lap,lock,flask]=objects
  box(lap,-160,-103,321,217,ink,15)
  box(lap,-161,-111,321,218,alu,15)
  box(lap,-160,-113,318,212,'#d7d2d7',14)
  line(lap,'M-151 95h302','#fff',2.4)
  line(lap,'M-95 110H98','#5b5264',5)
  box(lap,-12,-17,24,24,'#aaa4b2',6,{transform:'rotate(45)'})
  dot(lap,0,-6,5,'#dedbe1')
  line(lock,'M-53 72V-37A53 53 0 0 1 53 -37V72',ink,23)
  line(lock,'M-59 70V-35A56 56 0 0 1 53 -35V68','#77697d',3,{opacity:.76})
  box(lock,-78,58,156,46,ink,9)
  box(lock,-73,54,146,46,p.lock,8)
  box(lock,-73,54,146,46,fold,8)
  box(lock,-37,58,74,37,ink,4)
  dot(lock,0,76,11,alu)
  line(lock,'M-4 76h8',ink,3)
  const bottle='M-26 -80V-67Q-27 -59 -38 -49Q-48 -40 -48 -25V91Q-48 109 -34 109H34Q48 109 48 91V-25Q48 -40 38 -49Q27 -59 26 -67V-80Z'
  path(flask,bottle,p.flask)
  path(flask,bottle,shade)
  box(flask,-31,-107,62,31,ink,7)
  for(let x=-25;x<28;x+=5)line(flask,`M${x} -101v18`,'#766676',1.4)
  line(flask,'M-32 -86H-54Q-61 -104 -44 -117Q-25 -128 -14 -107',ink,8)
  for(let y=42;y<=76;y+=10)line(flask,`M-47 ${y}H47`,paper,3,{opacity:.88})
  const front=g(scene,{'aria-hidden':'true'})
  const body='M492 220L530 244Q739 272 918 243L966 224L950 315L944 542L911 616Q734 649 548 615L511 556L507 315Z'
  path(front,body,accent)
  path(front,body,fold,{opacity:.52})
  path(front,'M492 220L573 304L547 412L570 616L528 591L510 535L507 307Z',ink,{opacity:.37})
  path(front,'M966 224L887 304L901 481L879 616L915 605L947 548L950 312Z',ink,{opacity:.47})
  path(front,'M534 246L578 313L829 331L688 288Z','#fff',{opacity:.12})
  path(front,'M629 367L883 330L823 315Z',ink,{opacity:.34})
  path(front,'M550 364L591 421L822 387L598 435Z',ink,{opacity:.17})
  path(front,'M515 531Q729 580 949 528L915 614Q733 653 548 615Z',ink)
  line(front,'M522 540Q725 589 940 537',paper,1.8,{'stroke-dasharray':'4 6',opacity:.67})
  line(front,'M500 228Q680 290 958 234',ink,24)
  line(front,'M504 220Q687 281 951 227',paper,2,{'stroke-dasharray':'5 5',opacity:.7})
  for(const [x,a] of [[568,5],[880,-5]]){
    const strap=g(front,{transform:`translate(${x} 255) rotate(${a})`})
    box(strap,-15,-13,30,205,ink,4)
    for(let i=-11;i<14;i+=5)line(strap,`M${i} -10v198`,'#887d96',1.5,{opacity:.4})
    box(strap,-24,23,48,66,ink,7)
    box(strap,-19,30,38,51,'none',5,{stroke:'#aaa2ab','stroke-width':3})
    line(strap,'M-19 57H19','#aaa2ab',6)
  }
  const logo=String(p.mark||'').trim().slice(0,22)
  if(logo)s('text',{x:726,y:494,'font-size':42,'font-weight':900,'letter-spacing':-1.6,'text-anchor':'middle',textLength:Math.min(187,logo.length*28),lengthAdjust:'spacingAndGlyphs',fill:paper},front,logo)
  path(front,'M696 579L754 579L739 600H681Z',alu)
  const buttons=objects.map((_,i)=>{
    const b=g(scene,{role:'button',tabindex:'0',class:'item','aria-label':p.items?.[i]||meta.defaults.items[i]})
    const [w,h]=[[332,231],[169,225],[140,248]][i]
    box(b,-w/2,-h/2,w,h,'transparent',14,{class:'target'})
    const trace=g(b,{class:'trace',stroke:ink,'stroke-width':2,'stroke-dasharray':'6 6'})
    if(i===0)box(trace,-160,-111,321,218,'none',15)
    if(i===1){
      path(trace,'M-53 72V-37A53 53 0 0 1 53 -37V72','none')
      box(trace,-73,54,146,46,'none',8)
    }
    if(i===2){path(trace,bottle,'none');box(trace,-31,-107,62,31,'none',7)}
    const action=g(b,{class:'action'})
    dot(action,0,0,24,ink)
    line(action,'M-11 0h22M0 -11v22',paper,3)
    api.on(b,'click',()=>toggle(i))
    api.on(b,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)toggle(i)}})
    return b
  })
  let now=[0,0,0],target=[0,0,0],small=false
  const ease=t=>.5-.5*Math.cos(t*Math.PI)
  function pose(levels){
    now=levels
    const origins=small?[[164,155,-7,.82],[390,155,8,.83],[539,151,-7,.87]]:[[219,166,-7,1],[128,450,9,1],[340,456,-10,1]]
    const inside=[[721,240,2,1],[594,280,-6,.92],[852,264,7,1]]
    const dx=small?-420:0,dy=small?270:0
    for(const panel of [front,rear])panel.setAttribute('transform',`translate(${dx} ${dy})`)
    objects.forEach((item,i)=>{
      const [x,y,a,z]=origins[i],[u,v,b,size]=inside[i]
      const f=levels[i],lift=Math.sin(Math.PI*f)
      const xx=x+(u+dx-x)*Math.min(1,f*1.35)
      const yy=y+(v+dy-y)*f-lift*(small?49:i?222:85)
      item.setAttribute('transform',`translate(${xx} ${yy}) rotate(${a+(b-a)*f+lift*6}) scale(${z+(size-z)*f})`)
      buttons[i].setAttribute('transform',`translate(${x} ${y}) rotate(${a}) scale(${z})`)
      buttons[i].setAttribute('aria-pressed',String(f>.5))
    })
  }
  function toggle(index){
    const start=now.slice()
    target[index]=1-target[index]
    const end=target.slice()
    api.tween(730,t=>pose(start.map((a,i)=>a+(end[i]-a)*ease(t))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index,packed:!!end[index]},bubbles:true,composed:true}))
  }
  function seek(t){
    const levels=objects.map((_,i)=>ease(Math.max(0,Math.min(1,(t-i*.30)/.4))))
    target=levels.map(Math.round)
    pose(levels)
  }
  api.resize((w,h)=>{
    small=w/Math.max(1,h)<1.07
    scene.setAttribute('viewBox',small?'0 0 613 942':'0 0 1018 656')
    pose(now)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
