export const meta = {
  id:'contour-column',title:'Contour column',kind:'component',ratio:1.55,
  tags:['typesetting','text wrap','publishing','photo placement'],
  use:'Move a circular photograph through a paragraph. The compositor shapes each line around the actual contour and finds a measure that keeps the passage in view.',
  interaction:'Drag the photograph, tap the page, or use the arrow keys to position it. Shift makes a larger move. Escape resets the composition.',
  defaults:{
    paper:'#fffefa',ink:'#161725',accent:'#3043bd',font:'Newsreader, Georgia, serif',images:['@cosmos/0'],
    text:'Neptune was the colour of the ink in my father’s pen. On the first page of his atlas, he had drawn the path from our house to the edge of the sky. A small blue dot marked the place where we would meet.',
    size:61,duration:4100
  }
}

export function mount(root,p,api){
  const words=String(p.text||meta.defaults.text).trim().split(/\s+/)
  const clamp=x=>Math.min(1,Math.max(0,x))
  const initial=[.54,.48]
  api.css(`
    .field{position:absolute;inset:0;cursor:crosshair;user-select:none;isolation:isolate}
    .orb{position:absolute;border-radius:50%;overflow:hidden;touch-action:none;cursor:grab;padding:0;border:0;background:var(--accent);transform:translate(-50%,-50%)}
    .orb:active{cursor:grabbing}
    .orb:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
    .orb img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;transform:scale(1.158);transform-origin:49% 51%}
    .line{position:absolute;white-space:pre;line-height:1;font-optical-sizing:none;font-kerning:normal;display:flex;align-items:center;pointer-events:none}
    .lead{color:var(--accent)}
    .segment{display:inline-block;transform-origin:left center}
  `)
  const page=api.el('div',{class:'field'},root)
  const article=api.el('div',{role:'article','aria-label':words.join(' ')},page)
  const photo=api.el('button',{class:'orb',type:'button','aria-label':'Position photograph with arrow keys. Press Enter to recenter.'},page)
  if(p.images?.length)api.el('img',{src:p.images[0],alt:'',draggable:false},photo)
  const ctx=api.el('canvas').getContext('2d')
  const rows=[]
  let w=0,h=0,r=0,m=0,space=0,units=[],x=initial[0],y=initial[1],cx=0,cy=0,grab
  function measure(){
    w=page.clientWidth
    h=page.clientHeight
    m=Math.min(w,h)*.061
    r=Math.min(w*.70,h)*Math.min(.36,Math.max(.09,Number(p.size)/200||.3))
    ctx.font='100px '+p.font
    units=words.map(word=>ctx.measureText(word).width/100)
    space=ctx.measureText(' ').width/100
    photo.style.width=photo.style.height=(r*2)+'px'
    position(x,y)
  }
  // Intersect each horizontal band with a padded disk, using the point nearest its equator.
  function compose(lines,scale=.85){
    const pitch=(h-2*m)/lines,em=pitch*scale
    const radius=r+Math.min(em*.6,m*.8)
    let word=0
    const pieces=[]
    for(let i=0;i<lines&&word<words.length;i++){
      const top=m+pitch*i
      const dy=Math.max(0,Math.abs(top+pitch*.5-cy)-pitch*.42)
      const half=Math.sqrt(Math.max(0,radius**2-dy**2))
      const columns=half?[[m,cx-half],[cx+half,w-m]]:[[m,w-m]]
      for(const [a,b] of columns){
        const width=b-a
        if(width<em*.9||word>=words.length)continue
        const start=word
        let used=0
        while(word<words.length){
          const add=(units[word]+(word>start?space:0))*em
          if(used+add>width*.992)break
          used+=add
          word++
        }
        if(start===word)continue
        pieces.push({x:a,y:top,width,pitch,em,used,start,end:word})
      }
    }
    return {fits:word===words.length,pieces}
  }
  function position(u,v){
    x=clamp(u);y=clamp(v)
    cx=m+r+(w-2*m-2*r)*x
    cy=m+r+(h-2*m-2*r)*y
    photo.style.left=cx+'px'
    photo.style.top=cy+'px'
    if(!w||!h)return
    let fit
    for(let n=2;n<=96;n++){
      fit=compose(n)
      if(fit.fits){
        // Use the available leading to avoid an empty final line after a reflow.
        if(fit.pieces.at(-1)?.y<h-m-(h-2*m)/n*1.5){
          for(let factor=.93;factor>.85;factor-=.01){
            const candidate=compose(n,factor)
            if(candidate.fits){fit=candidate;break}
          }
        }
        break
      }
    }
    fit.pieces.forEach(({x,y,width,pitch,em,used,start,end},i)=>{
      if(!rows[i]){
        const row=api.el('div',{class:'line','aria-hidden':true},article)
        const text=api.el('span',{class:'segment'},row)
        rows.push({row,text})
      }
      const {row,text}=rows[i]
      row.style.display='flex'
      row.style.left=x+'px'
      row.style.top=(y+pitch*.055)+'px'
      row.style.width=width+'px'
      row.style.height=pitch+'px'
      row.style.fontSize=em+'px'
      const gaps=end-start-1
      const extra=gaps&&end<words.length?Math.min(em*.43,(width-used)/gaps):0
      text.style.wordSpacing=extra+'px'
      text.classList.toggle('lead',start===0)
      text.textContent=words.slice(start,end).join(' ')
    })
    for(let i=fit.pieces.length;i<rows.length;i++)rows[i].row.style.display='none'
  }
  function report(){
    const index=Math.round(100*x)+101*Math.round(100*y)
    root.dispatchEvent(new CustomEvent('select',{detail:{index,x,y},bubbles:true,composed:true}))
  }
  function go(u,v){
    const a=x,b=y
    api.tween(Math.min(680,p.duration*.24),t=>{
      const k=t*t*(3-2*t)
      position(a+(u-a)*k,b+(v-b)*k)
      if(t===1)report()
    })
  }
  function coordinates(e){
    const box=page.getBoundingClientRect()
    return [(e.clientX-box.left)*w/box.width,(e.clientY-box.top)*h/box.height]
  }
  api.on(photo,'pointerdown',e=>{
    if(e.button!==0)return
    api.stop()
    const [u,v]=coordinates(e)
    grab=[u-cx,v-cy,e.pointerId]
    photo.setPointerCapture(e.pointerId)
  })
  api.on(photo,'pointermove',e=>{
    if(grab?.[2]!==e.pointerId)return
    const [u,v]=coordinates(e)
    position((u-grab[0]-m-r)/(w-2*m-2*r),(v-grab[1]-m-r)/(h-2*m-2*r))
  })
  api.on(photo,'lostpointercapture',()=>{grab=null;report()})
  api.on(page,'click',e=>{
    if(e.target===photo||photo.contains(e.target)){
      if(!e.detail)go(.5,.5)
      return
    }
    const [u,v]=coordinates(e)
    go(clamp((u-m-r)/(w-2*m-2*r)),clamp((v-m-r)/(h-2*m-2*r)))
  })
  api.on(photo,'keydown',e=>{
    if(e.key==='Escape'){go(...initial);return}
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
    if(!dir)return
    e.preventDefault()
    api.stop()
    const d=e.shiftKey ? .18 : .04
    position(x+dir[0]*d,y+dir[1]*d)
    report()
  })
  api.resize(measure)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  function seek(t){position(.5-.39*Math.cos(Math.PI*t),.5+.47*Math.sin(2*Math.PI*t))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
