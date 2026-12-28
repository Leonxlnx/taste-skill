export const meta = {
  id:'type-salvage',title:'Type salvage',kind:'component',ratio:1.28,
  tags:['image trace','lettering','Bézier','bitmap'],
  use:'Compare a low-resolution letter to a smooth outline traced from the same pixels. The squares and tangent handles expose the fitted curve.',
  interaction:'Pull the seam across the letter or use the arrow keys to inspect both versions. Home shows the outline. End shows the bitmap.',
  defaults:{paper:'#e1f4ee',ink:'#152421',accent:'#114fc2',font:'Fraunces, Georgia, serif',text:'&',resolution:40,duration:3200}
}

// Follow the outside edges of the filled cells. At diagonal contacts keep the filled square on the right.
function boundaries(pixels,n){
  const alpha=i=>pixels[i*4+3]
  const filled=Uint8Array.from({length:n*n},(_,i)=>Number(alpha(i)>111))
  // Connect thin diagonals at the more strongly covered of the two ambiguous cells.
  for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
    const a=y*n+x,b=a+1,c=a+n,d=c+1
    if(filled[a]&&filled[d]&&!filled[b]&&!filled[c])filled[alpha(b)>alpha(c)?b:c]=1
    else if(filled[b]&&filled[c]&&!filled[a]&&!filled[d])filled[alpha(a)>alpha(d)?a:d]=1
  }
  const on=(x,y)=>x>=0&&y>=0&&x<n&&y<n&&filled[y*n+x]
  const edges=new Map(),stride=n+1
  const dirs=[1,stride,-1,-stride]
  function add(id,dir){edges.set(id,(edges.get(id)||0)|(1<<dir))}
  let squares=''
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(!on(x,y))continue
    squares+='M'+x+' '+y+'h1v1h-1Z'
    const id=y*stride+x
    if(!on(x,y-1))add(id,0)
    if(!on(x+1,y))add(id+1,1)
    if(!on(x,y+1))add(id+stride+1,2)
    if(!on(x-1,y))add(id+stride,3)
  }
  const loops=[]
  while(edges.size){
    const first=edges.keys().next().value
    let at=first,dir=0
    const loop=[]
    do{
      const mask=edges.get(at)
      if(!mask)break
      dir=[1,0,3,2].map(turn=>(dir+turn)%4).find(i=>mask&(1<<i))
      const remainder=mask&~(1<<dir)
      if(remainder)edges.set(at,remainder)
      else edges.delete(at)
      loop.push([at%stride,Math.floor(at/stride)])
      at+=dirs[dir]
    }while(at!==first)
    if(loop.length>=4)loops.push(loop)
  }
  return {squares,loops}
}

function fit(loops){
  let outline='',nodes='',tangents='',tips=''
  const control=(a,b,c)=>[a[0]+(b[0]-c[0])/6,a[1]+(b[1]-c[1])/6]
  loops.forEach(loop=>{
    const len=loop.length
    const pts=[]
    const count=Math.max(4,Math.round(len/3.6))
    for(let i=0;i<count;i++){
      const index=Math.round(i*len/count)
      const [x,y]=loop[index],a=loop[(index+len-1)%len],b=loop[(index+1)%len]
      pts.push([(a[0]+x*2+b[0])/4,(a[1]+y*2+b[1])/4])
    }
    outline+='M'+pts[0]
    pts.forEach((v,i)=>{
      const prev=pts[(i+count-1)%count],next=pts[(i+1)%count]
      const a=control(v,next,prev),b=control(next,v,pts[(i+2)%count])
      outline+='C'+a+' '+b+' '+next
      nodes+='M'+(v[0]-.21)+' '+(v[1]-.21)+'h.42v.42h-.42Z'
      if(i%3===0){
        const back=control(v,prev,next)
        tangents+='M'+back+'L'+a
        for(const [x,y] of [back,a])tips+='M'+(x-.115)+' '+y+'a.115 .115 0 1 1 .23 0a.115 .115 0 1 1-.23 0Z'
      }
    })
    outline+='Z'
  })
  return {outline,nodes,tangents,tips}
}

export function mount(root,p,api){
  const n=Math.max(16,Math.min(64,Math.round(Number(p.resolution)||34)))
  const glyph=Array.from(String(p.text||'&').trim()).slice(0,3).join('')||'&'
  api.css(`
    .proof{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;isolation:isolate}
    .proof:focus-visible{outline-offset:-5px}
    .proof>svg{position:absolute;inset:3%;width:94%;height:94%;pointer-events:none}
    .seam{position:absolute;top:0;bottom:0;width:1.5px;background:var(--ink);transform:translateX(-50%);pointer-events:none}
    .seam svg{position:absolute;top:50%;left:50%;width:min(7cqw,10cqh);height:auto;transform:translate(-50%,-50%);overflow:visible}
  `)
  const page=api.el('div',{class:'proof',role:'slider',tabindex:0,'aria-label':'Bitmap share of the '+glyph+' proof','aria-valuemin':0,'aria-valuemax':100},root)
  const layer=()=>api.svg('svg',{viewBox:'0 0 '+n+' '+n,'aria-hidden':true},page)
  const pixels=layer(),curves=layer()
  let grid=''
  for(let i=0;i<=n;i++)grid+='M0 '+i+'H'+n+'M'+i+' 0V'+n
  api.svg('path',{d:grid,fill:'none',stroke:'var(--ink)','stroke-width':.025,opacity:.26},pixels)
  const raster=api.svg('path',{fill:'var(--ink)','shape-rendering':'crispEdges'},pixels)
  const field=api.svg('path',{fill:'var(--accent)','fill-rule':'evenodd','fill-opacity':.14,stroke:'var(--accent)','stroke-width':.107},curves)
  const tangents=api.svg('path',{stroke:'var(--accent)','stroke-width':.056,fill:'none'},curves)
  const tips=api.svg('path',{fill:'var(--accent)'},curves)
  const nodes=api.svg('path',{stroke:'var(--accent)','stroke-width':.078,fill:'var(--paper)'},curves)
  const seam=api.el('div',{class:'seam','aria-hidden':true},page)
  const grip=api.svg('svg',{viewBox:'0 0 56 34'},seam)
  api.svg('path',{d:'M0 17L11 0H45L56 17L45 34H11Z',fill:'var(--ink)'},grip)
  api.svg('path',{d:'M21 10L14 17L21 24M35 10L42 17L35 24',stroke:'var(--paper)','stroke-width':2,fill:'none'},grip)
  function trace(){
    const sample=api.el('canvas',{width:n,height:n})
    const ctx=sample.getContext('2d',{willReadFrequently:true})
    ctx.font='700 220px '+p.font
    const m=ctx.measureText(glyph)
    const w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
    const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
    const scale=(n-3)/Math.max(w,h,1)
    ctx.translate((n-w*scale)/2,(n-h*scale)/2)
    ctx.scale(scale,scale)
    ctx.lineWidth=.92/scale
    ctx.lineJoin='round'
    ctx.strokeText(glyph,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    ctx.fillText(glyph,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    const bitmap=boundaries(ctx.getImageData(0,0,n,n).data,n)
    const result=fit(bitmap.loops)
    raster.setAttribute('d',bitmap.squares)
    field.setAttribute('d',result.outline)
    tangents.setAttribute('d',result.tangents)
    tips.setAttribute('d',result.tips)
    nodes.setAttribute('d',result.nodes)
  }
  let split=.46
  function move(t){
    split=Math.min(1,Math.max(0,t))
    const offset=100*split
    pixels.style.clipPath='inset(0 '+(100-offset)+'% 0 0)'
    curves.style.clipPath='inset(0 0 0 '+offset+'%)'
    seam.style.left=(3+94*split)+'%'
    page.setAttribute('aria-valuenow',Math.round(offset))
  }
  function report(){root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(split*100)},bubbles:true,composed:true}))}
  function drag(e){
    const r=pixels.getBoundingClientRect()
    move((e.clientX-r.left)/r.width)
  }
  api.on(page,'pointerdown',e=>{
    if(e.button!==0)return
    api.stop()
    page.setPointerCapture(e.pointerId)
    drag(e)
  })
  api.on(page,'pointermove',e=>{if(page.hasPointerCapture(e.pointerId))drag(e)})
  api.on(page,'lostpointercapture',report)
  api.on(page,'keydown',e=>{
    const step=e.shiftKey ? .15 : .025
    const next={Home:0,End:1,ArrowRight:split+step,ArrowLeft:split-step,Escape:.46}[e.key]
    if(next==null)return
    e.preventDefault()
    api.stop()
    move(next)
    report()
  })
  trace()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)trace()})
  move(split)
  const seek=t=>move(1-t*t*(3-2*t))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
