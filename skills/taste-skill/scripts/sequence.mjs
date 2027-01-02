#!/usr/bin/env node
/*
  Follow a trusted local site in motion and with reduced motion, then compare the results.
    node <skill>/scripts/sequence.mjs http://127.0.0.1:3000/ [other local pages]
    [--selectors chapters.json] [--mode both|motion|quiet] [--sizes 1440x900,390x844]
    [--pace 780] [--wait 620] [--tempo] [--focused] [--advisory] [--software] [--json]
  Browser measurements flag things to look at. View the actual page before deciding.
*/
import './lib/help.mjs'
import {watchPage} from './lib/watch-page.mjs'
import {workspaceRoot} from './lib/workspace-check.mjs'
// Companion to the workbook and depth checks. Observe a trusted local page in
// motion, then visit the same chapters in a new reduced-motion context.
import {parseArgs} from 'node:util'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'

// The browser driver serializes this whole function into its own browsing
// context. No imports, staged screenshots, application internals, or writes.
export async function watchVisit({selectors,pace=780,wait=620,strict=true,focused=false}={}){
 const problems=new Set(),notes=new Set()
 const note=s=>notes.add(s),bad=s=>problems.add(s),expect=strict?bad:note
 const delay=ms=>new Promise(r=>setTimeout(r,ms))
 const trim=t=>String(t||'').trim().replace(/\s+/gu,' ').slice(0,125)
 const round=Math.round,bound=(v,a,b)=>Math.max(a,Math.min(v,b))
 const rect=n=>{
   const box=n.getBoundingClientRect()
   if(!focused||box.width||box.height||getComputedStyle(n).display!=='contents')return box
   // A range also includes rows outside a nested scrolling viewport.
   const boxes=Array.from(n.children,rect).filter(b=>b.width&&b.height)
   if(!boxes.length)return box
   const min=key=>Math.min(...boxes.map(b=>b[key])),max=key=>Math.max(...boxes.map(b=>b[key]))
   const left=min('left'),top=min('top')
   return new DOMRect(left,top,max('right')-left,max('bottom')-top)
 }
 const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
 const docH=()=>Math.max(1,document.documentElement.scrollHeight)
 const gap=()=>Math.max(0,docH()-height)
 const family=s=>s.fontFamily.split(',')[0].trim().replace(/["']/g,'')
 const loadedH=docH()
 await Promise.race([document.fonts.ready,delay(2400)])
 await delay(wait)
 // A phone can still have the 4x initial layout viewport while the first
 // stylesheet is pending. Measure after the page has composed its own layout.
 await Promise.race([new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))),delay(900)])
 const width=innerWidth,height=innerHeight,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 scrollTo({top:0,behavior:'instant'})
 function display(node,box=rect(node),geometry=false){
   if(box.width<2||box.height<2)return false
   if(!geometry&&(box.bottom<=1||box.right<=1||box.top>=height-1||box.left>=width-1))return false
   let opacity=1
   for(let p=node;p&&p!==document;p=p.parentElement){
     const s=getComputedStyle(p)
     if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden'||p.hidden)return false
     opacity*=Number(s.opacity)
     if(opacity<.023)return false
     if(p!==node&&(s.overflowX!=='visible'||s.overflowY!=='visible')){
       const b=rect(p)
       if(s.overflowX!=='visible'&&(box.right<b.left+1||box.left>b.right-1))return false
       if(s.overflowY!=='visible'&&(box.bottom<b.top+1||box.top>b.bottom-1))return false
     }
   }
   return true
 }
 const targets=selectors?selectors.map(sel=>{
   const els=all(sel).filter(n=>display(n,rect(n),true))
   if(els.length!==1)bad('Expected one visible chapter for '+sel+'. Found '+els.length+'.')
   return els[0]
 }).filter(Boolean):all('[data-chapter]').filter(n=>!n.matches('header nav, footer, footer *, nav, nav *, [hidden],dialog *'))
 if(!targets.length&&!selectors)bad(focused?'Expected one visible main workspace. Use a main landmark or pass --selectors.':'Mark the sections with data-chapter or supply their selectors.')
 const sections=targets.map((node,i)=>({
    number:i+1,name:trim(node.getAttribute('data-chapter')||node.id||selectors?.[i])||String(i+1),
    parts:new Set(),texts:new Set(),samples:0,changes:0,headings:[],ui:{},layout:'',media:0,
    majorMedia:'',position:round(rect(node).y),height:round(rect(node).height)
 }))
 const bySection=new Map(targets.map((n,i)=>[n,sections[i]]))
 const sectionAt=node=>{for(let n=node;n;n=n.parentElement)if(bySection.has(n))return bySection.get(n)}
 const reason=n=>sectionAt(n)?.name||'Outside chapters'
 const countWords=txt=>String(txt).trim().split(/\s+/).length
 const ctx=document.createElement('canvas').getContext('2d')
 function textInfo(h){
   const b=rect(h),s=getComputedStyle(h)
   const lines=[]
   // A run of positioned glyphs on a bent baseline is one line. Require
   // adjoining letters and a gradual change of their angle. A stacked or
   // overlaid word must still be inspected as separate runs.
   const arcs=new Map()
   function curved(el){
     const root=el.parentElement
     if(!root||root===h||root.childElementCount<3||root.childElementCount>88)return null
     if(arcs.has(root))return arcs.get(root)
     arcs.set(root,null)
     const cells=Array.from(root.children)
     if(cells.some(l=>l.childElementCount||Array.from(l.textContent).length!==1))return null
     let prior,dir=0,turn=0
     for(const cell of cells){
       const s=getComputedStyle(cell)
       if(s.position!=='absolute'||s.transform==='none')return null
       const m=new DOMMatrixReadOnly(s.transform),box=rect(cell)
       const letter={x:(box.left+box.right)*.5,y:(box.top+box.bottom)*.5,angle:Math.atan2(m.b,m.a),em:parseFloat(s.fontSize)}
       if(prior){
         const dx=letter.x-prior.x,dy=letter.y-prior.y
         const slope=letter.angle-prior.angle
         if(!dir)dir=Math.sign(dx)
         if(dx*dir<1||Math.abs(slope)>.82||Math.hypot(dx,dy)>1.65*Math.max(prior.em,letter.em))return null
         turn+=Math.abs(slope)
       }
       prior=letter
     }
     if(turn<.12)return null
     const arc={root}
     arcs.set(root,arc)
     return arc
   }
   const words=document.createTreeWalker(h,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT)
   // Keep the baselines of real runs. A word can span several inline elements.
   // Preserve the boundary at a visible break, between blocks or at a whitespace
   // node. Do not copy the hidden transcript of an illustrated title.
   let word,fit=0,allWords='',lineGroup,force=false,boundary=false
   const runs=[]
   while((word=words.nextNode())){
      const br=word.nodeName==='BR'
      if(!br&&word.nodeType!==Node.TEXT_NODE)continue
      const el=br?word:word.parentElement
      if(el.closest('svg,canvas,script,style,[hidden],button[aria-hidden=true]'))continue
      const style=getComputedStyle(el)
      if(style.display==='none'||style.visibility!=='visible')continue
      let visuallyHidden=false,group=h
      for(let p=el;p&&p!==h;p=p.parentElement){
        const c=getComputedStyle(p)
        if(c.display==='none'||(rect(p).width<3&&c.overflow!=='visible')||c.opacity==='0'||c.clipPath==='inset(50%)'||c.clip!=='auto'&&c.position==='absolute'){
          visuallyHidden=true;break
        }
        if(group===h&&/^(block|flex|grid|list-item|table-cell|flow-root)$/.test(c.display))group=p
      }
      if(visuallyHidden)continue
      if(br){
        if(word.getClientRects().length){force=true;boundary=true}
        continue
      }
      const top=String(word.textContent).replace(/\s+/gu,' ')
      if(!top.trim()){if(top)boundary=true;continue}
      const ra=document.createRange();ra.selectNodeContents(word)
      const arc=curved(el)
      if(arc)group=arc.root
      let painted=false
      for(const row of ra.getClientRects()){
        if(row.width<1||row.height<3)continue
        painted=true
        const base=row.top+row.height*.7
        const same=arc?arc.row:lines.find(t=>!t.arc&&Math.abs(t.y-base)<.44*Math.max(row.height,t.size))
        if(same){same.start=Math.min(row.left,same.start);same.end=Math.max(row.right,same.end)}
        else {
          const box={y:base,start:row.left,end:row.right,size:row.height}
          if(arc){arc.row=box;box.arc=true}
          lines.push(box)
        }
      }
      if(!painted)continue
      const prefix=allWords&&(boundary||lineGroup!==group||top.startsWith(' '))?' ':''
      const t=prefix+(style.textTransform==='uppercase'?top.toUpperCase():style.textTransform==='lowercase'?top.toLowerCase():top).trim()
      boundary=top.endsWith(' ')
      lineGroup=group
      allWords+=t
      const font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      const space=parseFloat(style.letterSpacing)||0,wordSpace=parseFloat(style.wordSpacing)||0
      const last=runs.at(-1)
      if(last&&font===last.font&&space===last.space&&wordSpace===last.wordSpace)last.text+=t
      else runs.push({text:t,font,space,wordSpace})
   }
   for(const run of runs){
     ctx.font=run.font
     fit+=ctx.measureText(run.text).width+Math.max(0,Array.from(run.text).length-1)*run.space+run.wordSpace*(run.text.match(/ /g)||[]).length
   }
   const title=trim(allWords||h.getAttribute('aria-label')||h.innerText||h.querySelector('canvas')?.getAttribute('aria-label')||'')
   const info={title,lines:lines.length,px:round(parseFloat(s.fontSize)),family:family(s),weight:s.fontWeight,wide:round(b.width),fit:round(fit)}
   if(force)info.forced=true
   if(lines.some(v=>v.arc))info.curved=true
   if(!lines.length||info.curved||h.querySelector('canvas,svg'))info.art=true
   if(!title)return info
   const ref='“'+title.slice(0,55)+'”'
   if(lines.length>2)bad(ref+' occupies '+lines.length+' lines at '+width+'px.')
   if(lines.some(t=>t.start< -3||t.end>width+3))note(ref+' may be cropped. Inspect the crop and text motion.')
   if(!info.curved&&lines.length===2&&fit>1&&fit<b.width*.96)note(ref+' fits its box on one line. Remove an avoidable break.')
   if(info.forced)note(ref+' uses a fixed line break. Confirm both widths and the longer translation.')
   if(countWords(title)>=10)note(ref+' reads as a paragraph. Name the subject or the result in the heading.')
   if(/\?$|^(?:für wen|wer sind wir|für alle|so geht.s|warum wir|for whom|ready to|who it.s for|why us|how it works)\b/iu.test(title))note(ref+' is a question or generic lead. Check whether a concrete name says more.')
   return info
 }
 const families=new Set(),cuts=new Set(),controls=new Set(),seenHeadings=new Set()
 function chapter(node,info){
   const b=rect(node),tops=all('h1,h2',node).filter(el=>display(el,rect(el),true)&&!el.closest('nav,footer,dialog'))
   info.position=round(scrollY+b.top);info.height=round(b.height)
   for(const el of tops){
     if(seenHeadings.has(el))continue
     const item=textInfo(el)
     if(!item.title)continue
     seenHeadings.add(el);info.headings.push(item)
     if(item.family)families.add(item.family)
     cuts.add(item.weight)
   }
   const lead=tops[0],para=all('p,[data-purpose]',node).find(el=>display(el,rect(el),true)&&trim(el.innerText).length>=19)
   const x=el=>rect(el).left-b.left,y=el=>rect(el).top-b.top
   const side=el=>['L','C','R'][bound(Math.floor((x(el)+rect(el).width*.5)/b.width*3),0,2)]
   // A photograph that opens the reader is still a photograph. Exclude
   // control glyphs, but keep a linked picture when it fills the spread.
   const figure=all('img,video,canvas,picture,svg,[data-component]',node).filter(el=>{
     if(el.closest('h1,h2,h3,nav,[data-motion]')||!display(el,rect(el),true))return false
     return !el.closest('button')||(el.tagName.toLowerCase()!=='svg'&&area(el)>.035*width*height)
   }).sort((a,b)=>area(b)-area(a))[0]
   function area(n){const e=rect(n);return Math.min(e.height,height)*Math.min(e.width,b.width)}
   const hasImage=figure&&area(figure)>width*height*.035
   const split=!!(lead&&para&&x(lead)<b.width*.28&&x(para)>b.width*.49&&y(lead)<Math.min(190,b.height*.32)&&Math.abs(y(para)-y(lead))<Math.min(196,b.height*.36))
   const media=hasImage?(rect(figure).width>b.width*.875?'full':side(figure)):'none'
   const title=lead?(rect(lead).width>b.width*.81?getComputedStyle(lead).textAlign.slice(0,1):side(lead)):'none'
   const grouping=split?'split lead':lead&&hasImage?(y(lead)>y(figure)+rect(figure).height-10?'after':y(lead)+rect(lead).height<y(figure)+12?'above':'beside'):(lead?'words':'visual')
   info.layout=[grouping,title,media].join('·')
   if(hasImage){info.media=round(100*area(figure)/(height*width));info.majorMedia=figure.tagName.toLowerCase()}
   info.ui={fields:0,actions:0,sliders:0}
   for(const el of all('input:not([type=hidden]),select,textarea,button,[role=button],[role=slider]',node)){
     if(!display(el,rect(el),true)||el.closest('[inert],nav,dialog,[aria-hidden=true]'))continue
     if(el.matches('input[type=range],[role=slider]'))info.ui.sliders++
     else if(el.matches('select,textarea,input'))info.ui.fields++
     else info.ui.actions++
   }
   if(!focused&&(info.ui.sliders||info.ui.fields>3||info.ui.actions>7))note(info.name+' has numerous choices. Tie each visible action to a useful outcome.')
   info.split=split
 }
 const bitmap=document.createElement('canvas')
 bitmap.width=52;bitmap.height=24
 const sample=bitmap.getContext('2d',{willReadFrequently:true})
 const noPixels=new WeakSet()
 function painted(node){
   if(noPixels.has(node)||(node.videoWidth||node.width)<2||(node.videoHeight||node.height)<2)return null
   try{
     sample.clearRect(0,0,52,24)
     sample.drawImage(node,0,0,52,24)
     const px=sample.getImageData(0,0,52,24).data
     let alpha=0,min=999,max=-1,amin=255,amax=-1
     for(let i=0;i<px.length;i+=4){
       const a=px[i+3]
       amin=Math.min(amin,a);amax=Math.max(amax,a)
       if(a<7)continue
       const g=px[i]*.26+px[i+1]*.61+px[i+2]*.13
       min=Math.min(min,g);max=Math.max(max,g);alpha++
     }
     return {px,drawn:alpha>1&&(max-min>5||amax-amin>10)}
   }catch{
     noPixels.add(node)
     bitmap.width=52
     return null
   }
 }
 function difference(a,b){
   let changed=0
   if(a&&b&&a.px.length===b.px.length){
     for(let i=0;i<a.px.length;i+=4){
       const d=Math.abs(a.px[i+3]-b.px[i+3])+Math.abs(a.px[i]-b.px[i])+Math.abs(a.px[i+1]-b.px[i+1])+Math.abs(a.px[i+2]-b.px[i+2])
       if(d>=14&&++changed>=3)return true
     }
   }
   return false
 }
 const visits=new Map(),paintedFrames=new WeakMap(),appearance=new WeakMap()
 const photographSlots=new WeakMap()
 const watch='[data-motion],[data-component]'
 // Sample the owner and a bounded set of the visible elements that it
 // paints. A child can move inside a perfectly still box. Scrolling past a
 // static image changes its viewport position, which is not an animation.
 function changedStyle(node) {
   const s=getComputedStyle(node)
   const sig=[s.transform,s.translate,s.scale,s.rotate,s.opacity,s.clipPath,s.backgroundPosition,
     s.maskPosition,s.filter,s.objectPosition,s.strokeDashoffset,s.fill,s.stroke,s.fontWeight].join('/')
   const changed=appearance.has(node)&&appearance.get(node)!==sig
   appearance.set(node,sig)
   return changed
 }
 function contentChange(node) {
   if(!node.firstElementChild)return false
   const candidates=new Set()
   const take=child=>{
     if(!child||child===node||candidates.size>=12||child.closest(watch)!==node)return
     if(child.matches('style,script,link,defs,clipPath,mask,template,head'))return
     const box=rect(child)
     if(!display(child,box))return
     candidates.add(child)
   }
   // Playing CSS transitions, WAAPI and SVG strokes may have no inline
   // transform. A running timer alone is never evidence of visible change.
   for(const a of node.getAnimations?.({subtree:true}).slice(0,20)||[])take(a.effect?.target)
   let inspected=0
   for(const n of node.querySelectorAll('[style],canvas,img,video,svg,[transform],[stroke-dashoffset]')){
     if(++inspected>24||candidates.size>=12)break
     take(n)
   }
   let changed=false
   for(const n of candidates)if(changedStyle(n))changed=true
   return changed
 }
 // A photograph has no text nodes. A frame can consist solely of a CSS
 // stroke. Ignore an empty container and content owned by a nested part.
 function paintedContent(node){
   const queue=[node]
   for(let i=0;i<queue.length&&i<32;i++){
     const n=queue[i]
     if(n!==node&&n.matches(watch))continue
     if(n.matches('script,style,svg defs,mask,clipPath,template,link,head,canvas,img,picture source'))continue
     const s=getComputedStyle(n)
     if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden'||n.hidden||Number(s.opacity)<.023)continue
     if(display(n)){
       const color=ink=>ink!=='none'&&ink!=='transparent'&&!ink.endsWith(', 0)')
       if(['Top','Right','Bottom','Left'].some(k=>parseFloat(s['border'+k+'Width'])>.2&&color(s['border'+k+'Color'])))return true
       if(n instanceof SVGGeometryElement&&(color(s.fill)||color(s.stroke)))return true
       if(n.tagName==='VIDEO'&&n.readyState>=2&&n.videoWidth>1)return true
       if(color(s.color))for(const child of n.childNodes)if(child.nodeType===3&&child.textContent.trim())return true
       if(/gradient\(/.test(s.backgroundImage))return true
     }
     for(const child of n.children){if(queue.length>=32)break;queue.push(child)}
   }
   return false
 }
 function trace(node,t){
   const b=rect(node)
   if(!display(node,b))return
   let ink=null,any=false,delta=false,paintedCanvas=false
   let photo=false,photoDelta=false
   const photographs=node.matches('img')?[node]:all('img',node).slice(0,5)
   const before=photographSlots.get(node)||[],slots=[]
   for(const [index,img] of photographs.entries()){
     if(img.closest(watch)!==node||!display(img))continue
     photo=true
     if(!img.complete||img.naturalWidth<=1)continue
     const frame=painted(img)
     if(!frame?.drawn)continue
     any=true
     // Some players replace a decoded image, others update its source in
     // place. Match the same element or a vacated slot under the same owner.
     // Two photographs entering the viewport in turn are separate objects.
     const parent=img.parentElement
     const old=before.find(a=>a.img===img)||
       before.find(a=>a.parent===parent&&a.index===index&&!a.img.isConnected)
     if(old&&difference(old.frame,frame))photoDelta=true
     slots.push({index,img,parent,frame})
   }
   if(before.length||slots.length)photographSlots.set(node,slots)
   const seq=node.matches('canvas')?[node]:all('canvas',node).slice(0,5)
   for(const canvas of seq){
     if(canvas.closest(watch)!==node||!display(canvas))continue
     ink=painted(canvas)
     if(!ink)continue
     paintedCanvas=true
     any=any||ink.drawn
     if(difference(paintedFrames.get(canvas),ink))delta=true
     paintedFrames.set(canvas,ink)
   }
   // A changing clock, autoplay attribute or playing event is not a
   // rendered frame. Read a small sample only for visible, decoded videos.
   // Never seek or start a player. Keep only the count in the report.
   let videoDelta=false
   const movies=node.matches('video')?[node]:all('video',node).slice(0,2)
   for(const video of movies){
     if(video.closest(watch)!==node||video.readyState<2||!video.videoWidth||!display(video))continue
     const frame=painted(video)
     if(!frame)continue
     any=any||frame.drawn
     if(difference(paintedFrames.get(video),frame))videoDelta=true
     paintedFrames.set(video,frame)
   }
   const owner=changedStyle(node),content=contentChange(node)
   const code=node.dataset.component||node.dataset.motion
   if(!code)return
   const kind=node.dataset.component?'part':'text'
   const host=sectionAt(node)
   const name=host?.name||'Outside chapters'
   const key=kind+'#'+code+'#'+name
   const rec=visits.get(key)||{code,kind,chapter:name,samples:0,ink:0,changed:0,first:t,last:t,coverage:0,confirmed:false}
   const area=Math.max(0,Math.min(width,b.right)-Math.max(0,b.left))*Math.max(0,Math.min(height,b.bottom)-Math.max(0,b.top))
   rec.samples++
   rec.coverage=Math.max(rec.coverage,+(area/(width*height)*100).toFixed(2))
   rec.last=t
   if(delta||photoDelta||videoDelta||owner||content){
     rec.changed++
     if(host)host.changes++
     if(photoDelta)rec.photoChanges=(rec.photoChanges||0)+1
     if(videoDelta)rec.videoChanges=(rec.videoChanges||0)+1
     if(delta)rec.bitmapChanges=(rec.bitmapChanges||0)+1
     if(owner)rec.hostChanges=(rec.hostChanges||0)+1
     if(content)rec.childChanges=(rec.childChanges||0)+1
   }
   if(any)rec.ink++
   if(photo)rec.photo=true
   if(paintedCanvas)rec.canvas=true
   if(rec.samples>=2&&rec.coverage>=.13&&(rec.ink||(!rec.canvas&&paintedContent(node)))){
     rec.confirmed=true
     if(host)(kind==='part'?host.parts:host.texts).add(code)
   }
   visits.set(key,rec)
 }
 const readings=new Map()
 // A seek bar is still a visible control to review. Only downgrade it to a
 // manual check when its accessible relationship, units, value and styling
 // agree with a loaded player in the same chapter. No labels are trusted as
 // evidence of behavior. This observer never plays media or synthesizes keys.
 function timeline(input){
   const id=input.getAttribute('aria-controls')
   const media=id&&document.getElementById(id)
   if(!(media instanceof HTMLMediaElement)||!media.currentSrc||media.readyState<1||
      !Number.isFinite(media.duration)||media.duration<=0||!sectionAt(input)||
      sectionAt(input)!==sectionAt(media))return false
   if(input.matches(':disabled')||input.tabIndex<0||input.closest('[inert],[aria-hidden=true]')||
      input.getAttribute('aria-disabled')==='true'||getComputedStyle(input).appearance!=='none'||
      rect(input).height<24||!input.getAttribute('aria-valuetext')?.trim())return false
   const labelled=input.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>trim(document.getElementById(id)?.textContent))
   if(!trim(input.getAttribute('aria-label'))&&!labelled&&![...input.labels].some(el=>trim(el.textContent)))return false
   const step=input.step==='any'?0.01:Number(input.step||1)
   return Number(input.min)===0&&Math.abs(Number(input.max)-media.duration)<.1&&step>0&&step<=1&&
     Math.abs(input.valueAsNumber-media.currentTime)<=Math.max(step,.1)
 }
 // One sticky panel intended to fill a long chapter can scroll away
 // completely if an ancestor clips it or the extra height is only padding.
 // Observe the actual position twice, without seeking, rewriting or counting
 // a sticky navigation bar, an article with other content or an inner scroller.
 const pinChecks=new Map()
 function inspectPin(host,section,box){
   if(reduced||focused||box.height<height*1.55||box.width<width*.68)return
   if(!pinChecks.has(host)){
     if(host.childElementCount>15||(['auto','scroll'].includes(getComputedStyle(host).overflowY)&&host.scrollHeight>host.clientHeight+1)){
       pinChecks.set(host,null)
       return
     }
     const nodes=Array.from(host.children)
     const panels=nodes.filter(el=>{
       const style=getComputedStyle(el)
       if(style.position==='fixed'||style.position==='absolute'||style.display==='none')return false
       const b=rect(el)
       return b.height>height*.12&&b.width>width*.15
     })
     const panel=panels.length===1&&panels[0]
     const css=panel&&getComputedStyle(panel)
     const top=css&&parseFloat(css.top)
     const usable=panel&&css.position==='sticky'&&Number.isFinite(top)&&top>=0&&top<=height*.12
     pinChecks.set(host,usable?{panel,count:0,top}:null)
   }
   const test=pinChecks.get(host)
   if(!test||test.count>1||box.top>-height*.2||box.bottom<height*1.08)return
   const {panel,top}=test,r=rect(panel)
   if(!panel.isConnected||r.width<width*.65||r.height<height*.64||r.height>height*1.08)return
   const style=getComputedStyle(panel)
   if(style.position!=='sticky'||style.transform!=='none'||style.translate!=='none')return
   if(r.top>=top-height*.17){test.count=0;return}
   if(++test.count===2)note(section.name+' lost its sticky view while the chapter still filled the screen. Check the scroll container and the height inside its padding.')
 }
 function record(t){
    sections.forEach((info,i)=>{
     const n=targets[i],b=rect(n)
     if(b.top>=height||b.bottom<=0)return
     inspectPin(n,info,b)
     if(info.samples++===0)info.appears=t
     const distance=Math.abs((b.top+b.bottom-height)*.5)
     const prev=readings.get(n)
     if(prev===undefined||distance<prev-120||distance<70&&prev>70){
       readings.set(n,distance)
       chapter(n,info)
     }
    })
    for(const n of all(watch))trace(n,t)
    for(const n of all('input[type="range"]')){
      if(display(n)&&!controls.has(n)){
        controls.add(n)
        if(timeline(n))note(reason(n)+' has a media timeline. Verify seeking by keyboard and touch, sync, focus and contrast.')
        else expect(reason(n)+' exposes a range input. Replace it with a result or a necessary choice.')
      }
    }
 }
 const begin=performance.now(),initialH=docH()
 let steps=0,longest=0,prior=begin
 record(0)
 const pause=ms=>new Promise(r=>setTimeout(r,ms))
 if(reduced){
   // The first jump can move the entire opening above the viewport.
   // Observe it twice, just as we do on the continuous pass.
   await pause(120)
   record(round(performance.now()-begin))
   steps++
   const n=Math.ceil(gap()/(height*.53))
   for(let j=1;j<=Math.min(120,n+1);j++){
     scrollTo({top:Math.min(gap(),height*.53*j),behavior:'instant'})
     await pause(92)
     record(round(performance.now()-begin))
     steps++
   }
 }else{
   // Native vertical scrolling only. No clicks, synthetic pointer data,
   // hidden controls or injected component-specific events.
   let start=0,base=0,travel=0
   await new Promise((resolve,reject)=>{
    function step(time){try{
      if(!start)start=time
      const now=performance.now()
      const elapsed=now-start
      if(prior!==begin)longest=Math.max(longest,now-prior)
      // A stalled frame should not skip an entire scene. Preserve actual
      // elapsed time and report the gap. Tempo is a separate unpaced probe.
      travel+=Math.min(now-prior,pace*.145)
      prior=now
      const y=Math.min(gap(),Math.max(0,height*(travel-210)/pace))
      if(Math.abs(y-scrollY)>.3)scrollTo({top:y,behavior:'instant'})
      if(now-base>=68){record(round(now-begin));base=now;steps++}
      if(elapsed>56000||travel>pace*gap()/height+490){resolve();return}
      requestAnimationFrame(step)
    }catch(error){reject(error)}}
    requestAnimationFrame(step)
   })
 }
 await pause(reduced?160:440)
 record(round(performance.now()-begin))
 const finalH=docH()
 const result=Array.from(visits.values())
 const visible=result.filter(v=>v.confirmed)
 const parts=[...new Set(visible.filter(v=>v.kind==='part').map(v=>v.code))]
 const texts=[...new Set(visible.filter(v=>v.kind==='text').map(v=>v.code))]
 const changes=result.filter(v=>v.confirmed&&v.changed>=2).map(v=>v.code)
 const moving=[...new Set(changes)]
 const boxes=sections.filter(v=>v.height>=height*.2)
 let split=0,run=0
 for(const [i,s] of sections.entries()){
    if(!s.samples)note(s.name+' never entered the viewport.')
    if(s.split)split++
    if(i===0||s.layout!==sections[i-1].layout)run=1
    else if(++run===3&&!focused)note('Three consecutive sections repeat '+s.layout+'. Review the last one at '+s.name+'.')
    s.parts=Array.from(s.parts);s.texts=Array.from(s.texts)
 }
 if(!reduced){
   if(!focused&&split>=3&&width>=840)note(split+' repeated headline/paragraph splits. Change section composition.')
   const covered=boxes.filter(s=>s.parts.length+s.texts.length>0).length
   if(!focused&&boxes.length>=5){
     if(covered<Math.ceil(.5*boxes.length))expect('Only '+covered+'/'+boxes.length+' chapters with a visible part or text effect. Review the unmarked intervals.')
     if(moving.length<2)expect('Few changes along the normal scroll. Confirm with a screen recording.')
     if(!texts.length)expect('No visible type motion. Connect typography to a change in content.')
   }
   for(const v of result){
     if(!v.confirmed)note(v.code+' in '+v.chapter+' lacks visible evidence. Verify it manually.')
     else if(v.kind==='text'&&!v.changed)note(v.code+' in '+v.chapter+' stayed still in this pass. Check entry and exit.')
   }
 }
 if(Math.abs(finalH-initialH)>height*.13)note('After fonts loaded the length changed by '+Math.abs(finalH-initialH)+' px. Reserve the media and pin space.')
 if(scrollY+height<finalH-60)note('Review stopped before the end. Confirm native scrolling and the time budget.')
 if(document.documentElement.scrollWidth>width+2)bad('Page overflows horizontally by '+(document.documentElement.scrollWidth-width)+' px.')
 if(families.size>1)note('Heading families vary. Review the roles and printed material.')
 if(cuts.size>2)note('Heading weights span more than two cuts. Check the identity contract.')
 return {width,height,reduced,loadedH,initialH,finalH,elapsed:round(performance.now()-begin),steps,longestSampleGap:round(longest),controls:controls.size,
   families:Array.from(families),weights:Array.from(cuts),parts,texts,moving,sections,result,problems:Array.from(problems),notes:Array.from(notes)}
}

// A second, separate visit measures animation-frame intervals. Keep the
// per-frame loop free of canvas readbacks, selectors and layout measurements.
export async function watchTempo({selectors,pace=780,wait=620}={}){
 const width=innerWidth,height=innerHeight,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const ms=()=>performance.now()
 const pause=n=>new Promise(r=>setTimeout(r,n))
 const observers=[],tasks=[],shifts=[],frames=[],problems=[],notes=[]
 const watch=(type,receive)=>{
   if(!globalThis.PerformanceObserver?.supportedEntryTypes?.includes(type))return false
   try{
     const o=new PerformanceObserver(list=>list.getEntries().forEach(receive))
     o.observe({type,buffered:true})
     observers.push(()=>{o.takeRecords().forEach(receive);o.disconnect()})
     return true
   }catch{return false}
 }
 const round=n=>Math.round(n*10)/10
 const copy=n=>String(n||'').trim().replace(/\s+/gu,' ').slice(0,86)
 const local=url=>{
   try{
     if(!url)return ''
     const f=new URL(url,location.href)
     return f.origin===location.origin?f.pathname.split('/').slice(-2).join('/').slice(-80):'external'
   }catch{return ''}
 }
 const withShifts=watch('layout-shift',e=>{
   if(e.hadRecentInput||e.value<.00001)return
   shifts.push({t:round(e.startTime),value:+e.value.toFixed(5),nodes:(e.sources||[]).slice(0,3).map(s=>s.node?.localName||'detached')})
 })
 const withFrames=watch('long-animation-frame',e=>{
   const scripts=(e.scripts||[]).map(s=>({url:local(s.sourceURL),fn:copy(s.sourceFunctionName||s.invokerType),line:s.sourceLine,ms:round(s.duration),layout:round(s.forcedStyleAndLayoutDuration||0)})).sort((a,b)=>b.ms-a.ms).slice(0,3)
   tasks.push({t:round(e.startTime),ms:round(e.duration),block:round(e.blockingDuration),scripts})
 })
 const withTasks=!withFrames&&watch('longtask',e=>tasks.push({t:round(e.startTime),ms:round(e.duration)}))
 document.documentElement.scrollTop=0
 await Promise.race([document.fonts.ready,pause(2400)])
 await pause(wait)
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 const chapters=selectors?selectors.flatMap(q=>Array.from(document.querySelectorAll(q))):Array.from(document.querySelectorAll('[data-chapter]'))
 const docH=()=>document.documentElement.scrollHeight
 const initialH=docH(),sections=[]
 for(const [i,el] of chapters.entries()){
   const b=el.getBoundingClientRect()
   if(b.height<3||!b.width)continue
   sections.push({name:copy(el.getAttribute('data-chapter')||el.id||i+1),top:Math.round(b.top+scrollY),bottom:Math.round(b.bottom+scrollY)})
 }
 let edge=Math.max(initialH-height,0)
 const begin=ms()
 let last=0,start=0,lastY=0,lastCheck=0,hidden=false
 const visibility=()=>{if(document.hidden)hidden=true}
 document.addEventListener('visibilitychange',visibility)
 visibility()
 const cap=Math.min(122000,Math.max(8000,pace*edge/height*1.35+2700))
 await new Promise((ok,no)=>{
   const tick=t=>{try{
     if(!start)start=t
     const now=t-start
     if(last)frames.push([last,t-last,lastY])
     last=t
     if(now-lastCheck>425){
       edge=Math.max(0,docH()-height)
       lastCheck=now
     }
     const y=Math.min(edge,Math.max(0,Math.round((now-245)*height/pace)))
     if(y!==lastY){scrollTo({top:y,behavior:'instant'});lastY=y}
     if(now>cap||now>=pace*edge/height+675){ok();return}
     requestAnimationFrame(tick)
   }catch(e){no(e)}}
   requestAnimationFrame(tick)
 })
 const end=ms(),finalH=docH(),actual=scrollY
 document.removeEventListener('visibilitychange',visibility)
 await pause(84)
 observers.forEach(fn=>fn())
 const chapterAt=y=>{
   const c=y+height*.48
   return sections.find(o=>c>=o.top&&c<o.bottom)?.name||''
 }
 const deltas=frames.map(f=>f[1]).sort((a,b)=>a-b)
 const pct=q=>round(deltas[Math.max(0,Math.ceil(q*deltas.length)-1)]||0)
 const stalls=frames.filter(f=>f[1]>=49.9).map(([time,duration,y])=>{
   const match=tasks.filter(t=>t.t<time+duration+3&&t.t+t.ms>time+3).sort((a,b)=>b.ms-a.ms)[0]
   return {at:Math.round(time-start),y,chapter:chapterAt(y),ms:round(duration),...(match?{frame:match}:{})}
 }).sort((a,b)=>b.ms-a.ms)
 const shiftsDuring=shifts.filter(q=>q.t>=begin&&q.t<=end)
 const drift=+(shiftsDuring.reduce((n,q)=>n+q.value,0)).toFixed(4)
 if(hidden)problems.push('The tab was hidden during the visit. Repeat in the foreground.')
 if(frames.length<2)problems.push('No sustained animation frames were sampled.')
 if(actual+height<finalH-60)notes.push('Did not reach the bottom. Check fixed scroll regions and late layout changes.')
 if(Math.abs(finalH-initialH)>height*.13||drift>.1)notes.push('Check layout shifts while scrolling and reserve media sizes.')
 if(stalls.some(v=>v.ms>=105))notes.push('A frame interval exceeded 100 ms. Repeat with no other rendering tasks, then inspect the reported chapters.')
 if(!withShifts)notes.push('Layout shift entries unavailable.')
 return {width,height,reduced,initialH,finalH,elapsed:Math.round(end-begin),samples:frames.length,
   intervals:{median:pct(.5),p95:pct(.95),p99:pct(.99),peak:pct(1),over50:stalls.length,over100:stalls.filter(f=>f.ms>=99.95).length},
   observer:withFrames?'long-animation-frame':withTasks?'longtask':'none',
   stalls:stalls.slice(0,10),initialTasks:tasks.filter(q=>q.t<begin).sort((a,b)=>b.ms-a.ms).slice(0,4),
   shifts:withShifts?{count:shiftsDuring.length,sum:drift,largest:shiftsDuring.slice().sort((a,b)=>b.value-a.value).slice(0,5),before:shifts.filter(q=>q.t<begin).length}:null,
   problems,notes}
}

// Sequence is evidence for a joint look, never an originality or quality score.
export function compareVisits(sites){
 const pairs=[]
 for(let a=0;a<sites.length;a++)for(let b=0;b<a;b++){
   const first=sites[b],second=sites[a]
   const pick=t=>t.views.find(r=>!r.reduced&&r.width>=900)||t.views.find(r=>!r.reduced)
   const left=pick(first),right=pick(second)
   if(!left||!right)continue
   const shared=(p,q)=>p.filter(id=>q.includes(id))
   const parts=shared(left.parts,right.parts),texts=shared(left.texts,right.texts)
   const common=left.sections.filter((v,i)=>v.layout&&v.layout===right.sections[i]?.layout).map(v=>v.number)
   const split=left.sections.filter(v=>v.split).length+right.sections.filter(v=>v.split).length
   const n=Math.min(left.sections.length,right.sections.length)
   const firstPart=left.sections[0]?.parts.find(k=>right.sections[0]?.parts.includes(k))
   const review=[]
   if(firstPart)review.push('The same opening component '+firstPart+'. Check the two openings side by side.')
   if(n>=4&&common.length/n>=.55)review.push('Similar sequence at chapters '+common.join(', ')+'.')
   if(split>=5)review.push(split+' broad headline and paragraph splits between these pages.')
   if(parts.length>=2&&parts.length*2>=Math.min(left.parts.length,right.parts.length))review.push('Compare repeated component uses, including their starting state.')
   if(parts.length||texts.length||review.length)pairs.push({urls:[first.url,second.url],parts,texts,common,review})
 }
 return pairs
}
export function localUrl(s) {
 const u=new URL(s)
 if(!['http:','https:'].includes(u.protocol)||!['localhost','127.0.0.1','[::1]'].includes(u.hostname)||u.username||u.password)
   throw Error('Use a trusted loopback URL.')
 return u.href
}
// A WebGL surface may clear its drawing buffer after compositing. Some
// renderers also use both DOM imagery and a transparent drawing layer. Test
// those cases on the isolated local review tab without changing production
// rendering. The three exposures are never saved or counted as animation.
export async function confirmSurfaces({evaluate,image},view,selectors){
 const wanted=view.result.filter(v=>!v.confirmed&&(v.canvas||v.photo)&&v.samples>=2&&v.coverage>=.13)
 if(!wanted.length||!image)return
 for(const rec of wanted){
   const section=view.sections.find(s=>s.name===rec.chapter)
   const kind=rec.kind==='part'?'parts':'texts'
   if(!section)continue
   let armed=false
   try{
     const box=await evaluate(async({selectors,number,code,kind})=>{
       const key=Symbol.for('taste.visit.surface')
       if(window[key])return null
       const wait=ms=>new Promise(r=>setTimeout(r,ms))
       const tick=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
       const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
       const targets=selectors?selectors.map(sel=>all(sel).find(n=>n.getClientRects().length||getComputedStyle(n).display==='contents')):
         all('[data-chapter]').filter(n=>!n.matches('header nav, footer, footer *, nav, nav *, [hidden],dialog *'))
       const section=targets[number-1]
       if(!section)return null
       const nodes=[section,...all('[data-motion],[data-component]',section)].filter(n=>
         n.dataset[kind==='parts'?'component':'motion']===code&&n.getClientRects().length)
       if(nodes.length!==1)return null
       const host=nodes[0],x=scrollX,y=scrollY
       const masks=[],playing=[]
       const restore=()=>{
         for(const mask of masks)mask.cancel()
         for(const anim of playing)try{anim.play()}catch{}
         scrollTo({left:x,top:y,behavior:'instant'})
         delete window[key]
       }
       try{
         scrollTo({top:y+host.getBoundingClientRect().top+(host.getBoundingClientRect().height-innerHeight)/2,behavior:'instant'})
         await wait(730)
         await tick()
         for(const anim of document.getAnimations())if(anim.playState==='running')try{anim.pause();playing.push(anim)}catch{}
         const surfaces=[...(host.matches('img,canvas')?[host]:[]),...all('img,canvas',host)].filter(el=>{
           if(el.closest('[data-component],[data-motion]')!==host)return false
           if(el.matches('img')&&(!el.complete||!el.naturalWidth))return false
           const b=el.getBoundingClientRect()
           return b.width>=2&&b.height>=2&&b.right>0&&b.bottom>0&&b.left<innerWidth&&b.top<innerHeight
         })
         if(!surfaces.length){restore();return null}
         const region=()=>{
           const b=host.getBoundingClientRect()
           return [Math.max(0,Math.ceil(b.left)),Math.max(0,Math.ceil(b.top)),Math.min(innerWidth,Math.floor(b.right)),Math.min(innerHeight,Math.floor(b.bottom))]
         }
         const bounds=region()
         if((bounds[2]-bounds[0])*(bounds[3]-bounds[1])<.0013*innerWidth*innerHeight){restore();return null}
         const expose=async on=>{
           if(on){for(const mask of masks.splice(0))mask.cancel()}
           else for(const el of surfaces)masks.push(el.animate([{opacity:0},{opacity:0}],{duration:1,fill:'both'}))
           await tick()
           return host.isConnected&&surfaces.every(el=>el.isConnected)&&region().every((n,i)=>n===bounds[i])
         }
         await tick()
         window[key]={restore,expose}
         return {bounds,width:innerWidth,height:innerHeight}
       }catch(e){restore();throw e}
     },{selectors,number:section.number,kind,code:rec.code})
     if(!box)continue
     armed=true
     const frames=[]
     for(const on of [true,false,true]){
       if(!await evaluate(v=>window[Symbol.for('taste.visit.surface')].expose(v),on))break
       frames.push(await image())
     }
     if(frames.length!==3)continue
     const proof=await evaluate(async({box,frames})=>{
       const [x,y,right,bottom]=box.bounds
       const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
       canvas.width=Math.min(164,right-x);canvas.height=Math.min(124,bottom-y)
       const pixels=[]
       for(const text of frames){
         const str=atob(text),bytes=new Uint8Array(str.length)
         for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i)
         const photo=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
         const sx=photo.width/box.width,sy=photo.height/box.height
         g.drawImage(photo,x*sx,y*sy,(right-x)*sx,(bottom-y)*sy,0,0,canvas.width,canvas.height)
         photo.close()
         pixels.push(g.getImageData(0,0,canvas.width,canvas.height).data)
       }
       const [a,b,c]=pixels,total=a.length/4
       const gap=(u,v,i)=>Math.max(Math.abs(u[i]-v[i]),Math.abs(u[i+1]-v[i+1]),Math.abs(u[i+2]-v[i+2]))
       let changed=0
       const bins=new Set()
       for(let i=0;i<a.length;i+=4){
         const d=Math.min(gap(a,b,i),gap(b,c,i))
         if(d<15||gap(a,c,i)>.4*d)continue
         changed++
         bins.add((a[i]>>4)*256+(a[i+1]>>4)*16+(a[i+2]>>4))
       }
       return {points:changed,total,tones:bins.size}
     },{box,frames})
     if(proof.points<Math.max(20,proof.total*.007)||proof.tones<4)continue
     rec.compositor=proof
     rec.confirmed=true
     if(!view[kind].includes(rec.code))view[kind].push(rec.code)
     if(!section[kind].includes(rec.code))section[kind].push(rec.code)
     if(rec.changed>=2&&!view.moving.includes(rec.code))view.moving.push(rec.code)
     view.notes=view.notes.filter(s=>s!==rec.code+' in '+rec.chapter+' lacks visible evidence. Verify it manually.')
     if(!view.reduced&&rec.kind==='text'&&!rec.changed)view.notes.push(rec.code+' in '+rec.chapter+' stayed still in this pass. Check entry and exit.')
   }catch{
     view.notes.push('Could not compare the composited view of '+rec.code+' in '+rec.chapter+'.')
   }finally{
     if(armed)await evaluate(()=>window[Symbol.for('taste.visit.surface')]?.restore())
   }
 }
}

export async function inspectVisits(urls,{tempo=false,driver,selectors,pace,wait,strict=true,focused=false,sizes=[[1440,900],[390,844],[320,640]],modes=[false,true],software=false}={}){
 const safe=urls.map(localUrl)
 const {startChrome,openTab,CPU_GL}=driver||await import('./lib/browser.mjs')
 const browser=startChrome({args:[...(software?CPU_GL:[]),'--mute-audio','--hide-scrollbars','--disable-extensions','--disable-background-networking']})
 const sites=[]
 try{
   await browser.ready
   await browser.call('Browser.setDownloadBehavior',{behavior:'deny'})
   for(const url of safe){
     const result={url,views:[]};sites.push(result)
     for(const [width,height] of sizes)for(const reduced of modes){
       const {browserContextId}=await browser.call('Target.createBrowserContext')
       const tab=await openTab(browser,browserContextId)
       const guard=await watchPage(browser,tab,url,{motion:!reduced})
       const {call,evaluate}=tab
       try{
         await browser.call('Browser.setDownloadBehavior',{behavior:'deny',browserContextId})
         await Promise.all([call('Page.enable'),call('Runtime.enable'),call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1}),call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]})])
         const nav=await call('Page.navigate',{url})
         if(nav.errorText)throw Error(nav.errorText)
         const deadline=Date.now()+45000
         let loaded=false
         do{
           await delay(65)
           loaded=await evaluate(expected=>location.origin===expected&&document.readyState!=='loading',new URL(url).origin).catch(()=>false)
         }while(!loaded&&Date.now()<deadline)
         if(!loaded)throw Error('Local page did not become ready at '+width+'px.')
         await evaluate(async()=>{
           if(document.readyState!=='complete'){
             await Promise.race([new Promise(r=>addEventListener('load',r,{once:true})),new Promise(r=>setTimeout(r,1900))])
           }
         })
         const targets=selectors??(focused&&!tempo?await evaluate(workspaceRoot):undefined)
         const info=await evaluate(tempo?watchTempo:watchVisit,{pace,wait,selectors:targets,strict,focused})
         if(!tempo)await confirmSurfaces({evaluate,image:async()=>(await call('Page.captureScreenshot',{format:'png',fromSurface:true})).data},info,targets)
         if(info.width!==width)info.problems.push('Viewport mismatch. Expected '+width+', saw '+info.width+'.')
         if(info.reduced!==reduced)info.problems.push('Could not emulate reduced motion.')
         const check=guard.report()
         info.problems.push(...check.problems)
         info.notes.push(...check.notes)
         result.views.push(info)
       }finally{
         guard.stop()
         await tab.close().catch(()=>{})
         await browser.call('Target.disposeBrowserContext',{browserContextId}).catch(()=>{})
       }
     }
   }
 }finally{try{await browser.close()}catch{browser.kill()}}
 return {sites,pairs:tempo?[]:compareVisits(sites)}
}
export function report(data){
 const output=[]
 for(const {url,views} of data.sites){
   output.push(url)
   for(const view of views){
     const {width,reduced,parts,texts,moving,notes,problems}=view
     if(view.intervals){
       const q=view.intervals
       output.push('  '+width+'px '+(reduced?'reduced':'motion')+' · p95 '+q.p95+' ms · peak '+q.peak+' ms · '+q.over50+' at least 50 ms · '+(view.shifts?view.shifts.count+' layout shifts':'shifts unavailable'))
       for(const gap of view.stalls.slice(0,3))output.push('    '+gap.ms+' ms at '+gap.y+' px '+gap.chapter+' '+(gap.frame?.scripts?.[0]?.url||''))
       output.push(...problems.map(t=>'  ! '+t),...notes.map(t=>'  · '+t))
       continue
     }
     output.push('  '+width+'px '+(reduced?'reduced':'motion')+' · '+parts.length+' parts · '+texts.length+' text effects · '+moving.length+' showing change · '+view.controls+' ranges')
     output.push('    '+view.sections.map(s=>s.number+' '+[...s.parts,...s.texts].join('+')).join(' / '))
     output.push(...problems.map(t=>'  ! '+t),...notes.map(t=>'  · '+t))
   }
 }
 for(const p of data.pairs)if(p.review.length)output.push(p.urls.join(' ↔ '),...p.review.map(t=>'  · '+t))
 return output.join('\n')
}
async function run(){
 const {values:v,positionals:targets}=parseArgs({allowPositionals:true,options:{
   selectors:{type:'string'},json:{type:'boolean'},sizes:{type:'string'},mode:{type:'string'},pace:{type:'string'},
   wait:{type:'string'},help:{type:'boolean'},tempo:{type:'boolean'},focused:{type:'boolean'},advisory:{type:'boolean'},software:{type:'boolean'}
 }})
 const usage='node sequence.mjs http://127.0.0.1:3000/ [other local pages] [--selectors chapters.json] [--mode both|motion|quiet] [--sizes 1440x900,390x844] [--pace 780] [--wait 620] [--tempo] [--focused] [--advisory] [--software] [--json]'
 if(v.help){console.log(usage);return}
 if(!targets.length)throw Error(usage)
 const selectors=v.selectors?JSON.parse(readFileSync(v.selectors,'utf8').replace(/^\uFEFF/,'')):undefined
 if(selectors&&(!Array.isArray(selectors)||!selectors.length||!selectors.every(t=>typeof t==='string'&&t.trim())))throw Error('Expected an array of CSS selectors.')
 const range=(key,low,high)=>{if(v[key]===undefined)return;const n=Number(v[key]);if(!Number.isFinite(n)||n<low||n>high)throw Error('Invalid '+key);return n}
 const modes=({both:[false,true],motion:[false],quiet:[true]})[v.mode??(v.tempo?'motion':'both')]
 if(!Array.isArray(modes))throw Error(usage)
 const sizes=v.sizes?.split(',').map(p=>{const [w,h]=p.split('x').map(Number);if(!/^\d+x\d+$/.test(p)||Math.min(w,h)<200||Math.max(w,h)>8000)throw Error('Invalid viewport.');return [w,h]})
 const data=await inspectVisits(targets,{tempo:v.tempo,focused:v.focused,selectors,pace:range('pace',260,2300),wait:range('wait',0,6000),strict:!(v.advisory||v.focused),modes,sizes,software:v.software})
 console.log(v.json?JSON.stringify(data):report(data))
 if(data.sites.some(v=>v.views.some(s=>s.problems.length)))process.exitCode=1
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run().catch(e=>{console.error(e.message);process.exitCode=2})
