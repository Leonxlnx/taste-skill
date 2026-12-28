export const meta={
  id:'fall-line-pass', title:'Fall line pass', kind:'component',
  tags:['alpine','chapter','diagonal','field guide'],
  use:'Cut three chapters of a mountain journal along the incline of a pass.',
  interaction:'Choose a slope by touch, or use the arrows and Enter. Tap an open chapter or press Escape to see all three.',
  ratio:1.75,
  defaults:{
    paper:'#192a36',ink:'#f7fbff',accent:'#e3ff52',font:'Anton, Impact, sans-serif',
    images:['@alpine/7','@alpine/2','@alpine/4'],
    chapters:['Summit','Ridge','Glacier'], captions:['The last pitch','Across the saddle','Reading the ice'],
    label:'Descent', duration:975
  }
}

export function mount(root,p,api){
  api.css(`
    .massif,.zone{position:absolute;inset:0}
    .zone{padding:0;border:0;background:var(--paper);width:100%;height:100%;cursor:pointer;touch-action:manipulation}
    .zone img,.veil{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;pointer-events:none}
    .veil{background:linear-gradient(100deg,#0213258a 0%,#02132525 75%),linear-gradient(0deg,#07152569,transparent 55%)}
    .zone span{position:absolute;pointer-events:none;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ridge{line-height:1.24;letter-spacing:-.026em;text-transform:uppercase;text-align:center;text-shadow:0 .4cqh 1.8cqh #10203338}
    .essay{font:600 min(2.6cqw,4.4cqh)/1.3 Manrope,Arial,sans-serif;left:5%;width:90%;text-align:left}
    .zone:nth-child(2) .ridge,.zone:focus-visible .ridge{color:var(--accent)}
    .zone:focus-visible .ridge{text-decoration:underline .05em;text-underline-offset:.06em}
    @media(hover:hover){.zone:hover .ridge{color:var(--accent);text-decoration:underline .045em;text-underline-offset:.07em}}
    @container(aspect-ratio < 1){.essay{font-size:4.4cqw}}
  `)
  const holder=api.el('div',{class:'massif',role:'group','aria-label':p.label},root)
  const slopes=[0,1,2].map(i=>{
    const chapter=String(p.chapters[i]||meta.defaults.chapters[i])
    const b=api.el('button',{class:'zone',type:'button','aria-label':chapter},holder)
    const photo=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},b)
    api.el('div',{class:'veil'},b)
    const title=api.el('span',{class:'ridge'},b,chapter)
    const line=api.el('span',{class:'essay'},b,p.captions[i])
    api.on(b,'click',()=>select(active===i?-1:i))
    return {b,photo,title,line,chapter}
  })
  let W=1,H=1,active=-1
  let weights=[0,0,0]
  const target=i=>slopes.map((_,j)=>Number(j===i))
  function draw(state){
    weights=state
    const sum=weights.reduce((a,b)=>a+b)
    const slope=Math.min(.33,W/Math.max(H,1)*.29)*(1-sum)
    const rotate=-Math.atan2(slope*H,W)
    let top=0
    slopes.forEach(({b,photo,title,line,chapter},i)=>{
      const depth=(1-sum)/3+state[i],bottom=top+depth
      const spread=50*slope
      const u=top*100,d=bottom*100
      const a=i===0?0:spread,v=i===2?0:spread
      b.style.clipPath='polygon(0 '+(u+a)+'%,100% '+(u-a)+'%,100% '+(d-v+.09)+'%,0 '+(d+v+.09)+'%)'
      const own=state[i],x=.5+(i-1)*.176*(1-sum)
      const y=(bottom+top)/2+(.5-x)*slope+.155*own
      const span=(.605+.29*own)*W
      const size=Math.min((.235+.135*own)*H,span/(chapter.length*.56+.1))
      Object.assign(title.style,{
        transform:'translate(-50%,-50%) rotate('+rotate+'rad)',
        width:span+'px',fontSize:size+'px',top:100*y+'%',left:100*x+'%',
        opacity:Math.min(1,depth*5)
      })
      // Keep the summit of each source inside its sloping aperture.
      const photoHeight=Math.min(1,depth+slope+.09)
      photo.style.height=photoHeight*100+'%'
      photo.style.top=Math.min(1-photoHeight,Math.max(0,top-(photoHeight-depth)/2))*100+'%'
      photo.style.objectPosition='50% '+[52,55,50][i]+'%'
      photo.style.transform='scale('+(1+.075*(1-own))+')'
      line.style.top=(92-5*own)+'%'
      line.style.opacity=Math.max(0,own*5-4)
      top=bottom
    })
  }
  function focusMode(i){
    active=i
    slopes.forEach(({b,chapter,line},j)=>{
      b.inert=i>=0 && i!==j
      b.setAttribute('aria-expanded',String(i===j))
      b.setAttribute('aria-label',chapter+(i===j?' — '+line.textContent+'. Close chapter':''))
    })
  }
  function select(index){
    const from=weights,to=target(index)
    focusMode(index)
    api.tween(p.duration*.82,t=>{
      const s=t*t*t*(10+t*(-15+6*t))
      draw(to.map((end,j)=>from[j]+(end-from[j])*s))
    })
    if(index>=0) root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(holder,'keydown',e=>{
    if(e.key==='Escape' && active>=0){e.preventDefault();select(-1);return}
    const step={ArrowUp:-1,ArrowLeft:-1,ArrowRight:1,ArrowDown:1}[e.key]
    if(!step)return
    e.preventDefault()
    const index=(slopes.findIndex(o=>o.b===e.target)+3+step)%3
    if(active>=0)select(index)
    slopes[index].b.focus({preventScroll:true})
  })
  function seek(t){focusMode(t>0?1:-1);draw([0,t*t*(3-2*t),0])}
  api.resize((w,h)=>{W=w;H=h;draw(weights)})
  focusMode(-1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
