export const meta={
  id:'ligenne-eclipse',title:'Eclipse, five phases',kind:'layout',brand:'Ligenne',role:'chooser',ratio:1.55,
  parts:['alabaster-eclipse'],tags:['wall light','brass','alabaster','shutter'],
  use:'Compare the light cast by five positions of a brass shutter on a carved stone wall lamp.',
  interaction:'Choose a crescent to set the shutter, or drag the brass face to an intermediate angle. Use the arrow keys to fine-tune.',
  defaults:{brandName:'Ligenne',paper:'#773733',ink:'#ffedcc',accent:'#bf9150',font:'"Instrument Serif",Georgia,serif',name:'Eclipse',material:'Alabaster and brass',rotation:-36,duration:2650}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .alcove{position:absolute;inset:0 auto 0 0;width:121.8%}
    .type{position:absolute;top:50%;left:10.7%;width:min(77cqh,39cqw);transform:translate(-50%,-50%) rotate(-90deg);pointer-events:none}
    .type svg{width:100%;display:block;overflow:visible}
    .type text{font:400 166px var(--font);letter-spacing:-.04em}
    .caption{display:flex;align-items:baseline;justify-content:space-between;gap:1em;font:500 min(1.48cqw,2.4cqh)/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.025em;margin:.56em .32em 0}
    .caption span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .caption strong{font:400 1.55em/.97 var(--font);letter-spacing:-.038em}
    .phases{position:absolute;left:23.5%;top:19%;height:62%;transform:translateX(-50%);display:flex;flex-direction:column;justify-content:space-between;align-items:center}
    .phase{cursor:pointer;position:relative;padding:0;border:0;width:min(6.6cqw,9.3cqh);aspect-ratio:1;display:grid;place-items:center;background:transparent}
    .phase svg{width:55%;height:55%;overflow:visible;opacity:.72;transition:opacity .2s,transform .33s cubic-bezier(.16,.76,.19,1)}
    .phase:hover svg,.phase:focus-visible svg{opacity:1;transform:scale(1.15)}
    .phase[aria-pressed=true] svg{opacity:1;transform:scale(1.38)}
    .phase::before{content:'';position:absolute;right:100%;height:1px;width:0;top:calc(50% - .5px);background:currentColor;transition:width .23s}
    .phase[aria-pressed=true]::before{width:22%}
    .degrees{font:400 min(2.8cqw,4.7cqh)/1 var(--font);text-align:center;letter-spacing:-.02em;position:absolute;top:calc(100% + 1.6cqh);font-variant-numeric:tabular-nums;white-space:nowrap}
    @container(max-aspect-ratio:1279/1000){
      .alcove{width:105.7%}
      .type{top:12%;left:50%;width:min(74cqw,48cqh);transform:translate(-50%,-50%)}
      .caption{font-size:min(3.9cqw,2.05cqh);margin:.1em .3em 0}
      .phases{flex-direction:row;width:min(89cqw,76cqh);height:auto;left:50%;top:87%;transform:translate(-50%,-50%)}
      .phase{width:min(15.5cqw,9.3cqh)}
      .phase::before{width:1px;left:50%;height:0;bottom:104%;top:auto;transition:height .23s}
      .phase[aria-pressed=true]::before{width:1px;height:20%}
      .degrees{top:calc(100% + .8cqh);left:50%;transform:translateX(-50%);font-size:min(7.6cqw,4.85cqh)}
    }
    @container(max-aspect-ratio:3/5){
      .type{width:79cqw;top:14%}
      .caption{font-size:3.85cqw}
      .phases{top:82.5%}
      .degrees{top:calc(100% + 1.6cqh)}
    }
    @container(min-aspect-ratio:2/1){
      .type{left:15%}
      .phases{left:30%}
    }
  `)
  const alcove=api.el('div',{class:'alcove'},root)
  const type=api.el('div',{class:'type'},root)
  const name=api.svg('svg',{viewBox:'0 0 510 158',role:'img','aria-label':p.name},type)
  api.svg('text',{x:255,y:123,'text-anchor':'middle',textLength:507,lengthAdjust:'spacingAndGlyphs',fill:'currentColor'},name,p.name)
  const caption=api.el('div',{class:'caption'},type)
  const studio=api.el('strong',{},caption,brandName)
  if(brandName!==meta.brand){
    studio.style.fontSize=Math.max(1.1,Math.min(1.55,19/[...brandName].length))+'em'
    studio.style.maxWidth='48%'
    studio.style.lineHeight='1.04'
    studio.style.textWrap='balance'
    studio.style.overflowWrap='anywhere'
  }
  api.el('span',{},caption,p.material)
  const row=api.el('div',{class:'phases',role:'group','aria-label':'Shutter positions'},root)
  const angles=[-72,-36,0,36,72]
  let lamp,scale,rotation=Math.max(-72,Math.min(72,+p.rotation||0))
  // Subtract the moving disc from the stone by tracing the two intersecting arcs.
  // The cut-out follows the same offset pivot as the actual brass panel.
  function phasePath(angle){
    const R=22, r=R*142/172, d=R*290/172*Math.sin(Math.abs(angle)*Math.PI/360)
    if(d<R-r)return 'M22 0A22 22 0 1 1-22 0A22 22 0 1 1 22 0 M'+r+' 0A'+r+' '+r+' 0 1 0 '+(-r)+' 0A'+r+' '+r+' 0 1 0 '+r+' 0Z'
    const x=(R*R-r*r+d*d)/(2*d), y=Math.sqrt(R*R-x*x)
    return 'M'+x+' '+y+'A22 22 0 1 1 '+x+' '+(-y)+'A'+r+' '+r+' 0 '+(x>d?1:0)+' 0 '+x+' '+y+'Z'
  }
  const presets=angles.map(angle=>{
    const label=angle===0?'Centre the shutter':'Turn '+Math.abs(angle)+' degrees '+(angle<0?'left':'right')
    const button=api.el('button',{class:'phase',type:'button','aria-label':label},row)
    const icon=api.svg('svg',{viewBox:'-24 -24 48 48','aria-hidden':true},button)
    api.svg('circle',{r:22,fill:'none',stroke:'currentColor','stroke-width':.85,opacity:.72},icon)
    api.svg('path',{d:phasePath(angle),transform:'rotate('+(angle<0?180+angle/2:angle/2)+')',fill:'currentColor','fill-rule':'evenodd'},icon)
    api.on(button,'click',()=>lamp.root.dispatchEvent(new CustomEvent('lampset',{detail:{value:angle}})))
    return button
  })
  const degrees=api.el('span',{class:'degrees','aria-hidden':true},row)
  function show(a){
    rotation=a
    const nearest=Math.max(0,Math.min(4,Math.round(a/36)+2))
    presets.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===nearest)))
    degrees.textContent=(a<0?'−':'')+Math.abs(Math.round(a))+'°'
  }
  show(rotation)
  api.on(alcove,'lampchange',e=>show(e.detail.value))
  // A wide wall and a tall alcove need a different amount of space around the moving metal.
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const next=ratio<.68?1:ratio<.83?.84:ratio<1.28?.64:ratio<1.45?.85:.96
    if(next===scale)return
    scale=next
    const options={paper:p.paper,ink:'#281116',accent:p.accent,scale,rotation,duration:p.duration}
    if(lamp)lamp.update(options)
    else lamp=api.part('alabaster-eclipse',alcove,options)
  })
  return {seek:t=>lamp.seek(t),play:()=>lamp.play()}
}
