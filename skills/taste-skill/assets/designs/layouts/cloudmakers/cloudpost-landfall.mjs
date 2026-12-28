export const meta = {
  id:'cloudpost-landfall', title:'Landfall', kind:'layout', brand:'Cloudpost',
  role:'story', parts:['bristle-atlas'], ratio:1.55,
  tags:['coast','weather','photography','letter','reading'],
  use:'Pair a short letter from the harbour with a photographic study of sea fog.',
  interaction:'Pull the pictures or move the feather to paint the fog over the shore. Tap either end of the scale to compare the two views.',
  defaults:{
    paper:'#f5f5e9', ink:'#183d44', accent:'#aa4435', font:'Newsreader, Georgia, serif',
    images:['@coast/5','@coast/7','@coast/1','@coast/0','@coast/6'], duration:3500,
    lead:'By the time I reached the ferry steps, the sky had run aground.',
    paragraphs:[
      'First the island went. Then the gulls. I could still hear them squabbling over a chip.',
      'As children we used to draw the view from these steps, each of us starting at one end of the bay. Today we’d have met in the middle with two blank pages.',
      'I put my hand in my pocket. Even the envelope was damp.'
    ],
    before:'Open water', after:'Sea fog', slider:'Draw the fog across the shore'
  }
}

export function mount(root,p,api) {
  api.css(`
    .letter{position:absolute;left:6.8%;width:34.8%;top:7%;height:86%;display:grid;align-content:center;
      font-size:min(1.91cqw,3.24cqh);line-height:1.32;letter-spacing:-.009em;overflow-wrap:anywhere}
    .letter h2{margin:0 0 .63em;font-weight:470;color:var(--ink);font-size:1.88em;line-height:1.025;
      text-wrap:pretty;letter-spacing:-.04em}
    .letter h2::first-letter{font-size:2.31em;float:left;line-height:.8;padding:.075em .064em 0 0;
      color:var(--accent);font-style:italic;font-weight:490}
    .letter p{margin:0;text-wrap:pretty}
    .letter p+p{text-indent:1.7em}
    .harbour{position:absolute;top:7%;bottom:16%;left:44.5%;right:2.6%;cursor:ew-resize;touch-action:pan-y pinch-zoom}
    .studies{width:100%;height:100%;pointer-events:none}
    .harbour:active{cursor:grabbing}
    .sound{position:absolute;left:49.6%;right:7.7%;bottom:6%;height:8.4%;
      display:flex;align-items:center;gap:1.65cqw;font-family:'DM Sans',Arial,sans-serif;
      font-size:min(1.29cqw,2.1cqh);font-weight:550;letter-spacing:-.025em}
    .sound button{display:block;flex:none;appearance:none;border:0;background:none;cursor:pointer;
      text-align:center;letter-spacing:inherit;min-height:44px;max-width:29%;padding:0;line-height:1.12;overflow-wrap:anywhere}
    .sound button:hover{text-decoration:underline;text-underline-offset:.24em}
    .sound button:focus-visible,.tide:focus-within{outline:2px solid var(--ink);outline-offset:3px}
    .tide{height:max(44px,100%);position:relative;flex:1}
    .tide input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;
      margin:0;padding:0;touch-action:pan-y pinch-zoom}
    .wash{position:absolute;left:7px;right:7px;top:50%;height:2px;background:color-mix(in srgb,var(--ink) 24%,transparent)}
    .streak{height:100%;background:var(--accent)}
    .feather{position:absolute;top:1px;width:min(3.2em,5.2cqw);height:auto;transform:translate(-50%,-73%);color:var(--accent);
      filter:drop-shadow(0 1px 0 var(--paper))}
    @container(max-aspect-ratio:6/5){
      .letter{left:5%;width:40%;font-size:min(2.31cqw,2.75cqh)}
      .harbour{top:11%;bottom:22%;left:46%;right:2%}
      .sound{left:49%;right:5%;bottom:11%;font-size:1.92cqw}
    }
    @container(max-aspect-ratio:9/10){
      .letter{top:4%;height:43%;width:86%;left:7%;font-size:min(4.65cqw,2.59cqh);line-height:1.22}
      .letter h2{font-size:1.63em;margin:0 0 .5em}
      .letter h2::first-letter{font-size:2.2em}
      .harbour{top:49%;bottom:11%;left:3%;right:3%}
      .sound{left:7%;right:7%;bottom:2.3%;font-size:min(3.92cqw,2.12cqh);gap:3cqw}
      .feather{width:min(3em,10cqw)}
    }
  `)
  const story=api.el('article',{class:'letter'},root)
  api.el('h2',{},story,p.lead)
  const copy=Array.isArray(p.paragraphs)?p.paragraphs:meta.defaults.paragraphs
  for(const s of copy)api.el('p',{},story,s)
  const scene=api.el('div',{class:'harbour','aria-hidden':true},root)
  const host=api.el('div',{class:'studies',inert:''},scene)
  const mist=api.part('bristle-atlas',host,{images:p.images,paper:p.paper,ink:p.ink,accent:p.accent})
  const bar=api.el('div',{class:'sound'},root)
  const clear=api.el('button',{type:'button'},bar,p.before)
  const tide=api.el('div',{class:'tide'},bar)
  const wash=api.el('div',{class:'wash'},tide)
  const streak=api.el('div',{class:'streak'},wash)
  const feather=api.svg('svg',{class:'feather',viewBox:'0 0 65 44','aria-hidden':true},wash)
  api.svg('path',{fill:'currentColor',d:'M11 39C22 23 19 14 29 9L29 14L33 7L42 4L40 10L45 4L62 1Q60 10 54 16L48 17L52 18L41 26L36 24L38 28Q33 32 19 33L13 40Z'},feather)
  api.svg('path',{fill:'none',stroke:'var(--paper)','stroke-width':1.45,d:'M16 35Q31 18 55 6'},feather)
  api.svg('path',{fill:'currentColor',d:'M3 42L7 42L21 30Z'},feather)
  const slider=api.el('input',{type:'range',min:0,max:100,step:1,value:0,'aria-label':p.slider},tide)
  const fog=api.el('button',{type:'button'},bar,p.after)
  const clamp=x=>Math.min(1,Math.max(0,x))
  let progress=0,grab=null
  function seek(t){
    progress=clamp(t)
    mist.seek(progress)
    const n=Math.round(100*progress)
    const width=100*progress+'%'
    slider.value=String(n)
    slider.setAttribute('aria-valuetext',n===0?p.before:n===100?p.after:n+'% '+p.after)
    streak.style.width=width
    feather.style.left=width
  }
  function signal(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:progress<.5?0:1},bubbles:true,composed:true}))
  }
  function run(from,to,duration,notify=false){
    api.tween(duration,t=>{
      seek(from+(to-from)*t*t*(3-2*t))
      if(t===1&&notify)signal()
    })
  }
  const go=end=>run(progress,end,Math.max(100,Math.abs(progress-end)*p.duration*.48),true)
  api.on(clear,'click',()=>go(0))
  api.on(fog,'click',()=>go(1))
  api.on(slider,'input',()=>{api.stop();seek(+slider.value/100)})
  api.on(slider,'change',signal)
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();scene.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,from:progress,distance:Math.max(1,scene.clientWidth*.68),moved:false}
  })
  api.on(scene,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)seek(grab.from+dx/grab.distance)
  })
  api.on(scene,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)go(progress<.5?1:0)
    else signal()
    grab=null
  })
  api.on(scene,'lostpointercapture',()=>{grab=null})
  function fit(){
    for(const [box,threshold] of [[story,story.clientHeight],[bar,bar.clientHeight]]){
      box.style.fontSize=''
      const base=parseFloat(root.ownerDocument.defaultView.getComputedStyle(box).fontSize)
      for(let i=1;i<=12&&box.scrollHeight>Math.max(44,threshold)+1;i++)box.style.fontSize=base*(1-i*.05)+'px'
    }
  }
  seek(0)
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play(){run(0,1,p.duration)},destroy(){api.stop();grab=null}}
}
