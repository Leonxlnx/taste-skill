export const meta={
  id:'vico-porta',title:'Pack the Porta',brand:'Vico Cycles',role:'ending',kind:'layout',
  parts:['rolltop-portage'],tags:['pannier','commute','packing'],
  use:'Try a laptop, U-lock and flask in the Porta rolltop. The webbing buckle closes as the last object goes in.',
  interaction:'Tap any object to pack it and its outline to unpack it. Pack all three at once or empty the bag.',
  ratio:1.58,
  defaults:{brandName:'Vico Cycles',paper:'#ffdf4a',ink:'#161927',accent:'#2648cd',font:'Archivo, Arial, sans-serif',
    flask:'#ee4a36',lock:'#9ae2ce',duration:2700}
}

function webbing(api,parent,p){
  const {svg:s}=api
  const strap=s('svg',{class:'webbing',viewBox:'0 0 930 188',preserveAspectRatio:'none','aria-hidden':'true'},parent)
  const defs=s('defs',{},strap)
  const fabric=s('pattern',{id:'vc-fibre',width:8,height:16,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M-2 0L3 8L-2 16M6 0L11 8L6 16',fill:'none',stroke:'#fff','stroke-width':2,opacity:.08},fabric)
  const box=(a,x,y,width,height,fill,rx=0)=>s('rect',{x,y,width,height,fill,rx},a)
  const path=(a,d,fill)=>s('path',{d,fill,'fill-rule':'evenodd'},a)
  const seam=(a,d,stroke,width,dash)=>s('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-dasharray':dash},a)
  for(const [x,width] of [[-2,709],[832,110]]){
    box(strap,x,18,width,152,p.ink)
    box(strap,x,18,width,152,'url(#vc-fibre)')
    for(const y of [26,162])seam(strap,'M'+x+' '+y+'h'+width,'#cfd2de',1.8,'6 4').setAttribute('opacity',.56)
  }
  // Square counters echo the ladder lock. PORTA runs along the woven edge.
  const word=s('g',{transform:'translate(72 41) skewX(-9)'},strap)
  path(word,'M0 0H65Q108 0 108 38Q108 78 65 78H38V106H0Z M38 26V52H57Q71 52 71 39Q71 26 57 26Z',p.paper)
  path(word,'M171 -2Q231 -2 231 53T171 108T111 53T171 -2Z M171 26Q150 26 150 53T171 80T192 53T171 26Z',p.paper)
  path(word,'M239 0H306Q347 0 347 36Q347 59 326 68L353 106H311L289 73H277V106H239Z M277 26V49H298Q310 49 310 37T298 26Z',p.paper)
  path(word,'M352 0H457V29H424V106H386V29H352Z',p.paper)
  path(word,'M434 106L478 0H524L568 106H527L522 90H478L472 106Z M488 64H512L500 31Z',p.paper)
  const clasp=s('g',{},strap)
  const black='#0d1018',steel='#454856'
  box(clasp,666,6,43,176,black,12)
  box(clasp,681,14,9,160,steel,4)
  box(clasp,699,16,19,156,black,5)
  path(clasp,'M708 23H779L796 36L774 52L717 44V144L774 136L796 152L779 165H708Z',black)
  box(clasp,707,79,91,30,black,7)
  seam(clasp,'M716 28H771L781 35M716 160H771L781 152M713 83H788','#525462',3)
  const latch=s('g',{},strap)
  box(latch,822,7,43,174,black,11)
  box(latch,841,16,8,157,steel,3)
  path(latch,'M733 6H824Q837 6 837 19V169Q837 182 824 182H733V166H786Q798 166 798 153V141Q798 129 786 129H733V59H786Q798 59 798 47V35Q798 22 786 22H733Z',black)
  path(latch,'M737 11H821Q831 11 831 21V166Q831 177 821 177H737V169H788Q803 169 803 154V141Q803 125 788 125H737V63H788Q803 63 803 47V35Q803 18 788 18H737Z','#272a36')
  seam(latch,'M741 66H786Q806 66 806 46 M829 21V163 M742 14H821','#555766',2)
  for(let i=0;i<4;i++)path(latch,'M'+(754+i*13)+' 109l13 -30h6l-13 30Z',steel)
  return amount=>latch.setAttribute('transform','translate('+(24-36*amount)+' 0)')
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const mark=brandName===meta.brand?'VICO':brandName.toUpperCase()
  api.css(`
    .test{position:absolute;inset:0}
    .webbing{display:block;position:absolute;left:2.5%;top:100%;width:100cqh;height:min(22cqh,17cqw);transform-origin:0 0;transform:rotate(-90deg)}
    .table{position:absolute;left:21.5%;right:2%;top:2.4%;bottom:20%}
    .caption{position:absolute;bottom:5.7%;left:25%;right:6%;display:flex;justify-content:space-between;align-items:center;gap:2cqw}
    h2,p{margin:0}
    h2{font-size:min(4.5cqw,7.15cqh);font-weight:750;line-height:1;letter-spacing:-.069em}
    p{margin-top:1.5cqh;font-size:min(1.7cqw,2.77cqh);font-weight:510;line-height:1.18;letter-spacing:-.023em;max-width:45cqw;text-wrap:balance}
    button{display:flex;align-items:center;gap:.45em;flex:none;padding:.25em 0;min-height:44px;background:none;border:0;border-bottom:.091em solid currentColor;
      font-size:min(2.42cqw,4cqh);font-weight:670;letter-spacing:-.045em;cursor:pointer}
    button svg{height:1.16em;width:1em}
    button.unpack svg{transform:rotate(180deg)}
    button:hover{color:var(--accent)}
    @container (aspect-ratio < 1.18){
      .webbing{left:0;top:3%;width:100cqw;height:min(20.3cqw,16cqh);transform:none}
      .table{left:0;right:0;top:min(21cqh,calc(4.5cqh + 20cqw));bottom:21.5%}
      .caption{left:6.5%;right:6.5%;bottom:5.7%;align-items:flex-start}
      h2{font-size:min(6.6cqw,6cqh)}
      p{font-size:clamp(13px,min(4.16cqw,3cqh),30px);max-width:54cqw;min-height:2.36em;margin-top:1.35cqh}
      button{font-size:min(4.75cqw,4.2cqh);min-height:0;padding:.24em 0 .37em;gap:.3em}
    }
    @container (aspect-ratio < .64){
      .webbing{height:23.5cqw;top:3.6%}
      .table{top:calc(6cqh + 23.5cqw);bottom:20%}
      .caption{bottom:5.4%}
    }
    @container (height < 390px) and (aspect-ratio >= 1.18){
      button{min-height:0}
    }
  `)
  const stage=api.el('section',{class:'test','aria-label':(brandName===meta.brand?'Vico':brandName)+' Porta rolltop pannier'},root)
  const fasten=webbing(api,stage,p)
  const host=api.el('div',{class:'table'},stage)
  const bag=api.part('rolltop-portage',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,mark,flask:p.flask,lock:p.lock})
  const caption=api.el('div',{class:'caption'},stage)
  const copy=api.el('div',{},caption)
  api.el('h2',{},copy,'Pack the pannier')
  const note=api.el('p',{'aria-live':'polite'},copy)
  const action=api.el('button',{type:'button'},caption)
  const label=api.el('span',{},action)
  const arrow=api.svg('svg',{viewBox:'0 0 28 32','aria-hidden':'true'},action)
  api.svg('path',{d:'M14 2V26M3 16L14 27L25 16',fill:'none',stroke:'currentColor','stroke-width':3},arrow)
  let packed=[false,false,false],amount=0,locked=0,last=-1,linear=true
  function report(){
    const n=packed.filter(Boolean).length
    if(n===last)return
    last=n
    note.textContent=['Tap an item to put it inside.','One in. Tap its outline to take it out.','Two in. Tap an outline to take one out.','Laptop, U-lock and flask all fit.'][n]
    label.textContent=n?'Empty bag':'Pack all'
    action.classList.toggle('unpack',n>0)
  }
  function latch(f){locked=f;fasten(f)}
  function seek(t){
    amount=t;linear=true
    bag.seek(t)
    packed=[.2,.5,.8].map(x=>t>=x)
    report()
    const f=Math.min(1,Math.max(0,(t-.82)/.18))
    latch(f*f*(3-2*f))
  }
  api.on(host,'select',e=>{
    if(!Number.isInteger(e.detail?.index))return
    api.stop()
    packed[e.detail.index]=!!e.detail.packed
    linear=false
    report()
    const start=locked,goal=last===3?1:0
    if(goal!==start)api.tween(goal?680:240,t=>{
      const v=goal?Math.max(0,3*t-2):t
      latch(start+(goal-start)*v*v*(3-2*v))
    })
  })
  api.on(action,'click',()=>{
    const goal=last?0:1
    if(linear||last===3||last===0){
      const start=linear?amount:last===3?1:0
      api.tween(1900*Math.abs(goal-start),t=>seek(start+(goal-start)*t))
    }else{
      // Mixed manual selections need a direct reset to keep unpacked objects on the table.
      api.stop();seek(0)
    }
    root.dispatchEvent(new CustomEvent('select',{detail:{index:goal,packed:!!goal},bubbles:true,composed:true}))
  })
  report();latch(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
