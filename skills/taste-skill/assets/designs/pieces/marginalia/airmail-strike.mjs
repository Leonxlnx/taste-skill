export const meta={
  id:'airmail-strike',title:'Airmail strike',kind:'text',ratio:1.55,
  tags:['postmark','engraving','letterpress'],
  use:'Finish a two-line dispatch with a worn impression of a flying swift.',
  interaction:'Click or press Enter to set the type and strike the postmark. Left and right change the pressure.',
  defaults:{text:'PAR\nAVION',paper:'#d1e8ed',ink:'#142d4d',accent:'#e93c25',font:'"IBM Plex Mono",Consolas,monospace',duration:1810}
}

export function mount(root,p,api){
  const copy=String(p.text||'').trim()||meta.defaults.text
  let lines=copy.split(/\n+/).map(s=>s.trim()).filter(Boolean)
  if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')]
  if(lines.length===1 && lines[0].includes(' ')){
    const parts=lines[0].split(/\s+/),mid=Math.floor(parts.length/2)
    lines=[parts.slice(0,mid).join(' '),parts.slice(mid).join(' ')]
  }
  api.css('.airmail{position:absolute;inset:0;display:block;padding:0;width:100%;height:100%;cursor:pointer;outline-offset:-4px;background:none;border:0}.airmail svg{display:block;width:100%;height:100%;isolation:isolate}.airmail text{font-weight:700;font-size:110px;letter-spacing:-.043em}')
  const button=api.el('button',{class:'airmail',type:'button','aria-label':copy+' — strike the postmark'},root)
  const svg=api.svg('svg',{'aria-hidden':true},button),defs=api.svg('defs',{},svg)
  const blue=api.svg('g',{fill:'var(--ink)'},svg)
  const words=lines.map((s,i)=>api.svg('text',{y:i*88,'text-anchor':'start'},blue,s))
  const red=api.svg('g',{fill:'var(--accent)'},svg)
  red.style.mixBlendMode='multiply'
  const plate=api.svg('g',{id:'swift-engraving'},defs)
  const ink='var(--accent)',path=(d,w,extra={})=>api.svg('path',{d,fill:'none',stroke:ink,'stroke-width':w,...extra},plate)
  // Two rings of slightly different centres, interrupted where the wings break through.
  path('M-65 -21C-52 -62 1 -82 40 -56M53 -43C90 4 57 70 -1 68C-34 68 -64 42 -68 9',5.9)
  path('M-57 -25C-32 -74 21 -70 51 -36C80 3 48 67 -6 61Q-46 58 -60 17',1.8)
  path('M-66 -30A72 72 0 0 1 43 -58M55 48A70 70 0 0 1 -47 53',1.25)
  api.svg('circle',{cy:-32,cx:24,r:9},plate)
  for(let i=0;i<4;i++){
    const y=15+i*8
    path('M-119 '+y+'q12 -10 28 -3t28 0',i===1?3.4:2.55)
  }
  const swallow='M-43 9L-91 4Q-74 0 -49 -2L-90 -17Q-50 -15 -19 -8Q-29 -31 -52 -55Q-24 -53 5 -19Q21 -23 31 -15L52 -12L34 -7Q29 5 5 10Q-4 42 -50 53Q-24 34 -20 11L-53 19Z'
  api.svg('path',{d:swallow},plate)
  path('M-30 -32L-39 -45M-25 -37L-30 -45M-29 34L-38 44M-34 35L-45 44M-31 13L-49 19',1.35)
  const mask=api.svg('mask',{id:'swift-wear',maskUnits:'userSpaceOnUse',x:-144,y:-100,width:244,height:200},defs)
  api.svg('rect',{x:-144,y:-100,width:244,height:200,fill:'#fff'},mask)
  const carve=(d,w=1)=>api.svg('path',{d,stroke:'#000','stroke-width':w,fill:'none'},mask)
  carve('M-35 -45Q-20 -34 -8 -12M-39 -45Q-21 -23 -16 -12M-36 45Q-15 33 -10 16M-29 43Q-7 29 -6 17',1.35)
  carve('M-63 -10L-12 -4Q15 -4 23 -10M-4 3Q19 3 30 -9M-64 4L-21 4M-15 -12L-7 -8',1.23)
  api.svg('circle',{cx:23,cy:-14,r:2.4,fill:'#000'},mask)
  let seed=7193
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  // Broken ridges across the rubber die make the ink skip in bands.
  for(const [w,amount] of [[.35,230],[.77,154],[1.35,57]]){
    let d=''
    for(let i=0;i<amount;i++){
      const x=rand()*215-132,y=rand()*148-74
      d+='M'+x.toFixed(2)+' '+y.toFixed(2)+'l'+(1+rand()**3*10).toFixed(2)+' '+(rand()*.65-.36).toFixed(2)
    }
    carve(d,w)
  }
  carve('M-41 -60l25 9M-33 -60l29 10M32 56l16 -6M37 54l16 -6M-77 -11l35 2',1.35)
  const press=api.svg('clipPath',{id:'swift-contact'},defs)
  const platen=api.svg('path',{},press)
  const print=api.svg('g',{'clip-path':'url(#swift-contact)'},red)
  const stamp=api.svg('g',{mask:'url(#swift-wear)'},print)
  api.svg('use',{href:'#swift-engraving',x:-.98,y:1.6,opacity:.32},stamp)
  api.svg('use',{href:'#swift-engraving'},stamp)
  let phase=1,width=0,cx=0,cy=0,rot=-16
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
  function layout(){
    const a=words[0].getComputedTextLength(),b=words.at(-1).getComputedTextLength()
    width=Math.max(a,b)
    cx=Math.max(a+54,b-38);cy=lines.length===1?-47:-32
    rot=-Math.min(2.6,760/Math.max(1,width))
    const right=cx+98,left=Math.min(-29,cx-138)
    svg.setAttribute('viewBox',[left,-152,right-left,lines.length===1?227:286].join(' '))
    seek(phase)
  }
  function seek(t){
    phase=t
    const impact=ease((t-.473)/.164),letGo=ease((t-.64)/.31)
    const recoil=Math.sin(Math.PI*impact)+.33*Math.sin(2*Math.PI*letGo)*(1-letGo)
    blue.setAttribute('transform','translate(0 '+(recoil*4)+') rotate('+rot+' '+width/2+' 8)')
    words.forEach((g,i)=>{
      const q=ease((t-i*.147)/.28)
      g.setAttribute('opacity',.28+.72*q)
      g.setAttribute('transform','translate('+((-18+48*i)*(1-q))+' '+(4*(1-q))+')')
    })
    const contact=clamp((t-.346)/.353)
    const x=-137+contact*257
    platen.setAttribute('d','M-160 -108L'+(x+17)+' -108Q'+(x-22)+' 3 '+(x+7)+' 110L-160 110Z')
    red.setAttribute('transform','translate('+(cx-4*(1-letGo))+' '+(cy+recoil*4)+') rotate('+(-12+4*(1-impact))+') scale('+(1+.056*recoil)+')')
    red.setAttribute('opacity',(.82+.18*impact)*(1-.19*letGo))
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault();seek(clamp(phase+(e.key==='ArrowRight'?.041:-.041)))
  })
  layout()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play}
}
