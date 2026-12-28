export const meta = {
  id:'open-meridian',title:'Open meridian',kind:'text',
  tags:['time','event','figures'],
  use:'Switch an opening time between a 24-hour schedule and a 12-hour invitation. End the text with HH:MM.',
  interaction:'Press Enter or tap for the other time format. Left selects 24-hour time and right selects 12-hour time.',
  ratio:2,
  defaults:{text:'Doors open 19:45',paper:'#f4f3e8',ink:'#182d59',accent:'#d53623',font:'DM Sans, Arial, sans-serif',duration:1180}
}

export function mount(root,p,api) {
  const copy=String(p.text??meta.defaults.text).trim()
  const parsed=copy.match(/^(?:(.*?)\s+)?([01]?\d|2[0-3]):([0-5]\d)$/su)
  if(!parsed){
    // Leave an undated announcement intact. There is no time for the reader to convert.
    api.css('.announcement{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);place-items:center}.announcement span{width:90%;min-width:0;text-align:center;white-space:pre-wrap;overflow-wrap:normal;text-wrap:balance;font:italic 460 100px/1.12 Newsreader,Georgia,serif;letter-spacing:-.034em}')
    const card=api.el('div',{class:'announcement'},root)
    const name=api.el('span',{dir:'auto'},card,copy)
    let W=0,H=0
    function fit(){
      if(!W||!H)return
      let min=0,max=H*.65
      for(let i=0;i<12;i++){
        const size=(min+max)/2
        name.style.fontSize=size+'px'
        if(name.scrollWidth>W*.92||name.scrollHeight>H*.8)max=size
        else min=size
      }
      name.style.fontSize=min+'px'
    }
    api.resize((w,h)=>{W=w;H=h;fit()})
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
    function seek(k){
      const f=1-k*k*(3-2*k)
      name.style.transform='translateY('+(.06*H*f)+'px) scale('+(1-.1*f)+')'
      name.style.opacity=String(1-.52*f)
    }
    return {seek,play(){api.tween(p.duration,seek)}}
  }
  const [,heading='',hour,minute]=parsed
  const h24=String(hour).padStart(2,'0'),h12=String(+hour%12||12)
  const period=+hour<12?'am':'pm'
  const head=heading.trim()
  api.css(`
    button{position:absolute;inset:0;width:100%;height:100%;padding:0;background:none;border:none;cursor:pointer;touch-action:manipulation}
    button:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block}
    text{font-family:var(--font);fill:var(--ink);font-weight:550;letter-spacing:-.068em;text-anchor:middle}
    text.name{font-family:Newsreader,Georgia,serif;font-weight:460;font-style:italic;letter-spacing:-.034em}
    text.suffix{letter-spacing:-.04em;font-weight:710;fill:var(--accent)}
    text.hour{font-variant-numeric:tabular-nums} text.short{font-variant-numeric:proportional-nums}
    g.clock{fill:var(--accent);stroke:var(--accent);stroke-linecap:round}
  `)
  const button=api.el('button',{type:'button'},root)
  const board=api.svg('svg',{'aria-hidden':true},button)
  const label=(cl,txt)=>api.svg('text',{class:cl,lengthAdjust:'spacingAndGlyphs'},board,txt)
  const name=label('name',head),hours=label('hour',h24),small=label('short',h12)
  const mins=label('minute',minute),suffix=label('suffix',period)
  const clock=api.svg('g',{class:'clock'},board)
  const dial=api.svg('g',{},clock)
  api.svg('circle',{r:44,fill:'none','stroke-width':6},dial)
  const hands=[api.svg('path',{d:'M0 0V-21','stroke-width':6},dial),api.svg('path',{d:'M0 0V-32','stroke-width':4.5},dial)]
  const dots=[-1,1].map(s=>api.svg('circle',{cy:25*s,r:8},clock))
  const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const mix=(a,b,t)=>a+(b-a)*t
  let t=0,dest=0,H=500
  function move(k){
    t=k
    const open=ramp(k/.84),swap=ramp((k-.15)/.63),end=ramp((k-.54)/.46)
    const size=Math.min(head?H*.613:H*.85,333)
    const mid=H*.50+(head?size*.187:0)
    const base=mid+size*.355
    const interval=mix(size*.227,size*.61,open)
    const leftW=mix(size*1.14,size*.502*h12.length,open)
    const rightW=mix(size*1.14,size*.944,open)
    const tail=size*.391*open
    const span=leftW+interval+rightW+tail
    const factor=Math.min(1,901/span)
    const left=500-span*.5*factor
    const sep=left+(leftW+interval*.5)*factor
    function set(node,x,y,w,fs){
      node.setAttribute('x',x)
      node.setAttribute('y',y)
      node.setAttribute('textLength',w)
      node.setAttribute('font-size',fs)
    }
    const narrow=Math.max(0,1-swap*2)
    const expand=Math.max(0,swap*2-1)
    // The hour closes against its right edge. The minutes keep their baseline.
    set(hours,sep-(interval+leftW*narrow)*.5*factor,base,Math.max(.05,leftW*narrow*factor),size)
    hours.setAttribute('opacity',Math.min(1,narrow*6))
    set(small,sep-(interval+leftW*expand)*.5*factor,base,Math.max(.05,leftW*expand*factor),size)
    small.setAttribute('opacity',Math.min(1,expand*6))
    set(mins,sep+(interval+rightW)*.5*factor,base,rightW*factor,size)
    mins.style.fontWeight=String(Math.round(550+130*open))
    mins.style.fontFeatureSettings=open<.5?'"tnum" 1':'"pnum" 1'
    set(suffix,1000-left-size*.155*factor,base-size*(.13+.42*end),size*.326*factor,size*.22)
    suffix.setAttribute('opacity',end)
    if(head){
      const sizeLabel=Math.min(size*.276,1520/head.length)
      const w=Math.min(855,head.length*sizeLabel*.448)
      set(name,500,mid-size*.482,w,sizeLabel)
    }
    const dialScale=size*.547*factor/100
    clock.setAttribute('transform','translate('+sep+' '+mid+') scale('+dialScale+')')
    dots.forEach((dot,i)=>{
      dot.setAttribute('cy',(i?1:-1)*25*(1-open))
      dot.setAttribute('r',8-5*open)
    })
    dial.setAttribute('transform','scale('+Math.max(.0001,open)+')')
    dial.setAttribute('opacity',open)
    hands[0].setAttribute('transform','rotate('+(((+hour%12)*30+minute*.5)*swap)+')')
    hands[1].setAttribute('transform','rotate('+((360+6*minute)*ramp((k-.03)/.94))+')')
    button.setAttribute('aria-label',(head?head+' ':'')+(k<.5?h24+':'+minute+' — show 12-hour time':h12+':'+minute+' '+period+' — show 24-hour time'))
  }
  api.resize((w,h)=>{H=Math.max(295,Math.min(595,1000*h/(w||1)));board.setAttribute('viewBox','0 0 1000 '+H);move(t)})
  function choose(to){
    const from=t
    dest=to
    api.tween(p.duration*Math.abs(to-from),v=>move(mix(from,to,v)))
  }
  api.on(button,'click',()=>choose(1-dest))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      choose(e.key==='ArrowRight'?1:0)
    }
  })
  return {seek(k){dest=Math.round(k);move(k)},play(){dest=1;api.tween(p.duration,move)}}
}
