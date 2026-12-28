export const meta={
  id:'one-room-wall',title:'A wall to work with',brand:'One Room',role:'ending',kind:'layout',ratio:1.55,
  tags:['shelving','planning','drawing','interiors'],parts:['outrigger-shelf'],
  use:'Find the longest sliding shelf that can travel fully on a measured wall. Save a dimensioned A4 plan of all three positions.',
  interaction:'Edit the underlined wall width in centimetres. Pull the shelves to try their travel, then save a local scale drawing.',
  defaults:{
    brandName:'One Room',paper:'#d0dfd6',ink:'#16352f',accent:'#aa432a',font:'Archivo, sans-serif',
    lead:'I have',tail:'of wall.',product:'Reach',width:204,lengths:[102,136,170],
    fit:'The {size} cm {product} shelf slides {shift} cm either way, leaving {end} cm at the nearest wall.',
    tight:'The {size} cm {product} shelf needs {need} cm for full travel. This wall is {short} cm too short.',
    download:'Save the scale drawing',saved:'Save another copy',positions:['At centre','At the left stop','At the right stop'],
    duration:2700
  }
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  const toWidth=x=>Math.round(Math.max(100,Math.min(300,x)))
  const start=toWidth(Number(p.width)||204)
  const valid=(Array.isArray(p.lengths)?p.lengths:[]).map(Number).filter(x=>Number.isFinite(x)&&x>=65&&x<=214).sort((a,b)=>a-b)
  const lengths=valid.length?valid:meta.defaults.lengths
  const show=n=>String(Number(n.toFixed(2)))
  const product=String(p.product||meta.defaults.product)
  api.css(`
    .wall{position:absolute;inset:0;background:var(--paper);color:var(--ink);font-family:var(--font)}
    .wall h2,.wall p{margin:0;overflow-wrap:anywhere}
    .installation{position:absolute;inset:0 auto 0 50%;transform:translateX(-50%);width:var(--span,54%);mask-image:linear-gradient(90deg,transparent,#000 5.7%,#000 94.3%,transparent)}
    .wall h2{position:absolute;left:4.7%;top:16.5%;width:18%;font:420 min(4.53cqw,7.77cqh)/.99 'Newsreader',Georgia,serif;letter-spacing:-.061em}
    .wall h2 span,.wall h2 label{display:block}
    .wall h2 label{white-space:nowrap;line-height:1.05;margin:.11em 0 .24em;letter-spacing:-.066em}
    .wall input{background:transparent;padding:0 0 .06em;margin:0;appearance:textfield;border:0;border-bottom:.047em solid var(--accent);outline-offset:.05em;border-radius:0;color:var(--ink);font:625 .96em/1 var(--font);letter-spacing:-.073em;width:1.65em;text-align:left;font-variant-numeric:tabular-nums;cursor:text}
    .wall input::-webkit-inner-spin-button,.wall input::-webkit-outer-spin-button{appearance:none;margin:0}
    .wall input:focus-visible{outline:2px solid var(--accent);outline-offset:.04em}
    .wall h2.long{font-size:min(3.13cqw,6.6cqh)}
    .wall .spec{position:absolute;width:18.9%;right:4.2%;top:57%;font-size:min(1.65cqw,3.15cqh);font-weight:480;line-height:1.24;letter-spacing:-.036em}
    .spec p{text-wrap:pretty}
    .spec button{display:inline-flex;align-items:center;text-align:left;background:none;border:0;padding:0;min-height:44px;gap:.56em;margin:1.12em 0 0;font:600 .85em/1.16 var(--font);letter-spacing:-.035em;color:inherit;cursor:pointer}
    .spec button span{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px;overflow-wrap:anywhere}
    .spec button svg{flex:none;width:1.67em;height:1.87em;fill:none;stroke:currentColor;stroke-width:1.7}
    .spec button:hover{color:var(--accent)}
    .spec button:hover svg{transform:translateY(.12em)}
    @container (max-aspect-ratio:1/1){
      .installation{inset-block:16% 26%;width:var(--mobile-span,100%);mask-image:linear-gradient(transparent,#000 11%,#000 89%,transparent)}
      .wall h2{inset:6.4% 5% auto;width:auto;font-size:min(8.35cqw,5.6cqh);text-align:center;line-height:1.13;text-wrap:balance}
      .wall h2 span,.wall h2 label{display:inline}
      .wall h2.long{font-size:min(6.6cqw,4.1cqh);top:3.3%}
      .wall .spec{width:auto;inset:76% 10% auto;text-align:center;font-size:min(4.63cqw,2.7cqh);line-height:1.17}
      .spec p{text-wrap:balance}
      .spec button{margin-top:.95em;font-size:.95em;text-align:center}
    }
    @container (min-aspect-ratio:2/1){
      .wall .spec{right:6.5%;width:19.2%;top:54%}
      .wall h2{left:7%}
    }
  `)
  const stage=api.el('section',{class:'wall','aria-label':name},root)
  const sentence=api.el('h2',{class:(String(p.lead).length+String(p.tail).length)>18?'long':''},stage)
  api.el('span',{},sentence,String(p.lead)+' ')
  const label=api.el('label',{},sentence)
  const input=api.el('input',{'aria-label':'Available wall width in centimetres',type:'number',inputmode:'numeric',min:100,max:300,step:1,value:start},label)
  api.el('span',{style:'display:inline'},label,' cm')
  api.el('span',{},sentence,' '+String(p.tail))
  const host=api.el('div',{class:'installation'},stage)
  const unit=api.part('outrigger-shelf',host,{
    text:name,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,offsets:[-84,45,91]
  })
  const spec=api.el('div',{class:'spec'},stage)
  const result=api.el('p',{},spec)
  const save=api.el('button',{type:'button'},spec)
  const glyph=api.svg('svg',{viewBox:'0 0 30 35','aria-hidden':'true'},save)
  api.svg('path',{d:'M3 2H19L27 10V33H3ZM19 2V10H27 M15 12V25 M9 19L15 25 21 19'},glyph)
  const action=api.el('span',{},save,p.download)
  let width=start,model,url
  // The travel to one stop is 78/442 of the extrusion length in the furniture model.
  function calculate(wall){
    const fits=lengths.filter(size=>size*23/17<=wall+1e-8)
    const size=fits.at(-1)??lengths[0],shift=size*3/17,need=size+2*shift
    return {size,shift,need,end:(wall-need)/2,short:Math.max(0,need-wall),fits:fits.length>0}
  }
  function report(wall,write=true){
    width=toWidth(wall)
    model=calculate(width)
    if(write)input.value=String(width)
    const fields={product}
    for(const key of ['size','shift','need','end','short'])fields[key]=show(model[key])
    const copy=String(model.fits?p.fit:p.tight)
    result.textContent=copy.replace(/\{(size|shift|need|end|short|product)\}/g,(_,key)=>fields[key])
    const portion=model.size/lengths.at(-1)
    stage.style.setProperty('--span',(43+13*portion)+'%')
    stage.style.setProperty('--mobile-span',(82+18*portion)+'%')
    action.textContent=String(p.download)
  }
  // An A4 page has four drawing units per printed millimetre. At 1:20 one cm on site is two units.
  function sheet(){
    const doc=api.svg('svg',{width:'210mm',height:'297mm',viewBox:'0 0 840 1188'})
    const g=api.svg('g',{'font-family':'Arial, sans-serif',fill:'#15372c'},doc)
    const add=(tag,attrs,text)=>api.svg(tag,attrs,g,text)
    function text(x,y,value,size=19,weight=400,anchor='start',max=690){
      const str=String(value)
      add('text',{x,y,'text-anchor':anchor,'font-size':Math.min(size,max/Math.max(1,str.length*.6)),'font-weight':weight},str)
    }
    function line(x1,y1,x2,y2,stroke='#15372c',weight=1,dash=null){
      add('line',{x1,y1,x2,y2,stroke,'stroke-width':weight,'stroke-dasharray':dash})
    }
    function measure(x1,x2,y,caption){
      line(x1,y,x2,y);line(x1,y-6,x1,y+6);line(x2,y-6,x2,y+6)
      text((x1+x2)/2,y-11,caption,18,500,'middle')
    }
    add('title',{},name+' — '+product)
    text(64,78,name,31,700,'start',477)
    text(776,78,'1:20 on A4',18,500,'end')
    text(64,159,product+'  /  '+show(model.size)+' cm',48,700)
    text(64,199,'Wall width '+width+' cm. Full travel requires '+show(model.need)+' cm.',21)
    const x0=420-width,x1=420+width
    measure(x0,x1,274,width+' cm wall')
    const plot=(dy,i,sign)=>{
      const x=420-model.size+sign*2*model.shift
      const end=x+model.size*2
      const margin=Math.min(x-x0,x1-end)/2
      text(64,dy,getPosition(i),23,600,'start',424)
      text(776,dy,show(Math.abs(margin))+' cm '+(margin<-.001?'overrun':'minimum gap'),18,500,'end',263)
      line(x0,dy+38,x0,dy+123,'#15372c',2)
      line(x1,dy+38,x1,dy+123,'#15372c',2)
      line(x0,dy+40,x1,dy+40,'#15372c',1)
      line(420,dy+32,420,dy+127,'#15372c',1,'3 4')
      add('rect',{x:420-model.need,y:dy+51,width:model.need*2,height:58,fill:'none',stroke:'#9d462d','stroke-dasharray':'5 5'})
      add('rect',{x,y:dy+51,width:model.size*2,height:58,fill:'#b9d1c5',stroke:'#15372c','stroke-width':1.5})
      line(x,dy+104,end,dy+104,'#15372c',2.4)
      measure(x,end,dy+158,show(model.size)+' cm')
    }
    function getPosition(i){return p.positions?.[i]||meta.defaults.positions[i]}
    plot(336,0,0);plot(551,1,-1);plot(766,2,1)
    text(64,997,'Travel from centre    '+show(model.shift)+' cm each way',22,600)
    text(64,1032,'Dashed lines show the full sweep of one shelf. Check the wall before fitting.',16)
    line(64,1102,264,1102,'#15372c',3)
    for(let i=0;i<=10;i++)line(64+20*i,1102,64+20*i,1102-(i%5?7:15))
    text(64,1131,'50 mm at actual print size',15)
    return new XMLSerializer().serializeToString(doc)
  }
  api.on(save,'click',()=>{
    if(url)URL.revokeObjectURL(url)
    url=URL.createObjectURL(new Blob([sheet()],{type:'image/svg+xml;charset=utf-8'}))
    const link=api.el('a',{href:url,download:'shelf-plan.svg',hidden:''},stage)
    link.click();link.remove();action.textContent=String(p.saved)
  })
  api.on(input,'focus',()=>{api.stop();input.select()})
  api.on(input,'input',()=>{
    api.stop()
    if(input.value&&Number.isFinite(input.valueAsNumber)&&input.valueAsNumber>=100&&input.valueAsNumber<=300)report(input.valueAsNumber,false)
  })
  api.on(input,'blur',()=>report(input.value&&Number.isFinite(input.valueAsNumber)?input.valueAsNumber:width))
  api.on(input,'keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();input.blur()}
    if(e.key==='Escape'){e.preventDefault();report(start);input.blur()}
  })
  for(const event of ['pointerdown','keydown'])api.on(host,event,()=>api.stop(),true)
  const ease=t=>t*t*(3-2*t)
  function seek(t){
    const span=t<.55?start+(158-start)*ease(t/.55):158+94*ease((t-.55)/.45)
    report(span);unit.seek(t)
  }
  report(start)
  return {seek,play(){api.tween(+p.duration,seek)},destroy(){api.stop();if(url)URL.revokeObjectURL(url)}}
}
