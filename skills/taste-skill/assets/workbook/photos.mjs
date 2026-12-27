// One pass in the isolated page. Compare exact raster sources here only.
// A large repeat is a reason to compare the views, never a quality verdict.
export function photoScan() {
  const w=innerWidth,h=innerHeight,root=document.querySelector('main')||document.body
  if(!root||w<960||h<480)return null
  const images=root.querySelectorAll('img')
  if(images.length<3||images.length>240)return null
  const skip='[hidden],[inert],dialog,[role=dialog],[aria-modal=true],nav,header,footer,aside,form,details,li,table,[role=grid],[role=application],[role=contentinfo],[data-journey=result]'
  const groups=new Map()
  for(const img of images){
    // Offscreen lazy images may have no currentSrc yet. Never force a decode.
    const src=img.currentSrc||(!img.srcset&&!img.closest('picture')&&img.src)
    if(!src||!/^(?:https?|file):[^?#]+\.(?:jpe?g|webp|avif|png)(?:[?#]|$)/i.test(src)||
       img.complete&&!img.naturalWidth||img.closest(skip))continue
    if(!groups.has(src))groups.set(src,[])
    groups.get(src).push(img)
  }
  function frame(img){
    const part=img.closest('section,article,[role=region]')
    if(!part||part.closest('[aria-hidden=true]')||part.querySelector('h1,form,[role=form]')||
       !part.querySelector('h2,[role=heading][aria-level="2"]'))return
    const raw=img.getBoundingClientRect()
    let {left,right,top,bottom}=raw
    for(let n=img;n&&n!==document.body;n=n.parentElement){
      const s=getComputedStyle(n)
      if(s.display==='none'||s.visibility!=='visible'||s.contentVisibility==='hidden'||+s.opacity<.1||
         s.position==='fixed'||s.position==='sticky'||s.clipPath!=='none'||s.maskImage!=='none')return
      if(n===img||s.overflowX==='visible'&&s.overflowY==='visible')continue
      const r=n.getBoundingClientRect()
      if(s.overflowX!=='visible'){left=Math.max(left,r.left);right=Math.min(right,r.right)}
      if(s.overflowY!=='visible'){top=Math.max(top,r.top);bottom=Math.min(bottom,r.bottom)}
    }
    const width=right-left,height=bottom-top
    if(left<-.03*w||right>1.03*w||top+scrollY<.66*h||width<w*.23||height<h*.15||width*height<w*h*.06)return
    // An enlarged decorative detail can be visible in a clipped sibling.
    const hidden=img.closest('[aria-hidden=true]')
    if(hidden&&(hidden!==img.parentElement||width*height>raw.width*raw.height*.65))return
    return {left,right,top,bottom,part,owner:img.closest('figure,button,a,[role=img]')||img}
  }
  const separate=(a,b)=>a.owner!==b.owner&&(a.bottom<=b.top||b.bottom<=a.top||a.right<=b.left||b.right<=a.left)
  for(const group of groups.values()){
    if(group.length<3)continue
    const frames=group.map(frame).filter(Boolean).sort((a,b)=>a.top-b.top)
    for(let i=2;i<frames.length;i++){
      const [a,b,c]=frames.slice(i-2,i+1)
      if(c.top-a.top>3*h||!separate(a,b)||!separate(a,c)||!separate(b,c))continue
      if(a.part!==b.part&&b.part!==c.part&&a.part!==c.part)continue
      const first=Math.round(a.top+scrollY),last=Math.round(c.top+scrollY)
      return {
        where:'images near '+first+(last-first>h?' and '+last:'')+'px',
        what:'Three large views use the same image. Which detail or choice does each add? Keep useful comparisons. Try removing one view and check what the reader can still see and do.'
      }
    }
  }
  return null
}
