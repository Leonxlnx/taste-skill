#!/usr/bin/env node
/*
  Inspect a complete site’s depth, typography and last screen. Set --focused for a smaller scope.
    node <skill>/scripts/depth.mjs --plan brief.json [--focused]
    node <skill>/scripts/depth.mjs http://127.0.0.1:3000/ [--selectors chapters.json] [--focused] [--ink] [--wait 900] [--json]
  The browser check needs a trusted local build. --ink samples actual pixels.
*/
import './lib/help.mjs'
import {watchPage} from './lib/watch-page.mjs'
import {inspectEnding} from './lib/ending.mjs'
import {inspectVisitorCopy} from './lib/visitor-copy.mjs'
import {workspaceRoot,inspectDataSurfaces} from './lib/workspace-check.mjs'
// Companion to the Taste workbook and Look. Run on a trusted local build.
import {localUrl} from './sequence.mjs'
import {readFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'

export function reviewPlan(brief,focused=false){
  const sections=Array.isArray(brief?.sections)?brief.sections:[]
  const purposes=new Set(),problems=[]
  for(const entry of sections){
    const role=String(entry?.[0]||'').trim().toLowerCase()
    const question=String(entry?.[1]||'').trim().toLowerCase().replace(/\s+/gu,' ').replace(/[?.!]$/u,'')
    if(!Array.isArray(entry)||!question||!role||['nav','navigation','divider','header','footer','end','control','dialog','badge','slide','button'].includes(role))continue
    if(purposes.has(question))problems.push('Repeated question in '+role)
    purposes.add(question)
  }
  if(!focused&&purposes.size<8)problems.push('Plan eight distinct visitor questions before building a full site. Found '+purposes.size+'.')
  return {count:purposes.size,problems}
}
// Count content visible on the normal reading path. Runs in a fresh local tab.
// Geometry can reject a blank runway, but only a reader can judge substance.
export function measureDepth({selectors,limit,focused=false}) {
  const vh=innerHeight,vw=innerWidth,sy=scrollY
  const report={width:vw,height:vh,minimum:limit,document:document.documentElement.scrollHeight,overflow:Math.max(0,document.documentElement.scrollWidth-vw),sections:[],problems:[],notes:[]}
  const trim=v=>String(v||'').trim().replace(/\s+/g,' ')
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
  const leaves='img,video,canvas,svg,iframe,object,button,input,textarea,select,model-viewer'
  const skip='footer,nav,[role=navigation],[role=contentinfo],dialog,template,script,style,noscript,[hidden],body>header'
  const memo=new WeakMap()
  function visible(el){
    if(!el||el===document.body)return true
    if(memo.has(el))return memo.get(el)
    const s=getComputedStyle(el)
    const ok=!el.matches(skip)&&s.display!=='none'&&s.visibility!=='hidden'&&(focused||s.position!=='fixed')&&Number(s.opacity)>.01&&visible(el.parentElement)
    memo.set(el,ok)
    return ok
  }
  let sections
  if(selectors) {
    sections=[]
    for(const sel of selectors){
      const els=[...document.querySelectorAll(sel)].filter(n=>visible(n)&&rect(n).width&&rect(n).height)
      if(!els.length)report.problems.push('No visible section for '+sel)
      else if(els.length>1)report.problems.push('Multiple sections for '+sel)
      else sections.push(els[0])
    }
  }else{
    sections=[...document.querySelectorAll('[data-chapter]')]
    if(!sections.length){
      sections=[...document.querySelectorAll('main>section,main>article,body>section,body>article')]
      report.notes.push('No explicit chapter markers. Check the detected sections or use --selectors.')
    }
  }
  const spans=[],ids=new Set(),duplicates=new Set()
  const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>3
  for(const [i,n] of sections.entries()){
    if(!visible(n)||!rect(n).height)continue
    if(n.matches('button,input,textarea,select,option,li,summary,[role=tab],[role=button],[role=listitem]')){report.notes.push('Ignored control or individual list item');continue}
    const id=trim(n.dataset.chapter)||n.id||(focused&&sections.length===1?'Workspace':String(i+1))
    if(ids.has(id)){report.problems.push('Repeated section name '+id);continue}
    ids.add(id)
    if(sections.some(other=>other!==n&&other.contains(n))){report.problems.push(id+' is inside another counted section');continue}
    const base=rect(n),parts=[]
    if(base.right<5||base.left>vw-5||base.width<32||base.height<32)continue
    function add(r,owner){
      let lo=Math.max(r.top,base.top),hi=Math.min(r.bottom,base.bottom)
      let x=Math.max(r.left,0),end=Math.min(r.right,vw)
      if(end-x<3||hi-lo<3)return
      if(owner!==n)for(let el=owner?.parentElement;el&&el!==n;el=el.parentElement){
        const s=getComputedStyle(el)
        if(s.overflowY!=='visible'){const b=rect(el);lo=Math.max(lo,b.top);hi=Math.min(hi,b.bottom)}
        if(s.overflowX!=='visible'){const b=rect(el);x=Math.max(x,b.left);end=Math.min(end,b.right)}
      }
      if(hi-lo<3||end-x<3)return
      parts.push([lo,hi])
    }
    const visual=new Set()
    for(const el of [n,...n.querySelectorAll('*')]){
      if(!visible(el)||el.parentElement?.closest('svg,video,button,canvas'))continue
      const media=el.matches(leaves)&&!(el.matches('img')&&el.complete&&!el.naturalWidth)
      const bg=getComputedStyle(el).backgroundImage
      if(media||bg.includes('url(')){
        const box=rect(el)
        if(!box.width||!box.height)continue
        add(box,el)
        if(box.width*box.height>Math.min(6000,vw*12))visual.add(el.currentSrc||el.src||el.id||el.classList[0]||el.localName)
        if(media)continue
      }
      for(const child of el.childNodes){
        if(child.nodeType!==3||!trim(child.nodeValue))continue
        const range=document.createRange()
        range.selectNodeContents(child)
        for(const r of range.getClientRects())add(r,el)
      }
    }
    if(!parts.length){report.notes.push('No visible content in '+id);continue}
    const pad=Math.min(94,vh*.098)
    const bands=parts.map(([x,y])=>[Math.max(x-pad,base.top),Math.min(y+pad,base.bottom)]).sort((a,b)=>a[0]-b[0])
    let reach=-Infinity,filled=0
    for(const [a,b] of bands){filled+=Math.max(0,b-Math.max(reach,a));reach=Math.max(b,reach)}
    const words=trim(n.innerText).toLowerCase()
    const key=words+' / '+[...visual].join('|')
    const heading=trim(n.querySelector('h1,h2,h3,h4')?.innerText).toLowerCase()
    if(words&&heading===words&&!visual.size){report.notes.push(id+' is an isolated title');continue}
    if(duplicates.has(key)&&key.length>4){report.problems.push(id+' repeats the same visible material');continue}
    duplicates.add(key)
    let top=base.top+sy,bottom=base.bottom+sy
    if(spans.some(s=>top<s.top-3&&intersects(s,base)))report.notes.push('Review the visual order of '+id)
    const section={id,top:Math.round(top),pixels:Math.round(base.height),content:Math.round(filled),images:visual.size,heading:trim(n.querySelector('h1,h2,h3')?.innerText).slice(0,96)}
    if(filled<Math.max(106,Math.min(vh*.16,138))){report.notes.push(id+' is a small insert');continue}
    if(base.height-filled>vh*.43)report.notes.push('Review unused space in '+id)
    spans.push({...section,top,bottom,filled,left:base.left,right:base.right})
  }
  // Parallel panes share one band of vertical space. Counting both as
  // page depth inflates the score, but neither pane hides the other.
  const active=[]
  let last=-Infinity,total=0
  for(const section of spans.sort((a,b)=>a.top-b.top)){
    const {id,top,bottom,filled,pixels,content,images,heading}=section
    const fresh=Math.max(0,bottom-Math.max(top,last))
    last=Math.max(last,bottom)
    const px=Math.min(filled,fresh,vh*1.65)
    for(let i=active.length-1;i>=0;i--)if(active[i].bottom<=top+3)active.splice(i,1)
    const sibling=active.find(peer=>!intersects(section,peer))
    const shared=sibling&&!active.some(peer=>intersects(section,peer))
    active.push(section)
    if(px<105&&!shared){report.notes.push(id+' overlaps another section');continue}
    if(px<105&&!focused)continue
    report.sections.push({id,heading,images,pixels,content,credited:Math.round(px),...(shared&&focused?{parallelTo:sibling.id}:{})})
    total+=px
  }
  report.creditedHeight=Math.floor(total)
  report.screens=Number((total/vh).toFixed(2))
  report.count=report.sections.length
  // Type specimens are opt-in. Navigation is part of the identity even when
  // excluded from the page length. Compare rendered roles at each viewport.
  const brand=document.documentElement.dataset
  if(brand.brandFont){
    const unquote=s=>s.split(',')[0].trim().replace(/^["']|["']$/g,'')
    const wanted=brand.brandFont
    const allowed=(brand.brandWeights||'').trim().split(/[\s,]+/).filter(Boolean)
    const active=Array.from(document.fonts).filter(f=>unquote(f.family)===wanted)
    const failures=new Set()
    const issue=msg=>failures.add('Identity · '+msg)
    const rolesByName=new Map(),cuts=new Set()
    const signatureStyle=brand.brandNameStyle||'normal'
    if(!['normal','italic'].includes(signatureStyle))issue('Unrecognized type style on the name')
    const nativeItalic=weight=>active.some(f=>{
       const bounds=String(f.weight).trim().split(/\s+/).map(v=>({normal:400,bold:700})[v]??Number(v))
       return f.style==='italic'&&f.status==='loaded'&&+weight>=bounds[0]&&+weight<=bounds.at(-1)
    })
    const result=report.identity={family:wanted,loaded:active.some(f=>f.status==='loaded'),roles:[],weights:[]}
    if(active.length&&!result.loaded)issue('No loaded face for '+wanted)
    if(allowed.length>2)issue('Use at most two cuts for this signature')
    for(const node of document.querySelectorAll('[data-type-role]')){
      if(!node.getClientRects().length||getComputedStyle(node).visibility!=='visible')continue
      const role=node.dataset.typeRole
      const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
      let part,top
      while((part=walker.nextNode())){
        if(!trim(part.data))continue
        const range=document.createRange()
        range.selectNodeContents(part)
        const box=range.getBoundingClientRect()
        if(!box.width||!box.height)continue
        const style=getComputedStyle(part.parentElement)
        const family=unquote(style.fontFamily),weight=style.fontWeight
        const signature=[family,weight,style.fontStyle,style.fontStretch,style.fontVariationSettings,style.fontSize,style.lineHeight,style.letterSpacing,style.wordSpacing,style.textTransform].join(' / ')
        cuts.add(weight)
        if(family!==wanted)issue(role+' uses '+family+' instead of '+wanted)
        if(allowed.length&&!allowed.includes(weight))issue(role+' uses weight '+weight)
        const expectedStyle=role==='name'?signatureStyle:'normal'
        if(expectedStyle==='italic'&&!nativeItalic(weight))issue('Load a native italic cut for the signature at '+weight)
        if(style.fontStyle!==expectedStyle||!['100%','normal'].includes(style.fontStretch)||style.fontVariationSettings!=='normal')issue('Check the cut and width of '+role)
        if(role==='name'){
          if(top!==undefined&&Math.abs(top-box.top)>1.5)issue('The words of the name use different baselines')
          top=box.top
          for(let e=part.parentElement;e&&node.contains(e);e=e.parentElement){
            const tr=getComputedStyle(e).transform
            if(tr!=='none'){
              const m=new DOMMatrixReadOnly(tr)
              if(Math.abs(m.a-m.d)>.001||Math.abs(m.b)+Math.abs(m.c)>.001)issue('Check for a stretched or skewed wordmark')
            }
          }
        }
        // A signature may appear at a different optical size in the footer.
        const key=role==='name'?node:role
        if(rolesByName.has(key)&&rolesByName.get(key)!==signature)issue('Inconsistent settings for '+role)
        if(!rolesByName.has(key)){
          rolesByName.set(key,signature)
          result.roles.push({role,signature})
        }
      }
    }
    result.weights=[...cuts]
    if(cuts.size>2)issue('More than two weights across the marked roles')
    if(!result.roles.length)issue('No visible type roles to inspect')
    report.problems.push(...failures)
  }
  // A clear offer still needs a reader. These opt-in checks capture the exact
  // words and catch a missing, covered, clipped or unreachable first step.
  if(document.querySelector('[data-purpose],[data-primary]')){
    const first=report.opening={}
    const issue=msg=>report.problems.push('Opening · '+msg)
    function shown(el){
      for(let node=el;node;node=node.parentElement){
        const s=getComputedStyle(node)
        if(s.visibility==='hidden'||s.display==='none'||s.contentVisibility==='hidden'||Number(s.opacity)<.08||node.hidden||node.inert)return false
      }
      const b=rect(el)
      return b.width>=2&&b.height>=2
    }
    for(const role of ['purpose','primary']){
      const candidates=[...document.querySelectorAll('[data-'+role+']')].filter(shown)
      const el=candidates.find(n=>rect(n).top<vh&&rect(n).bottom>0)||candidates[0]
      if(!el){issue('Missing visible '+role);continue}
      const field=el.matches('input:not([type=button],[type=submit],[type=reset]),textarea,select')
      const title=trim(field?el.getAttribute('aria-label')||el.labels?.[0]?.innerText||el.placeholder:el.innerText||el.value||el.getAttribute('aria-label'))
      const s=getComputedStyle(el),b=rect(el),px=Math.round(parseFloat(s.fontSize)*10)/10
      const record=first[role]={text:title.slice(0,200),px,x:Math.round(b.left),y:Math.round(b.top),width:Math.round(b.width),bottom:Math.round(b.bottom)}
      if(!title)issue('Empty '+role)
      if(role==='purpose'){
        if(title.length>145)report.notes.push('Try reading the first sentence aloud. It is '+title.length+' characters.')
        if(px<14)issue('Offer text is only '+px+'px')
        if((s.overflowX!=='visible'&&el.clientWidth&&el.scrollWidth>el.clientWidth+3)||(s.overflowY!=='visible'&&el.clientHeight&&el.scrollHeight>el.clientHeight+3))report.notes.push('Inspect constrained offer copy at '+vw+'px')
      }
      if(b.left< -2||b.right>vw+2||b.top< -2||b.bottom>vh+2)issue(role+' outside the first screen at '+vw+'×'+vh+'px')
      if(role==='primary'){
        const action=el.closest('a,button,input,summary,select,[role="button"],[role="link"]')
        if(!action||action.matches(':disabled,[aria-disabled=true]')||action.tabIndex<0)issue('Primary action is not available to the keyboard')
        if(action?.matches('a')){
          record.target=action.getAttribute('href')||''
          if(!record.target||record.target==='#')issue('Missing destination for '+role)
          else if(/^#[a-zA-Z0-9_-]+$/.test(record.target)&&!document.getElementById(record.target.slice(1)))issue('Broken '+record.target)
        }
        if(b.width<35||b.height<35)report.notes.push('Small hit area for the first action')
        if(action){
          const hit=document.elementFromPoint(b.left+b.width*.5,b.top+b.height*.5)
          if(hit&&!action.contains(hit))issue('Another layer covers the primary action')
        }
      }
    }
  }
  if(report.overflow>2)report.problems.push('Page overflows by '+report.overflow+' px')
  if(limit&&report.count<8)report.problems.push('Only '+report.count+' visible sections, expected at least 8')
  if(limit&&total<vh*limit)report.notes.push('Check the pace across '+report.screens+' screens. Add evidence where a decision is missing. Do not pad the page.')
  return report
}

export async function inspectDepth(urls,{selectors,driver,wait=560,ink=false,focused=false,saveEnd}={}){
  const safe=urls.map(localUrl)
  const {startChrome,openTab,CPU_GL}=driver||await import('./lib/browser.mjs')
  const browser=startChrome({args:[...CPU_GL,'--mute-audio','--hide-scrollbars','--disable-extensions','--disable-background-networking']})
  const reports=[]
  try{
    await browser.ready
    await browser.call('Browser.setDownloadBehavior',{behavior:'deny'})
    for(const url of safe){
      const site={url,views:[]};reports.push(site)
      for(const [width,height,limit] of [[1440,900,7],[390,844,8],[320,760,0]]){
        const {browserContextId}=await browser.call('Target.createBrowserContext')
        const tab=await openTab(browser,browserContextId)
        const guard=await watchPage(browser,tab,url)
        const {call,evaluate}=tab
        try{
          await browser.call('Browser.setDownloadBehavior',{behavior:'deny',browserContextId})
          await Promise.all([call('Page.enable'),call('Runtime.enable'),call('Emulation.setDeviceMetricsOverride',{width,height,mobile:width<600,deviceScaleFactor:1}),call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})])
          const navigation=await call('Page.navigate',{url})
          if(navigation.errorText)throw Error(navigation.errorText)
          const deadline=Date.now()+60000
          let loaded=false
          do {
            await delay(110)
            loaded=await evaluate(expected=>location.origin===expected&&document.readyState==='complete',new URL(url).origin).catch(()=>false)
          }while(!loaded&&Date.now()<deadline)
          if(!loaded)throw Error('Local page did not finish loading for '+width+'px.')
          await evaluate(async ms=>{
            const pause=t=>new Promise(r=>setTimeout(r,t))
            await Promise.race([document.fonts.ready,pause(1400)])
            await pause(ms)
            for(let i=0;i<36;i++){
              window.scrollTo({top:i*innerHeight*.82,behavior:'instant'})
              await pause(75)
              if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)break
            }
            window.scrollTo({top:0,behavior:'instant'})
            await pause(ms)
          },wait)
          const targets=selectors??(focused?await evaluate(workspaceRoot):undefined)
          const info=await evaluate(measureDepth,{selectors:targets,limit:focused?0:limit,focused})
          if(focused){
            const measured=await evaluate(inspectDataSurfaces)
            info.tables=measured.tables
            info.notes.push(...measured.notes)
          }
          info.copy=await evaluate(inspectVisitorCopy,{focused})
          info.notes.push(...info.copy.notes.map(t=>'Copy · '+t))
          if(info.width!==width)info.problems.push('Incorrect viewport. Expected '+width+', saw '+info.width)
          if(ink){
            const {captureInk}=await import('./lib/reading-ink.mjs')
            const image=async()=> (await call('Page.captureScreenshot',{format:'png',captureBeyondViewport:false})).data
            info.ink=await captureInk({evaluate,image})
            for(const line of info.ink){
              if(line.manual)info.notes.push('Contrast · '+line.text+' · '+line.manual)
              else if(line.p05<line.min)info.notes.push('Contrast · '+line.text+' · '+line.p05+' on the sampled background, check against '+line.min)
            }
          }
          info.ending=await evaluate(inspectEnding,{focused,wait})
          if(saveEnd){
            const final=await call('Page.captureScreenshot',{format:'jpeg',quality:81,captureBeyondViewport:false,fromSurface:true})
            await saveEnd(info,Buffer.from(final.data,'base64'))
          }
          info.problems.push(...info.ending.problems.map(t=>'Footer · '+t))
          info.notes.push(...info.ending.notes.map(t=>'Footer · '+t))
          const check=guard.report()
          info.problems.push(...check.problems)
          info.notes.push(...check.notes)
          site.views.push(info)
        }finally{
          guard.stop()
          await tab.close().catch(()=>{})
          await browser.call('Target.disposeBrowserContext',{browserContextId}).catch(()=>{})
        }
      }
    }
  }finally{try{await browser.close()}catch{browser.kill()}}
  return reports
}
async function run(){
 const {values:v,positionals:targets}=parseArgs({allowPositionals:true,options:{focused:{type:'boolean'},plan:{type:'string'},selectors:{type:'string'},json:{type:'boolean'},ink:{type:'boolean'},help:{type:'boolean'},wait:{type:'string'}}})
 const usage='node depth.mjs --plan brief.json | http://127.0.0.1:3000/ [--selectors chapters.json] [--wait 900] [--ink] [--json]'
 const json=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''))
 if(v.help){console.log(usage);return}
 if(v.plan){
   const info=reviewPlan(json(v.plan),v.focused)
   console.log(v.json?JSON.stringify(info):info.count+' distinct visitor questions'+(info.problems.length?'\n'+info.problems.join('\n'):''))
   if(info.problems.length)process.exitCode=1
   return
 }
 if(!targets.length)throw Error(usage)
 const urls=targets.map(localUrl)
 const selectors=v.selectors?json(v.selectors):undefined
 if(selectors&&(!Array.isArray(selectors)||!selectors.length||!selectors.every(t=>typeof t==='string'&&t.trim())))throw Error('Expected an array of CSS selectors.')
 const wait=v.wait===undefined?560:Number(v.wait)
 if(!Number.isFinite(wait)||wait<0||wait>10000)throw Error('Choose a wait of 0–10000 ms.')
 const reports=await inspectDepth(urls,{selectors,wait,focused:v.focused,ink:v.ink})
 if(v.json)console.log(JSON.stringify(reports,null,2))
 for(const site of reports){
   if(!v.json)console.log(site.url)
   for(const v1 of site.views){
     if(v1.problems.length)process.exitCode=1
     if(!v.json)console.log(v1.width+' × '+v1.height+'   '+v1.count+' sections   '+v1.screens+' screens   '+(v1.problems.join(' / ')||'OK'),...v1.notes.map(n=>'\n   '+n))
     if(!v.json&&v1.ending.present){
       const end=v1.ending
       console.log('   Footer · '+end.height+' px · '+end.uniqueLinks+' destinations · '+end.actions+' actions · '+end.inView+' controls on the last screen')
     }
   }
 }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run().catch(e=>{console.error(e.message);process.exitCode=2})
