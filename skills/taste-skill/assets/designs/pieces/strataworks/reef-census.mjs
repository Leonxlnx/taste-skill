export const meta={
  id:'reef-census',title:'Reef census',kind:'component',ratio:1.75,
  tags:['reef ecology','bleaching','transect','conservation'],
  use:'Compare repeated observations of the same coral colonies. The sample series shows counts of visibly pale colonies, with no inference about mortality.',
  interaction:'Choose an observation date to follow changes across the reef. Use arrows to compare adjacent surveys.',
  defaults:{paper:'#002545',ink:'#f6f7df',accent:'#ff684e',font:'DM Sans, Arial, sans-serif',duration:6800,
    label:'bleached colonies',observed:20,
    surveys:[{date:'May',pale:1},{date:'June',pale:4},{date:'July',pale:12},{date:'Aug',pale:16},{date:'Sept',pale:9}]}
}
export function mount(root,p,api){
  const surveys=p.surveys?.length?p.surveys:meta.defaults.surveys,n=surveys.length
  const total=Math.min(70,Math.max(1,Math.round(+p.observed||20)))
  const counts=surveys.map(s=>Math.max(0,Math.min(total,Math.round(+s.pale||0))))
  api.css(`
  .reef,.reef svg{position:absolute;inset:0;width:100%;height:100%}
  .reef{background:radial-gradient(ellipse at 74% -35%,#1484a47d,transparent 71%)}
  .reef svg{cursor:pointer}
  .record{position:absolute;left:5%;top:6%;pointer-events:none;width:43%}
  .fraction{font-weight:500;line-height:.98;letter-spacing:-.08em;font-size:min(10.2cqw,17cqh);font-variant-numeric:tabular-nums}
  .fraction span{font-size:.53em;letter-spacing:-.05em}
  .what{font-size:min(2.07cqw,3.54cqh);letter-spacing:-.035em;margin-top:.7cqh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dates{position:absolute;right:5.2%;top:11.2%;width:48%;display:flex;justify-content:space-between;gap:2%}
  .dates button{position:relative;cursor:pointer;background:transparent;padding:.33em .04em;font-size:min(2.55cqw,4.4cqh);letter-spacing:-.042em;border:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  button[aria-pressed=true]{color:var(--ink);box-shadow:inset 0 -.095em var(--accent)}
  button:hover{color:var(--accent)}
  @container(aspect-ratio < 1){.record{width:91%;top:5%;display:flex;gap:5%;align-items:center}.fraction{font-size:min(16cqw,11cqh);flex-shrink:0}.what{font-size:min(4.5cqw,3cqh);white-space:normal;max-width:11ch}.dates{width:90%;top:19%;right:5%}.dates button{font-size:min(5.2cqw,3.4cqh)}}
  `)
  const wrap=api.el('div',{class:'reef'},root),sea=api.svg('svg',{'aria-hidden':true},wrap)
  const record=api.el('div',{class:'record'},wrap),fraction=api.el('div',{class:'fraction'},record)
  const observed=api.el('b',{},fraction)
  api.el('span',{},fraction,' / '+total);api.el('div',{class:'what'},record,p.label)
  const dates=api.el('div',{class:'dates',role:'group','aria-label':'Reef surveys'},wrap)
  const buttons=surveys.map((s,i)=>{
    const b=api.el('button',{type:'button','aria-label':s.date+', '+counts[i]+' of '+total+' '+p.label},dates,s.date)
    api.on(b,'click',()=>select(i))
    api.on(b,'keydown',e=>{
      const to={ArrowLeft:Math.max(0,i-1),ArrowRight:Math.min(n-1,i+1),Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();buttons[to].focus({preventScroll:true});select(to)}
    })
    return b
  })
  let seed=3411,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const ranks=Array.from({length:total},(_,i)=>i)
  for(let i=total-1;i>0;i--){let j=Math.floor((i+1)*rand());[ranks[i],ranks[j]]=[ranks[j],ranks[i]]}
  const rows=total>7?3:total>3?2:1,perRow=Math.ceil(total/rows)
  const colonies=Array.from({length:total},(_,i)=>{
    const row=Math.floor(i/perRow),col=i%perRow,count=Math.min(total-row*perRow,perRow)
    const group=api.svg('g',{},sea),d=Array(6).fill('')
    const fmt=v=>v.toFixed(1)
    let reach=1
    function branch(x,y,angle,length,level){
      const u=x+Math.sin(angle)*length,v=y-Math.cos(angle)*length
      reach=Math.max(reach,-v+3)
      d[level]+='M'+fmt(x)+' '+fmt(y)+'Q'+fmt((u+x)/2+(rand()-.5)*8)+' '+fmt((y+v)/2)+' '+fmt(u)+' '+fmt(v)
      if(!level)return
      const l=length*(.69+.14*rand())
      branch(u,v,angle*.76+(rand()-.52)*.69,l,level-1)
      branch(u,v,angle*.76+(.46+.62*rand())*(rand()>.5?1:-1),l*(.81+rand()*.36),level-1)
      if(level===2||level===4)branch(x+(u-x)*.63,y+(v-y)*.63,angle*.55+(.6+rand()*.67)*(rand()>.5?1:-1),l*.75,level-2)
    }
    branch(0,0,(rand()-.5)*.51,44,5)
    for(const s of [-1,1])branch(0,-14,s*(.42+.5*rand()),32,4)
    for(let k=5;k>=0;k--)api.svg('path',{d:d[k],fill:'none','stroke-width':[4.8,5.2,6.1,8.4,11.4,19][k],'stroke-linecap':'round'},group)
    return {group,row,reach,rank:ranks[i],x:(col+.5+(rand()-.5)*.19)/count,size:.89+rand()*.28,opacity:.67+row*.14}
  })
  let W,H,position=Math.round((n-1)*.5),index=-1
  function show(x){
    position=x
    const a=Math.floor(x),b=Math.min(a+1,n-1),t=x-a,m=Math.round(x)
    const number=counts[a]+(counts[b]-counts[a])*(t*t*(3-2*t))
    observed.textContent=Math.round(number)
    for(const node of colonies){
      const {group,row,rank,size,opacity}=node
      const pale=Math.max(0,Math.min(1,number-rank))
      group.style.stroke='color-mix(in srgb, var(--ink) '+(pale*100)+'%, var(--accent))'
      group.style.opacity=opacity
      const width=W/Math.min(total,perRow),height=H*(.32+.076*Math.sin(rank*1.89))
      const y=H*(rows===1?1.03:.677+.354*row/(rows-1))
      const scaleX=Math.min(width/122,H/365)*size,scaleY=Math.min(height/133*size*(rows===1?1.5:1),(y-H*.311)/node.reach)
      group.setAttribute('transform','translate('+W*node.x+' '+y+')scale('+scaleX+' '+scaleY+')skewX('+(2.6*Math.sin(x*4+rank))+')')
    }
    if(m===index)return
    const last=index;index=m
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===m))
    if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:m},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{W=w;H=h;show(position)})
  function select(i){const from=position;api.tween(770+290*Math.abs(i-from),t=>show(from+(i-from)*t))}
  api.on(sea,'click',()=>select((index+1)%n))
  const seek=t=>show(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
