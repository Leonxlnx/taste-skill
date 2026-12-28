export const meta = {
  id:'ragshop-ramble',title:'Ragshop ramble',kind:'component',ratio:1.72,
  tags:['map','street','illustration','shopping','walking'],
  use:'A walking guide to independent businesses in a cut-paper neighbourhood. Give each stop a sign, coordinates and an optional approach via street corners on the 1100 × 570 plan.',
  interaction:'Tap a shop sign or pull the walker along the streets. Use Left and Right for stops, Home and End for the termini.',
  defaults:{
    paper:'#fffbee',ink:'#182521',accent:'#f33822',blue:'#3555dc',yellow:'#ffda36',green:'#71be77',
    font:'Barlow Condensed, Impact, sans-serif',duration:5210,initial:1,
    streets:['Nettle Row','Paper Canal','Union Street'],
    points:[
      {name:'Early Bird',caption:'Coffee under the yellow awning',x:120,y:438,sign:'cup'},
      {name:'Loose Leaf',caption:'A bookshop in the old dairy',x:320,y:202,via:[[222,399],[192,293],[304,247]],sign:'book'},
      {name:'Ragshop',caption:'Cloth by the metre on Union Street',x:545,y:425,via:[[408,169],[450,307],[515,284]],sign:'shears'},
      {name:'Stem',caption:'Dahlias in the station yard',x:769,y:178,via:[[681,378],[615,226]],sign:'flower'},
      {name:'Side B',caption:'Records above the canal',x:972,y:376,via:[[823,319],[930,280]],sign:'record'}
    ]
  }
}

export function mount(root,p,api){
  const stops=Array.isArray(p.points)&&p.points.length?p.points.slice(0,14):meta.defaults.points
  const streets=Array.isArray(p.streets)?p.streets:meta.defaults.streets
  const {ink,paper,accent,blue,yellow,green}=p
  const bounded=(a,b,x)=>Math.min(b,Math.max(a,Number(x)||0))
  const place=(pt,i)=>[bounded(55,1045,pt?.x??(100+900*i/Math.max(1,stops.length-1))),bounded(130,496,pt?.y??290)]
  const route=[],distances=[],marks=[]
  let total=0
  function vertex(x,y){
    const last=route[route.length-1]
    if(last)total+=Math.hypot(last[0]-x,last[1]-y)
    route.push([x,y]); distances.push(total)
  }
  stops.forEach((s,i)=>{
    if(i&&Array.isArray(s?.via))s.via.slice(0,30).forEach(v=>vertex(bounded(0,1100,v?.[0]),bounded(0,550,v?.[1])))
    vertex(...place(s,i));marks.push(total)
  })
  api.css(`
  .town{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;outline-offset:-5px}
  .town:active{cursor:grabbing}
  .town:focus-visible{outline:3px solid var(--blue)}
  .streets{position:absolute;inset:0 0 15%}
  .print,.sign,.walker,.compass{position:absolute;pointer-events:none}
  .print{width:100%;height:100%;inset:0}
  .sign{width:min(14.5cqw,22cqh);aspect-ratio:1;transform-origin:50% 100%}
  .walker{width:min(7cqw,10cqh);aspect-ratio:68/92;transform:translate(-50%,-16%)}
  .compass{width:min(12cqw,21cqh);height:auto;right:4%;bottom:3%;transform:rotate(12deg)}
  .story{position:absolute;inset:auto 0 0;height:20%;display:flex;align-items:center;gap:3.3cqw;color:var(--paper);padding:2cqh 17% 0 5%;background:var(--ink);clip-path:polygon(0 11%,19% 4%,22% 6%,46% 0%,71% 8%,82% 4%,100% 11%,100% 100%,0 100%)}
  .story b{font-size:min(7.7cqw,12cqh);font-weight:800;line-height:.96;color:var(--yellow);text-transform:uppercase;max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transform:rotate(-2deg)}
  .story span{flex:1;min-width:0;font:500 min(2.4cqw,4cqh)/1.07 'DM Sans',Arial,sans-serif;letter-spacing:-.04em;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  @container (max-aspect-ratio: 1/1){.streets{bottom:22%}.story{height:25%;display:block;padding:3.2cqh 18% 0 6%}.story b{display:block;max-width:100%;font-size:min(11.5cqw,10cqh)}.story span{margin-top:1.5cqh;font-size:min(4cqw,4cqh)}.compass{width:16cqw;right:2%;bottom:6%}.sign{width:min(18cqw,18cqh)}.walker{width:min(10.5cqw,9cqh)}.streetname{display:none}}
  `)
  const town=api.el('div',{class:'town',role:'slider',tabindex:0,'aria-label':'Neighbourhood walk','aria-valuemin':1,'aria-valuemax':stops.length},root)
  town.style.setProperty('--yellow',yellow);town.style.setProperty('--blue',blue)
  const map=api.el('div',{class:'streets','aria-hidden':true},town)
  const art=api.svg('svg',{class:'print',viewBox:'0 0 1100 570',preserveAspectRatio:'none'},map)
  const path=(parent,d,fill,stroke,width=1,extra={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...extra},parent)
  const disk=(parent,cx,cy,r,fill)=>api.svg('circle',{cx,cy,r,fill},parent)
  // Each block has a slightly different knife angle. Street cuts expose the unprinted paper.
  path(art,'M-40 40L1080 -400L1250 134L-20 620Z',yellow)
  path(art,'M-80 250L368 71L498 473L-20 680Z',green)
  path(art,'M501 0L771 -70L850 246L650 401L558 214Z',green)
  path(art,'M650 531L676 330L1095 186L1110 607Z',yellow)
  path(art,'M-40 4L134 -31L206 103L-20 169Z M856 -4L1130 -32L1128 186L961 254Z',accent)
  for(const [d,w] of [
    ['M-15 168L380 9L542 -45M66 -18L262 569M33 584L513 406L1120 191',18],
    ['M257 -25L449 579M355 -60L533 502M495 -13L696 520M737 -12L927 513M863 -9L1085 570',16],
    ['M-65 397L313 249L752 82L1052 -24M-60 264L575 6M-46 497L340 355L925 172L1132 90',14],
    ['M-5 80L238 -10 M-19 533L239 445 M116 -5L141 107 M222 301L306 505 M50 232L93 345 M310 268L332 291 M417 114L567 69 M540 89L634 12 M673 -8L722 97 M781 385L835 520 M917 55L1014 19 M1075 105L1124 233 M943 490L1133 425',9]
  ])path(art,d,'none',paper,w,{'stroke-linejoin':'bevel'})
  path(art,'M503 594L717 437L1103 291L1140 487L882 569Z',blue)
  path(art,'M754 546L955 465L1130 411L1111 610L722 610Z',green)
  path(art,'M992 328L1056 484L1089 474L1020 318Z M801 393L853 516L830 526L783 403Z',paper)
  path(art,'M645 513l28 -10l-5 7l21 -9M867 412l21 -8l-2 6l30 -12M1065 347l24 -9l-3 6l16 -6','none',paper,3)
  for(const [x,y,a,l] of [[15,88,0,9],[223,33,1,7],[448,366,2,7],[628,59,2,9],[936,80,0,12],[26,229,1,6],[277,414,0,7],[555,140,1,8],[889,208,2,5]]){
    const house=api.svg('g',{transform:'translate('+x+' '+y+') rotate(-20)'},art)
    path(house,'M0 0V-30L'+l*8+' -27L'+(l*8-2)+' 0Z',[ink,blue,accent][a])
    for(let i=0;i<l;i+=2)path(house,'M'+(i*8+5)+' -6v-14h7v13z',paper)
  }
  for(const [x,y,r] of [[55,376,17],[83,359,9],[350,478,12],[370,467,13],[391,462,10],[514,134,16],[697,294,17],[722,302,9],[864,82,17],[1023,503,9],[1045,489,17]]){
    disk(art,x,y,r,ink)
    path(art,'M'+x+' '+y+'l8 24','none',ink,4)
  }
  ;[[90,133,-22],[850,454,-21],[537,280,-18]].forEach(([x,y,a],i)=>{
    api.svg('text',{class:'streetname',transform:'translate('+x+' '+y+') rotate('+a+')','text-anchor':'middle','font-size':14,'font-weight':700,'letter-spacing':1.5,fill:i===1?paper:ink},art,String(streets[i]??'').toUpperCase().slice(0,14))
  })
  const line='M'+route.map(v=>v.join(' ')).join('L')
  path(art,line,'none',paper,40,{'stroke-linejoin':'bevel','stroke-linecap':'round'})
  path(art,line,'none',ink,6,{'stroke-dasharray':'11 10'})
  const done=path(art,line,'none',accent,12,{'stroke-linecap':'round','stroke-linejoin':'round'})
  const icons=stops.map((s,i)=>{
    const [x,y]=place(s,i)
    disk(art,x,y,17,ink);disk(art,x,y,8,paper)
    const panel=api.svg('svg',{class:'sign',viewBox:'0 0 150 150'},map)
    panel.style.left=x/11+'%';panel.style.top=y/5.7+'%'
    const bg=path(panel,'M11 20L140 10L145 105L100 112L76 141L66 116L8 118Z',paper,ink,4)
    const print=api.svg('g',{transform:'translate(18 14)'},panel)
    switch(s?.sign){
      case 'cup':
        path(print,'M72 38C125 20 112 78 68 75','none',ink,10)
        path(print,'M14 30L86 29L80 70Q47 91 23 71ZM9 82L102 79L95 89L17 91Z',ink)
        path(print,'M33 39L38 64M44 38L49 66M55 38L60 66M66 38L71 65','none',yellow,5)
        path(print,'M34 22L29 14L37 5M52 22L48 14L55 5M71 22L66 14L74 5','none',ink,4)
        break
      case 'book':
        path(print,'M6 22Q33 15 56 34Q86 15 107 21L109 82Q84 73 57 90Q30 74 9 83Z',blue,ink,4)
        path(print,'M16 11Q44 8 56 27Q81 5 100 13L99 70Q79 67 57 84Q39 68 16 70Z',paper,ink,4)
        path(print,'M56 27L57 82M25 25L47 33M25 37L47 44M25 49L47 56M68 57L91 48M68 65L91 57','none',ink,3)
        path(print,'M67 31L93 20L91 39L68 48Z',accent)
        break
      case 'shears':
        path(print,'M40 66L102 8L96 30L42 73ZM72 72L18 9L37 19L80 66Z',ink)
        for(const cx of [30,85]){disk(print,cx,74,19,ink);disk(print,cx,74,10,paper)}
        disk(print,58,50,5,accent)
        break
      case 'flower':
        path(print,'M59 44L57 90Q38 91 23 69L55 83M58 90Q93 84 96 60Q70 58 58 90Z',ink,ink,5)
        for(let j=0;j<7;j++)disk(print,56+25*Math.cos(j*.898),40+23*Math.sin(j*.898),15,blue)
        disk(print,56,40,16,yellow);disk(print,56,40,6,ink)
        break
      default:
        disk(print,57,51,46,ink);disk(print,57,51,19,yellow);disk(print,57,51,5,ink)
        path(print,'M21 45Q24 22 51 15M28 46Q31 28 51 23M93 57Q83 86 63 87M85 56Q79 77 63 78','none',paper,3)
    }
    return {panel,bg,x,y}
  })
  const walker=api.svg('svg',{class:'walker',viewBox:'0 0 68 92'},map)
  const feet=api.svg('g',{},walker)
  path(feet,'M29 56L21 80L9 78M39 54L50 77L61 74','none',ink,10)
  path(feet,'M17 25L44 24L52 58L14 62Z',accent,ink,4)
  path(feet,'M19 30L5 46M43 32L55 40L64 25','none',ink,6)
  disk(feet,35,15,12,paper);disk(feet,41,14,2.4,ink)
  path(feet,'M22 14Q20 -1 36 2L45 8L56 10Z',ink)
  const story=api.el('div',{class:'story','aria-hidden':true},town)
  const name=api.el('b',{},story), caption=api.el('span',{},story)
  const rose=api.svg('svg',{class:'compass',viewBox:'0 0 126 148','aria-hidden':true},town)
  disk(rose,63,83,60,paper);disk(rose,63,83,55,ink)
  path(rose,'M63 1L82 69L117 83L80 95L63 142L47 97L10 83L46 71Z',paper)
  path(rose,'M63 1L82 69L63 83L46 71Z',accent)
  path(rose,'M63 12V83L50 72ZM63 83L107 83L80 94ZM63 83L48 93L63 135Z',yellow)
  let current=0,selected=-1,sent=bounded(0,stops.length-1,Math.round(p.initial))
  function draw(d){
    current=bounded(0,total,d)
    const j=Math.max(0,distances.findIndex(x=>x>=current))
    const [u,v]=route[Math.max(0,j-1)],[x,y]=route[j]
    const t=(current-(distances[j-1]||0))/Math.max(.0001,Math.hypot(x-u,y-v))
    walker.style.left=(u+(x-u)*t)/11+'%';walker.style.top=(v+(y-v)*t)/5.7+'%'
    feet.setAttribute('transform','translate(0 '+(-Math.abs(Math.sin(current*.09))*2.4)+') rotate('+5*Math.sin(current*.09)+' 34 85)')
    done.setAttribute('stroke-dasharray',current+' '+(total+1))
    const winner=marks.reduce((k,m,i)=>Math.abs(m-current)<Math.abs(marks[k]-current)?i:k,0)
    if(winner===selected)return
    selected=winner
    const s=stops[winner]
    name.textContent=s?.name??'';caption.textContent=s?.caption??''
    town.setAttribute('aria-valuenow',winner+1)
    town.setAttribute('aria-valuetext',name.textContent+' — '+caption.textContent)
    icons.forEach(({panel,bg},i)=>{
      panel.style.transform='translate(-50%,-'+(i===winner?112:103)+'%) rotate('+[-6,5,-4,7,-7][i%5]+'deg) scale('+(i===winner?1:.8)+')'
      bg.setAttribute('fill',i===winner?yellow:paper)
    })
  }
  function report(i){
    if(i!==sent){sent=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))}
  }
  function walk(i){
    const target=bounded(0,stops.length-1,i),start=current,delta=marks[target]-start
    api.tween(Math.min(1700,p.duration*(.08+.5*Math.abs(delta)/(total||1))),t=>draw(start+delta*(.5-.5*Math.cos(t*Math.PI))))
    report(target)
  }
  let drag=null
  function nearest(e){
    const b=map.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
    let best=Infinity,d=0
    for(let i=1;i<route.length;i++){
      const a=route[i-1],z=route[i],u=a[0]*b.width/1100,v=a[1]*b.height/570
      const dx=z[0]*b.width/1100-u,dy=z[1]*b.height/570-v
      const f=bounded(0,1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1))
      const r=Math.hypot(x-u-dx*f,y-v-dy*f)
      if(r<best){best=r;d=distances[i-1]+f*(distances[i]-distances[i-1])}
    }
    return d
  }
  api.on(town,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();town.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,moved:false}
  })
  api.on(town,'pointermove',e=>{
    if(!drag||!town.hasPointerCapture(e.pointerId))return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true
    if(drag.moved)draw(nearest(e))
  })
  api.on(town,'pointerup',e=>{
    if(!drag||!e.isPrimary)return
    if(!drag.moved){
      const hit=icons.findIndex(({panel})=>{const b=panel.getBoundingClientRect();return e.clientX>b.left&&e.clientX<b.right&&e.clientY>b.top&&e.clientY<b.bottom})
      const d=nearest(e)
      walk(hit>=0?hit:marks.reduce((a,x,i)=>Math.abs(x-d)<Math.abs(marks[a]-d)?i:a,0))
    }else walk(selected)
    drag=null
  })
  api.on(town,'lostpointercapture',()=>{if(drag){drag=null;walk(selected)}})
  api.on(town,'keydown',e=>{
    const jump={ArrowLeft:sent-1,ArrowRight:sent+1,Home:0,End:stops.length-1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();walk(jump[e.key])}
  })
  draw(marks[sent])
  function seek(t){draw(total*(.5-.5*Math.cos(Math.PI*t)));report(selected)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
