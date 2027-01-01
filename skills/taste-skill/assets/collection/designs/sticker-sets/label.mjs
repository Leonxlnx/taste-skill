// N32 · Typeset two rims around the client's own, still selectable HTML.
// The parent controls size and rotation. No fonts or logos are embedded.
let sequence = 0
const ns = 'http://www.w3.org/2000/svg'
function svg(root, tag, props) {
  const shape = root.ownerDocument.createElementNS(ns, tag)
  for (const [k,v] of Object.entries(props)) shape.setAttribute(k, String(v))
  root.appendChild(shape)
  return shape
}

export function printLabel(root, {top='', bottom='', shape='oval', size=25, gap=1.55,
                                   stroke=1.65, ink='currentColor', paper='none',
                                   upperOffset=50, lowerOffset=50, weight=620} = {}) {
  const h = shape === 'round' ? 620 : 400
  const prefix = 'label-' + (++sequence).toString(36) + '-'
  const wrap = svg(root, 'svg', {viewBox:'0 0 620 '+h, width:'100%', height:'100%',
    'aria-hidden':'true', focusable:'false', fill:ink})
  wrap.style.cssText = 'position:absolute;inset:0;display:block;pointer-events:none;overflow:visible'
  svg(wrap, 'ellipse', {cx:310, cy:h/2, rx:309, ry:h/2-1, fill:paper})
  if (stroke > 0) svg(wrap, 'ellipse', {cx:310, cy:h/2, rx:295, ry:h/2-15,
    fill:'none', stroke:ink, 'stroke-width':stroke})
  const defs = svg(wrap, 'defs', {})
  const r = Math.min(258,284-size*.85)
  const keep = Math.max(50,r)
  for (const [key,label,offset,path] of [
    ['a',top,upperOffset,h===620?('M'+(310-keep)+' 310 A'+keep+' '+keep+' 0 0 1 '+(310+keep)+' 310'):'M26 206 C26 8 594 8 594 206'],
    ['b',bottom,lowerOffset,h===620?'M46 310 A264 264 0 0 0 574 310':'M40 190 C40 406 580 406 580 190']
  ]) {
    if (!label) continue
    const id = prefix+key
    svg(defs, 'path', {id,d:path})
    const t = svg(wrap, 'text', {'text-anchor':'middle'})
    // Explicit user units keep the lettering independent of surrounding body type.
    t.style.fontSize = size+'px'
    t.style.letterSpacing = gap+'px'
    t.style.fontWeight = String(weight)
    const line = svg(t, 'textPath', {startOffset:offset+'%', href:'#'+id})
    line.textContent = label
    // Do not let a long name hit the mark. Prefer short editorial copy.
    const limit = h === 620 ? 615 : 382
    function fit() {
      if (!wrap.isConnected || typeof t.getComputedTextLength !== 'function') return
      line.removeAttribute('textLength')
      if (t.getComputedTextLength() > limit) {
        line.setAttribute('lengthAdjust','spacingAndGlyphs')
        line.setAttribute('textLength',String(limit))
      }
    }
    root.ownerDocument.fonts?.ready.then(fit)
  }
  root.prepend(wrap)
  return () => wrap.remove()
}
