export const meta={
  id:'fell-by-the-metre',title:'Fell by the metre',kind:'layout',role:'chooser',brand:'Fell',
  tags:['weaving','tailoring','plaid','fabric','estimator'],parts:['twill-sett'],ratio:1.55,
  use:'Set the accent stripe on a length of woven wool. The mill ticket carries the live thread order and the cost of the cut.',
  interaction:'Pull the cloth sideways or use the arrow keys to change the stripe. Press to magnify it. Pick a yarn bundle and choose a cut length for a price.',
  defaults:{brandName:'Fell',paper:'#f4f0db',ink:'#0b3437',accent:'#c53332',font:'DM Sans, Arial, sans-serif',
    stripe:'#88cdb7',threads:20,metre:68,duration:2900,
    yarns:[['Rowan'],['Firth','#152b5e','#8ec9e4','#ce6344'],['Gorse','#3a4829','#e0aa29','#d6acbb']]}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,on,svg}=api
  api.css(`
    .cloth,.counter{position:absolute;inset:0}
    .ticket{position:absolute;top:10%;left:7.1%;height:81%;width:min(36cqw,54cqh);color:#152022;
      --u:min(.36cqw,.54cqh);--body:min(1.47cqw,2.17cqh);
      filter:drop-shadow(.28cqmin .5cqmin .32cqmin #170e0a57) drop-shadow(1.3cqmin 1.8cqmin 1.7cqmin #1d140f59)}
    .paper{position:absolute;inset:0;display:grid;grid-template-rows:10% 18% 6.5% 25% 19.5% 21%;place-items:center;
      padding-inline:8%;clip-path:polygon(13% 0,87% 0,100% 9%,100% 100%,0 100%,0 9%);
      background:repeating-linear-gradient(5deg,#65533108 0 .45px,transparent .8px 3.2px),
        linear-gradient(113deg,#ffffffb0,transparent 58%,#3822060a),var(--paper);
      mask:radial-gradient(circle at 50% 5%,transparent calc(var(--u)*1.75),#000 calc(var(--u)*1.92));
      box-shadow:inset 1px 2px 1px #fffa,inset -2px -2px 2px #a9927044}
    .eye{width:calc(var(--u)*8.4);aspect-ratio:1;border-radius:50%;
      background:radial-gradient(transparent 27%,#160c04 30%,#91714d 34%,#ffecb7 39%,transparent 42%),
        conic-gradient(#624b22,#efd49e,#91632c,#fff1bc,#805b25,#624b22);
      box-shadow:inset .5px 1.6px 1px #fff9,inset -.5px -1.6px 1px #3e210b77,.12em .17em .2em #462c1044}
    .cord{position:absolute;pointer-events:none;width:62%;height:34%;top:-27%;left:18.9%;overflow:visible;
      filter:drop-shadow(1px 2px 1px #1f120a77)}
    .name{display:flex;align-items:center;gap:.12em;font:900 min(8.15cqw,11.8cqh)/1 'Fraunces',Georgia,serif;letter-spacing:-.088em}
    .name svg{height:.83em;width:1.18em;flex:none}
    .name span{padding-right:.08em}
    .descr{font-size:calc(var(--body)*1.23);font-weight:550;letter-spacing:-.04em;text-align:center;align-self:start}
    .skeins{display:flex;width:100%;align-items:center;gap:3%}
    button{background:none;border:0;cursor:pointer;font-size:var(--body);font-weight:600;letter-spacing:-.02em;
      display:grid;place-items:center;padding:0;flex:1;min-width:0;touch-action:manipulation;gap:.24em}
    .skeins svg{width:100%;display:block;transition:transform .28s ease;filter:drop-shadow(.12em .17em .15em #321e162b)}
    .skeins span{padding-bottom:.17em;border-bottom:.13em solid transparent;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    button[aria-pressed=true] span{border-bottom-color:currentColor}
    button:hover svg{transform:translateY(-.23em)}
    .sett{width:100%;display:grid;gap:.6em;text-align:center;font-size:var(--body);letter-spacing:-.022em}
    .order{display:block;width:100%;height:min(2.1cqw,3.2cqh)}
    .sett p{margin:0;line-height:1.2}
    .sett strong{display:block;font-weight:700}
    .price{width:100%;display:flex;align-items:center;justify-content:space-between;font-size:var(--body);font-weight:600;letter-spacing:-.024em}
    .cut{position:relative;display:flex;align-items:center;border-bottom:1.5px solid currentColor}
    .cut svg{position:absolute;width:.88em;right:.14em;pointer-events:none}
    select{font-size:1.26em;font-weight:650;appearance:none;border:0;background:transparent;cursor:pointer;line-height:1.35;
      padding:.2em 1.12em .2em .02em;letter-spacing:-.035em}
    .price output{font-size:2.08em;letter-spacing:-.06em;font-weight:650}
    @container(aspect-ratio < 11/10){
      .cloth{width:111%;left:-6%}
      .ticket{--u:min(.88cqw,.51cqh);--body:min(4cqw,2.14cqh);width:calc(var(--u)*100);height:63%;top:33.5%;left:50%;transform:translateX(-50%)}
      .name{font-size:min(17cqw,9.3cqh)}
      .cord{height:55%;top:-47%}
      .skeins svg{width:min(22cqw,12.7cqh)}
      .order{height:min(5.15cqw,2.7cqh)}
      .sett{gap:.47em}
      .paper{padding-inline:7%}
    }
  `)
  const screen=el('div',{class:'counter'},root)
  const cloth=el('div',{class:'cloth'},screen)
  const ticket=el('div',{class:'ticket'},screen)
  const paper=el('div',{class:'paper'},ticket)
  el('div',{class:'eye','aria-hidden':true},paper)
  const cord=svg('svg',{class:'cord',viewBox:'0 0 240 200',preserveAspectRatio:'none','aria-hidden':true},ticket)
  const path=(g,d,fill='none',attr={})=>svg('path',{d,fill,...attr},g)
  for(const d of ['M120 189C104 153 85 146 86 103S117 12 70 -74','M120 189C142 139 168 115 148 76S89 10 126 -73']){
    for(const [color,width,dash] of [['#392813',8],['#b28a5b',7],['#e1c192',5],['#7855339c',6,'1 3'],['#ffefcb',2,'1 3']]){
      path(cord,d,'none',{stroke:color,'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round'})
    }
  }
  const name=el('div',{class:'name'},paper)
  const ram=svg('svg',{viewBox:'0 0 140 100','aria-hidden':true},name)
  path(ram,'M24 28Q5 17 1 32L15 38L9 54L19 59L32 51Q32 61 47 69L43 92H51L61 74H93L99 92H106L107 72Q127 67 127 48Q137 50 138 37Q134 42 125 36Q123 20 106 23Q98 10 83 17Q67 7 57 17Q44 8 33 19Z','currentColor')
  const cut='var(--paper)'
  path(ram,'M54 43C57 20 24 13 24 35C24 53 48 52 46 37C44 29 34 31 35 38C35 41 39 42 40 39M61 27Q52 39 62 47Q55 59 64 66M80 27Q70 39 80 47Q73 59 82 66M99 27Q89 39 99 47Q92 59 101 66','none',{stroke:cut,'stroke-width':3.7,'stroke-linecap':'round'})
  svg('circle',{cx:19,cy:40,r:2.2,fill:cut},ram)
  const mill=el('span',{},name,brandName)
  if(brandName!==meta.brand){
    // Fit the mill name and ram between the ticket's two cut edges.
    mill.style.whiteSpace='nowrap'
    mill.style.flex='none'
    name.style.width='100%'
    name.style.minWidth='0'
    name.style.justifyContent='center'
    paper.style.gridTemplateColumns='minmax(0,1fr)'
    function fitName(){
      name.style.fontSize=''
      const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(name).fontSize)
      const natural=mill.offsetWidth+1.3*size
      const limit=name.clientWidth*.97
      if(limit>0&&natural>limit)name.style.fontSize=size*limit/natural+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  el('div',{class:'descr'},paper,'Pure wool tartan')
  const skeins=el('div',{class:'skeins',role:'group','aria-label':'Yarn colours'},paper)
  const sett=el('div',{class:'sett'},paper)
  const repeat=svg('svg',{class:'order',viewBox:'0 0 88 8',preserveAspectRatio:'none','aria-hidden':true},sett)
  const bars=Array.from({length:88},(_,x)=>svg('rect',{x,width:1.04,height:8},repeat))
  const wording=el('p',{},sett),width=el('strong',{},wording)
  el('span',{},wording,'Pull the cloth to set the stripe.')
  const price=el('div',{class:'price'},paper)
  const cutBox=el('div',{class:'cut'},price)
  const length=el('select',{'aria-label':'Length in metres'},cutBox)
  const arrow=svg('svg',{viewBox:'0 0 16 11','aria-hidden':true},cutBox)
  path(arrow,'M1 2L8 9L15 2','none',{stroke:'currentColor','stroke-width':2})
  for(let i=1;i<=20;i++)el('option',{value:i/2},length,i/2+' m')
  length.value='2'
  const unit=Math.max(1,Math.round(Number(p.metre)||68))
  const pounds=n=>'£'+(Number.isInteger(n)?n:n.toFixed(2))
  el('span',{},price,'× '+pounds(unit)+'/m')
  const total=el('output',{'aria-label':'Total price'},price)
  const yarns=meta.defaults.yarns.map((row,i)=>row.map((v,j)=>p.yarns?.[i]?.[j]||v))
  yarns[0].splice(1,3,p.ink,p.accent,p.stripe)
  const bundles=yarns.map(([title,base,accent,stripe],i)=>{
    const b=el('button',{type:'button'},skeins)
    const skein=svg('svg',{viewBox:'0 0 110 64','aria-hidden':true},b)
    svg('rect',{x:3,y:9,width:104,height:47,rx:23,fill:base},skein)
    // Each loop changes inclination as the yarn runs across the skein.
    const spans=['','','','']
    for(let n=0;n<56;n++){
      const end=Math.abs(n-27.5)/27.5,top=6+14*end**5+1.6*Math.cos(n*4.2)
      const x=10+n*1.6,dx=12*Math.sin(n*.052+1.85)
      const d='M'+x+' '+top+'q'+(dx-9*end)+' 22 '+dx+' '+(64-2*top)
      spans[n<17?0:n<33?1:n<42?2:3]+=d
    }
    for(const [i,d] of spans.entries()){
      const shade=[base,accent,stripe,base][i]
      for(const [color,stroke,offset] of [[shade,4.7,0],['#150b1248',1.2,1.3],['#fff9ec41',.76,-.28]]){
        path(skein,d,'none',{stroke:color,'stroke-width':stroke,transform:'translate('+offset+' 0)','stroke-linecap':'round'})
      }
    }
    el('span',{},b,title)
    on(b,'click',()=>{api.stop();selected=i;anchor=count;part.update(settings());show();emit()})
    return b
  })
  let selected=0,count=Math.min(40,Math.max(4,Math.round(Number(p.threads)||20))),anchor=count
  function settings(){
    const [,ink,accent,stripe]=yarns[selected]
    return {paper:p.paper,ink,accent,stripe,threads:anchor,duration:p.duration}
  }
  const part=api.part('twill-sett',cloth,settings())
  function show(order){
    bundles.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
    width.textContent=count+' accent threads in 88'
    const [,base,accent,stripe]=yarns[selected]
    // The ticket reads from left selvedge to right, including the single odd end.
    bars.forEach((bar,i)=>{
      const x=Math.min(i,87-i)
      let color=base
      if([0,8,11,35,38].includes(x))color=p.paper
      else if([3,4,36,37].includes(x))color=stripe
      else if(x>=14&&x<14+(i<44?Math.ceil(count/2):Math.floor(count/2)))color=accent
      bar.setAttribute('fill',order?.[i]||color)
    })
    total.textContent=pounds(Number(length.value)*unit)
  }
  function emit(){
    const metres=Number(length.value)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:selected,yarn:yarns[selected][0],threads:count,metres,total:metres*unit},bubbles:true,composed:true}))
  }
  on(length,'change',()=>{show();emit()})
  on(cloth,'pointerdown',api.stop,true)
  on(cloth,'keydown',api.stop,true)
  on(cloth,'select',e=>{
    if(!Number.isFinite(e.detail?.threads))return
    e.stopPropagation()
    count=e.detail.threads;show(e.detail.repeat);emit()
  })
  function seek(t){
    part.seek(t)
    const n=Math.round(anchor+(36-anchor)*(.5-.5*Math.cos(t*Math.PI)))
    if(n!==count){count=n;show()}
  }
  show()
  return {seek,play(){api.tween(p.duration,seek)}}
}
