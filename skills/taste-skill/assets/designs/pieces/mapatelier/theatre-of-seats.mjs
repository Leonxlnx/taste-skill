export const meta = {
  id:'theatre-of-seats',title:'Theatre of seats',kind:'component',ratio:1.55,
  tags:['theatre','seating','projection','wayfinding','stage'],
  use:'An illustrated sightline study for a theatre. Each row has an editable seat count, eye height, distance from the proscenium and caption.',
  interaction:'Choose any seat to change the view through the curtains. Left and Right move along a row, Up and Down change rows, and Home and End find the aisle seats.',
  defaults:{
    paper:'#291429',ink:'#ffddac',accent:'#ff6152',velvet:'#a62542',sky:'#edacb1',lake:'#344f80',
    font:'Bodoni Moda, Georgia, serif',duration:5900,initial:19,
    points:[
      {name:'A',count:8,distance:5.2,height:1.1,caption:'Under the stage lip'},
      {name:'B',count:10,distance:6.4,height:1.35,caption:'Front stalls'},
      {name:'C',count:12,distance:7.6,height:1.67,caption:'Middle stalls'},
      {name:'D',count:14,distance:8.8,height:2.06,caption:'Raised stalls'},
      {name:'E',count:16,distance:10,height:2.48,caption:'Back of the house'}
    ]
  }
}
export function mount(root,p,api){
  const rows=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,7)
  const {paper,ink,accent,velvet,sky,lake}=p
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,Number(v)||0))
  api.css(`
  .opera{position:absolute;inset:0;isolation:isolate;user-select:none;display:grid;grid-template-rows:55% 45%}
  .proscenium{position:relative;overflow:hidden;background:var(--sky)}
  .set,.curtain{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .stalls{position:relative}
  .stalls svg{display:block;width:75%;height:100%;margin-left:23%;overflow:visible}
  .choice{position:absolute;left:4%;width:21%;top:48%;transform:translateY(-50%);pointer-events:none}
  .choice strong{display:block;font:480 min(9.2cqw,15cqh)/1.12 var(--font);letter-spacing:-.08em;color:var(--accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:.09em}
  .choice small{display:block;margin-top:.7cqh;font:500 min(1.75cqw,3cqh)/1.18 'DM Sans',Arial,sans-serif;letter-spacing:-.035em;text-wrap:balance;overflow:hidden;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  [role=gridcell]{cursor:pointer;outline:none;touch-action:manipulation}
  [role=gridcell]:focus-visible .seat,[role=gridcell]:hover .seat{stroke:var(--ink);stroke-width:3.6}
  @container(max-aspect-ratio:1.08){
    .opera{grid-template-rows:48% 52%}.stalls svg{margin-left:2%;width:96%;height:74%}
    .choice{top:auto;bottom:2.4cqh;left:5%;width:90%;transform:none;display:flex;align-items:baseline;gap:4cqw;justify-content:center}
    .choice strong{font-size:min(10cqw,8cqh)}.choice small{font-size:min(4cqw,4cqh);max-width:65%;white-space:nowrap;display:block;text-overflow:ellipsis}
  }`)
  const house=api.el('div',{class:'opera'},root)
  house.style.setProperty('--sky',sky)
  const stage=api.el('div',{class:'proscenium','aria-hidden':true},house)
  const scene=api.svg('svg',{class:'set',viewBox:'0 0 1000 380',preserveAspectRatio:'xMidYMid slice'},stage)
  const path=(g,d,fill,stroke,width=1,extra={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...extra},g)
  const group=(g,transform)=>api.svg('g',{transform},g)
  const layers=[]
  function flat(depth){
    const g=group(scene);layers.push({depth,g});return g
  }
  // Painted scenery sits in parallel planes behind the stage opening.
  const heavens=flat(7)
  api.svg('circle',{cx:568,cy:125,r:86,fill:ink},heavens)
  path(heavens,'M-380 273L-140 126L18 186L202 85L310 122L351 101L514 216L767 125L861 183L1082 74L1321 180V540H-380Z',velvet)
  path(heavens,'M-380 287L-240 165L185 130L331 204L408 176L652 245L854 135L1111 240L1265 189L1400 264V460H-380Z',lake)
  for(const [x,y,s] of [[288,48,.8],[384,67,.44],[756,75,1]]){
    path(heavens,'M-30 -6Q-8 -7 0 5Q15 -11 31 -8Q9 1 0 12Q-10 1 -30 -6Z',paper,null,1,{transform:'translate('+x+' '+y+') scale('+s+')'})
  }
  const bank=flat(4.5)
  path(bank,'M-360 258Q31 201 201 228T491 237T852 213T1390 242V600H-360Z',paper)
  path(bank,'M-330 259Q132 234 347 255T748 243T1326 233V560H-330Z',lake)
  let cypresses=''
  for(const [x,y,h] of [[29,230,164],[125,228,129],[147,235,174],[247,256,123],[275,253,80],[295,253,98],[694,248,81],[713,248,64],[782,238,172],[807,237,147],[890,230,131],[906,230,165],[1012,227,94]]){
    cypresses+='M'+x+' '+y+'q-25 -12 0 -'+h+'q25 '+(h-12)+' 0 '+h+'Z'
  }
  path(bank,cypresses,paper)
  const reflections=flat(3.2)
  for(let i=0;i<8;i++){
    const y=260+i*16,w=44+i*4
    path(reflections,'M'+(580-w+15*Math.sin(i))+' '+y+'l'+(w*1.6)+' 1l-'+(w*1.1)+' 4Z',sky)
  }
  const swan=flat(1.95)
  path(swan,'M339 237Q380 231 403 215Q459 170 521 225Q547 250 548 217C547 195 503 189 504 153C505 101 565 103 580 138L603 151L578 151Q559 141 545 144C514 159 585 190 579 226Q578 284 484 286Q394 285 339 237Z',ink,paper,3)
  path(swan,'M577 136L612 157L578 151L567 141Z',accent,paper,2)
  api.svg('circle',{cx:558,cy:135,r:4.7,fill:paper},swan)
  path(swan,'M525 253Q464 283 387 236L370 192L423 221L381 157L455 205L419 145L489 197Q526 216 525 253Z',ink,paper,3)
  path(swan,'M425 218Q475 250 499 244M452 203Q497 222 509 237M389 236Q434 262 476 258M353 295L556 294M421 307L496 309','none',ink,3)
  path(swan,'M425 218Q475 250 499 244M452 203Q497 222 509 237M389 236Q434 262 476 258','none',velvet,2.4)
  const reeds=flat(.65)
  for(const tx of ['translate(148 347)','translate(832 347) scale(-1 1)']){
    const g=group(reeds,tx)
    for(let i=0;i<9;i++){
      const blade=group(g,'translate('+(i*19)+' 0) rotate('+(i*7-34)+')')
      const h=65+Math.cos(i*.8)*43
      path(blade,'M-11 0Q-26 -34 0 -'+h+'Q-6 -28 10 0Z',paper)
    }
  }
  path(reeds,'M-80 338Q241 306 419 336T924 330L1140 331V547H-80Z',paper)
  const drapes=api.svg('svg',{class:'curtain',viewBox:'0 0 1000 380',preserveAspectRatio:'none'},stage)
  for(const tx of ['','translate(1000 0) scale(-1 1)']){
    const g=group(drapes,tx||null)
    path(g,'M0 0H323Q265 129 125 213Q160 252 185 360Q106 346 0 380Z',velvet)
    path(g,'M0 0H54Q36 172 80 197Q30 152 0 0M87 201Q113 57 81 0H148Q161 80 87 201M100 202Q204 83 180 0H232Q217 125 100 202M113 211Q252 130 300 0H323Q275 124 113 211M65 220L22 371L70 359L84 221M105 216L97 362H134L105 216M115 216L156 352L182 360Z',paper)
    path(g,'M57 202Q95 215 137 196L144 215Q103 236 55 219Z',ink)
    path(g,'M129 215Q106 269 153 276L156 295M135 211Q130 258 161 265L165 282','none',ink,4)
  }
  path(drapes,'M0 0H1000V13Q885 88 763 22Q632 91 500 26Q365 92 237 22Q111 86 0 13Z',velvet)
  path(drapes,'M0 17Q111 90 237 26Q365 96 500 30Q632 95 763 26Q885 92 1000 17','none',ink,3.8)
  const stalls=api.el('div',{class:'stalls'},house)
  const overview=api.svg('svg',{viewBox:'0 0 740 311',preserveAspectRatio:'none',role:'grid','aria-label':'Choose a seat'},stalls)
  const sight=path(overview,'',accent,null,1,{opacity:.19,'pointer-events':'none'})
  path(overview,'M198 12Q370 59 542 12','none',ink,5)
  const note=api.el('div',{class:'choice','aria-hidden':true},stalls)
  const label=api.el('strong',{},note),caption=api.el('small',{},note)
  const seats=[],matrix=[]
  const width=clamp(35-rows.length,19,32)
  rows.forEach((s,r)=>{
    const row=api.svg('g',{role:'row'},overview)
    const n=clamp(Math.round(s?.count??10),2,18)
    const line=matrix[r]=[]
    const spacing=Math.min(40,632/(n+1))
    for(let k=0;k<n;k++){
      const offset=k-(n-1)/2
      const x=370+offset*spacing+Math.sign(offset)*17
      const y=65+(r+.5)*225/rows.length-44*((x-370)/341)**2
      const id=seats.length,number=String(s?.name??String.fromCharCode(65+r))+(k+1)
      const g=api.svg('g',{transform:'translate('+x+' '+y+') rotate('+((370-x)*.064)+') scale('+Math.min(width/30,5.8/rows.length)+')',role:'gridcell','aria-label':number+', '+String(s?.caption??''),tabindex:-1},row)
      path(g,'M-21 -23H21V22H-21Z','transparent')
      const seat=path(g,'M-13 9V-7Q-12 -14 -5 -14H5Q12 -14 13 -7V9Q0 16 -13 9Z',paper,ink,1.7,{class:'seat'})
      path(g,'M-14 3Q0 8 14 3V10Q0 17 -14 10Z',ink)
      const arm=path(g,'M-16 -5V6M16 -5V6','none',ink,2.8)
      const pos={r,k,x,y,g,seat,arm,number,id,camera:[offset*.55,clamp(s?.distance??5+r,3,32),clamp(s?.height??1+r*.22,.8,6)]}
      line.push(pos);seats.push(pos)
      api.on(g,'click',()=>pick(id))
    }
  })
  let active=-1,requested=clamp(Math.round(p.initial),0,seats.length-1)
  let eye=seats[requested].camera,aim=[seats[requested].x,seats[requested].y]
  function place(index,camera,point){
    eye=camera;aim=point
    const [offset,distance,height]=camera
    for(const {g,depth} of layers){
      const ratio=distance/(distance+depth),magnification=ratio*(1+depth/7.6)
      const x=500+(1-ratio)*offset*105,y=192+(1-ratio)*(2-height)*82
      g.setAttribute('transform','translate('+x+' '+y+') scale('+magnification+') translate(-500 -192)')
    }
    sight.setAttribute('d','M218 17Q370 55 522 17L'+point.join(' ')+'Z')
    if(index===active)return
    active=index
    const seat=seats[index]
    for(const s of seats){
      const on=s.id===index
      s.g.setAttribute('aria-selected',String(on));s.g.setAttribute('tabindex',on?0:-1)
      s.seat.setAttribute('fill',on?accent:paper);s.seat.setAttribute('stroke',on?accent:ink)
      s.arm.setAttribute('stroke',on?accent:ink)
    }
    label.textContent=seat.number;caption.textContent=rows[seat.r]?.caption??''
  }
  function report(i){
    if(i===requested)return
    requested=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function move(a,b,end,t){
    const s=seats[end],f=.5-.5*Math.cos(t*Math.PI)
    place(end,a.map((v,i)=>v+(s.camera[i]-v)*f),[b[0]+(s.x-b[0])*f,b[1]+(s.y-b[1])*f])
  }
  function pick(i){
    const a=eye,b=aim
    api.tween(Math.min(p.duration,570),t=>move(a,b,i,t));report(i)
  }
  api.on(overview,'keydown',e=>{
    const {r,k}=seats[requested],line=matrix[r]
    function adjacent(step){
      const next=matrix[clamp(r+step,0,matrix.length-1)]
      return next[clamp(Math.round(k+(next.length-line.length)/2),0,next.length-1)].id
    }
    const jump={ArrowLeft:line[Math.max(0,k-1)].id,ArrowRight:line[Math.min(line.length-1,k+1)].id,ArrowUp:adjacent(-1),ArrowDown:adjacent(1),Home:line[0].id,End:line[line.length-1].id}
    if(Object.hasOwn(jump,e.key)){
      e.preventDefault();const i=jump[e.key];pick(i);seats[i].g.focus({preventScroll:true})
    }
  })
  place(requested,eye,aim)
  const tour=[matrix[0][0],matrix.at(-1).at(-2),matrix[Math.floor(matrix.length/2)][0],matrix[0].at(-1)]
  function seek(t){
    const v=t*3,k=Math.min(2,Math.floor(v)),a=tour[k],b=tour[k+1]
    const f=.5-.5*Math.cos(Math.min(1,(v-k)*1.24)*Math.PI)
    const i=f<.5?a.id:b.id
    place(i,a.camera.map((u,j)=>u+(b.camera[j]-u)*f),[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f]);report(i)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
