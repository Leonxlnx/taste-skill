export const meta = {
  id:'tidal-caesura', title:'Tidal caesura', kind:'text',
  tags:['verse','negative space','current'],
  use:'Give the pause between halves of a verse a moving contour. A slash sets each break.',
  interaction:'Pull sideways to change the current. Arrows step through the bend and Enter sends it downstream.',
  ratio:1.42,
  defaults:{paper:'#e1f3f3',ink:'#07333d',accent:'#038090',font:'"Newsreader", Georgia, serif',
    text:'By noon / the river\nhad taken / the road,\nthe fence, / the field,\nand left / the sky\nin every / hollow.', duration:4200}
}
export function mount(root,p,api){
  api.css('.current{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-5px}.stream{position:absolute;inset:0;width:100%;height:100%}.bank{position:absolute;white-space:pre;line-height:1;letter-spacing:-.043em;font-weight:450;top:0;left:0}')
  const source=String(p.text||' ').trim()
  const stage=api.el('div',{class:'current',tabindex:0,role:'slider','aria-label':source.replaceAll('/',' '),'aria-valuemin':0,'aria-valuemax':100,'aria-description':meta.interaction},root)
  const river=api.svg('svg',{class:'stream','aria-hidden':true,preserveAspectRatio:'none'},stage)
  const water=api.svg('path',{fill:'var(--accent)'},river)
  const ripples=[0,1,2].map(()=>api.svg('path',{fill:'none',stroke:'var(--paper)','stroke-linecap':'round'},river))
  const rows=[]
  let W,H,size,step,top,amp,seam,t=.09,drag
  function balance(line){
    if(line.includes('/')){
      const [a,...b]=line.split('/')
      return [a.trim(),b.join('/').trim()]
    }
    const words=line.split(/\s+/)
    if(words.length===1)return rows.length%2?[line,'']:['',line]
    let cut=1
    for(let i=2;i<words.length;i++) if(Math.abs(words.slice(0,i).join(' ').length-line.length/2)<Math.abs(words.slice(0,cut).join(' ').length-line.length/2)) cut=i
    return [words.slice(0,cut).join(' '),words.slice(cut).join(' ')]
  }
  function fit(){
    if(!W||!H)return
    for(const row of rows)for(const half of row)half.remove()
    rows.length=0
    const limit=Math.max(14,Math.min(52,Math.round(27*Math.sqrt(W/H))))
    for(const para of source.split(/\r?\n/)){
      const lines=['']
      for(const token of para.trim().split(/\s+/)){
        const last=lines.length-1
        if(!para.includes('/')&&lines[last]&&lines[last].length+token.length>limit)lines.push(token)
        else lines[last]+=(lines[last]?' ':'')+token
      }
      for(const line of lines)rows.push(balance(line).map(text=>api.el('span',{class:'bank','aria-hidden':true},stage,text)))
    }
    stage.style.fontSize='100px'
    const left=Math.max(...rows.map(([a])=>a.offsetWidth/100))
    const right=Math.max(...rows.map(([,b])=>b.offsetWidth/100))
    size=Math.min(.845*H/(rows.length*1.08),.665*W/Math.max(1,left+right))
    step=size*1.08
    top=H/2-(rows.length-1)*step/2
    amp=Math.min(.07*W,1.12*size)
    seam=W/2+(left-right)*size/2
    stage.style.fontSize=size+'px'
    river.setAttribute('viewBox','0 0 '+W+' '+H)
    seek(t)
  }
  function seek(next){
    t=next
    stage.setAttribute('aria-valuenow',Math.round(t*100))
    if(!size)return
    const phase=t*Math.PI*2
    const x=y=>seam+amp*(.76*Math.sin(y/H*5.7-phase)+.24*Math.cos(y/H*8.6-phase*2))
    const r=y=>Math.min(size*.31,W*.039)*(.76+.22*Math.sin(y/H*12+phase))
    const points=(side,count,start=0,end=1)=>Array.from({length:count+1},(_,i)=>{
      const y=H*(start+(end-start)*i/count)
      return (x(y)+r(y)*side)+','+y
    })
    water.setAttribute('d','M'+points(-1,80).join('L')+'L'+points(1,80).reverse().join('L')+'Z')
    ripples.forEach((path,i)=>{
      const start=((t+i*.38)%1)*1.32-.28
      path.setAttribute('d','M'+points([-.47,.35,-.1][i],24,start,start+[.24,.15,.1][i]).join('L'))
      path.setAttribute('stroke-width',Math.min(size*.025,W*.004))
    })
    rows.forEach(([a,b],i)=>{
      const y=top+i*step
      const inset=r(y)+Math.min(.235*size,.024*W)+amp*Math.min(.35,2.1*size/H)
      a.style.transform='translate('+(x(y)-inset)+'px,'+(y-.421*size)+'px) translateX(-100%)'
      b.style.transform='translate('+(x(y)+inset)+'px,'+(y-.421*size)+'px)'
    })
  }
  function play(){api.tween(p.duration,seek)}
  function move(e){const rect=stage.getBoundingClientRect();seek(Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)))}
  api.on(stage,'pointerdown',e=>{if(e.button||!e.isPrimary)return;api.stop();drag=e.pointerId;stage.setPointerCapture(drag);move(e)})
  api.on(stage,'pointermove',e=>{if(e.pointerId===drag)move(e)})
  api.on(stage,'lostpointercapture',()=>{drag=undefined})
  api.on(stage,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();play();return}
    const value=({ArrowLeft:t-.05,ArrowDown:t-.05,ArrowRight:t+.05,ArrowUp:t+.05,Home:0,End:1})[e.key]
    if(typeof value==='number'){api.stop();e.preventDefault();seek(Math.min(1,Math.max(0,value)))}
  })
  api.resize((w,h)=>{W=w;H=h;fit()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek,play}
}
