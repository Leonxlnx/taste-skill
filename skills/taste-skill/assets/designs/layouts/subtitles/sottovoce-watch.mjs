export const meta={
  id:'sottovoce-watch',title:'Sottovoce • Time on screen',brand:'Sottovoce',kind:'layout',role:'feature',
  parts:['cue-shutter'],ratio:1.55,
  tags:['subtitle editing','timing','photography','typography'],
  use:'Set how long a subtitle stays on screen, then preview its entrance and exit over three stills.',
  interaction:'Pull the coloured brackets, use their arrow keys or scrub the photographs. Preview runs the cut from the beginning. Escape on the strip restores both endpoints.',
  defaults:{brandName:'Sottovoce',paper:'#edf1d8',ink:'#152922',accent:'#ba321d',font:'"Bodoni Moda",Georgia,serif',
    images:['@people/6','@people/8','@people/3'],text:'They compare their watches.',
    start:950,end:4750,duration:5600,hold:'on screen',guide:'Time the subtitle by dragging the brackets.',action:'Preview',pause:'Pause'}
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .study{position:absolute;inset:0;isolation:isolate;font-family:"DM Sans",Arial,sans-serif}
    .readout{position:absolute;left:6.5%;top:4.7%;width:52%;height:19%;display:flex;align-items:baseline;
      gap:.28em;white-space:nowrap;font:500 min(10cqw,14cqh)/1.08 var(--font);letter-spacing:-.088em}
    .readout output{font-variant-numeric:lining-nums tabular-nums}
    .readout small{font:500 .27em/1.05 "DM Sans",Arial,sans-serif;letter-spacing:-.053em}
    .take{position:absolute;inset:23% 0 7.5%}
    button{position:absolute;top:8%;right:6.5%;display:flex;align-items:center;justify-content:center;gap:.45em;
      min-height:min(44px,11cqh);height:10%;max-width:31%;padding:0 .06em;letter-spacing:-.06em;
      background:none;border:0;color:var(--ink);font-weight:550;line-height:1.05;cursor:pointer}
    button svg{flex:none;width:.87em;height:1em;fill:var(--accent)}
    button span{overflow-wrap:anywhere;text-wrap:balance}
    button:hover{color:var(--accent)}
    .note{position:absolute;left:6.5%;right:6.5%;height:9%;bottom:3.4%;margin:0;display:flex;align-items:center;
      justify-content:center;text-align:center;text-wrap:balance;overflow-wrap:anywhere;line-height:1.17;letter-spacing:-.035em}
    @container(max-aspect-ratio:1/1){
      .readout{left:6.8%;top:5%;width:86%;height:14%;font-size:min(19cqw,12.6cqh)}
      .readout small{font-size:.29em}
      .take{inset:19% 0 25%}
      .note{left:7%;right:7%;bottom:15%;height:9%}
      button{top:auto;bottom:3.8%;height:9%;right:auto;left:50%;max-width:83%;transform:translateX(-50%);white-space:nowrap}
    }
  `)
  const study=api.el('section',{class:'study','aria-label':name+' subtitle timing'},root)
  const readout=api.el('div',{class:'readout'},study)
  const duration=api.el('output',{'aria-label':'Subtitle duration'},readout)
  api.el('small',{},readout,p.hold)
  const button=api.el('button',{type:'button'},study)
  const icon=api.svg('svg',{viewBox:'0 0 30 34','aria-hidden':true},button)
  const sign=api.svg('path',{},icon)
  const label=api.el('span',{},button)
  const host=api.el('div',{class:'take'},study)
  const note=api.el('p',{class:'note'},study,p.guide)
  const span=Math.min(3600000,Math.max(300,Math.round(Number(p.duration)||5600)))
  const strip=api.part('cue-shutter',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:'"DM Sans",Arial,sans-serif',
    images:p.images,text:p.text,start:p.start,end:p.end,duration:span})
  const step=Math.min(50,Math.round(span/60)),gap=Math.max(step,Math.round(span*.12))
  const snap=n=>Math.min(span,Math.max(0,Math.round(n/step)*step))
  const start=Math.min(span-gap,snap(+p.start||0)),end=Math.max(start+gap,snap(+p.end||span))
  function fit(){
    const w=root.clientWidth,h=root.clientHeight
    if(!w||!h)return
    readout.style.fontSize=''
    if(readout.scrollWidth>readout.clientWidth)readout.style.fontSize=
      parseFloat(getComputedStyle(readout).fontSize)*readout.clientWidth/readout.scrollWidth*.97+'px'
    const vertical=w<=h
    function contain(box,size,width){
      let lo=1,hi=size
      for(let i=0;i<9;i++){
        const n=(lo+hi)*.5
        box.style.fontSize=n+'px'
        if(box.scrollWidth>width||box.scrollHeight>box.clientHeight+1)hi=n
        else lo=n
      }
      box.style.fontSize=lo+'px'
    }
    contain(button,Math.min(w*(vertical?.096:.041),h*.066),w*(vertical?.83:.31))
    contain(note,Math.min(w*(vertical?.055:.023),h*.04),note.clientWidth)
  }
  function show(a,b){
    duration.textContent=((b-a)/1000).toFixed(2)+' s'
    fit()
  }
  let playing=false
  function state(active){
    playing=active
    label.textContent=playing?p.pause:p.action
    sign.setAttribute('d',playing?'M2 2H11V32H2ZM19 2H28V32H19Z':'M2 1L29 17L2 33Z')
    fit()
  }
  function stop(){
    api.stop()
    if(playing)state(false)
  }
  function seek(t){stop();strip.seek(t)}
  function play(){
    strip.stop()
    state(true)
    api.tween(span,t=>{
      strip.seek(t)
      if(t===1)state(false)
    })
  }
  api.on(button,'click',()=>playing?stop():play())
  api.on(host,'cuechange',e=>show(e.detail.start,e.detail.end))
  api.on(host,'pointerdown',stop)
  api.on(host,'keydown',stop)
  state(false);show(start,end)
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play,destroy(){api.stop()}}
}
