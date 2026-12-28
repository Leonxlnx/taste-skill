export const meta={
  id:'egli-room-keys',kind:'layout',brand:'Pension Egli',title:'Choose a key',role:'chooser',
  parts:['noon-corner'],tags:['rooms','hotel','pricing','keys','interior'],ratio:1.55,
  use:'Compare the three rooms and work out a price for the whole stay, including breakfast.',
  interaction:'Choose an enamel key or swipe the room. Use the left and right arrows on the keys, then change the number of nights below.',
  defaults:{brandName:'Pension Egli',paper:'#eef2e8',ink:'#103d3c',accent:'#aa392a',font:'Newsreader, Georgia, serif',duration:1140,
    images:['@rooms/9','@rooms/4','@rooms/0'],
    rooms:[
      {name:'Garden room',rate:165,detail:'A double on the ground floor. No stairs, and just a few steps to the apple trees.',alt:'Daylight falling across a bed near a large window'},
      {name:'The lookout',rate:195,detail:'A double at the top of the house. Two flights up, with a view from the pillows.',alt:'Bedding in the foreground and daylight through the bedroom window'},
      {name:'Pine room',rate:180,detail:'On the first floor, above the kitchen. We can make up two singles or one big bed.',alt:'A seating area framed by warm wooden panels'}]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,svg,on}=api
  const rooms=meta.defaults.rooms.map((item,i)=>({...item,...p.rooms?.[i]}))
  const photos=p.images?.length?p.images:[null]
  api.css(`
    .house{position:absolute;inset:0;display:grid;grid-template-columns:53fr 47fr;text-align:center}
    .room{height:100%;width:100%;touch-action:pan-y;position:relative;cursor:grab;min-width:0;overflow:hidden}
    .room:active{cursor:grabbing}
    .view{width:100%;height:100%;display:block;position:relative;overflow:hidden;user-select:none;pointer-events:none}
    .view img{width:100%;height:100%;display:block;object-fit:cover}
    .room-text{position:relative;min-width:0;display:grid;grid-template-rows:45% 55%}
    button{background:none;border:none;padding:0;cursor:pointer;touch-action:manipulation}
    .keys{display:flex;align-items:center;justify-content:center;gap:min(1.05cqw,2cqh);padding-top:3cqh}
    .key{width:min(11.9cqw,20.9cqh);height:min(18.9cqw,33.2cqh);display:flex;align-items:center;justify-content:center;color:var(--ink);-webkit-tap-highlight-color:transparent}
    .key svg{height:100%;width:100%;overflow:visible;display:block;pointer-events:none}
    .swing{transform-origin:75px 15px;transform:rotate(var(--angle));transition:transform .85s cubic-bezier(.15,.83,.3,1.24)}
    .key:is(:hover,:focus-visible) .swing{transform:rotate(-8deg)}
    .key[aria-pressed=true]{color:var(--accent)}
    .key[aria-pressed=true] .swing{transform:rotate(5deg)}
    .fob{filter:drop-shadow(.6px 1.5px 1.1px #1a210c61) drop-shadow(4px 8px 6px #1a210c1f)}
    .key text{font:500 73px var(--font);font-variant-numeric:lining-nums;letter-spacing:-.05em;fill:#fff6d8}
    .information{display:flex;flex-direction:column;justify-content:center;align-items:center;padding:0 6% 6cqh;min-height:0}
    .name{margin:0;max-width:100%;font-size:min(5.35cqw,9.5cqh);line-height:1;font-weight:450;letter-spacing:-.063em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:.12em .08em 0}
    .detail{font-family:"DM Sans",Arial,sans-serif;font-size:clamp(14px,min(1.43cqw,2.55cqh),23px);line-height:1.46;
      margin:1.7cqh 0 0;width:min(34cqw,25em);letter-spacing:-.023em;text-wrap:pretty;overflow-wrap:anywhere;min-height:4.38em;
      display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .total{display:flex;align-items:center;justify-content:center;flex-wrap:nowrap;gap:min(1.65cqw,3cqh);margin:3.1cqh 0 0;
      font-family:"DM Sans",Arial,sans-serif;font-size:clamp(14px,min(1.45cqw,2.7cqh),23px);font-weight:550;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
    .total button{display:grid;place-items:center;width:max(42px,3.8cqw);min-height:max(42px,5.6cqh)}
    .total svg{width:1.1em;height:1.1em}
    .total button:hover:enabled{color:var(--accent)}
    .total button:disabled{opacity:.33;cursor:default}
    .counter{display:flex;align-items:center}
    .count{min-width:4.4em;white-space:nowrap}
    .price{white-space:nowrap;font-size:1.35em;letter-spacing:-.042em;color:var(--accent)}
    .price::before{content:'';display:inline-block;height:.9em;width:1px;margin-right:min(2.75cqw,4.2cqh);vertical-align:-.06em;background:currentColor;opacity:.5}
    .included{margin:1cqh 0 0;font:450 clamp(12px,min(1.13cqw,2.05cqh),18px)/1.35 "DM Sans",Arial,sans-serif;letter-spacing:-.01em}
    @container (max-aspect-ratio: 11/10){
      .house{grid-template-columns:100%;grid-template-rows:43% 57%}
      .room-text{grid-template-rows:34% 66%}
      .keys{gap:min(3.2cqw,2cqh);padding-top:0;transform:translateY(-1.3cqh)}
      .key{width:min(25cqw,14.4cqh);height:min(39.8cqw,22.9cqh)}
      .information{padding:0 4cqw 2.8cqh}
      .name{font-size:min(11.8cqw,6.6cqh)}
      .detail{font-size:clamp(13px,min(4.1cqw,2.3cqh),20px);line-height:1.37;margin:1.05cqh 0 0;min-height:4.11em;width:min(83cqw,24em)}
      .total{font-size:clamp(14px,min(4.3cqw,2.53cqh),21px);margin-top:2.05cqh;gap:min(3cqw,2.4cqh)}
      .total button{width:max(41px,10.8cqw)}
      .price::before{margin-right:min(5.2cqw,4.3cqh)}
      .included{margin-top:.7cqh;font-size:clamp(12px,min(3.35cqw,1.87cqh),17px)}
    }
    @container (max-height:550px) and (max-aspect-ratio:11/10){
      .house{grid-template-rows:34% 66%}
      .room-text{grid-template-rows:28% 72%}
      .key{height:20cqh;width:13cqh}
      .name{font-size:6.3cqh}
      .detail{font-size:min(3.35cqh,3.9cqw);min-height:0}
      .total{margin-top:1cqh;font-size:min(3.6cqh,4cqw)}
      .included{font-size:min(3.1cqh,3.65cqw)}
      .total button{min-height:9cqh}
    }
    @container (min-aspect-ratio:11/10) and (max-width:800px){
      .room-text{grid-template-rows:40% 60%}
      .room{min-height:0}
      .information{padding:0 4% 2cqh}
      .total,.detail{font-size:min(2cqw,3.45cqh)}
      .detail{width:94%;line-height:1.3;min-height:3.9em}
      .total{margin-top:2cqh}
      .total button{width:5.8cqw;min-height:9.5cqh}
      .included{font-size:min(1.75cqw,2.9cqh)}
    }
  `)
  const house=el('section',{class:'house','aria-label':'Choose a room at '+brandName},root)
  const room=el('div',{class:'room'},house)
  const planes=[0,1].map(()=>{
    const face=el('div',{class:'view'})
    const image=el('img',{alt:'',draggable:false},face)
    return {face,image,index:-1}
  })
  function load(side,i){
    const view=planes[side]
    if(view.index===i)return
    view.index=i
    view.image.alt=rooms[i].alt
    if(photos[i%photos.length])view.image.src=photos[i%photos.length]
    view.image.style.objectPosition=['51% 58%','50% 61%','54% 60%'][i]
  }
  load(0,0);load(1,1)
  const noon=api.transition('noon-corner',room,planes[0].face,planes[1].face,{
    paper:'#192826',ink:p.ink,accent:'#fff2c9',duration:p.duration})
  const text=el('div',{class:'room-text'},house)
  const rack=el('div',{class:'keys',role:'group','aria-label':'Room keys'},text)
  // Each key hangs from the same two-part brass ring, behind a bevelled enamel fob.
  function key(button,i){
    const icon=svg('svg',{viewBox:'0 0 150 238','aria-hidden':true},button)
    const defs=svg('defs',{},icon)
    const metal='egli-metal-'+i,glass='egli-glass-'+i
    const gold=svg('linearGradient',{id:metal,x1:'10%',y1:'3%',x2:'90%',y2:'94%'},defs)
    ;['#724821','#f1cb83','#aa773b','#ffe3aa','#97662e','#e7ba6a','#674723'].forEach((c,j)=>svg('stop',{offset:j/6,'stop-color':c},gold))
    const gloss=svg('linearGradient',{id:glass,x2:'.72',y2:'1'},defs)
    for(const [offset,color,alpha] of [[0,'#fff',.25],[.38,'#fff',.04],[.7,'#000',.04],[1,'#000',.24]])
      svg('stop',{offset,'stop-color':color,'stop-opacity':alpha},gloss)
    const brass='url(#'+metal+')'
    const path=(g,d,attrs={})=>svg('path',{d,...attrs},g)
    const pin=svg('circle',{cx:75,cy:15,r:8.4,fill:brass,stroke:'#6f4827','stroke-width':.85},icon)
    pin.style.filter='drop-shadow(2px 3px 2px #3024084a)'
    path(icon,'M72 17L78 13',{fill:'none',stroke:'#724821','stroke-width':1.4})
    const swing=svg('g',{class:'swing'},icon)
    swing.style.setProperty('--angle',[-4,3,-4][i]+'deg')
    const ring={fill:'none',stroke:brass,'stroke-width':5,'stroke-linecap':'round'}
    path(swing,'M88 60C111 28 85 1 66 13C42 26 48 60 74 62',ring)
    const blade=svg('g',{transform:'rotate(-24 76 41)'},swing)
    path(blade,'M67 28Q76 24 85 28L91 36V52L83 61V105L89 110V118H83V132L94 136V145H86V151H94V157H70V61L61 51V36ZM71 39a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z',
      {fill:brass,'fill-rule':'evenodd',stroke:'#926337','stroke-width':1})
    path(blade,'M74 63V151M86 136V143',{fill:'none',stroke:'#f4d492','stroke-width':2})
    const plate=svg('g',{class:'fob'},swing)
    const edge='M57 55Q75 29 93 55L126 112Q134 128 126 145L93 205Q75 235 57 205L24 145Q16 128 24 112Z'
    path(plate,edge,{fill:brass,stroke:'#927044','stroke-width':1.6,transform:'translate(1 3)'})
    path(plate,edge,{fill:'currentColor',stroke:brass,'stroke-width':3.5})
    path(plate,edge,{fill:'url(#'+glass+')'})
    path(plate,edge,{fill:'none',stroke:'#fff0cd','stroke-width':1.2,opacity:.81,transform:'translate(75 130) scale(.886 .933) translate(-75 -130)'})
    svg('circle',{cx:75,cy:65,r:7,fill:'#2b2418',stroke:brass,'stroke-width':3},plate)
    path(swing,'M54 23C45 47 59 64 75 64',ring)
    path(swing,'M53 29Q51 46 63 56',{stroke:'#ffeabd','stroke-width':1,fill:'none'})
    svg('text',{x:73,y:148,'text-anchor':'middle'},plate,String(i+1))
    path(plate,'M2 32Q13 24 11 7Q28 10 38 22Q49 21 62 14L60 5L67 8L72 2L76 9L83 3L89 11Q111 10 126 27L119 29L125 32Q112 41 93 43L84 52L77 43Q62 42 46 32Q28 26 16 42L11 37ZM102 18Q95 27 99 37Q100 29 106 21ZM112 22a3.1 3.1 0 1 0 .1 .1ZM84 16L84 32L90 17ZM69 17L72 30L76 16ZM55 21L61 29L61 20Z',{fill:'#fff6d8','fill-rule':'evenodd',transform:'translate(54 161) scale(.333)'})
  }
  const keys=rooms.map((r,i)=>{
    const b=el('button',{class:'key',type:'button','aria-label':'Key '+(i+1)+', '+r.name+', CHF '+r.rate+' a night'},rack)
    key(b,i)
    on(b,'click',()=>choose(i))
    on(b,'keydown',e=>{
      const to={ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3,Home:0,End:2}[e.key]
      if(to==null)return
      e.preventDefault();keys[to].focus();choose(to)
    })
    return b
  })
  const info=el('div',{class:'information'},text)
  const name=el('h2',{class:'name','aria-live':'polite'},info)
  const detail=el('p',{class:'detail'},info)
  const total=el('div',{class:'total'},info)
  const counter=el('div',{class:'counter',role:'group','aria-label':'Length of stay'},total)
  function change(n){
    const b=el('button',{type:'button','aria-label':n===1?'Add a night':'Remove a night'},counter)
    const s=svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},b)
    svg('path',{d:'M2 10H18'+(n>0?'M10 2V18':''),stroke:'currentColor','stroke-width':1.55},s)
    on(b,'click',()=>{nights=Math.min(30,Math.max(1,nights+n));price()})
    return b
  }
  const less=change(-1)
  const count=el('span',{class:'count'},counter)
  const more=change(1)
  const amount=el('output',{class:'price','aria-live':'polite','aria-atomic':'true'},total)
  el('p',{class:'included'},info,'Room total with breakfast for two')
  let nights=1,index=-1,pos=0,grab
  function price(){
    const rate=Number(rooms[index].rate)
    const sum=nights*(rate>0?rate:meta.defaults.rooms[index].rate)
    count.textContent=nights+(nights===1?' night':' nights')
    amount.textContent='CHF '+sum.toLocaleString('de-CH',{maximumFractionDigits:2})
    amount.setAttribute('aria-label',count.textContent+', total '+amount.textContent)
    less.disabled=nights<=1;more.disabled=nights>=30
  }
  function show(i,announce=false){
    if(i===index)return
    index=i
    name.textContent=rooms[i].name;detail.textContent=rooms[i].detail
    keys.forEach((key,j)=>key.setAttribute('aria-pressed',String(i===j)))
    price()
    if(announce)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function reveal(t){pos=t;noon.seek(t)}
  function choose(i){
    const side=pos>=.46?1:0
    const goal=planes[side].index===i?side:1-side
    if(goal===pos&&planes[side].index===i)return
    if(planes[goal].index!==i){load(goal,i);reveal(side)}
    show(i,true)
    const from=pos
    api.tween(p.duration*Math.abs(goal-from),t=>reveal(from+(goal-from)*t))
  }
  on(room,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    grab={id:e.pointerId,x:e.clientX,y:e.clientY};room.setPointerCapture(e.pointerId)
  })
  on(room,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=e.clientX-grab.x,dy=e.clientY-grab.y
    grab=null
    if(Math.abs(dx)>Math.max(28,Math.abs(dy)))choose((index+(dx<0?1:2))%3)
    else if(Math.hypot(dx,dy)<8)choose((index+1)%3)
  })
  on(room,'pointercancel',()=>{grab=null})
  function seek(t){load(0,0);load(1,1);show(t>=.46?1:0);reveal(t)}
  show(0)
  return{seek,play(){choose((index+1)%3)}}
}
