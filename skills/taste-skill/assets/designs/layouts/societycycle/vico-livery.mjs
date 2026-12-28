export const meta={
  id:'vico-livery',title:'The paint shop',brand:'Vico Cycles',role:'chooser',kind:'layout',
  parts:['chainstay-enamel'],tags:['finish','frame','decals'],
  use:'Compare four frame enamels, then try light and dark lettering on the chosen paint.',
  interaction:'Choose an enamel sample, then select a Vico transfer to change both the down tube and fork graphics.',
  ratio:1.58,
  defaults:{paper:'#fff4ee',ink:'#251321',accent:'#e23847',font:'Archivo, Arial, sans-serif',
    colors:['#5163e3','#ffc92d','#26a795'],names:['Corsa','Azzurro','Taxi','Laguna'],transfer:'#fff9f0',duration:3600}
}

function sign(api,parent){
  const m=api.svg('svg',{class:'vico',viewBox:'0 0 516 112',preserveAspectRatio:'none',fill:'currentColor',role:'img','aria-label':'Vico Cycles'},parent)
  api.svg('path',{'fill-rule':'evenodd',transform:'translate(22 0) skewX(-11)',d:
    'M0 4H49L69 71L82 39H122L89 108H36Z M97 4H139L126 30H86Z '+
    'M145 4H189V108H145Z '+
    'M338 48H293C291 36 281 31 266 31C247 31 238 41 238 56S247 81 266 81C281 81 292 75 293 64H338C335 95 310 111 265 111C218 111 193 92 193 56S218 1 265 1C310 1 335 17 338 48Z '+
    'M418 1C466 1 492 20 492 56S466 111 418 111S344 92 344 56S370 1 418 1Z M418 31C399 31 390 40 390 56S399 81 418 81S446 72 446 56S437 31 418 31Z'},m)
  return m
}

export function mount(root,p,api){
  api.css(`
    .workshop{position:absolute;inset:0;isolation:isolate;background:color-mix(in srgb,var(--paper),var(--paint) 14%)}
    .frame{position:absolute;inset:0}
    .mast{position:absolute;left:5.8%;top:5.3%;display:flex;align-items:center;gap:1.35cqw}
    .mast .vico{width:24cqh;height:5.25cqh}
    h2{margin:0;font-size:4.7cqh;font-weight:595;letter-spacing:-.059em;line-height:1}
    .title,.decal-label{font-size:clamp(13px,min(1.48cqw,2.4cqh),30px);font-weight:550;letter-spacing:-.028em;line-height:1.1;margin:0}
    .title{position:absolute;bottom:49.9%;left:5.8%;pointer-events:none}
    .letters{position:absolute;left:5.8%;top:75.5%;display:grid;grid-template-columns:repeat(2,1fr);gap:1.75cqh .85cqw}
    .decal-label{grid-column:span 2}
    .transfer{position:relative;cursor:pointer;display:grid;grid-template:100%/100%;place-items:center;isolation:isolate;
      border:0;background:none;margin:0;padding:0;width:min(8.7cqw,15cqh);height:min(4.25cqw,7.85cqh)}
    .transfer:before{content:'';position:absolute;inset:0;background:var(--paint);clip-path:polygon(13% 0,100% 0,87% 100%,0 100%);z-index:-1}
    .transfer:after{content:'';position:absolute;left:0;bottom:-.78cqw;width:86%;height:clamp(1.5px,.22cqw,4px);opacity:0;background:var(--ink)}
    .transfer[aria-pressed=true]:after{opacity:1}
    .transfer[aria-pressed=false]:hover:after{opacity:.42}
    .transfer .vico{width:70%;height:34%;transition:transform .23s}
    .transfer:hover .vico{transform:scale(1.055)}
    @container (aspect-ratio > 2.1){
      .mast{top:2.2%}
      .mast .vico{height:4cqh;width:18cqh}
      h2{font-size:3.8cqh}
    }
    @container (aspect-ratio > 2.32){
      .mast{top:auto;bottom:57%;gap:1cqw}
      .mast .vico{width:15cqh;height:3.3cqh}
      h2{font-size:3.2cqh}
    }
    @container (aspect-ratio < 1.28){
      .workshop{display:flex;flex-direction:column;justify-content:space-between;padding:4.8cqh 0 6cqh;align-items:center}
      .frame{position:relative;inset:auto;width:min(100%,91cqh);height:min(72cqh,134cqw);flex:none}
      .mast{position:relative;inset:auto;width:88%;max-width:80cqh;justify-content:space-between}
      .mast .vico{width:min(36cqw,32cqh);height:min(8cqw,7cqh)}
      h2{font-size:min(7.7cqw,6.1cqh)}
      .title{display:none}
      .letters{position:relative;inset:auto;display:flex;align-items:center;justify-content:flex-end;gap:min(1.6cqw,1.35cqh);width:88%;max-width:80cqh}
      .decal-label{margin-right:auto;line-height:1;font-size:min(5.25cqw,4.76cqh);font-weight:620;letter-spacing:-.05em}
      .transfer{width:min(18.25cqw,16.5cqh);height:min(10.2cqw,8cqh)}
      .transfer:after{bottom:-1.45cqw}
    }
    @container (aspect-ratio < .6){
      .workshop{padding-block:6.5cqh 8.5cqh}
    }
  `)
  const sheet=api.el('section',{class:'workshop','aria-label':'Ponte E paint and graphics'},root)
  const mast=api.el('div',{class:'mast'},sheet)
  sign(api,mast)
  api.el('h2',{},mast,'Paint shop')
  const host=api.el('div',{class:'frame'},sheet)
  api.el('p',{class:'title'},sheet,'Frame colour')
  const colors=[p.accent,...meta.defaults.colors.map((c,i)=>p.colors?.[i]||c)]
  const names=meta.defaults.names.map((name,i)=>p.names?.[i]||name)
  const inks=[p.transfer,p.ink]
  let finish=0,letter=0
  const tube=api.part('chainstay-enamel',host,{mark:'VICO',paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,
    colors:colors.slice(1),names,decal:inks[0]})
  const letters=api.el('div',{class:'letters',role:'group','aria-label':'Lettering colour'},sheet)
  api.el('p',{class:'decal-label'},letters,'Lettering')
  const buttons=inks.map((ink,i)=>{
    const b=api.el('button',{class:'transfer',type:'button','aria-label':i?'Ink lettering':'Chalk lettering','aria-pressed':String(i===letter)},letters)
    sign(api,b).setAttribute('aria-hidden','true')
    b.style.color=ink
    api.on(b,'click',()=>{
      api.stop()
      if(letter===i){tube.seek(finish/3);return}
      letter=i
      buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))
      tube.update({decal:ink})
      tube.seek(finish/3)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:finish,lettering:letter},bubbles:true,composed:true}))
    })
    return b
  })
  function tint(i){
    finish=i
    sheet.style.setProperty('--paint',colors[i])
  }
  api.on(host,'select',e=>{
    if(!Number.isInteger(e.detail?.index))return
    api.stop()
    tint(e.detail.index)
  })
  function seek(t){
    tube.seek(t)
    const f=t*3,a=Math.floor(f),amount=.5-.5*Math.cos(Math.min(1,(f-a)*1.32)*Math.PI)
    const next=amount>=.48?a+1:a
    if(next!==finish)tint(next)
  }
  tint(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
