export const meta={
  id:'plate-glass-walk',title:'Plate glass walk',kind:'component',ratio:1.88,
  tags:['editorial','street','perspective','fashion','glass'],
  use:'Stage a photographic series in the windows of a long arcade at dusk.',
  interaction:'Look up and down to move the reflections. Tap a window to walk to it, swipe along the street or use the arrow keys.',
  defaults:{paper:'#1a1b1b',ink:'#dce3e4',accent:'#a5bcbc',images:['@fashion/4','@fashion/0','@fashion/1','@fashion/7','@fashion/6','@fashion/2','@fashion/9'],duration:1420}
}
export function mount(root,p,api){
  api.css(`
    .arcade,.front,.print,.glass,.pavement,.glint,.post,.cornice,.skyline{position:absolute}
    .arcade{inset:0;cursor:grab;user-select:none;touch-action:pan-y;outline-offset:-5px;
      background:linear-gradient(180deg,var(--paper),#0b1012 48%,var(--accent) 53%,var(--paper) 60%,#05070a)}
    .arcade:active{cursor:grabbing}
    .front{transform-origin:50% 50%;background:var(--paper)}
    .print{inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .glass{inset:0;overflow:hidden;background:linear-gradient(100deg,#0205061c,#14292600 49%,#15333718)}
    .glass:after{content:'';position:absolute;inset:0;
      background:linear-gradient(90deg,#0d181b69 0%,#0611160a 10%,#ffffff0d 84%,#0004),
      linear-gradient(119deg,#ffffff06,#fff1 16%,transparent 16.25%,transparent 63%,#efffff09 63.2%,#fff1 92%,#fff0 92.4%);
      box-shadow:inset 0 1.8cqh 3cqh #0005,inset 0 -1.5cqh 2.5cqh #0005}
    .skyline{width:205%;height:115%;bottom:0;left:-52%;opacity:.39;pointer-events:none;mix-blend-mode:screen;
      background:linear-gradient(160deg,var(--accent),#455b5d 48%,#0a1d1e);
      clip-path:polygon(0 0,100% 0,100% 53%,91% 58%,91% 45%,86% 44%,86% 40%,80% 39%,80% 43%,68% 47%,68% 67%,60% 70%,60% 56%,51% 58%,51% 47%,47% 47%,47% 45%,44% 45%,44% 47%,38% 46%,38% 62%,35% 63%,35% 39%,31% 38%,31% 35%,24% 34%,24% 37%,17% 36%,17% 53%,0 58%)}
    .skyline:after{content:'';position:absolute;width:18%;height:100%;left:14%;background:#0005;transform:skewX(-11deg)}
    .glint{inset:0;opacity:.1;transform:skewY(-7deg);background:repeating-linear-gradient(90deg,transparent 0 17%,#030f19 17.4% 18.4%,transparent 18.8% 35%,#d1ffff 35.4% 35.6%,transparent 36% 54%)}
    .cornice{height:85%;bottom:100%;left:-.3%;right:-.3%;background:linear-gradient(to top,#080c0f 0 2%,#4c5153 2.15%,#242427 2.55%,var(--paper) 12%,#373636)}
    .cornice:after{content:'';position:absolute;left:8%;right:8%;bottom:5.7%;height:.18cqh;background:var(--ink);box-shadow:0 0 .4cqh #fff8}
    .pavement{top:100%;left:-.2%;width:100.4%;height:155%;overflow:hidden;background:#0d0e10}
    .pavement img{height:72%;transform:scaleY(-1) scaleX(1.025);opacity:.37;filter:blur(.58cqh)}
    .pavement:before,.pavement:after{content:'';position:absolute;inset:0;z-index:1}
    .pavement:before{background:repeating-linear-gradient(0deg,#afb8bf19 0 .11cqh,transparent .14cqh .51cqh),linear-gradient(120deg,#070e0f31,transparent 65%)}
    .pavement:after{background:linear-gradient(180deg,#13181c 0 .9%,#b1b6b7 1%,#444 1.2%,#191b1d 1.7% 3.2%,#080909 3.35% 4%,#0003 4.4%,transparent 11%,#0e1114 55%)}
    .post{top:-85%;left:-2.5%;width:5%;height:191%;background:linear-gradient(90deg,#080a0b 0 7%,#676c6e 9%,#2c3032 13%,#0f1314 23% 60%,#687174 61%,#454c4e 72%,#15191c 74% 89%,var(--accent) 91%,#3f4240 95%,#000 97%);box-shadow:1cqh 0 1.5cqh #0003}
  `)
  const street=api.el('div',{class:'arcade',tabindex:'0',role:'group','aria-label':'Window gallery. '+meta.interaction},root)
  const n=Math.max(1,p.images.length),mod=i=>((i%n)+n)%n
  let W=1,H=1,pitch=1,pos=0,tilt=0,look=0,down=null,selection=0
  function picture(parent){
    const img=api.el('img',{class:'print',alt:'',crossorigin:'anonymous',draggable:'false'},parent)
    api.on(img,'error',()=>{
      if(img.hasAttribute('crossorigin')){img.removeAttribute('crossorigin');img.src=img.getAttribute('src')}
      else img.style.visibility='hidden'
    })
    api.on(img,'load',()=>{img.style.visibility='visible'})
    return img
  }
  const panes=Array.from({length:13},()=>{
    const panel=api.el('div',{class:'front','aria-hidden':'true'},street)
    const print=picture(panel),glass=api.el('div',{class:'glass'},panel)
    const sky=api.el('div',{class:'skyline'},glass),glint=api.el('div',{class:'glint'},glass)
    api.el('div',{class:'cornice'},panel)
    const floor=api.el('div',{class:'pavement'},panel),reflection=picture(floor)
    api.el('div',{class:'post'},panel)
    return {panel,print,sky,glint,reflection,number:null}
  })
  function render(){
    const anchor=(W<H?.485:.395)*W
    const a=W<H?.415:.658
    street.style.perspectiveOrigin=(anchor+look*W*.035)+'px '+((.54+tilt*.05)*H)+'px'
    const center=Math.round(pos)
    for(let i=center-4;i<=center+8;i++){
      const box=panes[(i%13+13)%13],dx=i-pos,depth=-dx*pitch*Math.sin(a)
      const active=depth<1.38*H&&dx<=(W/H+1.6)*2.6
      box.panel.style.display=active?'block':'none'
      if(!active)continue
      if(box.number!==i){
        box.panel.dataset.place=String(i)
        box.number=i
        const src=p.images[mod(i)]
        for(const img of [box.print,box.reflection]){
          if(src){img.crossOrigin='anonymous';img.src=src}
          else img.style.visibility='hidden'
        }
      }
      const s=box.panel.style
      s.zIndex=String(20+center-i)
      s.left=(anchor-pitch*.5)+'px';s.top=H*.048+'px'
      s.transform='translate3d('+(dx*pitch*Math.cos(a))+'px,0,'+depth+'px) rotateY('+a+'rad)'
      const drift=(11*Math.sin(i*1.78)+dx*6.4+look*7)
      box.sky.style.transform='translate('+drift+'%,'+(5.2*tilt)+'%)'
      box.glint.style.transform='translateX('+(look*6.2+dx*4)+'%) skewY(-7deg)'
      box.panel.style.filter='brightness('+Math.max(.45,1.015-.092*Math.abs(dx))+')'
    }
    const index=mod(center)
    if(index!==selection){
      selection=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1)
    pitch=Math.max(H*.416,Math.min(W*.78,H*.752))
    street.style.perspective=(Math.max(H*1.68,W*.78))+'px'
    for(const {panel} of panes){panel.style.width=(pitch+.55)+'px';panel.style.height=(H*.795)+'px'}
    render()
  })
  function travel(dest){
    const before=pos,fromY=tilt,fromX=look
    api.tween(p.duration*(.55+.24*Math.min(3,Math.abs(dest-before))),t=>{
      const q=t*t*(3-2*t)
      pos=before+q*(dest-before)
      tilt=fromY*(1-q)-.26*Math.sin(q*Math.PI*2);look=fromX*(1-q)
      render()
    })
  }
  api.on(street,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    down={x:e.clientX,y:e.clientY,id:e.pointerId,pos,hit:Number(e.target.closest('[data-place]')?.dataset.place)}
    street.setPointerCapture(e.pointerId)
  })
  api.on(street,'pointermove',e=>{
    if(down?.id===e.pointerId){
      pos=down.pos+(down.x-e.clientX)/(.78*pitch)
    }else if(down||e.pointerType==='touch'||api.reduced)return
    const r=street.getBoundingClientRect()
    look=(e.clientX-r.left)/W-.5;tilt=(e.clientY-r.top)/H-.5;render()
  })
  function end(e){
    if(down?.id!==e.pointerId)return
    const tap=e.type==='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<7
    const target=Math.round(pos)
    const next=tap?(Number.isFinite(down.hit)&&down.hit!==target?down.hit:target+1):target
    down=null;travel(next)
  }
  api.on(street,'pointerup',end);api.on(street,'pointercancel',end)
  api.on(street,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();travel(Math.round(pos)+(e.key==='ArrowLeft'?-1:1))
  })
  function seek(t){pos=t*t*(3-2*t);look=.28*Math.sin(t*Math.PI);tilt=-.32*Math.sin(2*t*Math.PI);render()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
