export const meta={
  id:'potluck-porcelain',title:'Potluck porcelain',kind:'component',ratio:1.55,
  tags:['guests','supper','seating','illustration'],
  use:'Locate a guest at a potluck and see what they are bringing.',
  interaction:'Touch a name on the china or move clockwise with the arrow keys.',
  defaults:{
    paper:'#164e44',ink:'#0b423e',accent:'#e5ec7a',font:'Fraunces, Georgia, serif',
    china:'#fffdf1',glaze:'#2049a5',linen:'#ee7950',
    guests:['Rosa','Otis','Mara','Coco','Arjun','Lou','Lia','Cal'],
    dishes:['Lemon tart','Market greens','Wild garlic pesto','Ginger soda','Chilli crisp','Olive bread','Tomato salad','Sweet corn'],
    duration:1340
  }
}
export function mount(root,p,api){
  const names=p.guests.length?p.guests:meta.defaults.guests
  const n=names.length
  for(const key of ['china','glaze','linen'])root.style.setProperty('--'+key,p[key])
  api.css(`
    .weave{position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 2.1cqmin,#0001 2.1cqmin 2.35cqmin)}
    .table{position:absolute;isolation:isolate;inset:4% 5%;border-radius:49%;background:var(--accent);box-shadow:0 .7cqmin 0 color-mix(in srgb,var(--accent),black 26%),.3cqmin 2cqmin 4cqmin #001d1aaa}
    .table:before,.table:after{z-index:-1;content:'';position:absolute;border-radius:inherit;inset:2.5%;border:.22cqmin dashed currentColor;opacity:.5}
    .table:after{inset:3.75%;border-style:solid;border-width:.17cqmin}
    .place{position:absolute;aspect-ratio:1;display:grid;place-items:center;background:none;padding:0;border:0;border-radius:50%;cursor:pointer;color:var(--glaze);isolation:isolate}
    .place:before{content:'';position:absolute;z-index:-1;left:-9%;width:118%;height:84%;
      transform:rotate(var(--turn));background:repeating-linear-gradient(0deg,#fff3 0 1%,transparent 1% 4%),repeating-linear-gradient(90deg,transparent 0 4%,#fff5 4% 7%),var(--linen);
      box-shadow:0 .1em .14em #35331540}
    .place:after{content:'';position:absolute;inset:0;border-radius:50%;z-index:-1;
      background:radial-gradient(circle,#fff0 39%,#63594015 43%,#8c8a7726 48%,#fff8 52%,transparent 57%),var(--china);
      box-shadow:0 .35cqmin .4cqmin #37290033,.26cqmin .7cqmin 1.2cqmin #44310036,inset 0 -.22cqmin .32cqmin #6a6b5150}
    .place svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .place span{z-index:1;max-width:76%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.06em;line-height:1.24}
    .place:focus-visible{outline:.55cqmin solid var(--ink);outline-offset:.45cqmin}
    .place[aria-pressed=true]:after{background:var(--glaze)}.place[aria-pressed=true]{color:var(--china)}
    .place:hover span{text-decoration:underline;text-underline-offset:.12em;text-decoration-thickness:.05em}
    .feast{position:absolute;left:50%;top:50%;width:49%;transform:translate(-50%,-50%);text-align:center;pointer-events:none}
    .feast svg{display:block;width:40%;height:6cqmin;margin:0 auto 1.4cqmin;overflow:visible}
    .name{display:block;font-weight:450;line-height:.96;letter-spacing:-.072em;padding-right:.07em;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .dish{display:block;font:600 2.9cqmin/1.1 'DM Sans',sans-serif;letter-spacing:-.025em;margin-top:1.65cqmin;overflow-wrap:anywhere}
    @container (max-aspect-ratio:1/1){.table{inset:4% 4.5%}.feast{width:42%}.dish{font-size:3.4cqmin}}
  `)
  const table=api.el('div',{class:'table'},api.el('div',{class:'weave'},root))
  const feast=api.el('div',{class:'feast','aria-live':'polite'},table)
  const motif=api.svg('svg',{viewBox:'-105 -27 210 54',fill:'currentColor','aria-hidden':true},feast)
  for(const side of [-1,1]){
    const g=api.svg('g',{transform:`scale(${side} 1)`},motif)
    api.svg('path',{d:'M7 16Q30 -6 99 3 Q47 0 7 19Z M18 10 Q22 -16 49 -20 Q42 0 18 10Z M32 6 Q58 4 76 17 Q55 24 32 6Z M55 3 Q70 -16 100 -13 Q83 1 55 3Z'},g)
  }
  api.svg('path',{d:'M0 5C-22 -8 -4 -28 0 -18 C4 -28 22 -8 0 5Z'},motif)
  const guest=api.el('span',{class:'name'},feast),dish=api.el('span',{class:'dish'},feast)
  const plates=names.map((name,i)=>{
    const b=api.el('button',{class:'place',type:'button','aria-label':[name,p.dishes[i]].filter(Boolean).join(', ')},table)
    const plate=api.svg('svg',{viewBox:'-56 -56 112 112','aria-hidden':true,fill:'none',stroke:'currentColor'},b)
    for(const r of [43.5,47,51]) api.svg('circle',{r,'stroke-width':r===47?4:.9,'stroke-dasharray':r===47?'1 5.15':null},plate)
    for(const top of [-1,1]){
      const sprig=api.svg('g',{transform:`scale(${top} ${top})`},plate)
      api.svg('path',{d:'M-16 -23 Q0 -29 16 -23'},sprig)
      api.svg('path',{fill:'currentColor',stroke:'none',d:'M-11 -24Q-24 -22 -23 -16Q-15 -15 -11 -24M-6 -26Q-11 -33 -20 -30Q-16 -23 -6 -26M0 -26Q-8 -31 0 -38Q7 -31 0 -26M7 -25Q11 -34 21 -30Q15 -23 7 -25M12 -24Q25 -22 23 -16Q15 -16 12 -24'},sprig)
    }
    api.el('span',{},b,name)
    api.on(b,'click',()=>choose(i))
    api.on(b,'keydown',e=>{
      const dir=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key]
      if(!dir)return
      e.preventDefault()
      const j=(i+dir+n)%n
      plates[j].focus({preventScroll:true})
      choose(j)
    })
    return b
  })
  let current=-1,phase=0
  const mod=x=>(x%n+n)%n
  function pose(a){
    phase=a
    const index=mod(Math.round(a))
    if(index!==current){
      guest.textContent=names[index]
      dish.textContent=p.dishes[index]||''
      guest.style.fontSize=Math.min(13.7,66/Math.max(1,String(names[index]).length))+'cqmin'
      plates.forEach((plate,i)=>{
        plate.setAttribute('aria-pressed',i===index)
        plate.tabIndex=i===index?0:-1
      })
      current=index
    }
    const bend=Math.sin(Math.PI*a)
    feast.style.transform=`translate(-50%,-50%) scale(${1-.08*bend*bend})`
    motif.style.transform=`rotate(${Math.sin(2*Math.PI*a)*5}deg)`
    plates.forEach((plate,i)=>{
      const delta=Math.min(mod(i-a),mod(a-i))
      const weight=Math.max(0,1-delta)**2
      plate.style.transform=`translate(-50%,-50%) scale(${1+.11*weight}) rotate(${5*weight}deg)`
    })
  }
  api.resize(()=>{
    const w=table.clientWidth||1,h=table.clientHeight||1
    const size=Math.min(Math.min(w,h)*.237,Math.PI*Math.min(w,h)*.67/n)
    const rx=w/2-size*.74,ry=h/2-size*.74
    plates.forEach((plate,i)=>{
      const a=i*Math.PI*2/n
      plate.style.left=(50+100*rx*Math.sin(a)/w)+'%'
      plate.style.top=(50-100*ry*Math.cos(a)/h)+'%'
      plate.style.width=size+'px'
      plate.style.fontSize=size*Math.min(.185,1.1/Math.max(1,String(names[i]).length))+'px'
      plate.style.setProperty('--turn',((i*37)%29-14)+'deg')
    })
  })
  function choose(i){
    const from=phase
    let dist=mod(i-from)
    if(dist>n/2)dist-=n
    api.tween(.42*p.duration,t=>pose(from+dist*t*t*(3-2*t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function seek(t){pose(Math.min(3,n-1)*t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  seek(0)
  return {seek,play}
}
