export const meta={
  id:'riser-projections',title:'Riser projection studies',brand:'Riser',kind:'layout',
  role:'gallery',parts:['switchyard'],ratio:1.55,
  tags:['projection design','public art','urbanism','photography','maquette'],
  use:'Try three photographic commissions on a five-wall projection model. Each commission keeps its own arrangement.',
  interaction:'Choose a series on the floor. Pull a wall up, tap to isolate it or tab to a roof and use the arrows. Press the active name again to run the choreography.',
  defaults:{brandName:'Riser',
    paper:'#B4B6F1',ink:'#171831',accent:'#DEFA8B',font:'Archivo,Arial,sans-serif',duration:2790,
    projects:['Figures','Gardens','City'],
    images:['@fashion/0','@fashion/3','@fashion/1','@fashion/5','@fashion/7',
      '@garden/6','@garden/3','@garden/1','@garden/5','@garden/4',
      '@city/3','@city/0','@city/9','@city/6','@city/1']
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .ground{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .lot{position:absolute;width:112%;height:94%;left:-6%;top:-1%;transform-origin:50% 77%}
    .lot[hidden]{display:none}
    .lot:focus-within{outline:2px solid var(--ink);outline-offset:-3px}
    .riser{position:absolute;top:69.5%;left:4%;display:flex;align-items:flex-start;gap:.12em;
      transform-origin:0 0;transform:skewY(17.33deg);pointer-events:none;
      font-size:min(10.3cqw,12.95cqh);font-weight:850;line-height:.77;letter-spacing:-.086em}
    .riser svg{width:.9em;height:.87em;fill:currentColor;margin-top:.02em}
    .riser span{display:block}
    .riser.named{font-size:min(10.3cqw,11.75cqh)}
    .riser.named>div{width:2.38em}
    .riser.named span{line-height:.98;letter-spacing:-.055em;overflow-wrap:anywhere;text-wrap:balance}
    .riser.named small{white-space:nowrap}
    .riser small{display:block;margin:.42em 0 0 .11em;font-weight:600;letter-spacing:-.045em;font-size:.23em;line-height:1}
    .reels{position:absolute;bottom:4.7%;right:4.15%;display:flex;align-items:center;gap:.55em;
      font-size:min(3.3cqw,5.3cqh);line-height:1;letter-spacing:-.067em;
      transform-origin:0 100%;transform:skewY(-17.33deg)}
    .reels button{display:inline-flex;align-items:center;justify-content:center;min-height:min(44px,9cqh);cursor:pointer;padding:.16em .01em;
      border:0;background:none;font-weight:655;letter-spacing:inherit;position:relative;max-width:min(15.7cqw,25.4cqh)}
    .reels span{max-width:100%;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.14}
    .reels button::before{content:'';position:absolute;left:2%;right:1%;bottom:.075em;height:.117em;
      background:currentColor;transform:scaleX(0);transform-origin:0 100%;transition:transform .32s ease}
    .reels button[aria-pressed=true]::before,.reels button:hover::before{transform:scaleX(1)}
    @container(max-aspect-ratio:1/1){
      .lot{width:min(111%,73cqh);height:73.8%;top:1.2%;left:50%;translate:-50% 0}
      .riser{top:75%;left:5.25%;font-size:min(16cqw,11cqh)}
      .riser.named{font-size:min(15cqw,9.3cqh)}
      .reels{font-size:min(7.5cqw,4.7cqh);right:5.75%;bottom:4.8%;flex-direction:column;align-items:flex-end;gap:0}
      .reels button{min-height:min(44px,6.45cqh);padding:.08em 0;max-width:34cqw}
      .reels button::before{bottom:.015em}
    }
    @container(min-aspect-ratio:2/1){
      .riser{left:8%}
      .reels{right:8%}
    }
  `)
  const ground=api.el('div',{class:'ground'},root)
  const lots=Array.from({length:3},()=>api.el('div',{class:'lot',hidden:''},ground))
  const brand=api.el('div',{class:'riser'},ground)
  const glyph=api.svg('svg',{viewBox:'0 0 99 98','aria-hidden':true},brand)
  for(let i=0;i<3;i++){
    const x=34*i,y=42-21*i
    api.svg('path',{d:'M'+x+' '+y+'h29V96H'+x+'Z'},glyph)
  }
  const lock=api.el('div',{},brand)
  const project=api.el('span',{},lock,brandName)
  if(brandName!==meta.brand){
    brand.classList.add('named')
    // Fit only the title. Leave the stepped mark and caption at their original angle.
    function fitName(){
      const width=lock.clientWidth,height=glyph.clientHeight*1.13
      if(!width||!height)return
      let min=0,max=1.05
      for(let i=0;i<10;i++){
        const size=(min+max)/2
        project.style.fontSize=size+'em'
        if(project.scrollWidth>width||project.offsetHeight>height)max=size
        else min=size
      }
      project.style.fontSize=min*.97+'em'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  api.el('small',{},lock,'Projection studies')
  const reels=api.el('div',{class:'reels',role:'group','aria-label':'Projection series'},ground)
  const models=[]
  const buttons=lots.map((_,i)=>{
    const label=String(p.projects?.[i]??meta.defaults.projects[i])
    const b=api.el('button',{type:'button',title:label},reels)
    api.el('span',{},b,label)
    api.on(b,'click',()=>select(i))
    return b
  })
  let active=-1
  function select(index){
    if(index===active){settle();models[index].play();return}
    const first=active<0
    if(!first){settle();models[active].stop?.()}
    active=index
    buttons.forEach((b,j)=>{
      b.setAttribute('aria-pressed',String(index===j))
      const name=String(p.projects?.[j]??meta.defaults.projects[j])
      b.setAttribute('aria-label',name+(index===j?', play the projection movement':''))
      lots[j].hidden=j!==index
    })
    // Keep an independent stage for each commissioned series, mounting only on its first visit.
    if(!models[index]){
      const files=p.images||[]
      const images=Array.from({length:5},(_,i)=>files[(index*5+i)%files.length]).filter(Boolean)
      models[index]=api.part('switchyard',lots[index],{
        paper:'transparent',ink:p.ink,accent:p.accent,images,
        font:p.font,light:[.61,.92,.35][index],duration:p.duration
      })
      if(index===1)models[index].seek(.55)
      if(index===2)models[index].seek(.31)
    }
    if(!first){
      const host=lots[index]
      api.tween(630,t=>{
        const progress=1-(1-t)**4
        host.style.opacity=String(.17+.83*progress)
        host.style.scale=String(.87+.13*progress)
      })
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function settle(){
    api.stop()
    lots[active].style.opacity=''
    lots[active].style.scale=''
  }
  select(0)
  return {seek(t){settle();models[active].seek(t)},play(){settle();models[active].play()}}
}
