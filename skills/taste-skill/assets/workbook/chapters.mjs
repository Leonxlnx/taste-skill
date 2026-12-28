// The sections are read once, on a full-size public page. Return anonymous
// geometry only. Do not fetch media, scroll, inspect copy or guess quality.
export function chapterScan() {
  const width=innerWidth,height=innerHeight
  const root=document.querySelector('main')||document.body
  if(!root||width<960||height<480)return []
  const skip='[hidden],[inert],[aria-hidden=true],dialog,aside,nav,footer,details,form,table,li,[role=listitem],[role=tabpanel],[role=dialog],[role=navigation],[role=contentinfo]'
  const heading='h2,[role=heading][aria-level="2"]'
  const candidates=root.querySelectorAll(heading)
  if(candidates.length<3||candidates.length>70)return []
  const visible=(el,section)=>{
    if(el.closest(skip))return false
    for(let n=el;n;n=n.parentElement) {
      const css=getComputedStyle(n)
      if(css.visibility!=='visible'||Number(css.opacity)<.08||css.position==='fixed'||css.position==='sticky')return false
      if(n===section)break
    }
    return true
  }
  const lines=document.createRange()
  const results=[]
  for(const node of candidates){
    const region=node.closest('section,article,[role=region]')
    if(!region || region.querySelectorAll(heading).length>1)continue
    const box=region.getBoundingClientRect()
    // Skip the hero, short callouts, grids of cards and offstage slides.
    const top=scrollY+box.top
    if(top<.66*height||box.height<height*.46||box.height>height*2.7||
        box.left<-.04*width||box.right>1.04*width||box.width<width*.68)continue
    const font=parseFloat(getComputedStyle(node).fontSize)
    if(font<29||font>width*.13||!visible(node,root))continue
    lines.selectNodeContents(node)
    const title=lines.getBoundingClientRect()
    const y=title.top-box.top
    if(title.height<18||title.width<42||title.left<0||title.right>width||y<0||y>box.height*.7)continue
    const maxArea=width*height
    let best=null,area=0
    const works=region.querySelectorAll('img,video,canvas,figure,pre,svg,[role=img],iframe')
    if(works.length>64)continue
    for(const item of works) {
      if(node.contains(item)||item.contains(node))continue
      const r=item.getBoundingClientRect()
      if(r.width<width*.24||r.height<height*.21||r.width*r.height<maxArea*.1||
          r.left<-.04*width||r.right>width*1.04||r.top<box.top-20||r.bottom>box.bottom+20||
          r.width*r.height<=area||!visible(item,region))continue
      area=r.width*r.height
      best=r
    }
    if(!best)continue
    // A title that overlaps a large image belongs to that image. A separate
    // caption above a wide view is different even when it uses the same face.
    const beneath=best.top>=title.bottom-3 && best.top-title.bottom<height*.39
    const separated=title.right<best.left+4||title.left>best.right-4
    let kind=''
    if(separated&&best.width<.67*width&&best.top<title.bottom+height*.09&&best.bottom>title.top+height*.09)
      kind='paired'
    else if(beneath&&best.width>=.57*width){
      if(Math.abs((title.left+title.right)*.5-width*.5)<.065*width)kind='centered'
      else if(title.left<.24*width&&title.right<.8*width)kind='aligned'
    }
    if(!kind)continue
    results.push({kind,y:Math.round(scrollY+title.top),scale:Math.round(font)})
  }
  return results.sort((a,b)=>a.y-b.y)
}

// Compare complete sequences. A different scale, one exception or an isolated
// pair should not pressure the designer into alternating layouts.
export function chapterReview(rows,height) {
  if(!Array.isArray(rows)||rows.length<3||!(height>0))return
  for(let i=0;i+2<rows.length;i++){
    const [a,b,c]=rows.slice(i,i+3)
    if(!['paired','centered','aligned'].includes(a.kind)||a.kind!==b.kind||b.kind!==c.kind)continue
    if(Math.max(a.scale,b.scale,c.scale)>1.21*Math.min(a.scale,b.scale,c.scale))continue
    if([b.y-a.y,c.y-b.y].some(delta=>!(delta>=.39*height&&delta<=1.56*height)))continue
    const detail=a.kind==='paired'?'a title beside a separate visual':a.kind==='centered'?'a centered title above a wide visual':'a left title above a wide visual'
    return {
      where:'headings near '+a.y+', '+b.y+' and '+c.y+'px',
      what:'Three sections repeat '+detail+' at the same scale. Keep a deliberate series. Otherwise try removing the middle heading and letting the work explain its strongest difference. Compare both views before keeping the edit.'
    }
  }
}
