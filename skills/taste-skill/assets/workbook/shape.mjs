// Self contained so a caller can evaluate frameScan.toString() in a page.
// Bounds are viewport fractions [left, top, width, height]. Confidence measures
// strength of geometric evidence, not a probability or a measure of quality.
export function frameScan(options = {}) {
  const W = Math.max(1, innerWidth), H = Math.max(1, innerHeight)
  const box = (l, t, r, b) => r > l && b > t ? {
    l, t, r, b, w: r-l, h: b-t, x: (l+r)/2, y: (t+b)/2, area: (r-l)*(b-t)
  } : null
  const viewport = box(0,0,1,1)
  const clip = (r,c) => box(Math.max(c.l,r.left/W), Math.max(c.t,r.top/H),
    Math.min(c.r,r.right/W), Math.min(c.b,r.bottom/H))
  const merge = (a,b) => !a ? b : !b ? a : box(Math.min(a.l,b.l), Math.min(a.t,b.t),
    Math.max(a.r,b.r), Math.max(a.b,b.b))
  const round = x => Math.round(x*1000)/1000
  const bounds = a => a && [a.l,a.t,a.w,a.h].map(round)
  const large = a => a && a.w >= .14 && a.h >= .12 && a.area >= .037
  const titles = [], media = [], range = document.createRange()
  let controls = 0, rails = 0, tables = 0

  // One postorder pass. Range geometry measures ink runs instead of the
  // full-width heading container. No text, labels, URLs or selectors escape.
  function visit(el, crop, inHeading, chrome) {
    const tag = el.localName
    if (/^(script|style|template|noscript|link|meta)$/.test(tag)) return
    const css = getComputedStyle(el)
    if (css.display === 'none' || css.contentVisibility === 'hidden' || +css.opacity < .05) return
    const rect = el.getBoundingClientRect(), a = clip(rect,crop)
    const visible = css.visibility === 'visible'
    const role = el.getAttribute('role')
    const heading = /^(h1|h2|h3)$/.test(tag) || role === 'heading'
    const control = /^(button|input|textarea|select)$/.test(tag) || /^(button|tab|switch|slider)$/.test(role)
    const asset = /^(img|svg|video|canvas|iframe|object|embed)$/.test(tag)
    const background = css.backgroundImage.includes('url(')
    const start = media.length, before = controls
    if (a && visible) {
      if (control) controls++
      if (a.h > .57 && a.w < .32 && (tag === 'aside' || tag === 'nav' || role === 'navigation')) rails++
      if (large(a) && (tag === 'table' || role === 'grid' || role === 'table')) tables++
    }
    if (asset) {
      if (visible && !inHeading && large(a)) {
        const drawn = tag === 'canvas' || tag === 'svg' || (tag === 'img' && css.objectFit === 'contain')
        media.push({...a, kind:'asset', drawn})
      }
      if (visible && inHeading && a && a.h > .035) return {ink:a, font:a.h*H, count:1, heads:0, runs:0}
      return
    }
    if (css.display !== 'contents' && tag !== 'body') {
      const x = css.overflowX !== 'visible', y = css.overflowY !== 'visible'
      if (x || y) crop = box(x ? Math.max(crop.l,rect.left/W) : crop.l,
        y ? Math.max(crop.t,rect.top/H) : crop.t, x ? Math.min(crop.r,rect.right/W) : crop.r,
        y ? Math.min(crop.b,rect.bottom/H) : crop.b)
      if (!crop) return
    }
    chrome ||= tag === 'nav' || role === 'navigation' || control || tag === 'footer'
    let ink = null, font = 0, count = 1, heads = 0, runs = 0
    for (const child of el.childNodes) {
      if (child.nodeType === 1) {
        const sub = visit(child,crop,inHeading || heading,chrome)
        if (!sub) continue
        count += sub.count
        heads += sub.heads
        runs += sub.runs
        if (heading || inHeading) {
          ink = merge(ink,sub.ink)
          font = Math.max(font,sub.font)
        }
      } else if (child.nodeType === 3 && visible && !chrome) {
        range.selectNodeContents(child)
        const run = clip(range.getBoundingClientRect(),crop)
        if (!run || run.w*W < 1 || run.h*H < 4) continue
        runs++
        ink = merge(ink,run)
        font = Math.max(font,Math.min(parseFloat(css.fontSize),run.h*H*1.35))
      }
    }
    if (ink && !inHeading && ink.w > .035 && font >= 16) {
      const weight = tag === 'h1' ? 2 : heading ? 1.35 : .7
      const score = weight * font * ink.area ** .2 * (1-.24*ink.y)
      titles.push({...ink, font, score, heading})
      heads += +heading
    }
    // Collapse nested wrappers. A substantial interactive group can be a
    // demo even if the entire thing consists of ordinary HTML elements.
    if (visible && !inHeading && !heading && large(a)) {
      const panel = css.boxShadow !== 'none' || parseFloat(css.borderTopWidth) > 0
      const dense = count >= 12 && (controls-before >= 2 || (panel && runs*2 < count) || media.length-start >= 2)
      const group = !heads && !chrome && (tag === 'figure' || dense || (count >= 25 && runs*2 < count && a.w < .7))
      // Repeating background textures should not erase a separate illustration.
      const graphic = role === 'img' || (background && (media.length === start ||
        css.backgroundRepeat === 'no-repeat' || css.backgroundSize === 'cover'))
      if (graphic || group) {
        const drawn = !background && (media.length === start+1 ? media[start].drawn : role === 'img')
        media.length = start
        media.push({...a, drawn, kind:graphic ? 'asset' : tag === 'figure' ? 'figure' : 'group'})
      }
    }
    return {ink, font, count, heads, runs}
  }

  function classify(t, images, controls, rails, tables) {
    const best = (list,score) => list.reduce((v,a) => !v || score(a)>score(v) ? a : v, null)
    const main = best(images, a => a.area)
    const result = (family, confidence, v=main) => ({
      family, pair:family === 'split', side:family === 'split' ? (t.x < v.x ? 'left' : 'right') : 'none',
      confidence:round(confidence), title:bounds(t), visual:bounds(v), font:t ? round(t.font) : 0,
      visualKind:v?.kind || 'none', visuals:images.length, controls, rails, tables
    })
    if ((!t || t.font <= 44) && ((rails && controls >= 4) || (tables && controls >= 5) || controls >= 14))
      return result('work', .86)
    if (!t) return result(main ? 'stage' : 'unknown', main ? .48 : .12)
    if (!main) return result('type', t.font > 42 ? .74 : .44)
    const yOverlap = a => Math.max(0,Math.min(t.b,a.b)-Math.max(t.t,a.t))/Math.min(t.h,a.h)
    const xOverlap = a => Math.max(0,Math.min(t.r,a.r)-Math.max(t.l,a.l))/Math.min(t.w,a.w)
    const aligned = images.filter(a => yOverlap(a) > .36)
    const left = aligned.some(a => a.x < .31), right = aligned.some(a => a.x > .69)
    if (Math.abs(t.x-.5) < .105 && left && right) return result('flanked',.87)
    // A drawing can span the viewport while its subject occupies the half
    // left free by the copy. Its actual ink is unknown, so report uncertainty.
    const lateral = t.heading && (t.r <= .5 || t.l >= .5) && t.area >= .03 && t.y >= .2 && t.y <= .7
    if (lateral && main.drawn && main.w >= .85 && main.h >= .65 && yOverlap(main) > .75)
      return {...result('split',.6), inferred:true}
    if (main.w > .78 && main.h > .38 && yOverlap(main) > .45 && xOverlap(main) > .65)
      return result(main.h > .72 && main.w > .9 ? 'stage' : 'poster', .78)
    const stacked = images.filter(a => yOverlap(a) < .24)
    const band = best(stacked,a => a.area)
    if (band && band.w >= .63 && band.h >= .24 && band.area >= main.area*.72)
      return result(band.y > t.y ? 'header-demo' : 'demo-header', .9, band)
    const peers = aligned.filter(a => Math.abs(t.x-.5) > .105 && Math.abs(t.x-a.x) > .215 &&
      (t.x < .5 ? a.x > .435 : a.x < .565) && a.w < .78 && xOverlap(a) < .43)
    const opposite = peers.filter(a => a.area >= main.area*.5 && (a.w > .205 || a.h > .45))
    // A strip below the title may be larger than any one tile of a collage.
    if (peers.length >= 2) {
      const cluster = peers.reduce(merge,null)
      const sum = peers.reduce((s,a) => s+a.area,0)
      if (cluster.w >= .24 && cluster.h >= .24 && cluster.area >= Math.max(.1,main.area*.65) &&
          sum >= cluster.area*.4 && cluster.area > best(peers,a => a.area).area*1.25)
        opposite.push({...cluster,kind:'group'})
    }
    const v = best(opposite,a => a.area*(1-.5*xOverlap(a)))
    if (v) return result('split', Math.min(.98,.52+.35*Math.abs(t.x-v.x)+.26*yOverlap(v)
      -.22*xOverlap(v)-(v.kind === 'group' ? .09 : 0)),v)
    if (band && band.area > main.area*.55)
      return result(band.y > t.y ? 'header-demo' : 'demo-header', .72, band)
    return result('poster', .57)
  }

  if (document.body) visit(document.body,viewport,false,false)
  const top = titles.reduce((a,b) => !a || b.score > a.score ? b : a,null)
  const result = classify(top,media,controls,rails,tables)
  // Only report additional sections actually in view. Callers can repeat the
  // same read at existing scroll positions without moving the page here.
  result.body = []
  if (top && options.body !== false && result.family !== 'work') {
    const next = titles.filter(t => t.heading && t.t > top.b+.075 && t.font >= 24)
      .reduce((a,b) => !a || b.score > a.score ? b : a,null)
    if (next) {
      const below = media.filter(v => v.t > top.b && v.b > next.t)
      const scan = classify(next,below,0,0,0)
      if (scan.pair) result.body.push(scan)
    }
  }
  return result
}
