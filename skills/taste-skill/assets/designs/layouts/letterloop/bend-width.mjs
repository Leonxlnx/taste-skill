export const meta={
  id:'bend-width',title:'Bend · Stroke width',brand:'Bend',kind:'layout',role:'opening',
  parts:['indigo-swashes'],ratio:1.6,tags:['vector editor','illustration','width profile','wordmark'],
  use:'Taper the brush stroke crossing a display wordmark. Reverse the pressure profile without moving the path and check the finished lettering without guides.',
  interaction:'Pull either end of a width handle or focus it and use the arrow keys. Flip pressure exchanges the entry and exit weights. Hide guides gives a clean proof.',
  defaults:{brandName:'Bend',paper:'#1844e5',ink:'#f7f6ec',accent:'#e1ff44',guide:'#11182c',font:'DM Sans, Arial, sans-serif',widths:[32,106,65],duration:3400}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .work{position:absolute;inset:0;--type:min(2.05cqw,3.55cqh);--center:42cqh;--sw:min(102cqw,172cqh)}
    .bend,.pen,.proof{position:absolute;left:50%;transform:translate(-50%,-50%);display:block}
    .bend{top:32.5%;width:91cqw;height:min(52cqh,37cqw)}
    .pen,.proof{width:var(--sw);height:calc(var(--sw)*.571875);top:var(--center)}
    .proof,.clean .pen{visibility:hidden}
    .clean .proof{visibility:visible}
    .settings{position:absolute;inset:auto 4.65cqw 6.7cqh;display:flex;align-items:center;justify-content:space-between;
      gap:2.6cqw;font-size:var(--type);line-height:1.1;letter-spacing:-.043em;font-weight:550}
    p{margin:0;max-width:21em;text-wrap:balance}
    .actions{display:flex;gap:3.3cqw;flex-shrink:0}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;letter-spacing:inherit;
      background:none;padding:.25em 0;min-height:min(44px,9cqh);border:0;cursor:pointer}
    button svg{height:1em;width:1.16em}
    button:hover,button[aria-pressed=true]{color:var(--accent)}
    button:disabled{opacity:.55;cursor:default}
    @container (max-aspect-ratio: 21/20){
      .work{--center:46cqh;--sw:min(107cqw,149cqh);--type:min(3.2cqh,4cqw)}
      .bend{top:37%;height:min(68cqh,125cqw);width:min(87cqw,56cqh)}
      .bend path:nth-child(n+3){transform:translate(-238px,163px)}
      .settings{bottom:4.7cqh;flex-direction:column;gap:1.45cqh;text-align:center;letter-spacing:-.04em}
      p{font-size:1.19em;max-width:18em}
      .actions{gap:6cqw}
    }
    @container (max-aspect-ratio: 7/10){
      .work{--center:39cqh;--type:min(4.65cqw,2.7cqh)}
      .bend{height:min(64cqh,129cqw);width:min(89cqw,52cqh)}
      p{max-width:15em}
    }
    .bend.named span{display:block;width:100%;min-width:0;font:900 20px/.98 Archivo,"Arial Black",sans-serif;
      letter-spacing:-.056em;text-wrap:wrap;overflow-wrap:normal}
    .bend.named{display:flex;align-items:center;text-align:center;pointer-events:none}
    .bend.named span{font-stretch:106%}
    .bend.named .phrase{overflow-wrap:normal;line-height:1.04}
  `)
  function bend(parent){
    if(brandName!==meta.brand){
      const lockup=api.el('div',{class:'bend named',role:'img','aria-label':brandName},parent)
      const title=api.el('span',{class:/\s/u.test(brandName)?'phrase':null,dir:'auto','aria-hidden':true},lockup,brandName)
      function fit(){
        const w=lockup.clientWidth,h=lockup.clientHeight
        if(!w||!h)return
        let min=0,max=h
        for(let i=0;i<11;i++){
          const size=(min+max)/2
          title.style.fontSize=size+'px'
          if(title.scrollWidth>w||title.offsetHeight>h)max=size
          else min=size
        }
        title.style.fontSize=min*.97+'px'
      }
      api.resize(fit)
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
      return lockup
    }
    const mark=api.svg('svg',{class:'bend',viewBox:'0 0 473 156',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},parent)
    const letters=[
      'M0 4H68C99 4 116 18 116 42Q116 66 94 74C112 78 122 90 122 109C122 139 103 153 72 153H0ZM42 37V62H60C69 62 74 57 74 49S68 37 59 37ZM42 91V120H62C74 120 79 115 79 105S72 91 61 91Z',
      'M236 105H163C164 119 171 126 183 126Q196 126 201 115H236C230 141 211 156 182 156C146 156 124 133 124 98C124 63 148 39 181 39C218 39 239 64 236 105ZM163 85H198Q197 69 181 69Q166 69 163 85Z',
      'M242 42H281V57Q292 39 315 39C339 39 351 54 351 79V153H310V90Q310 73 297 73Q283 73 283 91V153H242Z',
      'M433 0H473V153H434V138Q424 156 402 156C374 156 356 132 356 97C356 63 374 39 402 39Q422 39 433 55ZM396 97Q396 123 415 123Q434 123 434 97Q434 72 415 72Q396 72 396 97Z'
    ]
    letters.forEach(d=>api.svg('path',{d},mark))
    return mark
  }
  const scene=api.el('div',{class:'work'},root)
  const logo=bend(scene)
  if(brandName===meta.brand){
    logo.setAttribute('preserveAspectRatio','none')
    api.resize((w,h)=>logo.setAttribute('viewBox',w*20<=21*h?'0 0 236 319':'0 0 473 156'))
  }
  const host=api.el('div',{class:'pen'},scene)
  const initial=meta.defaults.widths.map((v,i)=>Math.min(116,Math.max(12,Math.round(Number(p.widths?.[i])||v))))
  let widths=initial.slice(),clean=false,flipped=false
  const pen=api.part('indigo-swashes',host,{paper:'transparent',ink:p.accent,accent:p.guide,widths})
  const finished=api.svg('svg',{class:'proof',viewBox:'0 0 640 366',role:'img','aria-label':'Finished brush stroke'},scene)
  const ribbon=api.svg('path',{fill:'var(--accent)'},finished)
  const settings=api.el('div',{class:'settings'},scene)
  const line=api.el('p',{},settings,'Pull a handle to taper the stroke.')
  const controls=api.el('div',{class:'actions'},settings)
  const reverse=api.el('button',{type:'button'},controls)
  const glyph=api.svg('svg',{viewBox:'0 0 28 24',fill:'currentColor','aria-hidden':true},reverse)
  api.svg('path',{d:'M1 7Q28 -3 27 7Q28 17 1 7'},glyph)
  api.svg('path',{d:'M1 18H26M22 14L26 18L22 22M6 14L2 18L6 22',fill:'none',stroke:'currentColor','stroke-width':2},glyph)
  api.el('span',{},reverse,'Flip pressure')
  const toggle=api.el('button',{type:'button','aria-pressed':'false'},controls)
  const eye=api.svg('svg',{viewBox:'0 0 28 24',fill:'none',stroke:'currentColor','stroke-width':2.2,'aria-hidden':true},toggle)
  api.svg('path',{d:'M1 12Q14 -5 27 12Q14 29 1 12Z'},eye)
  api.svg('circle',{cx:14,cy:12,r:3.5,fill:'currentColor',stroke:'none'},eye)
  const label=api.el('span',{},toggle,'Hide guides')
  // Reconstruct a closed contour from the three normal distances in the brush profile.
  function proof(){
    const left=[],right=[],r=[0,...widths,0],knots=[0,.225,.49,.765,1]
    let j=0
    for(let i=0;i<=200;i++){
      const t=i/200,phase=(t-.135)*Math.PI*2.7
      if(t>knots[j+1])j++
      const f=Math.PI*(t-knots[j])/(knots[j+1]-knots[j])
      const weight=j===0?Math.sin(f/2):j===3?1-Math.cos(f/2):(1-Math.cos(f))/2
      const x=18+605*t,y=196-87*Math.sin(phase)-53*(t-.5)
      const dy=-87*Math.PI*2.7*Math.cos(phase)-53
      const a=(r[j]+weight*(r[j+1]-r[j]))/(2*Math.hypot(dy,605))
      left.push((x-dy*a).toFixed(2)+','+(y+605*a).toFixed(2))
      right.push((x+dy*a).toFixed(2)+','+(y-605*a).toFixed(2))
    }
    ribbon.setAttribute('d','M'+left.join('L')+'L'+right.reverse().join('L')+'Z')
    finished.setAttribute('aria-label','Clean stroke, widths '+widths.join(', ')+' pixels')
    line.textContent='Stroke width from start to finish, '+widths.join(' · ')+' px'
  }
  function change(values){
    widths=values.slice()
    reverse.disabled=widths[0]===widths[2]
    if(clean)proof()
  }
  function guides(hide){
    clean=hide
    scene.classList.toggle('clean',hide)
    host.inert=hide
    toggle.setAttribute('aria-pressed',String(hide))
    label.textContent=hide?'Show guides':'Hide guides'
    if(hide)proof()
    else line.textContent='Pull a handle to taper the stroke.'
  }
  change(initial)
  for(const name of ['pointerdown','keydown'])api.on(host,name,api.stop,true)
  api.on(host,'input',e=>{if(e.detail?.widths)change(e.detail.widths)})
  api.on(reverse,'click',()=>{
    api.stop()
    change([...widths].reverse())
    flipped=true
    pen.update({widths})
  })
  api.on(toggle,'click',()=>{api.stop();guides(!clean)})
  function seek(t){
    if(clean)guides(false)
    if(flipped){flipped=false;change(initial);pen.update({widths})}
    pen.seek(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
