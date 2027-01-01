// R231 · The ingredient print as a separate layer behind a real product.
// Each tile is a circular crop from the same source, not a generic texture.
export function ingredientField(host, {src, focus=[.5,.5], radius=.45, count=10,
  size=.19, spread=.46, tilt=0, wobble=.07, stagger=28, open=true} = {}) {
  const view=host.ownerDocument.defaultView
  const reduce=view.matchMedia('(prefers-reduced-motion: reduce)')
  const field=host.ownerDocument.createElement('span')
  field.setAttribute('aria-hidden','true')
  field.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden'
  host.prepend(field)
  const countSafe=Math.max(1,Math.min(64,Math.floor(count)))
  const tiles=Array.from({length:countSafe},(_,i) => {
    const tile=host.ownerDocument.createElement('span')
    const img=host.ownerDocument.createElement('img')
    img.alt=''; img.draggable=false
    tile.style.cssText='display:block;position:absolute;overflow:hidden;border-radius:50%'
    img.style.cssText='display:block;position:absolute;max-width:none;max-height:none;object-fit:fill'
    tile.append(img)
    field.append(tile)
    return {i,tile,img,angle:2*Math.PI*i/countSafe+Math.PI*tilt/180}
  })
  let basis, ready=false
  const ro=new view.ResizeObserver(layout)
  ro.observe(host)
  function layout() {
    const w=field.clientWidth,h=field.clientHeight
    const W=basis?.naturalWidth,H=basis?.naturalHeight
    if (!w || !h || !W || !H) return
    const d=Math.min(W,H)*Math.min(1,Math.max(.01,2*radius))
    const ox=Math.min(W-d,Math.max(0,focus[0]*W-d*.5))
    const oy=Math.min(H-d,Math.max(0,focus[1]*H-d*.5))
    for (const {i,tile,img} of tiles) {
      const px=Math.min(w,h)*size*(1+wobble*Math.cos(i*13.9))
      tile.style.width=tile.style.height=px+'px'
      tile.style.left=(w-px)*.5+'px'
      tile.style.top=(h-px)*.5+'px'
      img.style.width=100*W/d+'%'; img.style.height=100*H/d+'%'
      img.style.left=-100*ox/d+'%'; img.style.top=-100*oy/d+'%'
    }
    ready=true
    set(open,false)
  }
  function set(show=true,animate=true) {
    open=show
    if (!ready) return
    const w=field.clientWidth,h=field.clientHeight
    for (const {i,tile,angle:a} of tiles) {
      const k=open ? 1+wobble*Math.sin(i*8.75) : .24
      const x=w*spread*Math.cos(a)*k
      const y=h*spread*Math.sin(a)*k
      const ms=animate&&!reduce.matches ? 660 : 0
      const delay=ms&&open ? stagger*(i%7) : 0
      tile.style.transition='transform '+ms+'ms cubic-bezier(.2,.8,.2,1) '+delay+'ms,opacity '+ms*.36+'ms '+delay+'ms'
      tile.style.opacity=open?'1':'0'
      tile.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(a+k)+'rad) scale('+(open?1:.5)+')'
    }
  }
  basis=tiles[0].img
  basis.addEventListener('load',layout)
  for(const {img} of tiles)img.src=src
  if (basis.complete) layout()
  return {set, destroy(){basis.removeEventListener('load',layout); ro.disconnect(); field.remove()}}
}
