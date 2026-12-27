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
  const first=entryFrames(frames)
  if(first.length)photos.entry=Buffer.from(await tab.evaluate(renderEntry,first),'base64')
  const chosen=studyFrames(frames)
  if(chosen.length)photos.values=Buffer.from(await tab.evaluate(renderStudy,chosen),'base64')
  const inside=insideFrames(frames)
  if(inside.length)photos.inside=Buffer.from(await tab.evaluate(renderInside,inside),'base64')
}

// Judge a long page with neither its opening nor its closing viewport.
// Sample the same real scroll positions as the original run. Task states,
// movie samples and a return trip must never fill a missing scroll stop.
export function insideFrames(frames){
  const out=[]
  for(const mobile of [false,true]){
    const first=frames.find(f=>(mobile?f.width<600:f.width>=960)&&f.y===0&&f.step==null&&f.ms==null)
    if(!first)continue
    const {width,height}=first
    const stops=[first]
    for(const f of frames)
      if(f.width===width&&f.height===height&&f.ms==null&&f.step==null&&f.y>stops.at(-1).y)stops.push(f)
    const last=stops.at(-1).y
    const middle=stops.filter(f=>f.y>=height&&f.y+height<=last)
    // Keep an evenly spaced selection. Drop very near duplicates in a
    // short section. Four phone frames fit beside each other at 1x.
    const count=Math.min(4,middle.length)
    let previous=-Infinity
    for(let i=0;i<count;i++){
      const {y,data}=middle[count===1?0:Math.round(i*(middle.length-1)/(count-1))]
      if(y-previous<height*.45)continue
      out.push({width,height,y,data})
      previous=y
    }
  }
  return out
}

export async function renderInside(frames){
  const rows=[]
  let total=0,width=0
  for(const phone of [false,true]){
    const group=frames.filter(f=>phone===(f.width<600))
    if(!group.length)continue
    const limit=phone?4:2, max=phone?336:684
    const w=Math.min(max,Math.floor(740*group[0].width/group[0].height))
    const h=Math.round(group[0].height*w/group[0].width)
    for(let i=0;i<group.length;i+=limit){
      const items=group.slice(i,i+limit)
      rows.push({items,w,h,top:total})
      width=Math.max(width,(w+12)*items.length+12)
      total+=h+36
    }
  }
  if(!width)return null
  const sheet=document.createElement('canvas')
  sheet.width=width
  sheet.height=total+12
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#252525'
  ctx.fillRect(0,0,width,sheet.height)
  ctx.font='15px system-ui'
  ctx.fillStyle='#fafafa'
  ctx.imageSmoothingQuality='high'
  for(const {items,w,h,top}of rows){
    for(const [i,p]of items.entries()){
      const x=12+i*(w+12)
      const image=new Image()
      image.src='data:image/jpeg;base64,'+p.data
      await image.decode()
      ctx.fillText(p.width+'px    ↓ '+p.y+'px',x,top+25)
      ctx.drawImage(image,x,top+36,w,h)
    }
  }
  return sheet.toDataURL('image/jpeg',.92).split(',')[1]
}

// A narrow layout can keep its proportions in a thumbnail while losing
// the only words or pixels that make a product comparison intelligible.
// Use each width's very first impression. Never substitute a later state.
export function entryFrames(frames){
  const first=new Map()
  for(const f of frames){
    const {width,height,y,data}=f
    if(y!==0||f.step!=null||f.ms!=null||first.has(width)||!data||width<=0||height<=0)continue
    first.set(width,{width,height,y,data})
  }
  const widths=[...first.keys()].sort((a,b)=>a-b)
  const small=widths.filter(w=>w<600)
  const wide=widths.filter(w=>w>=960).at(-1)
  if(!small.length||(!wide&&small.length===1))return []
  const keys=new Set([small[0],small.at(-1),wide])
  return [...keys].filter(Boolean).map(w=>first.get(w))
}

export async function renderEntry(frames){
  if(!frames.length)return null
  const gap=12,head=36
  const columns=frames.map(({width,height,data})=>{
    const scale=Math.min(1,680/width,1080/height)
    return {width,data,w:Math.round(width*scale),h:Math.round(height*scale)}
  })
  const sheet=document.createElement('canvas')
  sheet.width=gap+columns.reduce((v,c)=>v+c.w+gap,0)
  sheet.height=head+gap+Math.max(...columns.map(c=>c.h))
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#252525'
  ctx.fillRect(0,0,sheet.width,sheet.height)
  ctx.font='15px system-ui'
  ctx.fillStyle='#fafafa'
  ctx.imageSmoothingQuality='high'
  let x=gap
  for(const {width,data,w,h}of columns){
    const image=new Image()
    image.src='data:image/jpeg;base64,'+data
    await image.decode()
    ctx.fillText(width+'px'+(width===w?'':' scaled'),x,head-10)
    ctx.drawImage(image,x,head,w,h)
    x+=w+gap
  }
  return sheet.toDataURL('image/jpeg',.94).split(',')[1]
}
