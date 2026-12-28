export const meta = {
  id:'orchard-overprint',title:'Orchard overprint',kind:'component',ratio:1.55,
  tags:['garden','photography','wayfinding','woodcut','parterre'],
  use:'A four-bed parterre for a botanical collection. A rubbing of each planting opens into a close study of its leaves or flowers.',
  interaction:'Press any carved bed or use the arrow keys to print its photograph and follow the path from the centre.',
  defaults:{
    paper:'#fff6da',ink:'#193f2e',accent:'#c82846',leaf:'#abc683',
    font:'Fraunces, Georgia, serif',duration:5400,initial:1,
    images:['@garden/2','@garden/3','@garden/0','@garden/4'],
    points:[
      {name:'Fernery',caption:'Under the orchard wall'},
      {name:'Peonies',caption:'East of the fountain'},
      {name:'Calla lilies',caption:'Beside the long pool'},
      {name:'Plantains',caption:'Through the warm house'}
    ]
  }
}
let serial=0
export function mount(root,p,api){
  const stops=meta.defaults.points.map((s,i)=>p.points?.[i]??s)
  const images=Array.isArray(p.images)?p.images:[]
  const {paper,ink,accent,leaf}=p
  const prefix='parterre-'+(++serial)+'-'
  api.css(`
  .garden{position:absolute;inset:0;user-select:none;isolation:isolate}
  .garden svg{width:100%;height:100%;display:block}
  .garden [role=button]{cursor:pointer;touch-action:manipulation;outline:none}
  .print{transition:opacity .2s ease-out}
  .bed:hover .print{opacity:.77}
  .bed:focus-visible .edge{stroke:var(--accent);stroke-width:11}
  .inscription{position:absolute;left:31%;right:31%;top:50%;text-align:center;pointer-events:none;transform:translateY(-46%)}
  .inscription b{display:block;font:480 min(5.5cqw,8.5cqh)/1.14 var(--font);letter-spacing:-.061em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .inscription span{display:-webkit-box;overflow:hidden;overflow-wrap:anywhere;-webkit-line-clamp:2;-webkit-box-orient:vertical;max-width:18em;margin:1.25cqh auto 0;font:500 min(1.7cqw,3cqh)/1.17 'DM Sans',Arial,sans-serif;letter-spacing:-.03em;text-wrap:balance}
  @container(max-aspect-ratio:1.08){.inscription{left:30%;right:30%}.inscription b{font-size:min(7cqw,7cqh);white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.inscription span{font-size:min(3cqw,2.7cqh);max-width:11em}}
  `)
  const garden=api.el('div',{class:'garden',role:'group','aria-label':'Garden beds'},root)
  const svg=api.svg('svg',{viewBox:'0 0 1100 700',preserveAspectRatio:'none'},garden)
  const defs=api.svg('defs',{},svg)
  const path=(g,d,fill,stroke,width=1,extra={})=>api.svg('path',{d,fill,stroke,'stroke-width':width,...extra},g)
  const circle=(g,cx,cy,r,fill,stroke,width=1)=>api.svg('circle',{cx,cy,r,fill,stroke,'stroke-width':width},g)
  const cuts=[
    ['M0 64Q4 32 28 6M17 23Q-6 10 5 0Q20 4 17 23M23 15Q29 0 38 3Q36 17 23 15M13 34Q8 14 0 15Q-2 28 13 34M13 35Q20 18 34 22Q29 35 13 35M8 46Q13 35 30 39Q27 51 8 46M6 57Q13 47 25 54Q19 64 6 57',43,62],
    ['M22 18Q-1 0 0 18Q1 32 22 24Q4 42 21 45Q37 44 26 24Q51 46 49 23Q46 12 28 19Q46 0 25 0Q7 0 22 18ZM23 24Q5 32 3 48Q24 47 23 24M27 27Q25 47 46 47Q47 31 27 27',54,54],
    ['M-6 46Q3 41 2 17Q5 -4 33 0Q34 19 23 25Q9 32 -6 46M0 49Q8 27 20 24Q32 21 36 11Q46 38 0 49',48,53],
    ['M4 23Q-9 5 19 0Q47 10 32 30Q46 48 20 49Q-1 49 4 23M15 22L5 12M20 33L31 15M19 48L19 9',45,59]
  ]
  const base='M21 338V193C21 90 104 22 201 22H533V185C380 188 280 250 275 338Z'
  const outline='M8 337V185C8 88 95 8 196 8H532V172C367 179 269 247 262 338'
  const walk='M550 213C425 211 336 257 311 293C266 248 216 199 170 174'
  const transforms=['','translate(1100 0) scale(-1 1)','translate(1100 700) scale(-1 -1)','translate(0 700) scale(1 -1)']
  const beds=stops.map((s,i)=>{
    const [vine,w,h]=cuts[i]
    const pattern=api.svg('pattern',{id:prefix+'carve'+i,patternUnits:'userSpaceOnUse',width:w,height:h,patternTransform:'rotate('+[-15,22,32,-23][i]+')'},defs)
    api.svg('rect',{width:w,height:h,fill:i%2?leaf:ink},pattern)
    path(pattern,vine,i%2?ink:leaf,i%2?ink:paper,1)
    if(i===1)circle(pattern,24,21,6,paper)
    if(i===3)path(pattern,'M19 46L19 9M18 31L8 16M19 23L28 12','none',leaf,2.3)
    const tx=transforms[i]||null
    const clip=api.svg('clipPath',{id:prefix+'bed'+i},defs)
    path(clip,base,ink,null,1,{transform:tx})
    const button=api.svg('g',{class:'bed',role:'button',tabindex:0,'aria-label':String(s.name||'Planting '+(i+1))},svg)
    path(button,outline,'none',ink,2.8,{transform:tx})
    const crop=api.svg('g',{'clip-path':'url(#'+prefix+'bed'+i+')'},button)
    path(crop,base,'url(#'+prefix+'carve'+i+')',null,1,{transform:tx,class:'print'})
    const cx=i===1||i===2?828:272,cy=i<2?166:534
    const opening=api.svg('clipPath',{id:prefix+'leaf'+i},defs)
    const bloom=api.svg('ellipse',{cx,cy,rx:0,ry:0},opening)
    if(images.length)api.svg('image',{x:cx-268,y:cy-190,width:536,height:380,preserveAspectRatio:'xMidYMid slice',href:images[i%images.length],'clip-path':'url(#'+prefix+'leaf'+i+')','pointer-events':'none'},crop)
    else path(crop,base,accent,null,1,{transform:tx,opacity:.45,'clip-path':'url(#'+prefix+'leaf'+i+')'})
    path(button,base,'none',ink,5,{transform:tx,class:'edge'})
    const trace=api.svg('g',{transform:tx,'pointer-events':'none'},button)
    const route=path(trace,walk,'none',paper,9,{pathLength:1,'stroke-linecap':'round'})
    const thread=path(trace,walk,'none',accent,4.2,{pathLength:1,'stroke-linecap':'round'})
    const pin=api.svg('g',{transform:'translate(170 174)'},trace)
    circle(pin,0,0,19,paper);circle(pin,0,0,13,accent);circle(pin,0,0,5,paper)
    api.on(button,'click',()=>select(i))
    api.on(button,'keydown',e=>{
      const key={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,ArrowDown:i<2?3-i:i,ArrowUp:i>=2?3-i:i,Home:0,End:3,Enter:i,' ':i}
      if(!Object.hasOwn(key,e.key))return
      e.preventDefault();select(key[e.key]);beds[key[e.key]].button.focus({preventScroll:true})
    })
    return {button,bloom,route,thread,pin}
  })
  // Carved ornaments sit in the four breaks between the beds.
  const engraving=api.svg('g',{'pointer-events':'none','aria-hidden':true},svg)
  for(const tx of ['translate(550 74)','translate(550 626) rotate(180)','translate(133 350) rotate(-90)','translate(967 350) rotate(90)']){
    const g=api.svg('g',{transform:tx},engraving)
    path(g,'M0 -46V76M-8 -25L0 -53L8 -25L0 -11ZM-9 36L0 23L9 36L0 68Z','none',ink,2.2)
    circle(g,0,7,9,accent);circle(g,0,7,3,paper)
  }
  for(const y of [265,435]){
    const g=api.svg('g',{transform:'translate(550 '+y+')'},engraving)
    path(g,'M-40 0Q-25 -14 -5 -1Q-25 10 -40 0M40 0Q25 -14 5 -1Q25 10 40 0',ink)
    path(g,'M-8 0L0 -14L8 0L0 14Z',accent)
  }
  const inscription=api.el('div',{class:'inscription','aria-live':'polite'},garden)
  const name=api.el('b',{},inscription),caption=api.el('span',{},inscription)
  const initial=Math.max(0,Math.min(3,Math.round(Number(p.initial)||0)))
  let active=-1,requested=initial,state=[]
  const one=i=>beds.map((_,j)=>Number(j===i))
  function print(weights){
    state=weights
    const index=weights.indexOf(Math.max(...weights))
    beds.forEach(({button,bloom,route,thread,pin},i)=>{
      const f=weights[i]
      bloom.setAttribute('rx',333*f);bloom.setAttribute('ry',266*f)
      const length=Math.max(0,Math.min(1,f*1.35-.35))
      route.setAttribute('stroke-dasharray',length+' 2');thread.setAttribute('stroke-dasharray',length+' 2')
      pin.setAttribute('opacity',Math.max(0,(f-.8)*5));route.setAttribute('opacity',f);thread.setAttribute('opacity',f)
      button.setAttribute('aria-pressed',String(index===i))
    })
    if(index!==active){
      active=index;name.textContent=stops[index]?.name??'';caption.textContent=stops[index]?.caption??''
    }
  }
  function report(i){
    if(requested===i)return
    requested=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function select(index){
    const from=state,end=one(index)
    api.tween(Math.min(p.duration,760),t=>print(end.map((v,i)=>from[i]+(v-from[i])*(.5-.5*Math.cos(t*Math.PI)))))
    report(index)
  }
  print(one(initial))
  function seek(t){
    const k=3*t,i=Math.floor(k),f=.5-.5*Math.cos(Math.min(1,(k-i)*1.46)*Math.PI)
    print(one(i).map((w,j)=>w*(1-f)+(j===i+1?f:0)));report(active)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
