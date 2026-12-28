export const meta={
  id:'off-duty',title:'Off duty',kind:'text',
  tags:['em dash','photographic type','fashion','rotation'],
  use:'Turn a dash between two words into a portrait as the type swings out to frame it.',
  interaction:'Tap or press Enter to unfold the portrait. Use Up and Down to set the opening.',
  ratio:1.88,
  defaults:{text:'OFF—DUTY',paper:'#c91625',ink:'#ffeed8',accent:'#3c1428',font:'Anton, Impact, sans-serif',images:['@fashion/4'],focusY:.27,duration:3900}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  const gap=copy.search(/[—–-]/u)
  let a,b
  if(gap>0&&gap<copy.length-1){a=copy.slice(0,gap).trim();b=copy.slice(gap+1).trim()}
  else if(/\s/u.test(copy)){
    const parts=copy.split(/\s+/u),cut=Math.ceil(parts.length/2)
    a=parts.slice(0,cut).join(' ');b=parts.slice(cut).join(' ')
  }else{
    const chars=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
    const cut=Math.ceil(chars.length/2)
    a=chars.slice(0,cut).join('');b=chars.slice(cut).join('')||a
  }
  api.css('button,canvas{display:block;width:100%;height:100%}button{background:none;border:0;padding:0;cursor:ns-resize}button:focus-visible{outline-offset:-6px}')
  const control=api.el('button',{type:'button','aria-label':copy+' — unfold the portrait'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},control),g=canvas.getContext('2d')
  const photo=api.el('img',{alt:''})
  const face='400 260px '+p.font
  const focus=Math.min(1,Math.max(0,Number.isFinite(+p.focusY)?+p.focusY:.27))
  let w=0,h=0,clock=0,words
  function measure(){
    if(api.signal.aborted)return
    g.font=face
    words=[a,b].map(text=>{
      const m=g.measureText(text)
      return {text,w:Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h:Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent),x:m.actualBoundingBoxLeft,y:m.actualBoundingBoxAscent}
    })
    seek(clock)
  }
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(6*x-15)+10)}
  function seek(t){
    clock=t
    if(!w||!h||!words)return
    const u=Math.min(1,Math.min(t,1-t)/.448),opening=ease(u)
    const span=Math.min(.92*w,2.38*h),tall=Math.min(.825*h,span*.81)
    const initial=Math.min(tall*.705,span*.91*words.reduce((n,r)=>n+r.h/r.w,0))
    const dash=span*(.315-.026*opening+.082*Math.sin(Math.PI*opening))
    const depth=initial*.362+(tall-initial*.362)*opening
    const gutter=.019*span,free=span-dash-2*gutter
    const share=words[0].w/(words[0].w+words[1].w)
    const left=free*(.5+(Math.min(.665,Math.max(.335,share))-.5)*(1-opening))
    const x=(w-span)/2+left+gutter,y=(h-depth)/2
    g.clearRect(0,0,w,h)
    g.save();g.beginPath();g.rect(x,y,dash,depth);g.clip()
    g.fillStyle=p.accent;g.fillRect(x,y,dash,depth)
    if(photo.complete&&photo.naturalWidth){
      const iw=photo.naturalWidth,ih=photo.naturalHeight
      const scale=Math.max(dash/iw,depth/ih)*(1.12-.12*opening)
      const off=Math.min(0,Math.max(depth-ih*scale,depth/2-focus*ih*scale))
      g.drawImage(photo,x+(dash-iw*scale)/2,y+off,iw*scale,ih*scale)
      g.globalCompositeOperation='lighten';g.fillRect(x,y,dash,depth)
    }
    g.restore()
    // The baselines end up facing the photograph, like the two spines of an open book.
    for(const [i,word] of words.entries()){
      const side=i?free-left:left
      const turn=ease((u-(i?.122:.012))/.864)
      const theta=turn*Math.PI/2,c=Math.cos(theta),s=Math.sin(theta)
      const across=side+(tall-side)*turn,up=initial+(side-initial)*turn
      const fit=Math.min(side/(c*across+s*up),tall/(s*across+c*up))
      const cx=i?x+dash+gutter+side/2:x-gutter-side/2
      g.save();g.translate(cx,h/2);g.rotate(i?theta:-theta)
      g.scale(across*fit/word.w,up*fit/word.h)
      g.fillStyle=p.ink;g.font=face;g.fillText(word.text,word.x-word.w/2,word.y-word.h/2);g.restore()
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(photo,'load',()=>seek(clock))
  if(p.images?.[0])photo.src=p.images[0]
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(Math.max(0,Math.min(.5,Math.min(clock,1-clock)+(e.key==='ArrowUp'?.05:-.05))))
  })
  measure()
  api.resize((a,b)=>{
    const d=Math.min(2,2400/Math.max(1,a,b))
    w=canvas.width=Math.round(a*d);h=canvas.height=Math.round(b*d);seek(clock)
  })
  root.ownerDocument.fonts?.load(face,copy).then(measure,()=>{})
  return {seek,play}
}
