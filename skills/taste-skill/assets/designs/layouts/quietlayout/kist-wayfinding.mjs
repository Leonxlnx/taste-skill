export const meta={
  id:'kist-wayfinding',title:'Kist • Sign family',kind:'layout',brand:'Kist',role:'chooser',ratio:1.55,
  parts:['signal-palette'],tags:['signage','wayfinding','colour','contrast','architecture'],
  use:'Choose a print colour for a gallery directory and its exit signs. Preview both orientations of ink and stock in the same hall.',
  interaction:'Pick an ink, drag through its shades or use the arrow keys. Snap finds a nearby shade at the contrast target. Swap reverses the printed faces.',
  defaults:{brandName:'Kist',paper:'#f9faf6',ink:'#13151b',accent:'#1942db',font:'"Archivo",Arial,sans-serif',images:['@rooms/1'],
    level:'2',rooms:['Exhibitions','Bookshop','Terrace'],text:'Exit',destination:'To street level',mix:[.98,.11],target:4.5,duration:3200}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .hall{position:absolute;inset:0;isolation:isolate;--u:min(1cqw,1.52cqh);background:#555551}
    .hall img,.hall::after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:-3}
    .hall img{filter:saturate(.64);object-position:49% 52%}
    .hall::after{content:'';background:linear-gradient(90deg,transparent 25%,#10141126 72%);z-index:-2}
    .monolith{position:absolute;bottom:-6%;left:10%;width:calc(29.5 * var(--u));height:91%;perspective:135cqw}
    .sign{position:absolute;inset:0;transform:rotateY(-12deg) rotateX(-2deg);transform-style:preserve-3d;box-shadow:-1.6cqw 2cqw 4cqw #090b1024}
    .face{position:absolute;inset:0;padding:calc(2.4 * var(--u));overflow:hidden;background:var(--face);color:var(--type);display:flex;flex-direction:column;justify-content:space-between}
    .face::after{content:'';position:absolute;inset:0;background:linear-gradient(104deg,#fffffd14,transparent 23%,#00000006 96%);pointer-events:none}
    .edge{position:absolute;inset:0 auto 0 100%;width:calc(2.7 * var(--u));transform-origin:left center;transform:rotateY(90deg);background:linear-gradient(#0003,#0006),var(--face)}
    .logo{display:flex;align-items:center;font-size:calc(2.7 * var(--u));font-weight:770;letter-spacing:-.064em;gap:.24em;line-height:1}
    .logo svg{width:.9em;height:.9em}
    .floor{font-weight:730;font-size:calc(22 * var(--u));letter-spacing:-.105em;line-height:.98;margin-left:-.03em;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .rooms{display:flex;flex-direction:column;padding-bottom:8cqh;gap:calc(1.05 * var(--u))}
    .to{font-size:calc(2.02 * var(--u));display:flex;align-items:center;justify-content:space-between;gap:.5em;letter-spacing:-.042em;font-weight:625}
    .to span{min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
    .to svg{width:.84em;height:.84em;flex:none}
    .rings{display:none}
    .console{position:absolute;right:5.8%;top:50%;transform:translateY(-50%);width:min(47.5cqw,79cqh);background:var(--paper);box-shadow:0 2cqh 7cqw #080a0f4d,0 1px 5px #080a0f30;border-radius:calc(1.08 * var(--u));overflow:hidden}
    .tools{position:relative;width:100%;height:min(31cqw,51cqh)}
    .line{display:flex;align-items:center;justify-content:space-between;padding:0 5%;font-size:calc(1.35 * var(--u));height:calc(6 * var(--u));letter-spacing:-.035em;font-weight:575}
    .inks{display:flex;gap:.74em}
    button{position:relative;cursor:pointer;background:none;padding:0;border:0;width:1.68em;height:1.68em;border-radius:50%;display:grid;place-items:center}
    button::after{content:'';position:absolute;inset:.11em;background:var(--sample);border-radius:50%}
    button[aria-pressed=true]::before,button:hover::before{content:'';position:absolute;inset:-.12em;border-radius:50%;border:1.5px solid var(--sample)}
    button:hover::before{opacity:.55}
    button:focus-visible{outline-offset:.25em}
    @container(max-aspect-ratio:6/5){
      .monolith{left:5%;height:85%;width:33cqw}
      .console{right:4%;width:53%}
      .tools{height:45cqw}
      .line{font-size:1.8cqw;height:8cqw}
      .rooms{padding-bottom:10cqh}
      .to{font-size:2.4cqw}
    }
    @container(max-aspect-ratio:1/1){
      .hall img{height:58%;object-position:center 44%}
      .monolith{bottom:auto;left:8%;top:9%;height:26%;width:84%}
      .sign{transform:rotateY(7deg);box-shadow:0 1cqh 2.5cqh #0003}
      .edge{right:100%;left:auto;transform-origin:right center;transform:rotateY(-90deg)}
      .rings{position:absolute;display:block;bottom:100%;height:14cqh;width:1.2cqw;background:linear-gradient(90deg,#36373a,#bfc1ba 45%,#35363a)}
      .first{left:14%}.last{right:14%}
      .face{display:grid;grid-template-columns:37% 1fr;grid-template-rows:26% 74%;padding:min(5.5cqw,2.7cqh);align-items:center}
      .logo{grid-area:1/1;font-size:min(6cqw,3.8cqh)}
      .floor{grid-area:2/1;font-size:min(26cqw,14cqh);align-self:end}
      .rooms{grid-area:1/2/3/3;padding:0;gap:1.8cqh}
      .to{font-size:min(5.15cqw,3.4cqh)}
      .console{top:auto;bottom:0;right:0;width:100%;transform:none;border-radius:0;height:57%;display:flex;flex-direction:column-reverse}
      .line{font-size:min(4cqw,2.12cqh);height:9cqh;padding-inline:7%}
      .inks{gap:.93em}
      button{width:1.97em;height:1.97em}
      .tools{height:48cqh}
    }
    @container(min-aspect-ratio:19/10){
      .monolith{left:14%;width:49cqh}
      .console{right:12%}
    }
  `)
  const hall=api.el('div',{class:'hall'},root)
  if(p.images?.[0])api.el('img',{src:p.images[0],alt:'',draggable:false},hall)
  const stand=api.el('div',{class:'monolith'},hall)
  for(const name of ['first','last'])api.el('i',{class:'rings '+name,'aria-hidden':true},stand)
  const sign=api.el('div',{class:'sign'},stand)
  api.el('div',{class:'edge','aria-hidden':true},sign)
  const panel=api.el('div',{class:'face'},sign)
  const logo=api.el('div',{class:'logo'},panel)
  const mark=api.svg('svg',{viewBox:'0 0 30 30',fill:'currentColor','aria-hidden':true},logo)
  const initial=brandName.toUpperCase().match(/[\p{L}\p{N}]/u)?.[0]||Array.from(brandName)[0]
  if(initial==='K'){
    api.svg('path',{d:'M0 0h8v30H0ZM11 0h19L15 15l15 15H11V19l4-4-4-4Z'},mark)
  }else{
    api.svg('text',{x:15,y:25.5,'text-anchor':'middle','font-size':28,'font-weight':900,'letter-spacing':0},mark,initial)
  }
  const lettering=api.el('span',{},logo,brandName)
  if(brandName!==meta.brand){
    // Balance long names inside the top corner, without displacing the floor number.
    logo.style.width='92%'
    logo.style.minWidth='0'
    mark.style.flex='none'
    lettering.style.overflowWrap='anywhere'
    lettering.style.textWrap='balance'
    function fitName(){
      logo.style.fontSize=''
      const limit=panel.clientHeight*(root.clientWidth<=root.clientHeight?.19:.117)
      if(!limit||lettering.offsetHeight<=limit)return
      let hi=parseFloat(root.ownerDocument.defaultView.getComputedStyle(logo).fontSize),lo=1
      for(let j=0;j<7;j++){
        const mid=(hi+lo)/2
        logo.style.fontSize=mid+'px'
        if(lettering.offsetHeight>limit)hi=mid
        else lo=mid
      }
      logo.style.fontSize=lo+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  api.el('div',{class:'floor',title:'Level '+p.level},panel,p.level)
  const list=api.el('div',{class:'rooms'},panel)
  meta.defaults.rooms.forEach((v,i)=>{
    const row=api.el('div',{class:'to'},list)
    const name=String(p.rooms?.[i]||v)
    api.el('span',{title:name},row,name)
    const arrow=api.svg('svg',{viewBox:'0 0 22 22','aria-hidden':true,fill:'currentColor'},row)
    api.svg('path',{d:'M1 9h13L8 3l3-3 11 11-11 11-3-3 6-6H1Z',transform:'rotate('+[0,180,-90][i]+' 11 11)'},arrow)
  })
  const box=api.el('div',{class:'console'},hall)
  const tools=api.el('div',{class:'tools'},box)
  const line=api.el('div',{class:'line'},box)
  api.el('span',{},line,'Base ink')
  const inks=api.el('div',{class:'inks',role:'group','aria-label':'Choose base ink'},line)
  const palette=[[p.accent,'Signature'],['#227358','Pine'],['#d01d43','Carmine'],['#842bc5','Iris'],['#34353a','Carbon']]
  const settings={paper:p.paper,ink:p.ink,font:p.font,target:p.target,text:p.text,destination:p.destination,mix:p.mix,accent:p.accent}
  const child=api.part('signal-palette',tools,settings)
  const pixel=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
  const channels=c=>{
    pixel.clearRect(0,0,1,1);pixel.fillStyle=c;pixel.fillRect(0,0,1,1)
    return pixel.getImageData(0,0,1,1).data.slice(0,3)
  }
  const shade=channels(p.ink)
  const limit=x=>Math.max(0,Math.min(1,x))
  const start=[limit(Number(p.mix?.[0]??.85)),limit(Number(p.mix?.[1]??.32))]
  let pure=channels(p.accent)
  function apply(color,reversed){
    stand.style.setProperty('--face',reversed?color:p.paper)
    stand.style.setProperty('--type',reversed?p.paper:color)
  }
  function preview(u){
    const x=start[0]+(.4-start[0])*u,y=start[1]+(.15-start[1])*u
    const rgb=pure.map((c,i)=>Math.round((255+(c-255)*x)*(1-y)+shade[i]*y))
    apply('rgb('+rgb.join(',')+')',false)
  }
  const buttons=palette.map(([color,name],i)=>{
    const button=api.el('button',{type:'button',title:name,'aria-label':name+' ink','aria-pressed':i===0},inks)
    button.style.setProperty('--sample',color)
    api.on(button,'click',()=>{
      api.stop()
      pure=channels(color)
      child.update({accent:color})
      preview(0)
      buttons.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i,ink:color},bubbles:true,composed:true}))
    })
    return button
  })
  for(const type of ['pointerdown','keydown'])api.on(tools,type,api.stop)
  api.on(tools,'select',e=>{if(e.detail?.color)apply(e.detail.color,e.detail.reversed)})
  function seek(t){
    // Scrub the first half of the picker's path. Stop short of the lightest tint.
    const u=t<.58?.38*t/.58:.38-.26*(t-.58)/.42
    child.seek(u)
    preview(.5-.5*Math.cos(2*Math.PI*u))
  }
  preview(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
