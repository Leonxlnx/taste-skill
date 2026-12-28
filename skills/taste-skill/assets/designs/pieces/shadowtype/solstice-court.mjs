export const meta = {
  id:'solstice-court', title:'Solstice court', kind:'text',
  tags:['sunlight','shadow','architecture','signage'],
  use:'Cast a freestanding title onto a sunlit plaza.',
  interaction:'Press to pass a day or use the arrow keys to position the sun.',
  ratio:1.75,
  defaults:{text:'SOLAR', paper:'#ffc637', ink:'#fffcee', accent:'#402347', font:'Anton, Impact, sans-serif', duration:4400}
}

export function mount(root,p,api) {
  const title = String(p.text ?? '').trim() || 'SOLAR'
  api.css('button{display:block;width:100%;height:100%;padding:0;border:0;background:transparent;cursor:pointer}canvas{display:block;width:100%;height:100%}button:focus-visible{outline:3px solid var(--accent);outline-offset:-5px}')
  const court = api.el('button',{type:'button','aria-label':title+' — move the sun'},root)
  const screen = api.el('canvas',{'aria-hidden':'true'},court)
  const c = screen.getContext('2d')
  const face = api.el('canvas'), cast = api.el('canvas')
  const letters = face.getContext('2d'), ink = cast.getContext('2d')
  const font = px=>'400 '+px+'px '+p.font
  let w,h,cap,base,left,instant=0
  function layout(width,height){
    if (!width || !height) return
    const scale=Math.min(2,1800/width,1500/height)
    w=screen.width=Math.round(width*scale)
    h=screen.height=Math.round(height*scale)
    letters.font=font(200)
    letters.textAlign='left'
    // Keep shaped runs intact. A long sign stacks at word boundaries.
    const lines=[]
    const limit=200*Math.max(4.3,2.1*w/h)
    for (const row of title.split(/\n/)){
      let line=''
      for (const word of row.trim().split(/\s+/)){
        const together=line ? line+' '+word : word
        if(line && letters.measureText(together).width>limit){lines.push(line);line=word}
        else line=together
      }
      if(line) lines.push(line)
    }
    const dims=lines.map(str=>letters.measureText(str))
    const advance=Math.max(...dims.map(m=>m.actualBoundingBoxAscent+m.actualBoundingBoxDescent),1)
    const widest=Math.max(...dims.map(m=>m.actualBoundingBoxLeft+m.actualBoundingBoxRight),1)
    const total=advance*(lines.length*1.08-.08)
    const k=Math.min(.696*w/widest,.425*h/total)
    cap=Math.max(1,Math.ceil(total*k))
    base=Math.round(h*.5+cap*.145)
    left=Math.floor((w-widest*k)*.5)
    face.width=cast.width=w
    face.height=cast.height=cap+4
    letters.font=font(200)
    letters.scale(k,k)
    letters.textAlign='left'
    letters.fillStyle=p.ink
    dims.forEach((m,i)=>{
      const x=w/(2*k)+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
      const y=(i*1.08+1)*advance-m.actualBoundingBoxDescent+2/k
      letters.fillText(lines[i],x,y)
    })
    ink.drawImage(face,0,0)
    ink.globalCompositeOperation='source-in'
    ink.fillStyle=p.accent
    ink.fillRect(0,0,w,cap+4)
    seek(instant)
  }
  function seek(t){
    instant=t
    if(!w) return
    const azimuth=Math.cos(t*Math.PI*2)
    const reach=cap*(.29+.48*azimuth*azimuth)
    const slide=azimuth*Math.min(.86*cap,.97*left)
    const horizon=Math.round(base-cap*.265)
    c.fillStyle=p.paper
    c.fillRect(0,0,w,h)
    // The rear parapet picks up a little sky light.
    c.globalAlpha=.18+.04*azimuth
    c.fillStyle=p.ink
    c.fillRect(0,0,w,horizon)
    c.globalAlpha=1
    c.save()
    c.translate(0,base)
    c.transform(1,0,-slide/cap,-reach/cap,0,0)
    c.drawImage(cast,0,-cap-2)
    c.restore()
    // A fixed shallow return on each raised letter catches the moving light.
    const depth=Math.max(1,Math.round(cap*.033))
    for(let i=depth;i>=1;i--){
      c.drawImage(cast,-i,base-cap-2-i*.46)
    }
    c.globalAlpha=.3+.23*azimuth
    c.drawImage(face,-depth,base-cap-2-depth*.46)
    c.globalAlpha=1
    c.drawImage(face,0,base-cap-2)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(court,'click',()=>{
    if(api.reduced)seek(Math.cos(instant*Math.PI*2)>0 ? .5 : 0)
    else play()
  })
  api.on(court,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    api.stop()
    seek((instant+(e.key==='ArrowRight' ? .041 : -.041)+1)%1)
  })
  api.resize(layout)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font(200),title))fonts.load(font(200),title).then(()=>{
    if(!api.signal.aborted) layout(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
