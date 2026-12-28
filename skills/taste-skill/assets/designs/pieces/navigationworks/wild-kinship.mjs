export const meta={
  id:'wild-kinship',title:'Wild kinship',kind:'component',
  tags:['nature','taxonomy','archive','branches'],
  use:'Browse two groups of three subjects through a branching photographic key.',
  interaction:'Choose a group, then a portrait for its scientific name. Arrows follow branches. Tap the portrait again or press Escape to step back.',
  ratio:1.55,
  defaults:{
    paper:'#e7f2e7',ink:'#143e33',accent:'#aa341c',font:'Newsreader, Georgia, serif',
    groups:['Birds','Mammals'],names:['Mandarin duck','Toucan','Macaw','Lynx','Red fox','Red panda'],
    species:['Aix galericulata','Ramphastos sulfuratus','Ara macao','Lynx','Vulpes vulpes','Ailurus fulgens'],
    images:['@wild/0','@wild/2','@wild/6','@wild/1','@wild/7','@wild/3'],
    label:'Animal families',duration:1150
  }
}
export function mount(root,p,api){
  api.css(`
    .kin,.boughs{position:absolute;inset:0;width:100%;height:100%}
    .kin button{border:0;background:none;cursor:pointer;position:absolute;padding:0;touch-action:manipulation}
    .family{top:3%;height:20%;width:45%;line-height:1.25;letter-spacing:-.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .family[aria-pressed=true]{color:var(--accent)}
    .family:focus-visible,.specimen:focus-visible{outline:2px solid currentColor}
    .boughs{pointer-events:none;color:var(--accent);overflow:visible}
    .egg{position:absolute;inset:0;display:block;overflow:hidden;border-radius:49% 49% 48% 48% / 56% 56% 44% 44%;background:var(--ink)}
    .egg img{width:100%;height:100%;object-fit:cover;pointer-events:none}
    .birdname,.latin{display:block;position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25;letter-spacing:-.035em}
    .latin{font:500 min(2cqw,3.8cqh)/1.35 Manrope,sans-serif;letter-spacing:0;color:var(--accent)}
    @media(hover:hover){.kin button:hover{text-decoration:underline .035em;text-underline-offset:.09em}.specimen:hover .birdname{color:var(--accent)}}
    @container(aspect-ratio < 1){.latin{font-size:3.7cqw}}
  `)
  const stage=api.el('div',{class:'kin',role:'group','aria-label':p.label},root)
  const branches=api.svg('svg',{class:'boughs','aria-hidden':true},stage)
  const twigs=[0,1,2].map(()=>api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':1.2},branches))
  const families=[0,1].map(g=>{
    const button=api.el('button',{class:'family',type:'button'},stage,p.groups[g]||meta.defaults.groups[g])
    button.style.left=4+47*g+'%'
    api.on(button,'click',()=>change(g,-1))
    return button
  })
  const birds=Array.from({length:6},(_,i)=>{
    const label=String(p.names[i]||meta.defaults.names[i])
    const b=api.el('button',{class:'specimen',type:'button','aria-label':label},stage)
    const egg=api.el('span',{class:'egg'},b)
    const img=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},egg)
    const name=api.el('span',{class:'birdname'},b,label)
    const species=api.el('span',{class:'latin'},b,p.species[i])
    api.on(b,'click',()=>change(Math.floor(i/3),i===current?-1:i))
    return {b,img,name,species}
  })
  let width=1,height=1,current=-1,group=0
  let frame=[0,0,0,0,0,0,0]
  const state=(g,v)=>[g,...birds.map((o,i)=>Number(i===v))]
  function draw(data){
    frame=data
    const [g,...selected]=data
    const zoom=selected.reduce((a,b)=>a+b)
    const origin=width*(.265+.47*g)
    const tall=height>width
    const neck=height*.217
    const y=height*(tall?.398:.335)
    families.forEach(button=>{
      button.style.fontSize=Math.min(height*.175,width*.43/(.49*button.textContent.length))+'px'
    })
    for(let n=0;n<3;n++){
      const end=width*(.18+n*.32)
      twigs[n].setAttribute('d','M'+origin+' '+neck+' C'+origin+' '+(neck+.09*height)+' '+end+' '+(y-.08*height)+' '+end+' '+(y+.01*height))
      twigs[n].style.opacity=1-zoom
    }
    birds.forEach(({b,img,name,species},i)=>{
      const match=i<3?1-g:g
      const amount=selected[i]
      const opening=zoom-amount
      const visible=Math.max(0,Math.min(1,match*2.7-.85))
      const weight=.98*visible+.02
      const center=.18+.32*(i%3)
      const px=width*(center+(.5-center)*(amount+.12*(1-visible)))
      const w=Math.min(width*.274,height*.39)
      const h=tall?Math.min(width*.615,height*.338):Math.min(width*.41,height*.445)
      const tw=(w+(Math.min(width*.77,height*.69)-w)*amount)*weight
      const expandedH=tall?Math.min(height*.448,width*.97):height*.476
      const th=(h+(expandedH-h)*amount)*weight
      const py=tall ? y-height*.106*amount : y+(h-th)*.47-height*.046*amount
      Object.assign(b.style,{
        left:px-tw/2+'px',top:py+'px',width:tw+'px',height:th+'px',
        zIndex:amount>0?2:1,opacity:visible*Math.max(0,1-opening*2.3)
      })
      img.style.transform='scale('+(1+.23*(1-match)+.18*amount)+')'
      const nameWidth=width*(.311+amount*.53)
      name.style.width=nameWidth+'px'
      const scale=Math.max(Math.min(11,width*.029),Math.min(height*(.064+.025*amount),nameWidth/(.52*name.textContent.length)))
      name.style.fontSize=scale+'px'
      name.style.top=th+height*.039+'px'
      species.style.top=th+height*.042+scale*1.14+'px'
      species.style.width=.93*width+'px'
      species.style.opacity=Math.max(0,amount*3-2)
    })
  }
  function access(g,focus){
    current=focus
    group=g
    families.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===group)))
    birds.forEach(({b,name,species},i)=>{
      b.inert=Math.floor(i/3)!==g || (focus!==-1&&focus!==i)
      b.setAttribute('aria-expanded',String(i===focus))
      b.setAttribute('aria-label',name.textContent+(i===focus?', '+species.textContent+'. Return to family':''))
    })
  }
  function change(g,index){
    const from=frame,to=state(g,index)
    access(g,index)
    api.tween(.75*p.duration,t=>{
      const s=t*t*(3-2*t)
      draw(to.map((value,i)=>from[i]+(value-from[i])*s))
    })
    if(index>=0) root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'){
      if(current!==-1){e.preventDefault();change(group,-1)}
      return
    }
    const key=e.key
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key))return
    e.preventDefault()
    const n=families.indexOf(e.target)
    if(n>=0){
      if(key==='ArrowDown'||key==='ArrowUp'){
        if(n!==group||current>=0)change(n,-1)
        birds[n*3].b.focus({preventScroll:true})
      }else{
        change(1-n,-1)
        families[1-n].focus({preventScroll:true})
      }
    }else if(key==='ArrowUp')families[group].focus({preventScroll:true})
    else {
      const i=birds.findIndex(o=>o.b===e.target)
      const next=group*3+(i+(key==='ArrowLeft'?2:1))%3
      if(current!==-1)change(group,next)
      birds[next].b.focus({preventScroll:true})
    }
  })
  function seek(t){
    const x=Math.min(1,t/.53),z=Math.max(0,(t-.53)/.47)
    access(t<.265?0:1,t>.53?4:-1)
    draw([x*x*(3-2*x),0,0,0,0,z*z*(3-2*z),0])
  }
  api.resize((w,h)=>{width=w;height=h;draw(frame)})
  access(0,-1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
