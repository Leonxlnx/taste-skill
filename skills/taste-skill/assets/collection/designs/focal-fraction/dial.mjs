// N31 · Indexed radial fraction. Attach marks to a photograph or a live map.
// Values in active and set() are zero-based, in clockwise order.
const NS = 'http://www.w3.org/2000/svg'
function draw(parent, tag, attrs) {
  const node = parent.ownerDocument.createElementNS(NS, tag)
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  parent.appendChild(node)
  return node
}

export function radialKey(root, {labels, active=[], start=-90, radius=224, center=141,
  size=8.5, width=1.6, textSize=20, ink='currentColor', fill='transparent',
  empty=ink, text=ink, duration=510, step=42} = {}) {
  if (!Array.isArray(labels) || !labels.length) throw new RangeError('Provide a label for each division.')
  const disc = draw(root, 'svg', {viewBox:'0 0 600 600', 'aria-hidden':'true', focusable:'false'})
  disc.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none'
  const reduce = root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const marks = labels.map((value,i) => {
    const a = (start + i*360/labels.length)*Math.PI/180
    const x = r => 300+Math.cos(a)*r
    const y = r => 300+Math.sin(a)*r
    const line = draw(disc, 'line', {x1:x(center), y1:y(center), x2:x(radius-size), y2:y(radius-size),
      stroke:ink, 'stroke-width':width, pathLength:1, 'stroke-dasharray':'1 1','stroke-dashoffset':1})
    const dot = draw(disc, 'circle', {cx:x(radius), cy:y(radius), r:size, stroke:empty, 'stroke-width':width, fill})
    const name = draw(disc, 'text', {x:x(radius+40), y:y(radius+40)+.34*textSize, fill:text,
      'text-anchor':'middle'})
    name.style.fontSize=textSize+'px'
    name.style.letterSpacing='-.025em'
    name.textContent=String(value)
    return {line,dot,name}
  })
  function set(indices=active, animate=true) {
    const wanted=new Set(indices)
    const timed=animate && !reduce.matches
    let count=0
    marks.forEach(({line,dot,name}, i) => {
      const on=wanted.has(i)
      const lag=on && timed ? step*count++ : 0
      const ms=timed ? duration : 0
      line.style.transition='stroke-dashoffset '+ms+'ms ease-out '+lag+'ms'
      dot.style.transition='fill '+ms*.5+'ms '+lag+'ms,stroke '+ms*.5+'ms '+lag+'ms'
      line.setAttribute('stroke-dashoffset', on?'0':'1')
      dot.setAttribute('stroke',on?ink:empty)
      dot.setAttribute('fill',on?ink:fill)
      name.setAttribute('fill',on?ink:text)
      name.style.fontWeight=on?'650':'440'
    })
  }
  set(active,false)
  return {set, destroy(){disc.remove()}}
}
