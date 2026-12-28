export const meta = {
  id:'cloudpost-still-air', title:'A cloud at anchor', kind:'layout', brand:'Cloudpost',
  role:'feature', parts:['lee-valley'], ratio:1.62,
  tags:['wind','mountains','gliding','editorial','illustration'],
  use:'Let readers follow a glider through a model mountain wave and read a walker’s observations from the pass.',
  interaction:'Pull the glider across the valley, use the arrows, or play and pause the flight. The writing changes along the route.',
  defaults:{
    paper:'#ffd6b9', ink:'#143946', accent:'#b04437', rock:'#df8262', cloud:'#fffae5',
    font:'Newsreader, Georgia, serif', duration:10500, title:'A cloud at anchor',
    notes:[
      'Halfway down the pass I lost sight of the sea. Up ahead, a white saucer of cloud hung over the school roof.',
      'A glider rose over the ridge and dipped out of sight. I drew its path on the back of a bus ticket.',
      'The glider rode a wave of air. The cloud stayed put. I held my thumb up to the school roof to check.',
      'Another wave, another cloud. I folded the ticket into the envelope so you could see the shape of the wind.'
    ],
    fly:'Fly the glider', pause:'Pause flight', replay:'Fly again', drag:'Drag across the model',
    readout:'Vertical speed'
  }
}

export function mount(root,p,api) {
  const notes=(Array.isArray(p.notes)&&p.notes.length?p.notes:meta.defaults.notes).map(String)
  const title=String(p.title??'')
  api.css(`
    .sky-title{position:absolute;top:3%;left:5%;width:90%;height:20%;margin:0;pointer-events:none}
    .sky-title svg{display:block;width:100%;height:100%;overflow:visible}
    .sky-title text{font-family:var(--font);font-weight:480;letter-spacing:-.043em;fill:var(--ink)}
    .words{position:absolute;top:23%;left:50%;width:min(68%,92cqh);height:15.5%;transform:translateX(-50%);
      text-align:center;display:grid;align-content:center;overflow-wrap:anywhere;line-height:1.22;
      font-size:min(2.14cqw,3.54cqh);letter-spacing:-.012em}
    .words p{grid-area:1/1;margin:0;text-wrap:balance;visibility:hidden}
    .words [aria-hidden=false]{visibility:visible}
    .model{position:absolute;inset:40% 0 0}
    .drawing,.reach{position:absolute;inset:0;width:100%;height:100%}
    .reach{cursor:ew-resize;touch-action:pan-y pinch-zoom;outline:none}
    .reach:focus-visible{outline:3px solid var(--ink);outline-offset:-5px}
    .controls{position:absolute;bottom:1.8%;height:8.6%;left:4.7%;right:5.5%;color:var(--snow);
      display:flex;align-items:center;gap:2.1cqw;font:500 min(1.25cqw,2.1cqh)/1.16 'DM Sans',Arial,sans-serif;
      pointer-events:none}
    .fly,.hint,.vertical{overflow-wrap:anywhere;text-wrap:balance}
    .fly{appearance:none;display:inline-flex;align-items:center;gap:.65em;border:none;background:none;cursor:pointer;
      font-size:1.15em;font-weight:600;letter-spacing:-.02em;padding:.6em 0;min-height:44px;
      text-align:left;pointer-events:auto;max-width:23%}
    .fly svg{width:1.14em;height:1.14em;flex:none;fill:currentColor}
    .fly:hover span{text-decoration:underline;text-underline-offset:.2em}
    .fly:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    .hint{opacity:.82;max-width:29%}
    .vertical{position:absolute;width:18%;right:36%;text-align:right}
    @container(max-aspect-ratio:6/5){
      .sky-title{width:94%;left:3%;height:17%;top:4%}
      .words{width:83%;top:21%;height:17%;font-size:min(3cqw,3.2cqh)}
      .controls{font-size:min(1.9cqw,2cqh)}
      .hint{display:none}.fly{max-width:32%}
      .vertical{right:44%;width:17%}
    }
    @container(max-aspect-ratio:4/5){
      .sky-title{height:13%;top:5%}
      .words{width:86%;top:19%;height:19%;font-size:min(5.25cqw,3cqh);line-height:1.24}
      .model{top:41%}
      .controls{font-size:min(3.55cqw,1.98cqh);bottom:1.4%;left:5%;right:3%}
      .vertical{right:0;bottom:calc(100% + .28cqh);width:45%;text-align:center;font-size:.86em}
      .fly{max-width:35%;font-size:1.04em}
    }
  `)
  root.style.setProperty('--snow',p.cloud)
  const heading=api.el('h2',{class:'sky-title','aria-label':title},root)
  const type=api.svg('svg',{'aria-hidden':true},heading)
  const crest=api.svg('path',{id:'cloudpost-wind',fill:'none'},type)
  const line=api.svg('text',{'text-anchor':'middle'},type)
  api.svg('textPath',{href:'#cloudpost-wind',startOffset:'50%'},line,title)
  const measure=api.svg('text',{'font-size':100,visibility:'hidden'},type,title)
  const words=api.el('div',{class:'words'},root)
  const pages=notes.map(value=>api.el('p',{'aria-hidden':true},words,value))
  const model=api.el('div',{class:'model'},root)
  const drawing=api.el('div',{class:'drawing',inert:'','aria-hidden':true},model)
  const flight=api.part('lee-valley',drawing,{
    paper:p.paper,ink:p.ink,accent:p.accent,rock:p.rock,cloud:p.cloud,font:p.font,
    wind:16,wavelength:2800,amplitude:148,position:.462
  })
  const reach=api.el('div',{class:'reach',role:'slider',tabindex:0,'aria-label':p.drag,
    'aria-valuemin':0,'aria-valuemax':100},model)
  const controls=api.el('div',{class:'controls'},root)
  const button=api.el('button',{class:'fly',type:'button'},controls)
  const icon=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':true},button)
  const glyph=api.svg('path',{},icon)
  const label=api.el('span',{},button)
  api.el('span',{class:'hint'},controls,p.drag)
  api.el('span',{class:'vertical'},controls,p.readout)
  let paused=false,at=.462, current=-1, running=false, drag=null, w=0, h=0
  const clamp=x=>Math.min(1,Math.max(0,x))
  function wave(){
    if(!w||!h)return
    const amplitude=h*.106, shift=api.reduced?0:1.8*at
    let d=''
    for(let i=0;i<=70;i++){
      const u=i/70
      d+=(i?' L':'M')+(w*u).toFixed(2)+' '+(h*.715+amplitude*Math.sin(u*6.28-shift)).toFixed(2)
    }
    crest.setAttribute('d',d)
  }
  function fit(){
    w=heading.clientWidth;h=heading.clientHeight
    if(!w||!h)return
    type.setAttribute('viewBox','0 0 '+w+' '+h)
    wave()
    const length=measure.getComputedTextLength()||title.length*49
    line.setAttribute('font-size',Math.min(h*.78,91*w/Math.max(1,length)))
    words.style.fontSize=''
    if(words.scrollHeight>words.clientHeight+1){
      const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(words).fontSize)
      for(let i=1;i<=9&&words.scrollHeight>words.clientHeight+1;i++)words.style.fontSize=size*(1-i*.058)+'px'
    }
    for(const node of controls.children){
      node.style.fontSize=''
      const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(node).fontSize)
      for(let i=1;i<=7&&node.scrollHeight>controls.clientHeight+1;i++)node.style.fontSize=size*(1-i*.055)+'px'
    }
  }
  function state(active){
    running=active
    label.textContent=running?p.pause:at>=.999?p.replay:p.fly
    glyph.setAttribute('d',running?'M4 3H8V17H4ZM12 3H16V17H12Z':'M4 2L18 10L4 18Z')
  }
  function draw(t){
    at=clamp(t)
    // Invert the child's easing so that the glider stays under the fingertip.
    flight.seek(.5-Math.sin(Math.asin(1-2*at)/3))
    wave()
    const i=Math.min(notes.length-1,Math.floor(at*notes.length))
    if(i!==current){
      pages.forEach((page,j)=>page.setAttribute('aria-hidden',i!==j))
      current=i
    }
    const percent=Math.round(at*100)
    reach.setAttribute('aria-valuenow',percent)
    reach.setAttribute('aria-valuetext',percent+'%. '+notes[i])
    if(!running)state(false)
  }
  function pause(){api.stop();paused=false;state(false)}
  function seek(t){pause();draw(t)}
  function signal(){root.dispatchEvent(new CustomEvent('select',{detail:{index:current},bubbles:true,composed:true}))}
  function fly(from){
    api.stop();state(true)
    api.tween(Math.max(100,p.duration*(1-from)),x=>{
      draw(from+(1-from)*x)
      if(x===1)state(false)
    })
  }
  api.on(button,'click',()=>{
    if(running){pause();paused=true;return}
    if(api.reduced){seek(((current+1)%notes.length+.5)/notes.length);signal();return}
    fly(paused&&at<.999?at:0)
  })
  function move(e){
    const r=reach.getBoundingClientRect()
    draw(((e.clientX-r.left)/Math.max(r.width,1)-.044)/.912)
  }
  api.on(reach,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    pause();drag=e.pointerId;reach.setPointerCapture(drag);move(e)
  })
  api.on(reach,'pointermove',e=>{if(drag===e.pointerId)move(e)})
  api.on(reach,'pointerup',e=>{if(drag===e.pointerId){drag=null;signal()}})
  api.on(reach,'lostpointercapture',()=>{drag=null})
  api.on(reach,'keydown',e=>{
    const jump={ArrowLeft:at-.02,ArrowRight:at+.02,ArrowUp:at+.02,ArrowDown:at-.02,
      Home:0,End:1,PageUp:at+1/notes.length,PageDown:at-1/notes.length}
    if(!Object.hasOwn(jump,e.key))return
    e.preventDefault();seek(jump[e.key]);signal()
  })
  draw(at)
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play(){fly(0)},destroy(){api.stop();drag=null}}
}
