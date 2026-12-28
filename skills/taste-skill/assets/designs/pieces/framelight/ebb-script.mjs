export const meta={
  id:'ebb-script',title:'Ebb script',kind:'component',
  tags:['water','refraction','type','ocean'],
  use:'Join a seascape and its chapter title in a single moving reflection.',
  interaction:'Scrub horizontally through the tide cycle. Move vertically over the water to change the reflections. Arrow keys move between tides.',
  ratio:1.75,
  defaults:{paper:'#051a21',ink:'#f6f7ed',accent:'#95c9c4',font:'Bodoni Moda, Georgia, serif',
    images:['@coast/8','@coast/5','@coast/0'],tides:['Ebb','Slack','Flood'],duration:3100}
}
export function mount(root,p,api){
  api.css(`
   .water{display:block;position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y pinch-zoom;padding:0;border:0;background:var(--paper)}
   .water:focus-visible{outline-offset:-5px;color:var(--ink)}
   .water canvas{display:block;width:100%;height:100%;pointer-events:none}
  `)
  const {el,on}=api
  const water=el('button',{class:'water',type:'button'},root)
  const output=el('canvas',{'aria-hidden':true},water),sheet=el('canvas')
  const ctx=output.getContext('2d',{alpha:false}),art=sheet.getContext('2d',{alpha:false})
  const frames=meta.defaults.tides.map((word,i)=>{
    const image=el('img',{src:p.images[i%p.images.length],alt:'',draggable:false})
    on(image,'load',()=>render(pos))
    return {image,word:String(p.tides?.[i]||word)}
  })
  let w=1,h=1,pos=0,index=0,breeze=0,grab
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>x*x*(3-2*x)
  function paint(frame,i,d,opacity,line){
    if(opacity<=0)return
    const {image,word}=frame,phone=w<h
    const x=(phone?.286:.368)*w+d*.064*w
    const W=(phone?.638:.515)*w
    const H=h*(phone?.443:.458)
    art.save()
    art.globalAlpha=opacity
    if(image.naturalWidth&&image.naturalHeight){
      const size=Math.max(W/image.naturalWidth,H/image.naturalHeight)*(1.07+.29*Math.abs(d))
      const iw=size*image.naturalWidth,ih=size*image.naturalHeight
      art.save()
      art.beginPath();art.rect(x,line-H,W,H+1);art.clip()
      art.drawImage(image,x-(iw-W)*(.5+d*.27),line-H-(ih-H)*[.53,.54,.51][i],iw,ih)
      art.restore()
    }
    const font=Math.min(h*.388,w*.326)
    art.font=font+'px '+p.font
    const glyphs=art.measureText(word)
    const fit=Math.min(1,(phone?.79:.67)*w/Math.max(1,glyphs.width))
    art.fillStyle=p.ink
    art.textBaseline='alphabetic'
    art.translate((phone?.068:.089)*w-d*.104*w,line-h*(.021+.075*d))
    art.scale(fit,fit)
    art.fillText(word,0,0)
    art.restore()
  }
  function render(q){
    pos=q
    const current=Math.floor(q),part=q-current
    const agitation=Math.sin(part*Math.PI)**2
    const blend=smooth(clamp((part-.25)*2))
    const line=Math.round(h*(.574+.033*Math.sin(q*Math.PI)-.019*breeze))
    art.fillStyle=p.paper;art.fillRect(0,0,w,h)
    paint(frames[current],current,-part,1-blend,line)
    if(current<2)paint(frames[current+1],current+1,1-part,blend,line)
    ctx.fillStyle=p.paper;ctx.fillRect(0,0,w,h)
    ctx.drawImage(sheet,0,0,w,line,0,0,w,line)
    // Each reflected water facet views a different part of the same composed print.
    const bottom=h-line,phase=q*14.9+breeze*1.65
    for(let row=0;row<bottom;){
      const r=row/bottom
      const step=Math.max(1,Math.floor(h*(.0017+.005*r)))
      const u=Math.sqrt(r+.016)*97
      const surface=Math.sin(u+phase)+.44*Math.sin(u*2.25-phase*1.13)+.18*Math.cos(u*5.31+phase*1.84)
      const spread=(.12+r*.88)*(1+agitation*1.7)
      const dx=w*(.014+Math.abs(breeze)*.019)*surface*spread
      const sample=line-1-row*(1.16+.39*r)+h*.024*surface*spread
      const y=Math.max(0,Math.min(line-step-1,sample))
      ctx.globalAlpha=Math.max(0,.68*(1-r)**1.92)
      ctx.drawImage(sheet,0,y,w,step+1,dx,line+row,w,step+1)
      if(surface>1.17){
        ctx.globalAlpha=.18*(1-r)
        ctx.fillStyle=p.accent
        const flank=.42+.17*Math.sin(phase+u*.36)
        ctx.fillRect(flank*w,line+row,.105*(surface-1)*w,1)
      }
      row+=step
    }
    ctx.globalAlpha=1
    water.setAttribute('aria-label',frames[Math.round(q)].word+'. Next tide')
  }
  api.resize((W,H)=>{
    const density=Math.min(2,1480/Math.max(1,W),1024/Math.max(1,H))
    w=output.width=sheet.width=Math.max(2,Math.round(W*density))
    h=output.height=sheet.height=Math.max(4,Math.round(H*density))
    render(pos)
  })
  root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)render(pos)})
  function commit(i){
    if(i===index)return
    index=i
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function travel(i){
    const from=pos,b=breeze
    commit(i)
    api.tween(p.duration*(.21+.13*Math.abs(i-from)),t=>{
      breeze=b*(1-t)
      render(from+(i-from)*smooth(t))
    })
  }
  on(water,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();grab={id:e.pointerId,x:e.clientX,q:pos};water.setPointerCapture(e.pointerId)
  })
  on(water,'pointermove',e=>{
    if(api.reduced&&!grab)return
    const rect=water.getBoundingClientRect()
    breeze=clamp((e.clientY-rect.top)/Math.max(1,rect.height))*2-1
    if(grab?.id===e.pointerId)render(2*clamp((grab.q+(grab.x-e.clientX)/Math.max(1,.52*rect.width))/2))
    else if(e.pointerType==='mouse')render(pos)
  })
  on(water,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const dx=grab.x-e.clientX
    grab=null
    travel(Math.abs(dx)<6?(index+1)%3:Math.round(2*clamp((pos+.24*Math.sign(dx))*.5)))
  })
  on(water,'pointercancel',()=>{if(grab){grab=null;travel(index)}})
  on(water,'click',e=>{if(!e.detail)travel((index+1)%3)})
  on(water,'keydown',e=>{
    const i=({ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2})[e.key]
    if(typeof i==='number'){e.preventDefault();travel(i)}
  })
  function seek(t){breeze=0;render(2*t);index=Math.round(pos)}
  function play(){api.tween(p.duration,t=>{breeze=0;render(2*t);commit(Math.round(pos))})}
  return {seek,play}
}
