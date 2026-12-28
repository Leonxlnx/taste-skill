export const meta={
  id:'cue-shutter',title:'Cue shutter',kind:'component',ratio:1.9,
  tags:['subtitle editing','timing','photography','in and out'],
  use:'Trim a subtitle against a sequence of stills. The colour interval marks its time on screen.',
  interaction:'Pull either bracket or use its arrow keys. Drag across the print to scrub. Space plays the whole sequence and Escape restores the original timing.',
  defaults:{paper:'#eef4dd',ink:'#152727',accent:'#bf3925',font:'"DM Sans",Arial,sans-serif',
    images:['@people/6','@people/8','@people/3'],text:'They compare their watches.',
    start:950,end:4750,duration:5600}
}

export function mount(root,p,api){
  api.css(`
    .table{position:absolute;inset:18% 6.5%;font-size:clamp(11px,min(2.6cqw,5.4cqh),56px);
      touch-action:pan-y;user-select:none;isolation:isolate;line-height:1;font-weight:600;letter-spacing:-.043em}
    .table:focus-visible{outline-offset:5px}
    .contact,.print,.guide{position:absolute;inset:0}
    .contact{cursor:ew-resize}
    .contact:focus-visible{outline-offset:5px;outline-color:var(--ink)}
    .print{display:flex;overflow:hidden;gap:.22cqw;background:var(--paper);pointer-events:none}
    .print img{min-width:0;width:0;flex:1;object-fit:cover;object-position:50% 46%;height:100%}
    .print img:nth-child(2){flex:1.72}
    .print:first-child{filter:grayscale(1);opacity:.43;mix-blend-mode:multiply}
    .print:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 55%,#050704a6)}
    .gate{position:absolute;top:-1%;bottom:-1%;width:clamp(34px,4cqw,65px);margin-left:0;cursor:ew-resize;
      color:var(--accent);touch-action:pan-y;transform:translateX(-50%);z-index:2}
    .gate:focus-visible{z-index:5;outline-offset:0}
    .gate:before,.gate:after{content:'';position:absolute;left:50%;width:12.5%;height:100%;top:0;
      transform:translateX(-50%);background:currentColor}
    .gate:after{width:50%;height:21%;top:39.5%;border-radius:.08em;
      background:linear-gradient(90deg,currentColor 34%,var(--paper) 34% 44%,currentColor 44% 56%,var(--paper) 56% 66%,currentColor 66%)}
    .gate i{position:absolute;left:50%;width:72%;height:100%;
      border-block:clamp(3px,.5cqw,8px) solid currentColor}
    .gate.end i{left:auto;right:50%}
    .gate strong{position:absolute;white-space:nowrap;line-height:1.07;font-weight:inherit;
      font-variant-numeric:tabular-nums;left:50%;bottom:105%}
    .gate.end strong{bottom:auto;top:105%}
    .needle{position:absolute;inset:0 auto 0 0;width:max(2px,.21cqw);background:#fffcef;
      box-shadow:0 0 .25em #0007;pointer-events:none;transform:translateX(-50%)}
    .needle:before{content:'';position:absolute;left:50%;top:0;transform:translateX(-50%);
      width:.8em;height:.56em;background:inherit;clip-path:polygon(0 0,100% 0,50% 100%)}
    .caption{position:absolute;inset:47% 4% 5%;display:flex;align-items:flex-end;justify-content:center;text-align:center;
      pointer-events:none;color:#fff;line-height:1.19;letter-spacing:-.015em;font-weight:600;
      overflow-wrap:anywhere;text-wrap:balance;white-space:pre-line;text-shadow:0 .06em .16em #000}
    .caption span{background:#070809d9;padding:.08em .34em .13em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
    @container(max-aspect-ratio:11/10){
      .table{inset:15% 7%;font-size:clamp(11px,min(5.1cqw,5.7cqh),40px)}
      .gate{width:36px}
      .print{gap:.47cqw}
      .print img:nth-child(2){flex:2.8}
      .caption{inset:38% 5% 7%}
    }
  `)
  const span=Math.min(3600000,Math.max(300,Math.round(Number(p.duration)||5600)))
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
  const step=Math.min(50,Math.round(span/60)),gap=Math.max(step,Math.round(span*.12))
  const snap=n=>clamp(Math.round(n/step)*step,0,span)
  const left=clamp(snap(+p.start||0),0,span-gap)
  const right=clamp(snap(+p.end||span),left+gap,span)
  let start=left,end=right,now=Math.round((left+right)*.5),drag=null
  const table=api.el('div',{class:'table'},root)
  const slider=(kind,label)=>api.el('div',{class:kind,role:'slider',tabindex:0,
    'aria-label':label,'aria-orientation':'horizontal'},table)
  const contact=slider('contact','Preview time. Press Space to play.')
  const pictures=(p.images||[]).filter(Boolean).slice(0,5)
  function print(){
    const row=api.el('div',{class:'print','aria-hidden':'true'},contact)
    for(const src of pictures)api.el('img',{src,alt:'',draggable:'false'},row)
    return row
  }
  print()
  const color=print()
  const needle=api.el('div',{class:'needle'},contact)
  const caption=api.el('div',{class:'caption'},contact)
  api.el('span',{},caption,String(p.text??''))
  const handles=[slider('gate start','Subtitle in point'),slider('gate end','Subtitle out point')]
  const stamps=handles.map(g=>{
    api.el('i',{'aria-hidden':'true'},g)
    return api.el('strong',{},g)
  })
  const at=t=>100*t/span+'%'
  const seconds=t=>(t/1000).toFixed(2)+' s'
  function value(node,min,max,t){
    node.setAttribute('aria-valuemin',min)
    node.setAttribute('aria-valuemax',max)
    node.setAttribute('aria-valuenow',t)
    node.setAttribute('aria-valuetext',seconds(t))
  }
  function show(t){
    now=clamp(Math.round(t),0,span)
    needle.style.left=at(now)
    caption.style.visibility=now>=start&&now<end?'visible':'hidden'
    value(contact,0,span,now)
  }
  function draw(){
    color.style.clipPath='inset(0 '+at(span-end)+' 0 '+at(start)+')'
    value(handles[0],0,end-gap,start)
    value(handles[1],start+gap,span,end)
    handles.forEach((g,i)=>{
      const x=i?end:start
      g.style.left=at(x)
      stamps[i].textContent=(i?'Out ':'In ')+seconds(x)
      const w=stamps[i].offsetWidth,space=table.clientWidth
      const origin=space*x/span
      const shift=clamp(i?-w:0,-origin,space-origin-w)
      stamps[i].style.transform='translateX('+shift+'px)'
    })
    show(now)
  }
  function size(){
    const w=caption.clientWidth,h=caption.clientHeight
    if(!w||!h)return
    let lo=1,hi=Math.min(w*.069,table.clientHeight*.106)
    for(let i=0;i<9;i++){
      const em=(lo+hi)*.5
      caption.style.fontSize=em+'px'
      const text=caption.firstChild
      if(text.offsetHeight>h||text.scrollWidth>w)hi=em
      else lo=em
    }
    caption.style.fontSize=lo+'px'
  }
  function edit(index,t){
    api.stop()
    if(index===2){show(t);return}
    const prev=[start,end]
    if(index===0)start=clamp(t,0,end-gap)
    else end=clamp(t,start+gap,span)
    now=index?end-1:start
    draw()
    if(prev[0]!==start||prev[1]!==end)report()
  }
  function report(){
    root.dispatchEvent(new CustomEvent('cuechange',{bubbles:true,composed:true,detail:{start,end}}))
  }
  function seek(t){show(span*t)}
  function play(){api.tween(span,seek)}
  ;[...handles,contact].forEach((node,i)=>{
    function move(e){
      const box=table.getBoundingClientRect()
      if(!box.width)return
      const t=span*(e.clientX-box.left)/box.width-drag.offset
      edit(i,t<=0?0:t>=span?span:snap(t))
    }
    api.on(node,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return
      api.stop()
      const box=table.getBoundingClientRect()
      const offset=i===2?0:span*(e.clientX-box.left)/Math.max(1,box.width)-(i?end:start)
      drag={id:e.pointerId,offset}
      node.setPointerCapture(e.pointerId)
      move(e)
    })
    api.on(node,'pointermove',e=>{if(drag?.id===e.pointerId)move(e)})
    api.on(node,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
    api.on(node,'keydown',e=>{
      if(e.key===' '){e.preventDefault();play();return}
      if(e.key==='Escape'){
        e.preventDefault();api.stop()
        start=left;end=right;now=Math.round((start+end)/2);draw();report();return
      }
      const n=[start,end,now][i],d=step*(e.shiftKey?10:1)
      const v={ArrowRight:n+d,ArrowUp:n+d,ArrowLeft:n-d,ArrowDown:n-d,Home:0,End:span}[e.key]
      if(typeof v!=='number')return
      e.preventDefault()
      edit(i,clamp(v,0,span))
    })
  })
  api.resize(()=>{draw();size()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted){draw();size()}})
  return {seek,play,destroy(){drag=null;api.stop()}}
}
