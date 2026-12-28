export const meta={
  id:'rille-glass',title:'Rille Glass',brand:'Rille',kind:'layout',role:'chooser',
  tags:['material library','interiors','glass','colour'],parts:['vitrail-slip'],
  use:'Try pairs of reeded and clear glass against three different architectural settings.',
  interaction:'Pull the two glass sheets apart to see the room. Choose a sample from the fan or use the room name to change the view. Arrow keys move a focused sheet.',
  ratio:1.55,
  defaults:{
    brandName:'Rille',
    paper:'#edf2ef',ink:'#112e2c',accent:'#447995',font:'"DM Sans", Arial, sans-serif',
    images:['@rooms/1','@rooms/8','@rooms/2'],rooms:['Concrete hall','Spiral stair','Reading room'],
    glass:'#98f2d9',flutes:26,
    samples:[
      {name:'Jade & slate'},
      {name:'Iris & rose',reeded:'#b2a4ff',clear:'#d07c9a'},
      {name:'Lichen & pine',reeded:'#cedf7f',clear:'#3a7867'},
      {name:'Frost & smoke',reeded:'#ddedf6',clear:'#75728b'}
    ],duration:5100
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .showroom{position:absolute;inset:0;isolation:isolate;--ledge:76%;--ease:cubic-bezier(.18,.72,.24,1)}
    .window{position:absolute;inset:0 0 calc(100% - var(--ledge));background:var(--ink)}
    .sill{position:absolute;inset:var(--ledge) 0 0;display:flex;align-items:center;padding:0 4cqw;gap:6.5cqw}
    .signature{width:26cqw;height:75%;max-width:48cqh;display:block;flex:none}
    .description{display:flex;flex-direction:column;align-items:start;gap:1cqh;width:26cqw;min-width:0}
    .pair{display:block;max-width:100%;font-size:min(3cqw,5.6cqh);font-weight:490;line-height:1.14;letter-spacing:-.063em}
    .ellipsis{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    button{border:0;background:none;color:inherit;padding:0;cursor:pointer;touch-action:manipulation}
    .room{display:flex;align-items:center;gap:.65em;max-width:100%;font-size:min(1.48cqw,2.7cqh);letter-spacing:-.035em;font-weight:510;min-height:min(4cqw,5cqh);text-align:left}
    .room svg{width:2.1em;flex:none;transition:transform .32s var(--ease)}
    .room:hover svg{transform:translateX(.34em)}
    .fan{position:absolute;right:4.7cqw;bottom:0;width:30cqw;height:min(22cqw,29cqh);display:flex;align-items:flex-end;justify-content:center;isolation:isolate}
    .sample{position:relative;display:block;width:24.8%;height:100%;flex:none;transform-origin:50% 100%;transform:translateY(calc(24% + var(--y))) rotate(var(--angle));transition:transform .55s var(--ease)}
    .sample:hover{transform:translateY(calc(17% + var(--y))) rotate(var(--angle))}
    .sample[aria-pressed=true]{transform:translateY(calc(5% + var(--y))) rotate(var(--angle))}
    .leaf{position:absolute;inset:0 -4% -18%;overflow:hidden;border-radius:.9cqw .9cqw 0 0;box-shadow:-.15cqw 0 .11cqw #fff9 inset,.09cqw .11cqw .09cqw #fff9 inset,.18cqw .12cqw .04cqw #11202977 inset,.18cqw .4cqw .55cqw #0b24392b;
       border:1px solid #08202599;background:linear-gradient(134deg,#ffffff00 20%,#fff5 21%,#fff0 39%,#010b2222 84%),linear-gradient(90deg,color-mix(in srgb,var(--reed) 82%,transparent) 50%,color-mix(in srgb,var(--clear) 79%,transparent) 50%)}
    .leaf::after{content:'';position:absolute;inset:0 50% 0 0;background:repeating-linear-gradient(90deg,#06132180 0,#34516033 2%,#fffffdb0 5%,#fff2 8%,#ddd0 13%,#15314456 16.67%)}
    .hole{position:absolute;z-index:1;right:15%;top:9%;width:17%;aspect-ratio:1;border-radius:100%;border:1px solid #ffffffe8;box-shadow:0 .12em .12em #13283977 inset,0 -.08em .06em #11242766,0 .09em .08em #fff7}
    .sample[aria-pressed=true] .hole{background:var(--paper)}
    @container(max-aspect-ratio:1.1){
      .showroom{--ledge:62%}
      .sill{align-items:flex-start;justify-content:space-between;padding:3.1cqh 6cqw 0;gap:4cqw}
      .signature{width:39cqw;height:min(17cqw,11cqh);margin-top:.7cqh}
      .description{width:44cqw;height:min(18cqw,12cqh);justify-content:center;gap:.35cqh}
      .pair{font-size:min(6.6cqw,4.7cqh)}
      .room{font-size:min(3.9cqw,3cqh);min-height:min(9cqw,5cqh)}
      .room svg{width:1.55em}
      .fan{width:min(78cqw,53cqh);right:50%;transform:translateX(50%);height:min(42cqw,21cqh)}
      .leaf{border-radius:1.9cqw 1.9cqw 0 0}
    }
    @container(max-aspect-ratio:.6){
      .showroom{--ledge:66%}
      .sill{padding-top:2.4cqh}
      .fan{height:min(45cqw,20cqh)}
    }
  `)
  const room=api.el('div',{class:'showroom'},root)
  const aperture=api.el('div',{class:'window'},room)
  const ledge=api.el('div',{class:'sill'},room)
  const mark=api.svg('svg',{class:'signature',viewBox:'0 0 299 135',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},ledge)
  // The R runs underneath the following stems. Narrow vertical cuts echo the fins on the samples.
  if(brandName===meta.brand)api.svg('path',{d:`M2 5H57C89 5 102 20 102 40C102 60 85 71 62 73C82 76 90 89 98 105C109 126 116 127 129 123L130 126C117 133 98 134 88 126C79 120 74 105 67 91C61 79 55 74 43 74H38V113L54 116V119H2V116L15 113V11L2 8ZM38 9V70H49C69 70 77 59 77 39C77 19 70 9 50 9Z
      M108 47L135 36V111L145 116V119H105V116L115 112V54L108 50Z
      M112 15A12 12 0 1 1 136 15A12 12 0 1 1 112 15
      M145 10L173 0V111L183 116V119H144V116L153 112V17L145 13Z
      M184 10L212 0V111L222 116V119H183V116L192 112V17L184 13Z
      M244 72C244 97 253 109 271 109C282 109 289 103 295 94L298 96C292 112 279 122 261 122C239 122 223 104 223 81C223 55 239 36 263 36C284 36 296 48 297 72ZM244 68H276C276 49 271 40 262 40C251 40 246 49 244 68Z`},mark)
  else{
    const centre=brandName.length/2
    const cut=[...brandName.matchAll(/\s+/g)].sort((a,b)=>Math.abs(a.index-centre)-Math.abs(b.index-centre))[0]?.index
    const rows=cut&&brandName.length>11?[brandName.slice(0,cut),brandName.slice(cut).trim()]:[brandName]
    const studio=api.svg('g',{'font-family':'Newsreader, Georgia, serif','font-weight':540,'font-size':100,'letter-spacing':'-.05em'},mark)
    rows.forEach((row,i)=>api.svg('text',{x:0,y:i*99},studio,row))
    mark.setAttribute('preserveAspectRatio','xMinYMid meet')
    mark.setAttribute('viewBox',[-3,-82,Math.max(...rows.map(s=>s.length))*57,rows.length*102].join(' '))
    function fit(){
      if(api.signal.aborted)return
      const b=studio.getBBox?.()
      if(b?.width&&b.height)mark.setAttribute('viewBox',[b.x-3,b.y-1,b.width+6,b.height+2].join(' '))
    }
    api.resize(fit)
    mark.ownerDocument?.fonts?.ready?.then(fit)
  }
  const desc=api.el('div',{class:'description'},ledge)
  const pair=api.el('span',{class:'pair ellipsis','aria-live':'polite'},desc)
  const next=api.el('button',{class:'room',type:'button'},desc)
  const current=api.el('span',{class:'ellipsis'},next)
  const arrow=api.svg('svg',{viewBox:'0 0 44 24','aria-hidden':'true'},next)
  api.svg('path',{d:'M0 12H41M29 1L41 12L29 23',fill:'none',stroke:'currentColor','stroke-width':1.9},arrow)
  const fan=api.el('div',{class:'fan',role:'group','aria-label':'Glass samples'},room)
  const photos=Array.isArray(p.images)?p.images.filter(Boolean):[]
  const rooms=p.rooms?.length?p.rooms:meta.defaults.rooms
  const samples=(Array.isArray(p.samples)&&p.samples.length?p.samples:meta.defaults.samples).slice(0,4)
    .map((s,i)=>({
      name:s?.name||meta.defaults.samples[i].name,
      reeded:s?.reeded||p.glass,
      clear:s?.clear||p.accent
    }))
  let selected=0,index=0,sheet
  const leaves=samples.map((sample,i)=>{
    const b=api.el('button',{class:'sample',type:'button','aria-label':sample.name,title:sample.name},fan)
    const offset=i-(samples.length-1)/2
    b.style.setProperty('--angle',(offset*6.2)+'deg')
    b.style.setProperty('--y',Math.abs(offset)*3.2+'%')
    b.style.setProperty('--reed',sample.reeded)
    b.style.setProperty('--clear',sample.clear)
    const leaf=api.el('span',{class:'leaf'},b)
    api.el('span',{class:'hole'},leaf)
    api.on(b,'click',()=>{selected=i;change(true)})
    return b
  })
  function change(report=false){
    const sample=samples[selected]
    leaves.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
    pair.textContent=sample.name
    current.textContent=rooms[index%rooms.length]
    next.setAttribute('aria-label',current.textContent+'. '+(photos.length>1?'Show next room':'Slide the glass apart'))
    const opt={images:photos.length?[photos[index]]:[],ink:p.ink,accent:sample.clear,glass:sample.reeded,flutes:p.flutes,duration:p.duration}
    if(sheet)sheet.update(opt)
    else sheet=api.part('vitrail-slip',aperture,opt)
    if(report)root.dispatchEvent(new CustomEvent('select',{detail:{index:selected,room:index},bubbles:true,composed:true}))
  }
  api.on(next,'click',()=>{
    if(photos.length<2){sheet.play();return}
    index=(index+1)%photos.length;change(true)
  })
  change()
  return {seek(t){sheet.seek(t)},play(){sheet.play()}}
}
