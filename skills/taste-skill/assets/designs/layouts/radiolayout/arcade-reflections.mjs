export const meta={
  id:'arcade-reflections',title:'The sound of a room',kind:'layout',brand:'Arcade',role:'feature',
  tags:['architecture','acoustics','installation','photography'],parts:['brass-rebate','echo-portico'],ratio:1.6,
  use:'A silent installation about the time between a direct sound and its first wall reflection.',
  interaction:'Open the hall. Drag the sound source on the floor, or use the arrow keys to trace the two paths to the microphone.',
  defaults:{
    brandName:'Arcade',
    paper:'#101817',ink:'#f1eada',accent:'#f6ae66',font:'Instrument Serif, Georgia, serif',
    title:'Arcade',invitation:'Trace an echo',caption:'The sound of a room',
    images:['@rooms/3'],source:[3,9],microphone:[14,8],duration:6200
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const hallName=p.title===meta.defaults.title?brandName:p.title
  api.css(`
    .entrance,.model,.doors{position:absolute;inset:0;isolation:isolate;background:var(--paper)}
    .entrance,.model{width:100%;height:100%}
    .entrance{overflow:hidden;pointer-events:none}
    .bays{position:absolute;inset:2% 1.65% 14%;display:flex;align-items:flex-end;justify-content:space-between}
    .arch{position:relative;isolation:isolate;overflow:hidden;height:var(--vault);width:19.1%;border-radius:50% 50% 0 0 / var(--curve) var(--curve) 0 0;
      background:linear-gradient(142deg,#ab7350,#291d16)}
    .arch img{position:absolute;max-width:none;bottom:0;height:84cqh;width:96.7cqw;object-fit:cover;pointer-events:none;will-change:transform}
    .arch::before,.arch::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:1}
    .arch::before{background:linear-gradient(to bottom,#0e181417 10%,#140d0900 31%,#130d095c 60%,#110905bd 100%)}
    .arch::after{box-shadow:inset -1px 0 #ffffff31,inset 0 1px #ffffff57,inset 1px 0 #03050180;border-radius:inherit}
    .inscription{position:absolute;z-index:2;left:8%;width:84%;bottom:16%;height:40%;overflow:visible;pointer-events:none;
      fill:var(--ink);filter:drop-shadow(0 .08em .08em #170a0314)}
    .inscription text{font:400 300px var(--font);letter-spacing:-.06em}
    .caption{position:absolute;z-index:2;left:12%;right:12%;bottom:59%;display:block;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
      color:var(--ink);font:550 min(2.06cqw,3.8cqh)/1.28 'DM Sans',Arial,sans-serif;letter-spacing:-.045em;text-shadow:0 1px .12em #100c0ad4,0 .05em .44em #100c0acc}
    .model{color:var(--ink);background:var(--paper)}
    .room{position:absolute;top:14%;left:10%;width:80%;height:70%}
    .instruction{position:absolute;top:2.5%;left:6%;right:6%;height:11%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:.72cqh}
    .instruction strong{max-width:100%;font-size:min(4cqw,5.6cqh);font-weight:400;line-height:1;letter-spacing:-.036em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .instruction span{font:400 min(1.46cqw,2.4cqh)/1.18 'DM Sans',Arial,sans-serif;letter-spacing:-.018em}
    .passage{position:absolute;left:50%;bottom:0;transform:translateX(-50%);height:14%;max-width:91%;border:none;background:none;display:flex;align-items:center;
      justify-content:center;gap:.67em;padding:.6em 1.1em;font:510 min(2.15cqw,3.36cqh)/1.15 'DM Sans',Arial,sans-serif;
      letter-spacing:-.045em;color:var(--ink);cursor:pointer}
    .passage span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;padding:.1em 0}
    .passage svg{width:2.2em;height:1.19em;flex:none;color:var(--accent);overflow:visible}
    .passage:hover span{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:.05em}
    .passage:focus-visible{outline-offset:-.5em}
    @container(max-aspect-ratio: 1/1){
      .bays{inset:2.5% 2.5% 14%}
      .arch{width:32.1%}
      .arch:first-child,.arch:last-child{display:none}
      .arch img{width:95cqw;height:83.5cqh}
      .inscription{left:4%;width:92%;height:31%;bottom:17%}
      .caption{bottom:51%;font-size:min(4.05cqw,3.2cqh)}
      .room{top:21%;left:0;width:100%;height:61%}
      .instruction{left:8%;right:8%;top:4.7%;height:15%;gap:.76em}
      .instruction strong{font-size:min(11cqw,6.6cqh)}
      .instruction span{font-size:min(4.08cqw,2.6cqh);max-width:25em;line-height:1.27}
      .passage{font-size:min(5.1cqw,3.7cqh)}
    }
    @container(max-aspect-ratio: 2/3){
      .bays{top:5%}
      .arch img{height:81cqh}
      .room{top:25%;height:56%}
      .inscription{height:24%;bottom:20%}
      .caption{bottom:47%}
      .instruction{top:5%;height:18%}
    }
    @container(min-aspect-ratio: 2/1){
      .room{left:18%;width:64%}
      .inscription{width:76%;left:12%}
    }
  `)
  const host=api.el('div',{class:'doors'},root)
  const study=api.el('div',{class:'model'})
  const portico=api.el('div',{class:'entrance','aria-hidden':'true'})
  const panel=api.transition('brass-rebate',host,study,portico,{paper:p.paper,ink:'#060807',accent:p.accent,font:p.font})
  // Slotted scenes inherit the dark metal ink through the transition. Restore the lettering on both sides.
  for(const scene of [study,portico]){
    scene.style.setProperty('--ink',p.ink)
    scene.style.setProperty('--font',p.font)
    scene.style.color=p.ink
    scene.style.fontFamily=p.font
  }
  const bays=api.el('div',{class:'bays'},portico)
  const arches=[81,91,100,91,81].map((height,i)=>{
    const arch=api.el('div',{class:'arch'},bays)
    arch.style.setProperty('--vault',height+'%')
    const img=api.el('img',{src:p.images?.[0]||null,alt:'',draggable:false,decoding:'async'},arch)
    if(!p.images?.[0])img.hidden=true
    return {arch,img,i}
  })
  const title=api.svg('svg',{class:'inscription',viewBox:'0 -234 1000 260',preserveAspectRatio:'none'},portico)
  const inscription=api.svg('text',{x:488,y:0,textLength:950,lengthAdjust:'spacingAndGlyphs','text-anchor':'middle'},title,hallName)
  api.el('div',{class:'caption'},portico,p.caption)
  const note=api.el('div',{class:'instruction'},study)
  const heading=api.el('strong',{},note,hallName)
  if(hallName!==meta.brand){
    // Divide an extended name at a natural break before fitting the lettering.
    function lines(name){
      if(name.length<14)return [name]
      const breaks=Array.from(name.matchAll(/\s+/g),m=>m.index)
      const at=breaks.sort((a,b)=>Math.abs(a-name.length/2)-Math.abs(b-name.length/2))[0]
      return at==null?[name]:[name.slice(0,at),name.slice(at).trim()]
    }
    const rows=lines(hallName).map((text,i)=>{
      const row=i?api.svg('text',{x:488,y:0,'text-anchor':'middle'},title,text):inscription
      row.removeAttribute('textLength')
      row.textContent=text
      return row
    })
    // Fit the painted area, including descenders, above the door handles.
    function fit(){
      const boxes=rows.map(row=>row.getBBox())
      const width=Math.max(...boxes.map(b=>b.width)),height=Math.max(...boxes.map(b=>b.height))
      if(width&&height){
        // The tall phone view needs a different horizontal measure.
        const aspect=(title.clientWidth||1000)/(title.clientHeight||260)
        const sx=Math.min(1.48,950/width)
        const sy=Math.min(1.05,(rows.length===2?119:247)/height,1.33*sx*aspect*.26)
        rows.forEach((row,i)=>{
          const box=boxes[i]
          const x=500-sx*(box.x+box.width/2)
          const line=(i-(rows.length-1)/2)*(height*sy+12)
          const y=-104+line-sy*(box.y+box.height/2)
          row.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')')
        })
      }
      heading.style.fontSize=''
      if(heading.clientWidth&&heading.scrollWidth>heading.clientWidth){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(heading).fontSize)
        heading.style.fontSize=size*.975*heading.clientWidth/heading.scrollWidth+'px'
      }
    }
    api.resize(fit)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  api.el('span',{},note,'Move the source on the floor. The wall shows the echo’s delay.')
  const layout=api.el('div',{class:'room'},study)
  const hall=api.part('echo-portico',layout,{paper:p.paper,ink:p.ink,accent:p.accent,source:p.source,microphone:p.microphone})
  const enter=api.el('button',{class:'passage',type:'button'},root)
  const label=api.el('span',{},enter)
  const gesture=api.svg('svg',{viewBox:'0 0 66 34','aria-hidden':'true',fill:'none',stroke:'currentColor','stroke-width':2.1},enter)
  api.svg('path',{d:'M0 17H62M46 2L62 17L46 32M32 2L48 17L32 32M18 2L34 17L18 32'},gesture)
  let current=0,goal=0,isOpen=null
  api.resize((w,h)=>{
    for(const {arch,img} of arches){
      img.style.left=-arch.offsetLeft+'px'
      const radius=Math.min(.48*arch.offsetHeight,arch.offsetWidth*(w>h?.63:1.1))
      arch.style.setProperty('--curve',radius+'px')
    }
  })
  function travel(v){
    current=v
    panel.seek(1-v)
    const open=v>.5
    if(open!==isOpen){
      isOpen=open
      label.textContent=open?'Return to the hall':p.invitation
      enter.setAttribute('aria-expanded',open)
      enter.setAttribute('aria-label',open?'Return to the hall':hallName+' · '+p.caption+' · '+p.invitation)
      gesture.style.transform=open?'rotate(180deg)':''
      study.inert=!open
    }
    if(v<=.58)for(const {img,i} of arches){
      const pan=Math.sin(v*Math.PI/1.16)
      img.style.transform='scale('+(1.025+.21*pan)+') translateX('+((i-2)*pan*2.7)+'%)'
    }
  }
  function change(){
    const a=current,b=goal=1-goal
    api.tween(1480,t=>{
      travel(a+(b-a)*t)
      if(t===1&&b===1)hall.play()
    })
  }
  function freeze(){
    api.stop()
    goal=1
    travel(1)
  }
  api.on(layout,'pointerdown',freeze,{capture:true})
  api.on(layout,'keydown',freeze,{capture:true})
  api.on(enter,'click',change)
  function seek(t){
    const u=Math.min(1,t/.35)
    travel(u)
    goal=Number(isOpen)
    hall.seek(Math.max(0,(t-.35)/.65))
  }
  travel(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
