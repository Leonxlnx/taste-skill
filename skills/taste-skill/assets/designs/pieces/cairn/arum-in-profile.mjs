export const meta={
  id:'arum-in-profile',title:'Arum in profile',kind:'component',ratio:1.28,
  tags:['poetry','macro','botanical photography','reading'],
  use:'Set a short free verse against the measured edge of a pale flower on a dark ground. Each line opens a closer reading of the corresponding band in the photograph.',
  interaction:'Pick a line, touch the flower at the same height, or step through the poem with the arrow keys.',
  defaults:{font:'Instrument Serif, Georgia, serif',paper:'#170509',ink:'#f6e8df',accent:'#ff9c8b',images:['@garden/1'],alt:'An arum lily in side light',
    lines:['By evening','the white lip','holds the last','of the light.','I leave the room','to the flower.'],focus:2,magnification:1.6,duration:3200}
}
export function mount(root,p,api){
  api.css(`
    .reading{position:absolute;inset:0;isolation:isolate}
    .flower{position:absolute;inset:0;pointer-events:none}
    .flower img{display:block;position:absolute;max-width:none;transform-origin:0 0;mask-image:linear-gradient(90deg,transparent,#000 16%);user-select:none;will-change:transform}
    .flower:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,var(--paper) 0%,var(--paper) 22%,transparent 63%);pointer-events:none}
    .verse{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:0;isolation:isolate}
    button{position:relative;display:block;background:transparent;border:0;text-align:right;padding:0;cursor:pointer;line-height:1.04;letter-spacing:-.026em}
    .phrase{position:absolute;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:var(--space);right:var(--offset);top:50%;transform:translateY(-50%);padding:.1em .07em}
    button:hover .phrase,button:focus-visible .phrase{color:var(--accent)}
    button:focus-visible{outline:0}
    button:focus-visible .phrase{text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:1px}
    .tip{position:absolute;display:block;top:50%;left:calc(100% - var(--offset) + 1.1cqw);width:3.1cqw;height:1px;background:var(--accent);transform-origin:left center}
    @container(aspect-ratio < 1/1){
      .flower:after{background:linear-gradient(90deg,var(--paper),color-mix(in srgb,var(--paper) 78%,transparent) 44%,transparent 81%)}
    }
  `)
  const lines=Array.isArray(p.lines)&&p.lines.length?p.lines.slice(0,12).map(String):meta.defaults.lines
  const figure=api.el('div',{class:'reading'},root)
  const photo=api.el('div',{class:'flower'},figure)
  const image=api.el('img',{src:p.images?.[0],alt:p.alt,draggable:false},photo)
  const verse=api.el('div',{class:'verse',role:'group','aria-label':'Read the poem line by line'},figure)
  const index=x=>Math.round(Math.max(0,Math.min(lines.length-1,Number(x)||0)))
  const initial=index(p.focus)
  const enlarged=Math.max(1,Math.min(3,Number(p.magnification)||1.5))
  const rows=lines.map((text,i)=>{
    const button=api.el('button',{type:'button',title:text,'aria-label':text||'Line '+(i+1)},verse)
    const span=api.el('span',{class:'phrase'},button,text)
    const tip=api.el('i',{class:'tip','aria-hidden':true},button)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      const next={ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:lines.length-1}[e.key]
      if(next==null)return
      e.preventDefault()
      rows[index(next)].button.focus({preventScroll:true})
      choose(index(next))
    })
    return{button,span,tip}
  })
  let w=0,h=0,position=initial,zoom=1
  let edge=[]
  // Store the silhouette in source coordinates. Reflow follows the same contour at every zoom.
  function trace(){
    if(!image.naturalWidth)return
    const strip=api.el('canvas',{width:180,height:240})
    const brush=strip.getContext('2d',{willReadFrequently:true})
    try{
      brush.drawImage(image,0,0,180,240)
      const data=brush.getImageData(0,0,180,240).data
      const light=(x,y)=>{
        const i=(180*y+x)*4
        return (data[i]+2*data[i+1]+data[i+2])/4
      }
      const raw=[]
      for(let y=0;y<240;y++){
        const black=light(0,y)
        let x=0
        while(x<160&&(light(x,y)<black+31||light(x+1,y)<black+31))x++
        raw.push((x>=160?88:x)/180)
      }
      edge=raw.map((_,i)=>{
        const band=raw.slice(Math.max(0,i-8),i+9).sort((a,b)=>a-b)
        return band[Math.floor(band.length*.27)]
      })
    }catch{edge=[]}
    render(position,zoom)
  }
  function render(value,z){
    position=value;zoom=z
    if(!w||!h)return
    const tall=w<h
    const spacing=Math.min(h*(tall?.68:.78)/lines.length,w*(tall?.118:.085),h*.16)
    const rowY=i=>h*.5+spacing*(i-(lines.length-1)*.5)
    const ratio=image.naturalWidth?image.naturalWidth/image.naturalHeight:.75
    const width=Math.max(h*ratio,w*(tall?.79:.605)),height=width/ratio
    const startX=w*(tall?.29:.405)-Math.max(0,width-w*.66)*(tall?.26:.18)
    const startY=(h-height)*.46
    const left=startX-(z-1)*width*.36,top=startY-(z-1)*(rowY(value)-startY)
    image.style.width=width+'px';image.style.height=height+'px'
    image.style.transform='translate('+left+'px,'+top+'px) scale('+z+')'
    const base=Math.min(spacing*.9,w*(tall?.088:.067))
    const longest=Math.max(1,...lines.map(s=>s.length))
    const size=Math.max(base*.54,Math.min(base,w*(tall?1.32:1.07)/longest))
    for(const [i,{button,span,tip}] of rows.entries()){
      const at=Math.max(0,Math.min(239,Math.round((rowY(i)-top)/(height*z)*239)))
      const bound=edge[at]??(.24+.08*Math.cos(i))
      const here=(left+bound*width*z)/w
      const strength=Math.max(0,1-Math.abs(value-i))
      const end=Math.min(tall?.738:.599,Math.max(tall?.49:.405,here-.06))+.02*strength
      button.style.setProperty('--offset',(100-100*end)+'%')
      button.style.setProperty('--space',(100*end-3)+'%')
      button.style.height=spacing+'px'
      button.style.fontSize=size+'px'
      button.style.color=i===Math.round(value)?'var(--accent)':'var(--ink)'
      button.setAttribute('aria-pressed',String(i===Math.round(value)))
      span.style.opacity=.73+.27*strength
      tip.style.transform='scaleX('+strength+')'
    }
  }
  function choose(i){
    const from=position,start=zoom
    const target=Math.abs(i-from)<.01&&zoom>1.01?1:enlarged
    api.tween(p.duration*.32,t=>{
      const s=.5-.5*Math.cos(t*Math.PI)
      render(from+(i-from)*s,start+(target-start)*s)
    })
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  api.on(image,'load',trace)
  api.resize((width,height)=>{w=width;h=height;render(position,zoom)})
  if(image.complete)trace()
  function seek(t){
    const s=.5-.5*Math.cos(t*Math.PI)
    render(initial+(lines.length-1-initial)*s,1+(enlarged-1)*s)
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
