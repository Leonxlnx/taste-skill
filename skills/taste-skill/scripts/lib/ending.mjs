// Read the page in its final position. This runs inside a trusted local browser.
// Never click links, fetch profiles, submit forms or return visitor-supplied values.
// Ending is a separate observation. A useful footer earns no section credit.
export async function inspectEnding({focused=false,wait=180}={}){
  const report={present:false,notes:[],problems:[]}
  const trim=t=>String(t||'').trim()
  const pause=n=>new Promise(r=>setTimeout(r,n))
  const box=e=>e.getBoundingClientRect()
  function visible(e){
    if(!e||!e.getClientRects().length)return false
    for(let n=e;n;n=n.parentElement){
      const s=getComputedStyle(n)
      if(s.display==='none'||s.visibility==='hidden'||s.visibility==='collapse'||+s.opacity<.01)return false
    }
    const b=box(e)
    return b.width>1&&b.height>1
  }
  // The first jump can trigger a deferred photo or a lazily mounted footer.
  for(let i=0;i<3;i++){
    const end=document.scrollingElement?.scrollHeight||document.documentElement.scrollHeight
    window.scrollTo({top:end,behavior:'instant'})
    await pause(i===0?Math.max(80,Math.min(wait,500)):75)
    if((document.scrollingElement?.scrollHeight||0)<=scrollY+innerHeight+2)break
  }
  const landmarks=[...document.querySelectorAll('footer,[role=contentinfo]')].filter(e=>
    visible(e)&&!e.closest('dialog,[inert],[hidden]')&&
      (e.getAttribute('role')==='contentinfo'||!e.closest('article,aside,nav,section,[role=article],[role=navigation]')))
  if(!landmarks.length){
    if(!focused)report.notes.push('No visible page footer. Inspect the final viewport for a clear next step and a meaningful close.')
    return report
  }
  const foot=landmarks.at(-1),b=box(foot)
  const controls='a[href],button,summary,input[type=submit],input[type=button],input[type=image],[role=link],[role=button]'
  const elements=[...foot.querySelectorAll(controls)].filter(e=>visible(e)&&!e.closest('[inert]')&&!e.matches(':disabled,[aria-disabled=true]'))
  const count=sel=>[...foot.querySelectorAll(sel)].filter(visible).length
  Object.assign(report,{present:true,height:Math.round(b.height),landmarks:landmarks.length,
    groups:count('nav,address,form,details,[role=navigation],[role=group]'),
    controls:elements.length,inView:0,links:0,actions:0,uniqueLinks:0,social:0,contacts:0,
    iconOnly:0,noName:0,obscured:0,clipped:0,placeholders:0,missingTargets:0,hashRoutes:0,platformRoots:0,top:0})
  const links=new Set()
  const platforms=/^(?:[a-z0-9-]+\.)*(?:instagram\.com|x\.com|twitter\.com|facebook\.com|linkedin\.com|youtube\.com|tiktok\.com|github\.com|pinterest\.com|threads\.(?:net|com)|bsky\.app|dribbble\.com|behance\.net|vimeo\.com|soundcloud\.com)$/i
  const label=e=>trim(e.getAttribute('aria-label'))||trim(e.getAttribute('title'))||
    trim(e.getAttribute('alt'))||trim(e.matches('input')&&e.value)||
    trim(e.getAttribute('aria-labelledby')).split(/\s+/).some(id=>id&&trim(document.getElementById(id)?.textContent))||
    [...e.querySelectorAll('[aria-label],img[alt],svg title')].some(n=>
      !n.closest('[aria-hidden=true]')&&(trim(n.getAttribute('aria-label'))||trim(n.getAttribute('alt'))||trim(n.textContent)))
  for(const el of elements){
    const r=box(el),t=trim(el.innerText)
    if(!t){
      report.iconOnly++
      if(!label(el)||el.closest('[aria-hidden=true]'))report.noName++
    }
    // Sample the area the visitor could actually tap in this last screen.
    let x1=Math.max(0,r.left),x2=Math.min(innerWidth,r.right),y1=Math.max(0,r.top),y2=Math.min(innerHeight,r.bottom)
    if(x2-x1>=5&&y2-y1>=5){
      report.inView++
      if(![.5,.25,.75].some(p=>el.contains(document.elementFromPoint(x1+p*(x2-x1),y1+.5*(y2-y1)))))report.obscured++
    }
    for(let parent=el.parentElement;parent;parent=parent.parentElement){
      const rect=box(parent),s=getComputedStyle(parent)
      // Non-scrolling masks can crop controls without causing document overflow.
      const cutsX=/^(?:hidden|clip)$/.test(s.overflowX)&&(r.left<rect.left-2||r.right>rect.right+2)
      const cutsY=/^(?:hidden|clip)$/.test(s.overflowY)&&(r.top<rect.top-2||r.bottom>rect.bottom+2)
      if(cutsX||cutsY){report.clipped++;break}
      if(parent===foot)break
    }
    if(!el.matches('a[href]')){report.actions++;continue}
    report.links++
    const raw=trim(el.getAttribute('href'))
    if(!raw||/^javascript:/i.test(raw)){report.placeholders++;continue}
    let u
    try{u=new URL(raw,document.baseURI)}catch{report.placeholders++;continue}
    const here=u.origin===location.origin&&u.pathname===location.pathname&&u.search===location.search
    if(here&&raw.includes('#')){
      let fragment=u.hash.slice(1)
      try{fragment=decodeURIComponent(fragment)}catch{}
      if(!fragment||fragment.toLowerCase()==='top')report.top++
      else if(!fragment.includes(':~:text=')&&!document.getElementById(fragment)&&
        ![...document.getElementsByName(fragment)].some(n=>n.localName==='a')){
        if(fragment.includes('/')||fragment.startsWith('!'))report.hashRoutes++
        else report.missingTargets++
      }
    }
    if(u.protocol==='mailto:'||u.protocol==='tel:'){
      if(!trim(u.pathname)&&!(u.protocol==='mailto:'&&u.search))report.placeholders++
      else report.contacts++
    }
    if(platforms.test(u.hostname)){
      report.social++
      if(!u.pathname.replaceAll('/','')&&!u.search&&!u.hash)report.platformRoots++
    }
    links.add(u.href)
  }
  report.uniqueLinks=links.size
  const note=(n,t)=>{if(n)report.notes.push(n+' '+t)}
  if(report.placeholders)report.problems.push(report.placeholders+' empty, invalid or script-only footer destinations. Supply the actual link or a functional button.')
  note(report.noName,'icon controls lack an apparent accessible name. Check the accessibility tree.')
  note(report.platformRoots,'social destinations lead to a platform home. Verify the profile or remove the shortcut.')
  note(report.missingTargets,'fragment links have no matching in-page anchor. Check routing and navigation.')
  note(report.clipped,'controls extend past a clipping parent. Inspect them on screen.')
  note(report.obscured,'controls fail the last-screen hit test. Check for an overlay or wrapped link.')
  if(!focused){
    if(b.top>innerHeight-2||b.bottom<2)report.notes.push('Page footer is outside the last screen. Check the end of the actual reading path.')
    if(!report.controls||(!report.actions&&report.top===report.links))
      report.notes.push('No enabled onward path beyond a possible return to the top. Check the preceding action, contact information or a useful takeaway.')
    if(!report.actions&&report.links>=3&&report.uniqueLinks<=1)
      report.notes.push('Several links lead to the same destination. Remove repetition or provide specific destinations.')
    if(!report.groups&&b.height<innerHeight*.14&&report.uniqueLinks+report.actions<4)
      report.notes.push('This looks like a narrow signing strip. Check the preceding frame for useful navigation and a recognisable detail from the brand.')
  }
  return report
}
