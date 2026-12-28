// Only decoded pixels from the same CDP crop enter this test. Never serialize them.
const linear = Array.from({length:256}, (_,i) => {
  const c=i/255
  return c<=.04045 ? c/12.92 : ((c+.055)/1.055)**2.4
})
const light=(r,g,b)=>.2126*linear[r]+.7152*linear[g]+.0722*linear[b]

// White minus black measures painted coverage, independently of the photo.
// Transparent reveals the actual backdrop. Exclude soft edges and reject motion.
export function inkSignal(frames) {
  const {w,h,ch}=frames[0]||{}
  if(frames.length!==4 || ![3,4].includes(ch) || !Number.isInteger(w) || !Number.isInteger(h) ||
     w<24 || h<12 || w*h>65536 || frames.some(f=>f.w!==w || f.h!==h || f.ch!==ch || f.data?.length!==w*h*ch))
    return {status:'unsupported'}
  const [ink,base,black,white]=frames.map(f=>f.data)
  const total=new Uint16Array(w), low=new Uint16Array(w)
  let errors=0, cores=0
  const full=(i,d)=>Math.min(255,Math.max(0,Math.round((ink[i]-black[i])*255/d)))
  pixels:for(let i=0,x=0;i<ink.length;i+=ch,x=(x+1)%w) {
    if(ch===4 && (ink[i+3]&base[i+3]&black[i+3]&white[i+3])!==255) return {status:'unsupported'}
    let d=255
    for(let k=i;k<i+3;k++) {
      const a=white[k]-black[k]
      d=Math.min(d,a)
      // Rasterizers may increase coverage of dark strokes on light paper.
      // At soft edges only the ordering of the paints is reliable.
      if(a< -3 || base[k]<black[k]-4 || base[k]>white[k]+4 ||
         ink[k]<black[k]-12 || ink[k]>white[k]+12 ||
         (a<12 && Math.abs(ink[k]-base[k])>12)) {
        if(++errors>Math.max(5,w*h*.003)) return {status:'unstable'}
        continue pixels
      }
    }
    if(d<232) continue
    cores++
    total[x]++
    const a=light(full(i,white[i]-black[i]),full(i+1,white[i+1]-black[i+1]),full(i+2,white[i+2]-black[i+2]))
    const b=light(base[i],base[i+1],base[i+2])
    if(Math.max(a,b)+.05<1.6*(Math.min(a,b)+.05)) low[x]++
  }
  if(cores<Math.max(18,w*h*.008) || cores>w*h*.55) return {status:'unsupported'}
  // Demand a sustained loss across the run, never just one fleck or hairline.
  const span=Math.min(w,Math.max(32,Math.round(1.95*h)))
  for(let left=0;;left=Math.min(w-span,left+Math.ceil(span/5))) {
    let n=0, faint=0, columns=0, ends=0
    for(let x=left;x<left+span;x++) {
      n+=total[x]
      faint+=low[x]
      if(low[x] && low[x]>=total[x]*.7) {
        columns++
        if(x<left+span*.35) ends|=1
        if(x>=left+span*.65) ends|=2
      }
    }
    if(n>=Math.max(18,span*h*.015) && faint>=n*.8 && columns>=span*.21 && ends===3)
      return {status:'faint',x:Math.round(left+span/2)}
    if(left===w-span) break
  }
  return {status:'clear'}
}

// Serialized in the caller's isolated world. No project string crosses CDP.
function prepareInk({key,point}) {
  const registry=CSS.highlights, doc=document, sx=scrollX, sy=scrollY
  if(!registry || registry.size || !globalThis.Highlight || !doc.adoptedStyleSheets ||
     doc.fonts.status!=='loaded' || !getSelection()?.isCollapsed || devicePixelRatio!==1 ||
     visualViewport.scale!==1 || !Number.isInteger(sy) || sx!==0 || !doc.body) return
  const rect=e=>e.getBoundingClientRect()
  const hits=(r,b)=>r.right>b.left && r.left<b.right && r.bottom>b.top && r.top<b.bottom
  const protectedBoxes=()=>doc.querySelectorAll('iframe,frame,embed,object,video,input,textarea,select,[contenteditable],[role=textbox]')
  const walls=protectedBoxes()
  if(walls.length>180) return
  const pictures=[...doc.querySelectorAll('img,canvas')].slice(0,240)
    .filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true}) && (!e.matches('img') || e.naturalWidth))
    .map(e=>[e,rect(e)])
  const safe=(line,el,boxes=walls)=>{
    if(boxes.length>180) return false
    for(const box of boxes) if(hits(line,rect(box))) return false
    if(doc.getAnimations().some(a=>{
      if(a.playState!=='running' && !a.pending) return false
      const target=a.effect?.target
      return !target?.getBoundingClientRect || target.contains(el) || hits(line,rect(target))
    })) return false
    const top=doc.elementFromPoint(line.left+line.width/2,line.top+line.height/2)
    return top && (el.contains(top) || top.contains(el))
  }
  const eligible=(el,line)=>{
    let plate, art=false
    for(let p=el;p;p=p.parentElement) {
      const s=getComputedStyle(p)
      if(+s.opacity!==1 || s.filter!=='none' || s.mixBlendMode!=='normal' || s.maskImage!=='none' ||
         s.clip!=='auto' || s.clipPath!=='none' || s.backgroundClip.includes('text') || s.visibility!=='visible') return false
      if(p===el && (s.writingMode!=='horizontal-tb' || s.textShadow!=='none' || parseFloat(s.webkitTextStrokeWidth)>0 ||
         s.textOverflow==='ellipsis' || parseFloat(s.fontSize)<13)) return false
      if(!plate) {
        art ||= s.backgroundImage!=='none'
        if(!art) for(const side of ['::before','::after']) {
          const f=getComputedStyle(p,side)
          if(f.content==='""' && f.backgroundImage!=='none') art=true
        }
        if(s.backgroundColor.startsWith('rgb(')) plate=p
      }
    }
    return art || pictures.some(([img,r])=>(!plate || plate.contains(img)) && hits(line,r))
  }
  const candidates=doc.querySelectorAll('h1,h2,h3,h4,[role=heading],button,a[href],p,figcaption,small,strong,em,span,div')
  let chosen, budget=600
  for(const el of candidates) {
    if(--budget<0) break
    const b=rect(el)
    if(b.bottom<=0 || b.top>=innerHeight || b.width<24 || b.height<12 || !el.checkVisibility({contentVisibilityAuto:true}) ||
       el.closest('svg,[aria-hidden=true],[hidden],[inert],form,[aria-busy=true],:disabled,[aria-disabled=true],[contenteditable],pre,code')) continue
    const rank=el.closest('h1,h2,h3,h4,[role=heading]')?3:el.closest('a,button')?2:1
    if(chosen && chosen.rank>=rank) continue
    for(const n of el.childNodes) {
      if(--budget<0) break
      if(n.nodeType!==3 || !/[\p{L}\p{N}]{3}/u.test(n.data.slice(0,240))) continue
      const range=doc.createRange()
      range.setStart(n,0)
      range.setEnd(n,Math.min(n.length,240))
      const lines=range.getClientRects()
      for(let j=0;j<Math.min(lines.length,8);j++) {
        const r=lines[j]
        if(r.width<Math.max(24,1.45*r.height) || r.height<12 || r.height>180 ||
           r.left<0 || r.right>innerWidth || r.top<0 || r.bottom>innerHeight ||
           point && (point[0]<r.left || point[0]>=r.right || point[1]<r.top || point[1]>=r.bottom)) continue
        if(!eligible(el,r) || !safe(r,el)) continue
        chosen={range,j,r,rank,el}
        break
      }
      if(chosen?.el===el) break
    }
    if(chosen?.rank===3) break
  }
  if(!chosen) return
  const {range,j,r,el}=chosen, top=Math.floor(r.top), height=Math.ceil(r.bottom)-top
  const width=Math.min(768,Math.floor(65536/height),Math.ceil(r.right)-Math.floor(r.left))
  const x=Math.max(Math.floor(r.left),Math.min(Math.ceil(r.right)-width,Math.floor((point?.[0]??r.left+r.width/2)-width/2)))
  const sheet=new CSSStyleSheet(), mark=new Highlight(range)
  const valid=()=>{
    const b=range.getClientRects()[j]
    return b && el.isConnected && sx===scrollX && sy===scrollY && doc.fonts.status==='loaded' && getSelection()?.isCollapsed &&
      ['left','right','top','bottom'].every(k=>Math.abs(b[k]-r[k])<.1) && safe(r,el,protectedBoxes())
  }
  const clean=()=>{
    if(registry.get(key)===mark) registry.delete(key)
    const index=doc.adoptedStyleSheets.indexOf(sheet)
    if(index>=0) doc.adoptedStyleSheets.splice(index,1)
    clearTimeout(timer)
    delete globalThis[key]
  }
  // This guard cleans up an abandoned probe. Four live captures can take
  // longer than one guard period on a busy machine. Renew it only when
  // another valid paint phase arrives. A stalled capture still expires.
  let timer=setTimeout(clean,2200)
  globalThis[key]=phase=>{
    if(phase==='done') { clean(); return true }
    if(!valid()) return false
    if(phase!==0 && (registry.size!==1 || registry.get(key)!==mark || !doc.adoptedStyleSheets.includes(sheet))) return false
    if(phase==='verify') return true
    clearTimeout(timer)
    timer=setTimeout(clean,2200)
    const color=['transparent','black','white'][phase]
    sheet.replaceSync('::highlight('+key+'){color:'+color+';-webkit-text-fill-color:'+color+';background-color:transparent;text-shadow:none}')
    if(phase===0) {
      if(registry.size) return false
      doc.adoptedStyleSheets.push(sheet)
      registry.set(key,mark)
    }
    return registry.get(key)===mark
  }
  return {clip:{x,y:sy+top,width,height,scale:1},scroll:sy}
}

function paintInk({key,phase}) {
  return globalThis[key]?.(phase)??false
}

// Inject decodePng from scripts/lib/motion-stage.mjs. Never use a page's main world.
export async function probeInk({call,run,decodePng},{enabled=false,point,task,motion}={}) {
  if(!enabled || task || motion || (point && (!Array.isArray(point) || point.length!==2 || !point.every(Number.isFinite)))) return {status:'skipped'}
  const key='wbInk'+crypto.randomUUID().replaceAll('-','')
  const set=phase=>run(paintInk,{key,phase})
  const parts=[]
  let plan
  try {
    plan=await run(prepareInk,{key,point})
    if(!plan) return {status:'skipped'}
    const {clip}=plan
    for(const phase of [-1,0,1,2]) {
      if(phase!==-1 && !await set(phase)) return {status:'unstable'}
      const {data}=await call('Page.captureScreenshot',{format:'png',clip,captureBeyondViewport:false,fromSurface:true})
      const bytes=Buffer.from(data,'base64')
      if(bytes.length>320000 || bytes.readUInt32BE(16)!==clip.width || bytes.readUInt32BE(20)!==clip.height) return {status:'unsupported'}
      parts.push(bytes)
    }
    if(!await set('verify')) return {status:'unstable'}
  } catch { return {status:'unavailable'} }
  finally {
    if(plan) await set('done').catch(()=>set('done').catch(()=>false))
  }
  try {
    const result=inkSignal(parts.map(bytes=>decodePng(bytes)))
    if(result.status!=='faint') return result
    const {clip,scroll}=plan
    return {status:'faint',scroll,left:clip.x,right:clip.x+clip.width,x:clip.x+result.x,y:clip.y-scroll+Math.round(clip.height/2)}
  } catch { return {status:'unavailable'} }
}

// Only a confirmed weak stretch supersedes overlapping JPEG review hints.
// Call once for the selected frame before adding its normalized ink to frames.
export function noteInk(view,result,{opening=false,ink}={}) {
  if(result?.status!=='faint' || view.counts['image-ink']) return ink
  const {x,y,scroll,left=x,right=x}=result
  // The strip can sample the opposite end of the same line. Retain
  // unrelated text on the same baseline outside the measured crop.
  const covers=(l,t,w,h)=>y>=t && y<t+h && (x>=l&&x<l+w || l+w/2>=left&&l+w/2<right)
  view.counts['image-ink']=1
  view.findings.push({level:'review',code:'image-ink',where:'scroll '+scroll+'px, near '+x+', '+y+'px',
    what:'Several letters nearly match the image behind them. Check the crop and text color at this width.'})
  if(opening && view.swatches) view.swatches=view.swatches.map(s=>({...s,lines:s.lines.filter(r=>!covers(...r))})).filter(s=>s.lines.length)
  return ink?.filter(([l,t,w,h])=>!covers(l*view.width,t*view.height,w*view.width,h*view.height))
}

// Only used for a still opening in a disposable local browser tab.
// The ordinary screenshot is already saved. No diagnostic crops reach disk.
export async function inspectInk(call,run,view,ink) {
  const {decodePng}=await import('../../scripts/lib/motion-stage.mjs')
  const result=await probeInk({call,run,decodePng},{enabled:true})
  return noteInk(view,result,{opening:true,ink})
}
