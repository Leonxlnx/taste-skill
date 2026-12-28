export const meta={
  id:'canopy-transect',title:'Canopy transect',kind:'component',ratio:1.75,
  tags:['sampling','color','photography','transect'],
  use:'Open a photograph along one column. Each colored line shows that row’s mean RGB intensity by length. The hex code is the column average.',
  interaction:'Pull the cut sideways or press an arrow to sample the picture. Home and End take you to its edges.',
  defaults:{images:['@garden/7'],position:.56,opening:.235,paper:'#141514',ink:'#faf8ee',accent:'#dbff72',font:'IBM Plex Mono, monospace',duration:3550}
}

export function mount(root,p,api){
  api.css('.survey{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;outline-offset:-4px;user-select:none;background:var(--paper)}.survey:focus-visible{outline:2px solid var(--accent)}.pane,.scan{position:absolute;top:0;bottom:0;overflow:hidden;pointer-events:none}.pane img{position:absolute;top:0;height:100%;object-fit:cover;max-width:none}.west,.west img{left:0}.east,.east img{right:0}.scan canvas{display:block;width:100%;height:100%}.scan output{position:absolute;bottom:4%;left:0;color:var(--ink);writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap;line-height:1;font-weight:500;letter-spacing:.025em;pointer-events:none}.scan::before{content:"";position:absolute;top:3%;left:0;height:3px;width:9%;background:var(--accent)}')
  const clamp=k=>Math.max(0,Math.min(1,k))
  const initial=clamp(Number(p.position)||0)
  const opening=Math.min(.57,Math.max(.15,Number(p.opening)||.235))
  const stage=api.el('div',{class:'survey',role:'slider',tabindex:0,'aria-label':'Sampled image column','aria-valuemin':0,'aria-valuemax':100},root)
  const url=p.images?.[0]
  const panes=['west','east'].map(side=>{
    const box=api.el('div',{class:'pane '+side,'aria-hidden':true},stage)
    const photo=api.el('img',{src:url||null,alt:'',draggable:false},box)
    return {box,photo}
  })
  const image=panes[0].photo
  const gap=api.el('div',{class:'scan','aria-hidden':true},stage)
  const plot=api.el('canvas',{},gap)
  const readout=api.el('output',{},gap)
  const column=api.el('canvas')
  const ctx=plot.getContext('2d')
  const sample=column.getContext('2d',{willReadFrequently:true})
  const channels=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0').toUpperCase())
  let w=0,h=0,aperture=0,film=0,pos=initial,rows=0,canRead=true
  function measure(){
    const pw=plot.width,ph=plot.height
    ctx.clearRect(0,0,pw,ph)
    if(!image.complete||!image.naturalWidth||!h||!film)return null
    const W=image.naturalWidth,H=image.naturalHeight
    const scale=Math.max(film/W,h/H)
    const sw=film/scale,sh=h/scale
    const x=Math.min(W-1,Math.max(0,Math.round((W-sw)/2+pos*(sw-1))))
    const y=(H-sh)/2
    const x0=Math.round(.18*pw)
    if(canRead&&sample){
      try{
        sample.clearRect(0,0,1,rows)
        sample.drawImage(image,x,y,1,sh,0,0,1,rows)
        const data=sample.getImageData(0,0,1,rows).data
        let red=0,green=0,blue=0
        ctx.beginPath()
        for(let i=0;i<rows;i++){
          const r=data[4*i],g=data[4*i+1],b=data[4*i+2]
          red+=r;green+=g;blue+=b
          const edge=x0+(pw-x0-1)*(r+g+b)/765
          const yy=i*ph/rows
          ctx.fillStyle='rgb('+r+','+g+','+b+')'
          ctx.fillRect(x0,Math.floor(yy),Math.max(1,edge-x0),Math.ceil(ph/rows))
          if(!i)ctx.moveTo(edge,yy)
          else ctx.lineTo(edge,yy)
        }
        ctx.lineWidth=Math.max(1,pw*.006)
        ctx.strokeStyle=p.accent
        ctx.stroke()
        return '#'+[red,green,blue].map(c=>channels[Math.round(c/rows)]).join('')
      }catch{canRead=false}
    }
    // A cross-origin image can still be displayed as a stretched sample.
    // In that case the label always reports position, never invented RGB.
    ctx.drawImage(image,x,y,1,sh,x0,0,pw-x0,ph)
    return null
  }
  function render(fraction){
    pos=clamp(fraction)
    const left=film*pos
    panes[0].box.style.width=left+'px'
    panes[1].box.style.width=(film-left)+'px'
    gap.style.left=left+'px'
    const hex=ctx?measure():null
    const percentage=Number((pos*100).toFixed(1))
    readout.textContent=hex||percentage+'%'
    stage.setAttribute('aria-valuenow',percentage)
    stage.setAttribute('aria-valuetext',percentage+' percent'+(hex?', mean RGB '+hex:''))
  }
  api.on(image,'load',()=>render(pos))
  for(const {photo} of panes)api.on(photo,'error',()=>{photo.hidden=true})
  api.resize((width,height)=>{
    w=width;h=height
    aperture=w*opening;film=w-aperture
    gap.style.width=aperture+'px'
    const font=Math.min(aperture*.096,h*.074)
    readout.style.fontSize=font+'px'
    readout.style.left=aperture*.042+'px'
    for(const {photo} of panes)photo.style.width=film+'px'
    const px=Math.min(2,window.devicePixelRatio||1)
    plot.width=Math.max(1,Math.round(px*aperture))
    plot.height=Math.max(1,Math.round(px*h))
    rows=Math.max(1,Math.min(900,Math.round(h)))
    column.width=1
    column.height=rows
    render(pos)
  })
  let held=null,offset=0
  function locate(e){return (e.clientX-stage.getBoundingClientRect().left-offset)/Math.max(1,film)}
  api.on(stage,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    held=e.pointerId
    stage.setPointerCapture(held)
    const dx=e.clientX-gap.getBoundingClientRect().left
    if(dx>=0&&dx<=aperture){api.stop();offset=dx;return}
    offset=aperture/2
    const a=pos,b=clamp(locate(e))
    api.tween(440,t=>render(a+(b-a)*(1-(1-t)**3)))
  })
  api.on(stage,'pointermove',e=>{if(held===e.pointerId){api.stop();render(locate(e))}})
  api.on(stage,'lostpointercapture',()=>{held=null})
  api.on(stage,'keydown',e=>{
    const step=e.shiftKey?.1:.01
    const next={Home:0,End:1,ArrowRight:pos+step,ArrowUp:pos+step,ArrowLeft:pos-step,ArrowDown:pos-step}[e.key]
    if(next!==undefined){e.preventDefault();api.stop();render(next)}
  })
  function seek(t){render(initial+(.5+.5*Math.cos(Math.PI*t))*(.5-initial-.46*Math.cos(Math.PI*t*1.35)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
