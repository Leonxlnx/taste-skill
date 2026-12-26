// Build a color and value study from the screenshots look already took.
// It has no access to the page, file paths or URLs. A few actual scroll
// positions are more useful than stitching together a fictional viewport.
export function studyFrames(frames) {
  const out=[]
  for(const mobile of [false,true]){
    const first=frames.find(f=>(mobile?f.width<600:f.width>=960)&&f.y===0&&f.step==null&&f.ms==null)
    if(!first)continue
    const stops=[first]
    for(const f of frames)
      if(f.width===first.width&&f.height===first.height&&f.ms==null&&f.step==null&&f.y>stops.at(-1).y)stops.push(f)
    if(stops.length<2)continue
    const end=stops.length-1
    for(let i=0;i<=Math.min(3,end);i++){
      const {width,height,y,data}=stops[Math.round(i*end/Math.min(3,end))]
      out.push({width,height,y,data})
    }
  }
  return out
}

export async function renderStudy(frames){
  const gap=12,label=24
  const lines=[]
  let h=0,w=0
  for(const mobile of [false,true]){
    const items=frames.filter(f=>mobile===(f.width<600))
    if(!items.length)continue
    const fw=mobile?152:344
    const fh=Math.min(420,Math.round(items[0].height*fw/items[0].width))
    const rowWidth=(fw+gap)*items.length-gap
    lines.push({items,fw,fh,rowWidth,y:h+gap+label,mobile})
    w=Math.max(w,rowWidth)
    h+=gap*3+label+fh+(mobile?0:fh+gap)
  }
  if(!w)return null
  const picture=document.createElement('canvas'),small=document.createElement('canvas')
  picture.width=w+2*gap
  picture.height=h
  const ctx=picture.getContext('2d'),thumb=small.getContext('2d')
  ctx.fillStyle='#252525'
  ctx.fillRect(0,0,picture.width,h)
  ctx.font='14px system-ui'
  ctx.fillStyle='#f8f8f8'
  ctx.imageSmoothingQuality='high'
  for(const {items,fw,fh,y,mobile} of lines){
    for(const [i,p] of items.entries()){
      const x=gap+(fw+gap)*i, image=new Image()
      image.src='data:image/jpeg;base64,'+p.data
      await image.decode()
      ctx.fillText(p.width+'px    ↓ '+p.y+'px',x,y-8)
      ctx.drawImage(image,x,y,fw,fh)
      if(mobile)continue
      // Suppress words and interface chrome, preserve the relative size
      // and value of major shapes. No good/bad thresholds or color score.
      small.width=32
      small.height=Math.max(2,Math.round(32*fh/fw))
      thumb.imageSmoothingQuality='high'
      thumb.drawImage(image,0,0,small.width,small.height)
      ctx.save()
      ctx.filter='grayscale(100%)'
      ctx.drawImage(small,x,y+fh+gap,fw,fh)
      ctx.restore()
    }
  }
  return picture.toDataURL('image/jpeg',.92).split(',')[1]
}

export async function study(tab,frames,photos){
  const chosen=studyFrames(frames)
  if(chosen.length)photos.values=Buffer.from(await tab.evaluate(renderStudy,chosen),'base64')
}
