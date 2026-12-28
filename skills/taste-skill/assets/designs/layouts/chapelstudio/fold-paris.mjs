export const meta = {
  id:'fold-paris', title:'Fold, Paris', brand:'Fold', kind:'layout', role:'feature',
  tags:['urban photography','Paris','perspective','architecture'], parts:['corner-true'],
  use:'Compare the two street elevations of a Paris corner in a photographic survey.',
  interaction:'Pull either side of the roof or tap a wall. Street view and Elevation reset both sides. Tab to a roof corner to adjust it with the arrow keys.',
  ratio:1.55,
  defaults:{
    brandName:'Fold',
    paper:'#fa426d', ink:'#131016', accent:'#fffdf6', font:'Archivo, Arial, sans-serif',
    images:['@city/1'],subject:'A corner in Paris',duration:3400
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .plate{position:absolute;inset:0;isolation:isolate;user-select:none;--cap:25%;--start:32%}
    .fold{position:absolute;inset:3.1% 3.1% auto;width:93.8%;height:var(--cap);overflow:visible;pointer-events:none}
    .elevation{position:absolute;inset:var(--start) 12.5% 0}
    .location{position:absolute;top:calc(var(--start) + .32%);left:50%;transform:translate(-50%,-50%);background:var(--paper);max-width:39%;
      padding:.12em .65em .16em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:min(1.8cqw,2.95cqh);font-weight:620;letter-spacing:-.05em;pointer-events:none}
    button{position:absolute;top:78.5%;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:translate(-50%,-50%);gap:.68em;
      min-height:42px;width:14%;font-size:min(1.52cqw,2.7cqh);line-height:1;letter-spacing:-.045em;font-weight:640;cursor:pointer;background:none;border:0;padding:0;touch-action:manipulation}
    button svg{display:block;width:52%;height:auto;overflow:visible}
    button span{white-space:nowrap}
    button:hover span,button:focus-visible span{text-decoration:underline;text-underline-offset:.2em}
    .folded{left:8%}.flat{left:92%}
    .front{fill:var(--ink)}.back{fill:var(--accent)}
    button:hover .front{fill:var(--accent)}button:hover .back{fill:var(--ink)}
    @container(max-aspect-ratio:1/1){
      .plate{--cap:22%;--start:29.5%}
      .fold{inset:3.35% 4% auto;width:92%}
      .location{font-size:min(4.5cqw,2.8cqh);max-width:68%}
      .elevation{inset:var(--start) 0 12.3%}
      button{top:93.8%;width:43%;flex-direction:row;font-size:min(4.6cqw,3cqh);gap:2.55cqw}
      button svg{width:min(11.4cqw,8.5cqh)}
      .folded{left:24%}.flat{left:76%}
    }
    @container(max-aspect-ratio:3/5){
      .plate{--cap:18.8%;--start:27%}
      .fold{inset-block-start:3.9%}
      .location{max-width:83%}
    }
  `)
  const plate=api.el('div',{class:'plate'},root)
  const host=api.el('div',{class:'elevation'},plate)
  const facade=api.part('corner-true',host,{images:p.images,paper:p.paper,ink:p.ink,accent:p.accent})
  // The openings in the lettering use the same corner radius as the window reveals.
  const mark=api.svg('svg',{viewBox:'0 0 1000 200',preserveAspectRatio:'none',class:'fold',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},plate)
  // A replacement name is printed once, then clipped at the same hinge as the original.
  function foldName(){
    const panels=[0,500].map(x=>{
      const face=api.svg('g',{},mark)
      const viewport=api.svg('svg',{x,width:500,height:200,viewBox:x+' 0 500 200',overflow:'hidden'},face)
      return {face,viewport}
    })
    const ink=api.svg('text',{id:'fold-ink','text-anchor':'middle','font-size':100,'font-weight':900,'letter-spacing':'-.045em'},panels[0].viewport)
    api.svg('use',{href:'#fold-ink'},panels[1].viewport)
    const name=brandName.toUpperCase()
    const cut=[...name.matchAll(/\s+/g)].sort((a,b)=>Math.abs(a.index-name.length/2)-Math.abs(b.index-name.length/2))[0]?.index
    let stacked
    function fit(){
      const w=mark.clientWidth,h=mark.clientHeight
      if(api.signal.aborted||!w||!h)return
      const split=!!cut&&name.length>7&&w<4*h
      const rows=split?[name.slice(0,cut),name.slice(cut).trim()]:[name]
      if(stacked!==split){
        ink.textContent=''
        rows.forEach((text,i)=>api.svg('tspan',{x:0,y:i*89},ink,text))
        stacked=split
      }
      const b=ink.getBBox?.()
      const width=b?.width||Math.max(...rows.map(s=>s.length))*68
      const height=b?.height||104+(rows.length-1)*89
      const cx=b?.width?b.x+width/2:0,cy=b?.height?b.y+height/2:height/2-82
      const size=Math.min(w/width,h/height)
      const sx=Math.min(986/width,1130*size/w),sy=Math.min(199/height,238*size/h)
      ink.setAttribute('transform','translate(500 100) scale('+sx+' '+sy+') translate('+(-cx)+' '+(-cy)+')')
    }
    api.resize(fit)
    mark.ownerDocument?.fonts?.ready?.then(fit)
    return panels.map(part=>part.face)
  }
  const halves=brandName===meta.brand?[
    api.svg('path',{d:`M0 0H224V50H83V82H215V130H83V200H0Z
      M304 0H423Q493 0 493 61V139Q493 200 423 200H304Q234 200 234 139V61Q234 0 304 0Z
      M337 50Q316 50 316 70V130Q316 150 337 150H390Q411 150 411 130V70Q411 50 390 50Z`},mark),
    api.svg('path',{d:`M507 0H590V147H718V200H507Z
      M730 0H915Q1000 0 1000 72V128Q1000 200 915 200H730Z
      M813 50V150H883Q916 150 916 123V77Q916 50 883 50Z`},mark)
  ]:foldName()
  api.el('div',{class:'location'},plate,p.subject)
  let position=0,custom=false
  const clamp=x=>Math.max(0,Math.min(1,x))
  const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
  function seek(t){
    position=t
    custom=false
    const a=.31*(1-ease(t/.64)),b=.31*(1-ease((t-.3)/.7))
    halves[0].setAttribute('transform','matrix(1 '+(-a)+' 0 1 0 '+(a*500)+')')
    halves[1].setAttribute('transform','matrix(1 '+b+' 0 1 0 '+(-b*500)+')')
    facade.seek(t)
  }
  for(const name of ['pointerdown','keydown']){
    api.on(host,name,e=>{
      if(name==='keydown'&&!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End',' '].includes(e.key))return
      api.stop()
      custom=true
    })
  }
  function preset(to,label,d){
    const button=api.el('button',{class:to?'flat':'folded',type:'button'},plate)
    const sketch=api.svg('svg',{viewBox:'0 0 88 60','aria-hidden':'true'},button)
    d.forEach((s,i)=>api.svg('path',{d:s,class:i?'back':'front'},sketch))
    api.el('span',{},button,label)
    api.on(button,'click',()=>{
      const from=position
      if(custom||to===from){api.stop();seek(to)}
      else api.tween(500+750*Math.abs(to-from),u=>seek(from+(to-from)*u))
    })
  }
  preset(0,'Street view',['M2 14L43 0V46L2 60Z','M45 0L86 14V60L45 46Z'])
  preset(1,'Elevation',['M2 7H43V53H2Z','M45 7H86V53H45Z'])
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
