export const meta={
  id:'span-survey',title:'Span',brand:'Span',kind:'layout',role:'opening',
  parts:['space-truss','quarry-run','gallery-elbow','oblique-diptych'],
  ratio:1.6,tags:['architecture','photography','typography','spatial index'],
  use:'Explore six pairs of architectural photographs. Each pleated print alternates between two views of a recurring shape.',
  interaction:'Aim the truss lettering with a drag. Pull a plate forward or use arrows, then open its study by name. Drag the pleats or press Left and Right to turn the print. Escape returns to the survey.',
  defaults:{
    brandName:'Span',
    paper:'#2448DE',ink:'#FBFCFF',accent:'#A8DDFE',font:'Archivo, Arial, sans-serif',duration:3400,text:'SPAN',
    images:['@city/8','@city/2','@city/1','@city/7','@city/4','@city/9'],
    pairs:['@rooms/8','@rooms/1','@city/5','@city/6','@rooms/7','@rooms/3'],
    names:['Around the shaft','Converging lines','Looking up','Window bands','Uprights','Toward the light'],
    alts:[
      ['Curved floors surround an open shaft in Edmonton.','A white stair spirals down around an open well.'],
      ['The metal walls of Imperial War Museum North meet in a point against the sky.','A concrete ramp leads to a bright opening beneath a low ceiling.'],
      ['The corner of a building on rue Montmartre in Paris, seen from below.','A mirrored view of high-rise buildings frames a strip of sky.'],
      ['Sunlight falls on the balconies of a concrete building in Madrid.','A sideways view of window bays in Copenhagen forms dark horizontal bands.'],
      ['A row of dark columns recedes along a sunlit walkway in Karlsruhe.','A leather chair stands beneath tall windows in Montréal.'],
      ['A figure stands in the light at the end of an arched passage in Yazd.','Warm light falls on the inner edge of a spiral stair seen from below.']
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const headline=p.text===meta.defaults.text?brandName.toUpperCase():p.text
  const files=(p.images||[]).filter(Boolean)
  const pair=(p.pairs||[]).filter(Boolean)
  const name=i=>String(p.names?.[i]||'Architectural study '+(i+1))
  api.css(`
    .box,.yard,.relief{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;isolation:isolate;user-select:none}
    .yard{background:var(--paper)}
    .sign{position:absolute;width:108%;left:-4%;height:64%;top:-5.5%}
    .row{position:absolute;width:113%;left:-6.5%;top:13%;height:89%;clip-path:polygon(0 14%,100% 5%,100% 100%,0 100%)}
    .row:focus-within::after,.sign:focus-within::after{content:'';position:absolute;inset:5px 7% 4%;outline:2px solid var(--ink);pointer-events:none}
    .sign:focus-within::after{inset:12% 10.1% 58%}
    button{position:absolute;cursor:pointer;background:none;padding:0;border:0;display:flex;align-items:center;text-align:left;
      user-select:none;touch-action:manipulation;letter-spacing:-.055em;font-weight:570;line-height:1}
    button:focus-visible{outline:2px solid currentColor;outline-offset:7px}
    .study{color:var(--ink);right:6.7%;bottom:10.4%;gap:1.6cqw;font-size:min(3.84cqw,5.7cqh);min-height:44px;max-width:49%}
    .study span,.name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding:.08em 0;overflow-wrap:anywhere;text-wrap:balance}
    .fold{width:1.5em;height:1.21em;overflow:visible;flex:none}
    .leaf{transform-origin:32px 19px;transition:transform .39s cubic-bezier(.15,.83,.3,1)}
    button:is(:hover,:focus-visible) .leaf{transform:skewY(17deg) translateX(1.5px)}
    .relief{background:var(--ink);color:var(--paper)}
    .print{position:absolute;width:101%;height:96%;left:-.5%;top:5%}
    .name{position:absolute;pointer-events:none;top:3.4%;left:5.7%;font-size:min(4.65cqw,7.25cqh);font-weight:550;
      letter-spacing:-.058em;line-height:.96;max-width:57%}
    .back{top:4.7%;right:5.7%;font-size:min(1.94cqw,3.8cqh);line-height:1.1;min-height:44px;gap:.45em}
    .back svg{transform:scaleX(-1)}
    @container(aspect-ratio < 11 / 10){
      .sign{height:48%;top:-2%}
      .row{top:18%;left:-4.6%;height:75%;width:109%;clip-path:polygon(0 15%,100% 7%,100% 100%,0 100%)}
      .study{bottom:6%;right:7%;max-width:68%;font-size:min(5.2cqw,4.7cqh);gap:3cqw}
      .name{font-size:min(6.7cqw,7.5cqh);max-width:58%}
      .back{font-size:min(3.3cqw,3.6cqh)}
    }
    @container(aspect-ratio < 4 / 5){
      .sign{height:45%;top:-.5%;transform:scaleY(1.25)}
      .row{height:59%;top:24%;left:-5%;width:110%}
      .study{bottom:10.1%;left:7%;max-width:86%;width:max-content;font-size:min(7.5cqw,4.4cqh)}
      .print{height:75%;width:112%;left:-6%;top:13%}
      .print:focus-within{outline:2px solid var(--paper);outline-offset:-7cqw}
      .name{left:6%;top:10%;max-width:87%;font-size:min(11.5cqw,6.6cqh);line-height:1}
      .back{top:auto;bottom:9%;right:auto;left:6%;font-size:min(5.8cqw,3.8cqh)}
    }
  `)
  const host=api.el('div',{class:'box'},root)
  const yard=api.el('div',{class:'yard',role:'region','aria-label':headline+' — architectural photographs'})
  const relief=api.el('div',{class:'relief',role:'region','aria-label':'Pleated photographic diptych'})
  const turn=api.transition('gallery-elbow',host,yard,relief,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font})
  const sign=api.el('div',{class:'sign'},yard)
  const row=api.el('div',{class:'row'},yard)
  if(headline!==meta.defaults.text){
    // Longer lettering needs a taller projection to keep the cross-bracing legible.
    const stretch=Math.max(1,Math.min(1.6,Array.from(String(headline)).length/7))
    sign.style.scale='1 '+stretch
  }
  const letters=api.part('space-truss',sign,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,text:headline,duration:p.duration})
  const stack=api.part('quarry-run',row,{paper:'transparent',ink:'#06112D',accent:p.accent,images:files,duration:1450})
  const study=api.el('button',{class:'study',type:'button'},yard)
  const title=api.el('span',{'aria-live':'polite'},study)
  const hostPrint=api.el('div',{class:'print'},relief)
  function match(i){
    const shot=files[i]
    return shot?[shot,pair.length?pair[i%pair.length]:files[(i+1)%files.length]]:[]
  }
  const print=api.part('oblique-diptych',hostPrint,{paper:p.ink,ink:'#102048',accent:p.ink,images:match(0),duration:p.duration})
  const heading=api.el('div',{class:'name'},relief)
  const back=api.el('button',{class:'back',type:'button'},relief)
  for(const node of [study,back]){
    const signet=api.svg('svg',{class:'fold',viewBox:'0 0 52 42','aria-hidden':true,fill:'currentColor'},node)
    api.svg('path',{d:'M0 10L15 1V32L0 41Z'},signet)
    api.svg('path',{d:'M17 1L32 10V41L17 32Z',opacity:.45},signet)
    api.svg('path',{class:'leaf',d:'M34 10L49 1V32L34 41Z'},signet)
  }
  api.el('span',{},back,'All studies')
  let selected=-1,displayed=0,opened=false,level=0
  function select(index){
    if(index===selected)return
    selected=index
    const [front,reverse]=Array.isArray(p.alts?.[index])?p.alts[index]:[name(index),'']
    title.textContent=name(index)
    study.setAttribute('aria-description',front)
    yard.setAttribute('aria-description',front)
    relief.setAttribute('aria-description',[front,reverse].filter(Boolean).join(' '))
    study.setAttribute('aria-label','Open the diptych — '+name(index))
  }
  select(0)
  api.on(row,'select',e=>select(e.detail.index))
  function view(show){
    if(show===opened)return
    opened=show
    const a=level
    if(show){
      stack.stop();letters.stop()
      if(displayed!==selected){
        print.update({images:match(selected)})
        displayed=selected
      }
      heading.textContent=name(selected)
      back.setAttribute('aria-description',relief.getAttribute('aria-description'))
    }else print.stop()
    api.tween(990*Math.abs(Number(show)-a),t=>{
      level=a+(Number(show)-a)*t
      turn.seek(level)
      if(t===1)(show?back:study).focus({preventScroll:true})
    })
  }
  api.on(study,'click',()=>view(true))
  api.on(back,'click',()=>view(false))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&opened){e.preventDefault();view(false)}})
  for(const area of [sign,row])for(const event of ['pointerdown','keydown']){
    api.on(area,event,()=>{if(level===0)api.stop()},{capture:true})
  }
  function seek(t){
    if(level||opened){opened=false;level=0;turn.seek(0)}
    letters.seek(t)
    const f=Math.min(1,Math.max(0,(t-.155)/.79))
    stack.seek(f)
    select(f<.5||files.length<2?0:1)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
