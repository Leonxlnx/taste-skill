export const meta={
  id:'spill-light-room',title:'Airglow in the light room',kind:'layout',brand:'Spill',role:'feature',ratio:1.6,
  parts:['airglow-loom','lantern-crossing'],tags:['installation','photography','projection','atmosphere'],
  use:'Manipulate a wall projection, then compare the pulled bands of light with the photograph that supplied them.',
  interaction:'Drag the projected image or use the arrow keys to move and widen its opening. Switch the projector to the original photograph and back.',
  defaults:{brandName:'Spill',paper:'#0d0e13',ink:'#f3f5ff',accent:'#becaff',font:'Manrope, Arial, sans-serif',
    images:['@cosmos/8','@rooms/1'],duration:5100,name:'Spill',title:'Airglow',
    note:'Drag the sky across the wall. A single column of light spills out from each edge of the photograph.',
    source:'The Large Magellanic Cloud hangs above a band of airglow at Earth’s rim. Photograph by Don Pettit, NASA.'}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .hall{position:absolute;inset:0;--wall:8cqw;--sky:5.5cqh;--height:64cqh;--foot:calc(var(--sky) + var(--height));
      background:var(--paper);overflow:hidden}
    .wall,.floor,.ceiling,.projector,.reflection,.notes{position:absolute}
    .wall,.floor,.reflection,.ceiling{overflow:hidden;pointer-events:none}
    .wall{width:var(--wall);height:calc(var(--foot) + 10cqh);top:0;right:0;
      clip-path:polygon(0 var(--sky),100% 0,100% 100%,0 var(--foot));background:linear-gradient(112deg,#404557,#17181b)}
    .wall.left{right:auto;left:0;transform:scaleX(-1)}
    .wall img,.floor img{position:absolute;display:block;max-width:none;filter:grayscale(1)}
    .wall img{width:440%;height:218%;top:-64%;right:0;opacity:.49;mix-blend-mode:luminosity}
    .wall:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,var(--paper),transparent 54%,#edbb8f23 84%,#05060a24),
      linear-gradient(90deg,transparent 5%,#060609ba)}
    .wall.left:after{background:linear-gradient(180deg,var(--paper),transparent 43%,#ffd1b134 83%,#05060a13),linear-gradient(90deg,transparent 3%,#060609b5)}
    .ceiling{inset:0 0 auto;height:var(--sky);background:linear-gradient(to top,#44496369,transparent)}
    .floor,.reflection{inset:var(--foot) 0 0;clip-path:polygon(var(--wall) 0,calc(100% - var(--wall)) 0,100% 10cqh,100% 100%,0 100%,0 10cqh)}
    .floor{background:linear-gradient(to bottom,#323039,var(--paper) 84%)}
    .floor img{width:275%;height:570%;bottom:0;right:-72%;opacity:.19;mix-blend-mode:soft-light}
    .reflection{mask-image:linear-gradient(#000b,transparent 68%)}
    .reflection img{position:absolute;left:var(--wall);bottom:100%;width:calc(100% - 2 * var(--wall));height:var(--height);
      object-fit:cover;object-position:50% 56%;transform-origin:50% 100%;transform:perspective(60cqh) rotateX(118deg) scale(1.09,1.3);
      opacity:.8;filter:blur(1.9cqmin) saturate(.78)}
    .projector{left:var(--wall);right:var(--wall);top:var(--sky);height:var(--height);isolation:isolate}
    .scene,.installation,.original{display:block;width:100%;height:100%;position:relative}
    .original{object-fit:contain;background:var(--paper)}
    .notes{inset:calc(var(--foot) + 5.2cqh) var(--wall) 2.4cqh;display:flex;align-items:center;justify-content:space-between;
      gap:3.3cqw;overflow:auto;scrollbar-width:thin}
    .brand{display:flex;align-items:center;gap:.22em;flex:none;max-width:29%;font-weight:770;
      line-height:.97;font-size:min(4.4cqw,7.4cqh);letter-spacing:-.078em;overflow-wrap:anywhere}
    .brand svg{flex:none;width:1.1em;height:1.04em;fill:currentColor}
    p{margin:0;max-width:38ch;line-height:1.34;font-size:min(1.64cqw,2.77cqh);letter-spacing:-.024em;text-wrap:pretty;overflow-wrap:anywhere}
    button{display:flex;cursor:pointer;align-items:center;justify-content:flex-end;gap:.75em;background:none;padding:.75em .38em;
      min-height:42px;border:0;color:var(--accent);font-weight:680;letter-spacing:-.04em;font-size:min(1.68cqw,2.66cqh);text-align:left;
      flex-shrink:0;outline-offset:-2px}
    button svg{width:1.42em;stroke:currentColor;stroke-width:1.55;fill:none;transition:transform .28s}
    button:hover span{text-decoration:underline;text-underline-offset:.2em}
    button:hover svg{transform:translate(.1em,-.1em)}
    @container (aspect-ratio < 11/10){
      .hall{--wall:4.7cqw;--sky:3cqh;--height:54cqh}
      .notes{inset:62cqh 7cqw 2cqh;display:flex;flex-direction:column;align-items:start;
        justify-content:flex-start;gap:2.1cqh;padding:.5cqh .4cqw}
      .brand{max-width:95%;font-size:min(10.3cqw,6.6cqh);margin-top:auto}
      p{max-width:43ch;font-size:min(4.58cqw,2.95cqh)}
      button{font-size:min(4.95cqw,3cqh);padding:.35em .1em;margin-bottom:auto}
    }
  `)
  const roomName=String(p.name&&p.name!==meta.defaults.name?p.name:brandName)
  const hall=api.el('section',{class:'hall','aria-label':roomName+' projection room'},root)
  const set=api.el('div',{'aria-hidden':'true'},hall)
  api.el('div',{class:'ceiling'},set)
  // The concrete wall at the right of the room photograph is mirrored across the screen.
  for(const name of ['wall left','wall','floor','reflection']){
    const layer=api.el('div',{class:name},set)
    const src=p.images[name==='reflection'?0:1]
    if(src)api.el('img',{src,alt:'',draggable:false},layer)
  }
  const screen=api.el('div',{class:'projector'},hall)
  const installation=api.el('div',{class:'scene'})
  const picture=api.el('div',{class:'scene'})
  const space=api.el('div',{class:'installation'},installation)
  api.el('img',{class:'original',src:p.images[0],alt:p.source,draggable:false},picture)
  const beam=api.transition('lantern-crossing',screen,installation,picture,{paper:p.paper,ink:p.ink,accent:p.accent})
  const light=api.part('airglow-loom',space,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,
    images:[p.images[0]],text:p.title,duration:p.duration*.65})
  const notes=api.el('div',{class:'notes'},hall)
  const brand=api.el('div',{class:'brand'},notes)
  const logo=api.svg('svg',{viewBox:'0 0 55 54','aria-hidden':true},brand)
  for(let i=0;i<5;i++){
    const x=i*11.4
    api.svg('path',{d:'M'+x+' 27Q'+(x+2)+' '+(9-i*2)+' '+(x+9)+' '+(9-i*2)+'L'+(x+9)+' 27Q'+(x+7)+' '+(45+i*2)+' '+x+' '+(45+i*2)+'Z'},logo)
  }
  const lettering=api.el('span',{},brand,roomName)
  if(roomName!==meta.brand){
    const spaces=Array.from(roomName.matchAll(/\s+/g),m=>m.index)
    const cut=spaces.sort((a,b)=>Math.abs(a-roomName.length/2)-Math.abs(b-roomName.length/2))[0]
    lettering.style.whiteSpace='pre'
    lettering.style.flex='none'
    lettering.style.letterSpacing='-.052em'
    function fit(){
      const phone=root.clientWidth<1.1*root.clientHeight
      brand.style.fontSize=''
      lettering.textContent=!phone&&cut&&roomName.length>7?roomName.slice(0,cut)+'\n'+roomName.slice(cut).trimStart():roomName
      const em=logo.getBoundingClientRect().width/1.1
      const room=notes.clientWidth*(phone?.93:.285)
      const scale=Math.min(1,room/Math.max(1,1.32*em+lettering.scrollWidth),
        notes.clientHeight*(phone?.21:.87)/Math.max(1,lettering.scrollHeight))
      if(em&&scale>0&&scale<1)brand.style.fontSize=scale*em+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const note=api.el('p',{'aria-live':'polite'},notes,p.note)
  const change=api.el('button',{type:'button'},notes)
  const label=api.el('span',{},change)
  const arrow=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},change)
  api.svg('path',{d:'M2 22 21 3M5 3H21V19'},arrow)
  let progress=0,index=-1
  function aim(t){
    progress=t
    beam.seek(t)
    const next=+(t>.5)
    if(index===next)return
    index=next
    note.textContent=next?p.source:p.note
    label.textContent=next?'Back to the wall':'See photograph'
    arrow.style.rotate=next?'180deg':'0deg'
  }
  function toggle(){
    const a=progress,b=1-index
    api.tween(Math.abs(b-a)*p.duration*.35,t=>aim(a+(b-a)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:b},bubbles:true,composed:true}))
  }
  api.on(change,'click',toggle)
  for(const name of ['pointerdown','keydown'])api.on(space,name,()=>{api.stop();aim(0)},true)
  function seek(t){
    light.seek(Math.min(1,t/.65))
    aim(Math.max(0,Math.min(1,(t-.65)/.35)))
  }
  aim(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
