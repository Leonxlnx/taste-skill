// A proof for local type, kept separate from production layout.
;(()=>{
  const fit=el=>{
    el.style.removeProperty('font-size')
    el.style.removeProperty('outline')
    const s=getComputedStyle(el),upper=parseFloat(s.fontSize)
    const minimum=Math.min(upper,el.tagName==='H1'?30:22)
    const text=el.textContent.trim()
    const size=value=>{
      el.style.fontSize=value+'px'
      const height=el.getBoundingClientRect().height,line=parseFloat(getComputedStyle(el).lineHeight)
      return el.scrollWidth-el.clientWidth>1?Infinity:Math.max(1,Math.round(height/line))
    }
    const largest=(limit,floor)=>{
      if(size(upper)<=limit)return upper
      if(size(floor)>limit)return 0
      let lo=floor,hi=upper
      for(let i=0;i<13;i++){
         const mid=(lo+hi)/2
         if(size(mid)<=limit)lo=mid
         else hi=mid
      }
      return lo
    }
    const final=largest(1,Math.max(minimum,.67*upper))||largest(2,minimum)
    const lines=size(final||minimum)
    el.dataset.fit=!text?'empty':!Number.isFinite(lines)?'overflow':String(lines)
    if(!final||!text)el.style.outline='2px dashed #c73532'
  }
  let raf
  const visit=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{
    document.querySelectorAll('[data-fit]').forEach(fit)
    document.documentElement.dataset.measured='true'
  })}
  document.fonts.ready.then(visit)
  document.fonts.addEventListener('loadingdone',visit)
  addEventListener('resize',visit,{passive:true})
})()
