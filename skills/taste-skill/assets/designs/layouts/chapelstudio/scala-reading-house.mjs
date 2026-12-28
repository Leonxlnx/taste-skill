export const meta={
  id:'scala-reading-house',title:'Scala Reading House',brand:'Scala',kind:'layout',role:'chooser',
  tags:['library','architecture','interiors','directory','wayfinding'],parts:['house-of-prints'],
  use:'Explore a proposal for a hillside reading house, matching each floor of the model with its interior or outlook.',
  interaction:'Choose a floor by name or on the model. Use Up and Down to follow the stairs. Full view opens the reference photograph, and Escape returns to the plan.',
  ratio:1.55,
  defaults:{
    brandName:'Scala',
    paper:'#e7ecfa',ink:'#161542',accent:'#99e4c3',wall:'#fcfcff',font:'Archivo, Arial, sans-serif',
    images:['@rooms/1','@rooms/2','@rooms/7','@alpine/1'],
    levels:[
      {level:'G',name:'Atrium',caption:'Follow the ramp into the hall.',x:78,y:50},
      {level:'1',name:'Library',caption:'Open shelves face the long windows.',x:303,y:50},
      {level:'2',name:'Quiet room',caption:'Single seats by the east windows.',x:232,y:164},
      {level:'3',name:'Roof walk',caption:'Look across the ridge from the terrace.',x:96,y:72}
    ],
    title:'Scala',subtitle:'Reading House',duration:7000
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .house{position:absolute;inset:0;isolation:isolate;--ease:cubic-bezier(.68,0,.2,1);--face:#fff}
    .aperture,.landing,.landing img,.aperture::after{position:absolute;inset:0;width:100%;height:100%}
    .aperture{overflow:hidden;background:var(--ink);clip-path:polygon(0 0,100% 0,100% 6%,86% 6%,86% 13%,73% 13%,73% 20%,53% 20%,53% 27%,43% 27%,43% 35%,34% 35%,34% 51%,27% 51%,27% 74%,20% 74%,20% 100%,0 100%);transition:clip-path .82s var(--ease)}
    .landing{z-index:0}
    .landing img{display:block;object-fit:cover;object-position:50% 45%}
    .aperture::after{content:'';background:radial-gradient(ellipse 49% 52% at 12% 9%,#080b1bb0,#080b1b89 43%,transparent),linear-gradient(to top,#080c1a8c,transparent 28%);pointer-events:none;transition:opacity .55s}
    .directory{position:absolute;inset:30% .4% 2.6% 28%;transition:translate .72s var(--ease),opacity .38s}
    .name{position:absolute;top:3.9%;left:3.65%;color:var(--face);width:38%;pointer-events:none;transform-origin:0 0;transition:opacity .42s,transform .74s var(--ease)}
    .name strong{display:block;font:490 min(13.5cqw,20cqh)/.98 Newsreader,Georgia,serif;letter-spacing:-.093em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-left:-.04em;padding-top:.12em}
    .name span{display:block;font-weight:510;font-size:min(2.5cqw,3.8cqh);letter-spacing:-.045em;line-height:1.08;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .view{position:absolute;left:3.5%;bottom:4.7%;display:flex;align-items:center;gap:.55em;background:none;color:var(--face);border:0;padding:0;cursor:pointer;min-height:40px;font-weight:540;letter-spacing:-.034em;font-size:min(1.7cqw,2.95cqh)}
    .view svg{width:1.6em;transition:transform .38s}
    .view:hover span{text-decoration:underline;text-underline-offset:.25em}
    .caption{position:absolute;right:4%;bottom:5%;width:61%;text-align:right;color:var(--face);font:440 min(6.7cqw,11cqh)/1 Newsreader,Georgia,serif;letter-spacing:-.065em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .3s;pointer-events:none;padding:.13em 0}
    .expanded .directory{opacity:0;translate:23% 38%}
    .expanded .aperture{clip-path:polygon(0 0,100% 0,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,100% 100%,0 100%)}
    .expanded .aperture::after{background:linear-gradient(to top,#030415bb,transparent 33%)}
    .expanded .name{opacity:0;transform:translateY(-25%)}
    .expanded .caption{opacity:1;transition:opacity .35s .52s}
    .expanded .view svg{transform:rotate(180deg)}
    @container(min-aspect-ratio:1.85){
      .directory{inset:28% 3% 3% 27%}
      .name strong{font-size:19cqh}
    }
    @container(max-aspect-ratio:1.04){
      .aperture{clip-path:polygon(0 0,100% 0,100% 26%,89% 26%,89% 30%,78% 30%,78% 34%,67% 34%,67% 38%,56% 38%,56% 42%,45% 42%,45% 46%,34% 46%,34% 50%,23% 50%,23% 54%,0 54%)}
      .landing{height:56%;transform-origin:50% 0;transition:height .8s var(--ease)}
      .expanded .landing{height:100%}
      .aperture::after{background:radial-gradient(ellipse 78% 30% at 17% 9%,#080b1bc2,#080b1b98 49%,transparent),linear-gradient(to bottom,transparent 25%,#06061385 53%,transparent 55%)}
      .directory{inset:40% 1% 1%}
      .name{left:6.5%;top:3.7%;width:83%}
      .name strong{font-size:min(26cqw,18cqh)}
      .name span{font-size:min(5.5cqw,4.2cqh)}
      .view{left:6.5%;font-size:min(4cqw,3.3cqh);bottom:57%;transition:bottom .82s var(--ease)}
      .expanded .view{bottom:4.8%}
      .caption{bottom:4.8%;width:55%;font-size:8cqw;line-height:1.2}
    }
    @container(min-aspect-ratio:.63) and (max-aspect-ratio:1.04){
      .directory{inset:41% 0 1% 9%}
      .name strong{font-size:min(22cqw,16cqh)}
    }
  `)
  const house=api.el('div',{class:'house'},root)
  const aperture=api.el('div',{class:'aperture'},house)
  const photo=api.el('div',{class:'landing'},aperture)
  const shots=Array.isArray(p.images)?p.images.filter(Boolean):[]
  const levels=(Array.isArray(p.levels)&&p.levels.length?p.levels:meta.defaults.levels).slice(0,6)
  const photos=shots.slice(0,levels.length).map(src=>api.el('img',{src,alt:'',draggable:'false'},photo))
  const name=api.el('div',{class:'name'},house)
  const renamed=brandName!==meta.brand&&p.title===meta.defaults.title
  const heading=api.el('strong',{},name,renamed?brandName:p.title)
  if(renamed){
    const centre=brandName.length/2
    const cut=[...brandName.matchAll(/\s+/g)].sort((a,b)=>Math.abs(a.index-centre)-Math.abs(b.index-centre))[0]?.index
    const split=!!cut&&brandName.length>12
    if(split){
      heading.textContent=brandName.slice(0,cut)+'\n'+brandName.slice(cut).trim()
      heading.setAttribute('aria-label',brandName)
    }
    Object.assign(heading.style,{width:'max-content',whiteSpace:'pre',lineHeight:'1.03',letterSpacing:'-.058em',overflow:'visible'})
    function fit(){
      if(api.signal.aborted||!name.clientWidth)return
      heading.style.removeProperty('font-size')
      const em=heading.clientHeight/(split?2.18:1.15)
      const factor=Math.min(split ? .49 : .95,.98*name.clientWidth/Math.max(1,heading.clientWidth))
      if(em)heading.style.fontSize=em*factor+'px'
    }
    api.resize(fit)
    name.ownerDocument?.fonts?.ready?.then(fit)
  }
  api.el('span',{},name,p.subtitle)
  const host=api.el('div',{class:'directory'},house)
  const plan=api.part('house-of-prints',host,{
    paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,wall:p.wall,
    points:levels,initial:Math.min(1,levels.length-1),duration:p.duration
  })
  const title=api.el('div',{class:'caption'},house)
  const view=api.el('button',{type:'button',class:'view','aria-expanded':'false'},house)
  const icon=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':'true'},view)
  api.svg('path',{d:'M3 29L28 4M6 4H28V26',stroke:'currentColor','stroke-width':1.9,fill:'none'},icon)
  const label=api.el('span',{},view,'Full view')
  let expanded=false,active=Math.min(1,levels.length-1),scrub=false
  function select(index,animate){
    const from=active%photos.length,to=index%photos.length
    active=index
    title.textContent=levels[index]?.name??''
    view.setAttribute('aria-label',expanded?'Return to floor plan':'Full view of '+title.textContent)
    api.stop()
    function reveal(t){
      const cut=100*(1-t)
      const u=cut*.01
      photos.forEach((img,j)=>{
        img.style.visibility=(j===to||j===from&&t<1)?'visible':'hidden'
        img.style.zIndex=j===to?'2':'1'
        // A second flight of stairs runs across the photograph as the floor changes.
        if(j===to&&t<1){
          const y=n=>Math.min(100,Math.max(0,cut*1.35-n*5))+'%'
          img.style.clipPath='polygon(0 '+y(0)+',25% '+y(0)+',25% '+y(2)+',50% '+y(2)+',50% '+y(4)+',75% '+y(4)+',75% '+y(7)+',100% '+y(7)+',100% 100%,0 100%)'
          img.style.transform='scale('+(1+.05*u)+')'
        }else{img.style.clipPath='none';img.style.transform='none'}
      })
    }
    if(animate&&from!==to&&photos.length>1)api.tween(750,t=>reveal(.5-.5*Math.cos(t*Math.PI)))
    else reveal(1)
  }
  function expand(value){
    expanded=value
    if(value){plan.seek(active/Math.max(1,levels.length-1));select(active,false)}
    host.inert=value
    house.classList.toggle('expanded',value)
    view.setAttribute('aria-expanded',String(value))
    label.textContent=value?'Floor plan':'Full view'
    view.setAttribute('aria-label',value?'Return to floor plan':'Full view of '+title.textContent)
  }
  api.on(view,'click',()=>expand(!expanded))
  api.on(house,'keydown',e=>{if(expanded&&e.key==='Escape'){expand(false);view.focus({preventScroll:true})}})
  api.on(host,'select',e=>{
    if(Number.isInteger(e.detail?.index)&&e.detail.index>=0&&e.detail.index<levels.length)select(e.detail.index,!scrub)
  })
  select(active,false)
  return {
    seek(t){if(expanded)expand(false);scrub=true;plan.seek(t);select(active,false);scrub=false},
    play(){if(expanded)expand(false);plan.play()}
  }
}
