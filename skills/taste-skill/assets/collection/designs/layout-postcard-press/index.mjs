import { mount as mountSpread } from '../print-spread/index.mjs'

const clamp = (n, low, high) => Math.min(high, Math.max(low, n))
const serial = n => String(n + 1).padStart(2, '0')
const plane = 'M1 14 65 1 43 39 29 25 18 34 19 21 Z M19 21 55 6 25 23 19 33 Z'

function press(doc, options) {
  const { font, displayFont: serif, compactFont: condensed, accent, blue, gold,
    brand, edition, series, airmail, postcard, spread } = options
  const { paper, ink, font: hand } = spread
  const emblem = new doc.defaultView.Path2D(plane)
  const palette = [ink, blue, accent, gold, paper]
  const tile = doc.createElement('canvas')
  tile.width = tile.height = 384
  const surface = tile.getContext('2d')
  const fibers = surface.createImageData(tile.width, tile.height)
  let seed = 501
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
  for (let i = 0; i < fibers.data.length; i += 4) {
    const tone = random() * 255
    fibers.data[i] = fibers.data[i + 1] = fibers.data[i + 2] = tone
    fibers.data[i + 3] = 9
  }
  surface.putImageData(fibers, 0, 0)
  for (let i = 0; i < 980; i++) {
    const x = random() * 384, y = random() * 384
    surface.strokeStyle = i % 4 ? paper : ink
    surface.globalAlpha = i % 4 ? .21 : .038
    surface.lineWidth = random() * 1.2
    surface.beginPath()
    surface.moveTo(x, y)
    surface.quadraticCurveTo(x + 2, y + random() * 3, x + random() * 10, y + random() * 7 - 2)
    surface.stroke()
  }
  const texture = 'url(' + tile.toDataURL() + ')'

  function inkOn(canvas, width, w, h, art, item) {
    canvas.width = width
    canvas.height = Math.round(width * h / w)
    const c = canvas.getContext('2d')
    c.scale(width / w, canvas.height / h)
    c.imageSmoothingQuality = 'high'
    function rect(x,y,b,d,color) {
      c.fillStyle = color
      c.fillRect(x,y,b,d)
    }
    function rule(x,y,X,Y,color,weight=2) {
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(X,Y)
      c.strokeStyle = color
      c.lineWidth = weight
      c.stroke()
    }
    function frame(x,y,b,d,color,weight=2) {
      c.strokeStyle = color
      c.lineWidth = weight
      c.strokeRect(x,y,b,d)
    }
    function rotate(x,y,r,paint) {
      c.save()
      c.translate(x,y)
      c.rotate(r)
      paint()
      c.restore()
    }
    function type(str,x,y,size,color,face=font,weight=600,max=w,align='left',italic=false,tracking=0) {
      c.font = (italic ? 'italic ' : '') + weight + ' ' + size + 'px "' + face + '"'
      c.letterSpacing = (tracking * size) + 'px'
      c.fillStyle = color
      c.textAlign = align
      c.fillText(str, x, y, max)
    }
    function caps(str,x,y,size,color,max=w,align='left') {
      type(str.toUpperCase(),x,y,size,color,condensed,700,max,align)
    }
    function mark(x,y,size,color) {
      c.save()
      c.translate(x,y)
      c.scale(size/66,size/66)
      c.fillStyle = color
      c.fill(emblem,'evenodd')
      c.restore()
    }
    function photo(x,y,b,d,fx=item.focusX,fy=item.focusY) {
      const iw = art.naturalWidth, ih = art.naturalHeight
      if (!iw || !ih) return
      const factor = Math.min(iw / b, ih / d)
      const sw = b * factor, sh = d * factor
      c.drawImage(art,(iw-sw)*clamp(fx,0,1),(ih-sh)*clamp(fy,0,1),sw,sh,x,y,b,d)
    }
    function seal(x,y,size,tone,tilt=-.34,cancel=false,number=null) {
      rotate(x,y,tilt,() => {
        c.scale(size / 100,size / 100)
        c.strokeStyle = tone
        c.globalAlpha = .91
        for (const r of [98,90,58]) {
          c.lineWidth = r === 98 ? 5 : 2
          c.beginPath()
          c.arc(0,0,r,0,Math.PI*2)
          c.stroke()
        }
        const curve = (value,bottom) => {
          const glyphs = Array.from(value.toUpperCase())
          const step = Math.min(.25, 2.67 / Math.max(glyphs.length,1))
          glyphs.forEach((g,i) => {
            rotate(0,0,(bottom?-1:1)*step*(i-(glyphs.length-1)/2),() =>
              type(g,0,bottom?82:-66,21,tone,font,850,16,'center'))
          })
        }
        curve(brand,false)
        curve(series,true)
        if (number) caps(number,0,25,74,tone,81,'center')
        else mark(-42,-23,84,tone)
        c.fillStyle=tone
        for (const sign of [-1,1]) {
          c.beginPath()
          c.arc(sign*74,0,4,0,2*Math.PI)
          c.fill()
        }
        if (cancel) {
          c.lineWidth = 3
          for (let i = -2; i <= 2; i++) {
            const j = i * 14
            c.beginPath()
            c.moveTo(92,j)
            c.bezierCurveTo(150,j-29,184,j+27,234,j)
            c.bezierCurveTo(279,j-24,320,j+20,362,j-4)
            c.stroke()
          }
        }
      })
    }
    function bands(x,y,b,d) {
      c.save()
      c.beginPath()
      c.rect(x,y,b,d)
      c.clip()
      rect(x,y,b,d,paper)
      for (let v=0; v < b/d + 2; v++) {
        const X = x + d * v
        rule(X,y-d, X-1.6*d, y+2*d,v%2?blue:accent,d*.57)
      }
      c.restore()
    }
    function finish() {
      c.save()
      c.globalAlpha = .75
      c.globalCompositeOperation = 'soft-light'
      c.fillStyle = c.createPattern(tile,'repeat')
      c.fillRect(0,0,w,h)
      c.restore()
    }
    return { c, rect, rule, frame, rotate, type, caps, mark, photo, seal, bands, finish }
  }

  function sheet(canvas, item, art, i) {
    const w=1000
    const ratio = clamp(item.ratio,.3,3)
    const h = item.kind === 'stamp' ? w*(1/ratio-.10)/.90 : w/ratio
    const width = Math.round(clamp(options.sheetWidth,540,1600))
    const { c, rect, rule, frame, rotate, type, caps, mark, photo, seal, bands, finish } =
      inkOn(canvas,width,w,h,art,item)
    const name = item.caption.replaceAll('\n',' ')
    const no = serial(i)
    rect(0,0,w,h,paper)

    if (item.format === 'letter') {
      rect(0,0,w,h,accent)
      bands(0,0,w,64)
      rect(22,57,956,h-82,paper)
      mark(59,96,103,ink)
      caps(brand,177,142,51,ink,307)
      caps(item.material,65,h-366,41,accent,670)
      rule(60,186,940,186,ink,3)
      const bottom = h*.488
      c.save()
      c.beginPath()
      c.roundRect(113,233,774,bottom-233,[387,387,0,0])
      c.clip()
      photo(113,233,774,bottom-233)
      c.restore()
      seal(175,bottom-65,108,accent,-.36,true)
      const lines = item.caption.split('\n')
      const lead = (h-bottom-521) / lines.length
      lines.forEach((line,j) => type(line,55,bottom+50+(j+1)*lead,lead*1.09,ink,serif,430,870,'left',j>0,-.055))
      rule(57,h-152,943,h-152,ink,2)
      caps(item.artist,58,h-84,45,ink,610)
      caps(no,941,h-84,46,ink,135,'right')
    } else if (item.format === 'night') {
      rect(0,0,w,h,ink)
      photo(21,21,958,h-42)
      frame(41,42,918,h-84,paper,2)
      rect(63,66,294,69,ink)
      caps(brand,81,119,53,paper,254)
      rotate(918,h-74,-Math.PI/2,() => type(name,0,0,116,paper,serif,450,h*.57,'left',true,-.046))
    } else if (item.format === 'sleeve') {
      rect(0,0,w,h,paper)
      rect(21,21,958,h-42,gold)
      bands(22,22,958,38)
      rect(42,72,916,h-117,blue)
      rect(62,95,307,h-162,ink)
      photo(390,95,543,h-162)
      mark(103,141,209,paper)
      rotate(279,h-111,-Math.PI/2,() => type(name,0,0,196,paper,serif,440,h-491,'left',true,-.06))
      seal(804,h-263,145,accent,-.18,false,no)
      frame(14,14,972,h-28,ink,2)
      // A folded edge catches the light across the top of the sleeve.
      const sheen=c.createLinearGradient(0,0,150,680)
      for (const [stop,amount] of [[0,0],[.18,.05],[.21,.17],[.24,.05],[.28,.13],[.93,0]]) {
        sheen.addColorStop(stop,paper+Math.round(amount*255).toString(16).padStart(2,'0'))
      }
      rect(0,0,w,h,sheen)
      rotate(366,0,.043,() => {
        c.lineCap='round'
        c.beginPath()
        c.moveTo(-44,101)
        c.lineTo(-44,16)
        c.bezierCurveTo(-44,-9,24,-9,24,16)
        c.lineTo(24,184)
        c.bezierCurveTo(24,224,-31,224,-31,184)
        c.lineTo(-31,43)
        c.bezierCurveTo(-31,17,9,17,9,43)
        c.lineTo(9,161)
        for (const [color,weight] of [[ink,12],[paper,6],[ink,2]]) {
          c.strokeStyle=color
          c.lineWidth=weight
          c.stroke()
        }
      })
    } else if (item.format === 'folio') {
      rect(0,0,w,h,ink)
      frame(31,31,938,h-62,gold,2)
      rect(59,61,882,h*.64,paper)
      photo(78,80,844,h*.64-82)
      caps(item.artist,83,h*.64+39,36,ink,656)
      caps(no,917,h*.64+39,36,ink,158,'right')
      rotate(24,h*.508,-.148,() => {
        rect(-3,-8,318,154,paper)
        rect(4,-1,304,140,accent)
        mark(16,18,111,paper)
        caps(airmail,136,82,58,paper,160)
        rule(17,113,295,113,paper,3)
      })
      const y = h*.77
      caps(item.material,70,y,40,gold,500)
      rotate(64,y+208,-.097,() => type(name,0,0,222,paper,hand,500,784,'left',false,-.045))
      rule(66,h-96,930,h-96,gold,2)
      caps(brand,70,h-47,35,paper,372)
      caps(series,930,h-47,35,paper,320,'right')
    } else if (item.format === 'proof') {
      rect(0,0,w,h,gold)
      rect(16,16,968,h-32,paper)
      const right = 858, edge = h*.469
      photo(32,32,right-32,edge-32)
      const tones=palette.slice(0,4).flatMap(tone=>[tone,tone,tone])
      const chip=(h-64)/tones.length
      for (const [j,tone] of tones.entries()) {
        rect(872,32+j*chip,96,chip+1,paper)
        c.globalAlpha=[1,.72,.44][j%3]
        rect(872,32+j*chip,96,chip+1,tone)
        c.globalAlpha=1
      }
      rotate(931,h-52,-Math.PI/2,() => caps(options.inkLabel,0,0,37,ink,chip*2.7))
      caps(item.material,43,edge+56,44,ink,357)
      caps(series,852,edge+56,44,ink,375,'right')
      rule(44,edge+81,850,edge+81,ink,3)
      const split=edition.indexOf(' ')
      const top=split<0?edition:edition.slice(0,split)
      const bottom=split<0?'':edition.slice(split+1)
      type(top,36,edge+311,267,blue,serif,510,660,'left',false,-.057)
      type(bottom,37,edge+507,216,blue,serif,460,812,'left',true,-.053)
      seal(714,edge+225,112,accent,.19,false,no)
      rule(44,h-155,850,h-155,ink,3)
      caps(item.artist,45,h-72,69,ink,651)
      mark(726,h-131,120,ink)
    } else if (item.format === 'landscape') {
      photo(0,0,w,h)
      const y=h-100
      rect(449,y,548,96,blue)
      caps(name,471,y+74,67,paper,358)
      rect(887,y,110,96,accent)
      mark(901,y+25,83,paper)
    } else if (item.format === 'portrait') {
      photo(0,0,w,h-185)
      rect(0,h-185,w,185,accent)
      caps(name,27,h-42,143,paper,738)
      rect(790,h-159,183,133,paper)
      caps(no,879,h-51,114,blue,142,'center')
      frame(17,17,966,h-222,ink,4)
    } else if (item.format === 'label') {
      rect(0,0,w,h,blue)
      rect(13,13,974,h-26,paper)
      for (const n of [24,36,47]) frame(n,n,w-n*2,h-n*2,accent,4)
      photo(60,60,880,h-120)
      rotate(67,h-273,-.062,() => {
        rect(0,0,463,170,blue)
        mark(22,49,133,paper)
        caps(airmail,155,122,107,paper,289)
      })
      seal(765,h-189,117,accent,-.31,true)
    } else if (item.format === 'ticket') {
      rect(0,0,w,h,paper)
      frame(20,20,960,h-40,ink,7)
      photo(38,38,924,h-76)
      rect(38,38,301,h-76,blue)
      mark(82,102,212,paper)
      caps(brand,61,h-90,83,paper,254)
      seal(785,h*.51,154,accent,-.28,false,no)
    } else {
      photo(0,0,w,h)
    }
    finish()
  }

  const px = 3 * Math.round(clamp(options.postcardWidth,750,3000)/3)
  function front(canvas,item,art,i) {
    const {rect,frame,mark,type,caps,photo,seal,bands,finish} = inkOn(canvas,px,1500,1000,art,item)
    const ratio = art.naturalWidth / art.naturalHeight
    rect(0,0,1500,1000,paper)
    if (ratio > 1.1) {
      const height=Math.min(875,1400/ratio), width=height*ratio
      const x=(1500-width)/2, y=(935-height)/2
      photo(x,y,width,height)
      caps(item.title,x,959,39,ink,840)
      caps(item.artist,1500-x,959,39,ink,450,'right')
    } else {
      rect(0,0,810,1000,blue)
      const height=Math.min(878,720/ratio), width=height*ratio
      const x=405-width/2, y=500-height/2
      frame(x-7,y-7,width+14,height+14,paper,14)
      photo(x,y,width,height)
      mark(872,66,142,ink)
      caps(brand,1426,137,57,ink,374,'right')
      const title=item.caption.split(/[\s\n]+/)
      const size=Math.min(174,430/title.length)
      title.forEach((s,j)=>type(s,863,533+(j-(title.length-1)/2)*size*.9,
        size,ink,serif,450,582,'left',j>0,-.049))
      seal(1326,728,94,accent,.23)
      caps(item.artist,873,863,49,ink,545)
      caps(series+'    /    '+serial(i),873,922,42,ink,548)
      bands(810,966,690,34)
    }
    finish()
  }
  function reverse(canvas,item,art,to,message) {
    const {c,rect,rule,type,caps,photo,seal,bands,finish} = inkOn(canvas,px,1500,1000,art,item)
    rect(0,0,1500,1000,paper)
    bands(0,0,1500,24)
    bands(0,976,1500,24)
    rule(860,140,860,894,ink,2)
    type(postcard,76,151,82,blue,serif,510,656,'left',true,-.05)
    rect(1222,81,192,232,blue)
    photo(1233,92,170,210)
    seal(1153,276,88,accent,-.28,true)
    caps(options.toLabel,923,443,42,ink,340)
    for (let j=0;j<3;j++) rule(924,567+j*108,1413,567+j*108,ink,1.8)
    function linesFor(value,size,limit) {
      c.font='500 '+size+'px "'+hand+'"'
      c.letterSpacing='0px'
      const lines=[]
      for (const paragraph of value.split(/\r?\n/)) {
        let line=''
        for (const word of paragraph.split(/\s+/)) {
          const next=line?line+' '+word:word
          if (c.measureText(next).width <= limit) { line=next; continue }
          if (line) lines.push(line)
          line=''
          for (const ch of word) {
            if (c.measureText(line+ch).width > limit) { lines.push(line); line='' }
            line+=ch
          }
        }
        lines.push(line)
      }
      return lines
    }
    let nameSize=66, nameLines=linesFor(to,nameSize,473)
    while (nameLines.length>3 && nameSize>8) {
      nameSize-=2
      nameLines=linesFor(to,nameSize,473)
    }
    nameLines.forEach((name,j)=>type(name,927,551+108*j,nameSize,blue,hand,500,473))
    let size=66, lines=linesFor(message,size,707)
    while (size>10 && lines.length*size*1.12>653) { size-=2; lines=linesFor(message,size,707) }
    size=Math.min(size,653/(1.12*lines.length))
    lines.forEach((line,j)=>type(line,76,214+size+j*size*1.12,size,ink,hand,500,717))
    caps(item.title,76,923,32,ink,757)
    caps(brand+'   /   '+edition,924,923,32,ink,503)
    finish()
  }
  return { texture, sheet, front, reverse }
}
export function mount(root, options) {
  const doc = root.ownerDocument, win = doc.defaultView
  const stop = new win.AbortController()
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: stop.signal })
  const { spread } = options
  const pieces = spread.prints.filter(item => item.image?.trim())
  if (!pieces.length) return () => stop.abort()
  const at = i => (i + pieces.length) % pieces.length
  const make = (parent, tag, cls, text) => {
    const node = doc.createElement(tag)
    node.className = 'l16-' + cls
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const action = (parent, cls, label, fn) => {
    const button = make(parent,'button',cls,label)
    button.type = 'button'
    if (fn) listen(button,'click',fn)
    return button
  }
  const paths = {
    previous:'M21 12H3m8 8-8-8 8-8',
    next:'M3 12h18m-8 8 8-8-8-8',
    close:'M4 4 20 20M20 4 4 20',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    menu:'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z',
    plane
  }
  function symbol(parent,id) {
    const svg = doc.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox',id === 'plane'?'0 0 66 40':'0 0 24 24')
    svg.setAttribute('aria-hidden','true')
    svg.setAttribute('class','l16-icon l16-icon-' + id)
    const p = doc.createElementNS(svg.namespaceURI,'path')
    p.setAttribute('d',paths[id])
    if (id === 'plane' || id === 'menu') {
      p.setAttribute('fill','currentColor')
      p.setAttribute('fill-rule','evenodd')
    } else {
      p.setAttribute('fill','none')
      p.setAttribute('stroke','currentColor')
      p.setAttribute('stroke-width','2')
    }
    svg.append(p)
    parent.append(svg)
    return svg
  }
  function iconButton(parent,id,label,fn) {
    const button = action(parent,id,null,fn)
    button.setAttribute('aria-label',label)
    button.title=label
    symbol(button,id)
    return button
  }
  const firm = press(doc,options)
  const host = doc.createElement('section')
  host.className = 'xt-l16'
  host.tabIndex = -1
  host.setAttribute('aria-label',options.brand)
  const styles = {
    ink:spread.ink, paper:spread.paper, desk:spread.background, blue:options.blue,
    red:options.accent, font:options.font, serif:options.displayFont,
    compact:options.compactFont, grain:firm.texture
  }
  for (const [k,v] of Object.entries(styles)) host.style.setProperty('--l16-'+k,v)
  root.append(host)

  let view='table', raised=-1, menuOpen=false, reverse=false, prepared=false
  let chosen=clamp(Math.round(options.startPrint),0,pieces.length-1)
  const nav = make(host,'nav','bar')
  nav.setAttribute('aria-label',options.navigationLabel)
  const brand = action(nav,'brand',null,() => table(view==='table' && raised<0 && !menuOpen))
  brand.setAttribute('aria-label',options.brand+', '+options.tableLabel)
  symbol(brand,'plane')
  make(brand,'span','word',options.brand)
  const series = make(brand,'span','series')
  make(series,'span','edition',options.edition)
  make(series,'span','issue',options.series)
  const flight = make(nav,'div','flight')
  flight.setAttribute('aria-hidden','true')
  const letter = make(flight,'span','letter')
  symbol(letter,'plane')
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)')
  let movement
  const fly=()=>{
    if (reduced.matches || flight.hidden || !letter.animate || !letter.offsetWidth) return
    movement?.cancel()
    movement=letter.animate([
      {transform:'translate(-50%,-44%)'},
      {transform:'translate(350%,-148%) rotate(-12deg)',opacity:1,offset:.34},
      {transform:'translate(350%,-148%)',opacity:0,offset:.35},
      {transform:'translate(-640%,28%)',opacity:0,offset:.36},
      {transform:'translate(-640%,28%) rotate(9deg)',opacity:1,offset:.37},
      {transform:'translate(-50%,-44%)'}
    ],{duration:780,easing:'cubic-bezier(.44,.02,.28,1)'})
  }
  listen(reduced,'change',() => movement?.cancel())
  const navItem = (name,number,label,fn) => {
    const button=action(nav,name,null,fn)
    make(button,'small','nav-number',number).setAttribute('aria-hidden','true')
    const text=make(button,'span','nav-text',label)
    return {button,text}
  }
  const catalog=navItem('catalog',serial(0),options.indexLabel,() => {
    if (view === 'index') table(false)
    else route('index')
  })
  const studio=navItem('compose',serial(1),options.writeLabel,() => {
    if (view === 'write') table(false)
    else compose()
  })
  const menuToggle=iconButton(nav,'menu',options.menuLabel,() => toggleMenu(!menuOpen))
  menuToggle.setAttribute('aria-expanded','false')
  symbol(menuToggle,'close')

  const pages=make(host,'div','pages')
  const desk=make(pages,'section','desk')
  const pile=make(desk,'div','spread')
  const disposeSpread=mountSpread(pile,{ ...spread, prints:pieces })
  const sheets=[...pile.querySelectorAll('.ps-print')]
  const sources=sheets.map(node => node.querySelector('.ps-image'))
  const details=make(desk,'aside','details')
  details.hidden=true
  const infoBar=make(details,'div','info-bar')
  const material=make(infoBar,'span','material')
  iconButton(infoBar,'close',options.closeLabel,() => dismiss(true))
  const reading=make(details,'div','reading')
  reading.setAttribute('aria-live','polite')
  const title=make(reading,'h2','title')
  const artist=make(reading,'p','artist')
  const observation=make(reading,'p','description')
  function pager(parent,step) {
    const belt=make(parent,'div','pager')
    if (pieces.length>1) iconButton(belt,'previous',options.previousLabel,() => step(-1))
    const count=make(belt,'span','count')
    if (pieces.length>1) iconButton(belt,'next',options.nextLabel,() => step(1))
    return count
  }
  const detailsBottom=make(details,'div','details-bottom')
  const detailCount=pager(detailsBottom,step=>lift(at(raised+step),false))
  action(detailsBottom,'write-print',options.writeLabel,compose)

  const index=make(pages,'section','index')
  index.setAttribute('aria-label',options.indexLabel)
  index.hidden=true
  const previews=pieces.map((item,i) => {
    const card=action(index,'index-card',null,() => lift(i,true))
    const thumbnail=make(card,'span','thumbnail')
    const preview=make(thumbnail,'canvas','sample')
    preview.setAttribute('aria-hidden','true')
    const text=make(card,'span','entry')
    make(text,'span','material',serial(i)+'   /   '+item.material)
    make(text,'span','name',item.caption.replaceAll('\n',' '))
    make(text,'span','byline',item.artist)
    return preview
  })

  const write=make(pages,'section','write')
  write.setAttribute('aria-label',options.writeLabel)
  write.hidden=true
  const preview=make(write,'div','preview')
  const flip=action(preview,'flip',null,() => turn(!reverse))
  flip.setAttribute('aria-label',options.flipLabel)
  const front=make(flip,'canvas','front')
  const back=make(flip,'canvas','back')
  const rail=make(preview,'div','proof-rail')
  const proofCount=pager(rail,step => { chosen=at(chosen+step); drawCard() })
  const turnButton=action(rail,'turn',options.flipLabel,() => turn(!reverse))
  const form=make(write,'form','form')
  const formTop=make(form,'div','info-bar')
  const pieceName=make(formTop,'span','material')
  pieceName.setAttribute('aria-live','polite')
  iconButton(formTop,'close',options.closeLabel,() => table(false,true))
  const fields=make(form,'div','fields')
  make(fields,'h2','title',options.writeLabel)
  function field(tag,label,placeholder,limit) {
    const row=make(fields,'label','field')
    const caption=make(row,'span','field-name',label)
    const node=make(row,tag,'input')
    node.maxLength=limit
    node.placeholder=placeholder
    node.autocomplete='off'
    node.spellcheck=false
    listen(node,'focus',() => turn(true))
    listen(node,'input',() => {
      if (node.value.length>=limit*.8) caption.dataset.count=node.value.length+' / '+limit
      else delete caption.dataset.count
      turn(true)
      drawNote()
    })
    return node
  }
  const recipient=field('input',options.toLabel,options.toPlaceholder,options.recipientLimit)
  const message=field('textarea',options.messageLabel,options.messagePlaceholder,options.messageLimit)
  recipient.enterKeyHint='next'
  listen(recipient,'keydown',event => {
    if (event.key!=='Enter' || event.isComposing) return
    event.preventDefault()
    message.focus()
  })
  const save=make(form,'button','save')
  save.type='submit'
  make(save,'span','save-text',options.saveLabel)
  make(save,'span','filetype',options.fileType)
  save.disabled=true
  const error=make(form,'p','error')
  error.setAttribute('role','alert')
  error.hidden=true
  listen(form,'submit',download)

  const overlay=make(host,'div','overlay')
  overlay.hidden=true
  const shade=action(overlay,'shade',null,()=> toggleMenu(false,true))
  shade.tabIndex=-1
  shade.setAttribute('aria-label',options.closeLabel)
  const notes=make(overlay,'aside','notes')
  const links=make(notes,'div','links')
  action(links,'home-link',options.tableLabel,() => table(false))
  action(links,'index-link',options.indexLabel,() => route('index'))
  action(links,'write-link',options.writeLabel,compose)
  const colophon=make(notes,'div','colophon')
  make(colophon,'h2','title',options.aboutLabel)
  make(colophon,'p','description',options.introduction)
  make(colophon,'p','description',options.collectionCredit)
  make(colophon,'p','description',options.instructions)
  const restore=action(notes,'restore',options.resetLabel,() => table(true))
  symbol(restore,'reset')

  function toggleMenu(open,focus=false) {
    const wasOpen=menuOpen
    menuOpen=open
    overlay.hidden=!open
    pages.inert=open
    menuToggle.setAttribute('aria-expanded',String(open))
    if (open) links.firstElementChild.focus({ preventScroll:true })
    else if (wasOpen && focus) menuToggle.focus({ preventScroll:true })
  }
  function route(next) {
    const focused=doc.activeElement
    toggleMenu(false)
    view=next
    desk.hidden=view!=='table'
    index.hidden=view!=='index'
    write.hidden=view!=='write'
    catalog.text.textContent=view==='index'?options.tableLabel:options.indexLabel
    studio.text.textContent=view==='write'?options.tableLabel:options.writeLabel
    if (view==='index') index.scrollTop=0
    if (view==='write') { write.scrollTop=0; message.scrollTop=0 }
    if (pages.contains(focused) || overlay.contains(focused)) {
      if (view==='write') flip.focus({preventScroll:true})
      else if (view==='index') index.firstElementChild.focus({preventScroll:true})
      else brand.focus({preventScroll:true})
    }
  }
  function table(reset,keepDetail=false) {
    route('table')
    if (reset) {
      sheets[0]?.dispatchEvent(new win.KeyboardEvent('keydown',{key:'Home'}))
      sync()
      fly()
    } else if (raised>=0) {
      if (!keepDetail) dismiss(false)
      else if (raised!==chosen) lift(chosen,false)
    }
  }
  function lift(i,focus) {
    if (view!=='table') route('table')
    if (raised!==i) sheets[i]?.click()
    sync()
    if (focus) sheets[i]?.focus({ preventScroll:true })
  }
  function dismiss(focus) {
    const button=sheets[raised]
    if (button) button.click()
    sync()
    if (focus) button?.focus({ preventScroll:true })
  }
  function sync() {
    const i=sheets.findIndex(button=>button.getAttribute('aria-pressed')==='true')
    if (raised===i) return
    raised=i
    desk.classList.toggle('l16-lifted',i>=0)
    details.hidden=i<0
    for (const [n,button] of sheets.entries()) button.tabIndex=i<0 || i===n?0:-1
    if (i<0) return
    chosen=i
    const item=pieces[i]
    material.textContent=item.material
    title.textContent=item.title
    artist.textContent=item.artist
    observation.textContent=item.observation
    detailCount.textContent=serial(i)+' / '+serial(pieces.length-1)
    details.scrollTop=0
    fly()
    options.onInspect?.(item,i)
  }
  const selection=new win.MutationObserver(sync)
  for (const button of sheets) selection.observe(button,{ attributes:true,attributeFilter:['aria-pressed'] })
  listen(host,'keydown',event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key==='Escape') {
      if (menuOpen) toggleMenu(false,true)
      else if (view!=='table') table(false,true)
      else if (raised>=0) dismiss(true)
      else return
      event.preventDefault()
    }
  })

  function compose() {
    route('write')
    turn(false)
    drawCard()
  }
  function turn(showBack) {
    reverse=showBack
    flip.setAttribute('aria-pressed',String(reverse))
    turnButton.setAttribute('aria-pressed',String(reverse))
  }
  function drawNote() {
    if (prepared) firm.reverse(back,pieces[chosen],sources[chosen],recipient.value,message.value)
  }
  function drawCard() {
    const item=pieces[chosen]
    pieceName.textContent=item.caption.replaceAll('\n',' ')
    proofCount.textContent=serial(chosen)+' / '+serial(pieces.length-1)
    front.setAttribute('aria-label',item.alt)
    back.setAttribute('aria-label',options.messageLabel)
    if (!prepared) return
    firm.front(front,item,sources[chosen],chosen)
    drawNote()
  }

  let linkURL
  function revoke() {
    if (linkURL) win.URL.revokeObjectURL(linkURL)
    linkURL=null
  }
  function download(event) {
    event.preventDefault()
    if (!prepared || save.hasAttribute('aria-busy')) return
    error.hidden=true
    const item=pieces[chosen]
    const combined=doc.createElement('canvas')
    combined.width=front.width
    combined.height=front.height*2
    const c=combined.getContext('2d')
    c.drawImage(front,0,0)
    c.drawImage(back,0,front.height)
    const filename=(options.brand+' '+item.caption).toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,'-')+'.png'
    // Keep focus on the button while the browser encodes the two sides.
    save.setAttribute('aria-busy','true')
    const fail=()=>{
      error.hidden=false
      error.textContent=options.saveError
      save.removeAttribute('aria-busy')
    }
    try {
      combined.toBlob(blob => {
        if (stop.signal.aborted) return
        if (!blob) return fail()
        revoke()
        linkURL=win.URL.createObjectURL(blob)
        const link=doc.createElement('a')
        link.href=linkURL
        link.download=filename
        host.append(link)
        link.click()
        link.remove()
        save.removeAttribute('aria-busy')
        fly()
        options.onSave?.(item,blob)
      },'image/png')
    } catch { fail() }
  }

  const families=[
    ['600',options.font],['850',options.font],['700',options.compactFont],
    ['450',options.displayFont],['italic 450',options.displayFont],['500',spread.font]
  ]
  const fonts=Promise.all(families.map(([weight,face]) =>
    doc.fonts?.load(weight+' 32px "'+face+'"').catch(()=>undefined)))
  const render=sources.map(async (image,i) => {
    await Promise.all([fonts,image.decode()])
    if (stop.signal.aborted) return
    const paper=sheets[i].querySelector('.ps-paper')
    const canvas=make(paper,'canvas','cover')
    canvas.setAttribute('aria-hidden','true')
    firm.sheet(canvas,pieces[i],image,i)
    image.hidden=true
    const thumb=previews[i]
    thumb.width=328
    const w=thumb.width, h=thumb.height=Math.round(w / clamp(pieces[i].ratio,.3,3))
    const context=thumb.getContext('2d')
    const p=pieces[i].kind==='stamp'?w*.05:0
    context.fillStyle=spread.paper
    context.fillRect(0,0,w,h)
    context.drawImage(canvas,p,p,w-2*p,h-2*p)
    if (p) {
      context.globalCompositeOperation='destination-out'
      const cut=(x,y)=>{
        context.beginPath()
        context.arc(x,y,w*.01,0,2*Math.PI)
        context.fill()
      }
      for (let x=7;x<w;x+=14) { cut(x,0); cut(x,h) }
      for (let y=7;y<h;y+=14) { cut(0,y); cut(w,y) }
    }
  })
  Promise.all(render).then(() => {
    if (stop.signal.aborted) return
    prepared=true
    save.disabled=false
    if (view==='write') drawCard()
  }).catch(() => {
    if (stop.signal.aborted) return
    error.hidden=false
    error.textContent=options.saveError
  })
  return () => {
    stop.abort()
    selection.disconnect()
    movement?.cancel()
    disposeSpread()
    revoke()
    host.remove()
  }
}
