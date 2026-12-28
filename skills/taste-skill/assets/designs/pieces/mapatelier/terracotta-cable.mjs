export const meta = {
  id:'terracotta-cable',title:'Terracotta cable',kind:'component',ratio:1.88,
  tags:['altitude','panorama','cable car','tour','illustration'],
  use:'A moving elevation drawing for a mountain tramway. Name the stations, enter their heights in metres and give each one a short field note.',
  interaction:'Pull the landscape left, select a tower, or take the tram with Left and Right. Home and End reach either terminus.',
  defaults:{
    paper:'#ffc3a5',ink:'#481a2a',accent:'#e52d1a',sun:'#fff5cc',middle:'#a13c3e',
    font:'Anton, Impact, sans-serif',duration:6800,initial:1,
    points:[
      {name:'Alber',metres:605,caption:'The last of the pear orchards'},
      {name:'Bellpine',metres:1040,caption:'Pines give way to a shelf of red rock'},
      {name:'Quarry',metres:1415,caption:'An old tram house above the scree'},
      {name:'Crown',metres:1738,caption:'A footpath follows the high ridge'}
    ]
  }
}
let serial=0
export function mount(root,p,api){
  const stops=(Array.isArray(p.points)&&p.points.length?p.points:meta.defaults.points).slice(0,12)
  const metres=stops.map(s=>Math.round(Number(s?.metres)||0))
  const low=Math.min(...metres),rise=Math.max(1,Math.max(...metres)-low)
  const clamp=x=>Math.max(0,Math.min(stops.length-1,Number(x)||0))
  const {ink,paper,accent,sun,middle}=p
  api.css(`
  .valley{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom;outline-offset:-5px}
  .valley:active{cursor:grabbing}.valley:focus-visible{outline:2px solid var(--ink)}
  svg{position:absolute;inset:0;height:100%;width:100%;pointer-events:none}
  .station{position:absolute;top:6.5%;left:5%;right:5%;pointer-events:none}
  .station strong{display:block;font:400 min(11.9cqw,17cqh)/1.07 var(--font);letter-spacing:-.043em;text-transform:uppercase;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:70%}
  .station span{display:block;margin-top:1.3cqh;font:500 min(2.05cqw,3.8cqh)/1.22 'DM Sans',sans-serif;letter-spacing:-.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}
  .height{position:absolute;left:5%;bottom:4%;display:flex;align-items:baseline;color:var(--sun);gap:.2em;font:500 min(4.5cqw,7.3cqh)/1 'Barlow Condensed',Arial,sans-serif;letter-spacing:-.025em;font-variant-numeric:tabular-nums;pointer-events:none}
  .height small{font-size:.58em}
  @container(max-aspect-ratio:1/1){.station strong{font-size:min(17cqw,13cqh);max-width:90%}.station span{font-size:min(4cqw,3.6cqh);max-width:73%;overflow-wrap:anywhere;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.height{font-size:9cqw}}
  `)
  const view=api.el('div',{class:'valley',tabindex:0,role:'slider','aria-label':'Tramway station','aria-valuemin':1,'aria-valuemax':stops.length},root)
  view.style.setProperty('--sun',sun)
  const scene=api.svg('svg',{'aria-hidden':true,preserveAspectRatio:'none'},view)
  const make=(parent,d,fill,stroke,width=1)=>api.svg('path',{d,fill,stroke,'stroke-width':width},parent)
  const group=(parent,transform)=>api.svg('g',{transform},parent)
  const disk=api.svg('circle',{fill:sun},scene)
  const sky=group(scene)
  const crags=group(scene),timber=group(scene),track=group(scene),trees=group(scene)
  const uid='tram-pine-'+(++serial)
  const defs=api.svg('defs',{},scene)
  make(defs,'M0 -100L-10 -66L-6 -68L-16 -42L-9 -46L-20 -17L-3 -23L-3 0L3 0L3 -23L22 -17L9 -46L16 -42L5 -68L10 -66Z').id=uid
  const pine=(g,x,y,h,c)=>api.svg('use',{href:'#'+uid,transform:'translate('+x+' '+y+') scale('+h/100+')',fill:c},g)
  // Reproducible, hand-chosen break points with smaller fractures between them.
  let seed=79
  const jitter=()=>((seed=seed*16807%2147483647)/2147483647-.5)
  function ridge(g,profile,col,detail,light){
    let d='M-1850 735',facets=''
    for(let n=-2;n<=4;n++){
      for(let i=1;i<profile.length;i++){
        const [x0,y0]=profile[i-1],[x1,y1]=profile[i]
        for(let j=0;j<7;j++){
          const x=n*900+x0+(x1-x0)*j/7,y=y0+(y1-y0)*j/7+(j?jitter()*detail:0)
          d+='L'+x.toFixed(1)+' '+y.toFixed(1)
        }
        if(y0<y1&&light){
          const x=n*900+x0
          facets+='M'+x+' '+y0+'l-10 42l15 -8l38 57l-14 -47l40 23Z'
        }
      }
    }
    make(g,d+'L4500 750Z',col)
    if(light)make(g,facets,light).setAttribute('opacity',.38)
  }
  ridge(sky,[[0,317],[122,229],[211,307],[256,291],[319,333],[481,206],[519,238],[548,229],[660,320],[790,264],[900,317]],middle,17,sun)
  sky.setAttribute('opacity',.38)
  ridge(crags,[[0,368],[114,311],[220,394],[330,333],[471,399],[588,290],[637,327],[702,293],[752,321],[811,282],[900,368]],middle,24,paper)
  crags.setAttribute('opacity',.76)
  const field=x=>485+32*Math.sin(x*.0066)+14*Math.cos(x*.015)
  let ground='M-1700 700'
  for(let x=-1700;x<=4460;x+=16)ground+='L'+x+' '+field(x)
  make(timber,ground+'L4460 740Z',middle)
  for(let x=-1470;x<4100;x+=23+15*jitter())pine(timber,x,field(x)+28,56+jitter()*57,middle)
  const pitch=520
  const stations=stops.map((s,i)=>[i*pitch,384-(metres[i]-low)/rise*173])
  const wire=[]
  for(let i=0;i<stations.length;i++){
    const [x,y]=stations[i]
    const tower=group(track,'translate('+x+' '+y+')')
    const h=628-y
    make(tower,'M-27 '+h+'L-7 0H7L27 '+h+'M-32 5H32M-32 13H32M-24 13L-8 39H8L24 13','none',ink,5)
    let braces=''
    for(let j=0;j<8;j++){
      const a=j*h/8,b=(j+1)*h/8,u=6+j*2.5,v=u+2.5
      braces+='M-'+u+' '+a+'L'+v+' '+b+'M'+u+' '+a+'L-'+v+' '+b
    }
    make(tower,braces,'none',ink,2.4)
    if(!i||i===stations.length-1){
      make(tower,'M-46 50H46V480H-46Z',ink)
      make(tower,'M-56 49L-28 33H46L54 49Z',accent,ink,3)
      make(tower,'M-34 60H35V79H-34Z',sun)
      make(tower,'M-13 59V80M12 59V80','none',ink,4)
    }
    const next=stations[i+1]
    if(next)wire.push('M'+x+' '+y+'Q'+(x+pitch/2)+' '+((y+next[1])/2+54)+' '+next.join(' '))
  }
  const route=wire.join(' ')
  if(route){
    make(track,route,'none',ink,3)
    make(track,route,'none',ink,1.3).setAttribute('transform','translate(0 10)')
  }
  const cabin=group(scene)
  make(cabin,'M-14 -6H15L20 -1L15 5H-14L-19 0Z',ink)
  make(cabin,'M2 3L-9 24V37M8 3L-3 25V37','none',ink,4)
  make(cabin,'M-48 38L-37 32H33L46 39L52 86L41 103H-40L-53 86Z',accent,ink,4)
  make(cabin,'M-45 47H43L46 75H-48Z',sun,ink,3)
  make(cabin,'M-47 75L-44 47H-27V75Z',middle)
  make(cabin,'M-27 46V75M-8 45V102M12 45V102M32 46V75','none',ink,3)
  make(cabin,'M-44 87H44','none',sun,3)
  make(cabin,'M-53 39H50M-36 104H34','none',ink,5)
  for(const [x,y] of [[-17,62],[2,60],[22,64]]){
    api.svg('circle',{cx:x,cy:y,r:4,fill:ink},cabin)
    make(cabin,'M'+(x-6)+' 74Q'+x+' '+(y-5)+' '+(x+6)+' 74Z',ink)
  }
  // The passing tree line moves more quickly than the red ridges beyond.
  scene.appendChild(trees)
  function verge(x){return 572+17*Math.sin(x*.006)+14*Math.sin(x*.011)}
  let lip='M-1800 750'
  for(let i=-1800;i<=7200;i+=30)lip+='L'+i+' '+verge(i)
  make(trees,lip+'L7200 750Z',ink)
  for(let i=-1550;i<6700;i+=31+jitter()*18){
    const high=Math.max(0,Math.cos(i*.006+.31))
    pine(trees,i,verge(i)+17,28+high*(73+64*jitter()),ink)
  }
  const station=api.el('div',{class:'station','aria-hidden':true},view)
  const name=api.el('strong',{},station),note=api.el('span',{},station)
  const elevation=api.el('div',{class:'height','aria-hidden':true},view)
  const value=api.el('span',{},elevation);api.el('small',{},elevation,'m')
  let width=1,actual=1,position=clamp(Math.round(p.initial)),selected=-1,request=position,camera=0
  function move(t){
    position=clamp(t)
    const i=Math.floor(position),j=Math.min(i+1,stops.length-1),k=position-i
    const x=pitch*position
    const y=stations[i][1]*(1-k)+stations[j][1]*k+108*k*(1-k)
    camera=width*(.32+.36*position/Math.max(1,stops.length-1))-x
    for(const [g,s] of [[sky,.13],[crags,.31],[timber,.62],[track,1],[trees,1.36]]){
      g.setAttribute('transform','translate('+(camera*s).toFixed(2)+' 0)')
    }
    cabin.setAttribute('transform','translate('+(camera+x-23)+' '+(y-2)+') rotate('+(3.8*Math.sin(k*2*Math.PI))+')')
    const alt=Math.round((384-y)*rise/173+low)
    value.textContent=alt.toLocaleString('en-US')
    const now=Math.round(position)
    if(selected!==now){
      selected=now
      name.textContent=stops[now]?.name??'';note.textContent=stops[now]?.caption??''
      view.setAttribute('aria-valuenow',now+1)
      view.setAttribute('aria-valuetext',name.textContent+', '+metres[now]+' metres. '+note.textContent)
    }
  }
  function report(i){
    if(i===request)return
    request=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    actual=Math.max(w,1);width=Math.min(2080,Math.max(335,650*actual/Math.max(h,1)))
    scene.setAttribute('viewBox','0 0 '+width+' 650')
    disk.setAttribute('cx',width*.79);disk.setAttribute('cy',166);disk.setAttribute('r',Math.min(112,width*.18))
    move(position)
  })
  function go(i){
    const end=clamp(i),start=position
    api.tween(Math.min(p.duration,450+Math.abs(end-start)*930),t=>move(start+(end-start)*(.5-.5*Math.cos(t*Math.PI))))
    report(end)
  }
  let drag=null
  api.on(view,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:position,moved:false}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>5)drag.moved=true
    if(drag.moved)move(drag.from-dx/Math.min(actual*.56,actual*pitch/width))
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const x=(e.clientX-view.getBoundingClientRect().left)*width/actual
    let dest=Math.round((x-camera)/pitch)
    if(dest===selected&&Math.abs(x-camera-pitch*selected)>65)dest+=Math.sign(x-camera-pitch*selected)
    go(drag.moved?selected:dest);drag=null
  })
  api.on(view,'lostpointercapture',()=>{if(drag){drag=null;go(selected)}})
  api.on(view,'keydown',e=>{
    const jump={ArrowLeft:request-1,ArrowRight:request+1,Home:0,End:stops.length-1}
    if(Object.hasOwn(jump,e.key)){e.preventDefault();go(jump[e.key])}
  })
  function seek(t){move((stops.length-1)*(.5-.5*Math.cos(t*Math.PI)));report(selected)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
