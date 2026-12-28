export const meta={
  id:'calla-return',title:'Calla return',kind:'component',ratio:1.55,
  tags:['video feedback','long exposure','performance','album art'],
  use:'Feed highlights from a dark still back into the picture. Each return follows the previous one with a little less gain and a different tint.',
  interaction:'Pull the light sideways to bend the chain of exposures. Move up to sustain a longer trail. Use the arrow keys to tune either setting. Space flips the direction.',
  defaults:{paper:'#0b0718',ink:'#ffeedf',accent:'#fa184c',images:['@garden/1'],duration:5100}
}

export function mount(root,p,api){
  api.css(`
    .loop{width:100%;height:100%;display:block;cursor:grab;touch-action:pan-y}
    .loop:active{cursor:grabbing}
    .loop:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'loop',role:'group',tabindex:'0','aria-label':'Video feedback. Left and right change curvature. Up and down change decay. Space reverses.'},root)
  const c=canvas.getContext('2d')
  const src=api.el('img',{alt:''})
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  let original,signal,W=1,H=1,bend=.59,gain=.77
  function key(){
    const plate=api.el('canvas')
    plate.width=698;plate.height=930
    const a=plate.getContext('2d',{willReadFrequently:true})
    const s=Math.max(plate.width/src.naturalWidth,plate.height/src.naturalHeight)
    a.drawImage(src,(698-s*src.naturalWidth)/2,(930-s*src.naturalHeight)/2,s*src.naturalWidth,s*src.naturalHeight)
    try{
      const data=a.getImageData(0,0,698,930),v=data.data
      for(let i=0;i<v.length;i+=4){
        const t=(v[i]*.29+v[i+1]*.6+v[i+2]*.11)/255
        v[i+3]*=clamp((t-.05)*2.5)
      }
      a.putImageData(data,0,0)
    }catch{}
    a.globalCompositeOperation='destination-in'
    for(const axis of [[698,0],[0,930]]){
      const f=a.createLinearGradient(0,0,...axis)
      f.addColorStop(0,'transparent');f.addColorStop(.062,'black');f.addColorStop(axis[0] ? .94 : .83,'black');f.addColorStop(1,'transparent')
      a.fillStyle=f;a.fillRect(0,0,698,930)
    }
    function tint(ink,amount){
      const response=api.el('canvas')
      response.width=698;response.height=930
      const g=response.getContext('2d')
      g.drawImage(plate,0,0)
      g.globalCompositeOperation='source-atop';g.globalAlpha=amount;g.fillStyle=ink;g.fillRect(0,0,698,930)
      g.globalCompositeOperation='multiply';g.globalAlpha=.37;g.drawImage(plate,0,0)
      return response
    }
    original=tint(p.ink,.29);signal=tint(p.accent,.78)
    draw()
  }
  function draw(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    if(!original)return
    const size=Math.min(.99*H,.79*W)
    const x=(.5-.235*bend)*W,y=.52*H
    // Accumulate the camera transform as a geometric series. Replay never depends on old canvas contents.
    const history=[]
    let X=x,Y=y,r=.14*bend,d=1
    for(let i=0;i<17;i++){
      history.push([X,Y,r,d])
      const step=bend*d*size*.342
      X+=Math.cos(r)*step;Y+=Math.sin(r)*step
      r-=.27*bend+.034*Math.sin(i*.65)
      d*=.744+.166*gain
    }
    for(let i=16;i>=0;i--){
      const [x0,y0,rotation,scale]=history[i],h=size*scale,w=h*698/930
      c.save();c.translate(x0,y0);c.rotate(rotation)
      c.globalAlpha=i===0?1:Math.pow(.66+.316*gain,i)
      c.drawImage(i===0?original:signal,-w*.49,-h*.5,w,h)
      c.restore()
    }
  }
  function set(x,y){bend=clamp(x,-1,1);gain=clamp(y);draw()}
  function seek(t){set(.89*Math.cos(Math.PI*t-.44),.57+.4*Math.sin(Math.PI*t))}
  let hand
  api.on(canvas,'pointerdown',e=>{
    if(e.button!==0||hand)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,b:bend,g:gain,r:canvas.getBoundingClientRect()}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==hand?.id)return
    set(hand.b+2*(e.clientX-hand.x)/hand.r.width,hand.g+(hand.y-e.clientY)/hand.r.height)
  })
  api.on(canvas,'lostpointercapture',e=>{if(e.pointerId===hand?.id)hand=null})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key===' ')set(-bend,gain)
    else set(bend+.07*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),gain+.07*((e.key==='ArrowUp')-(e.key==='ArrowDown')))
  })
  api.resize((w,h)=>{
    const d=Math.min(1.7,1680/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*d));H=canvas.height=Math.max(1,Math.round(h*d))
    draw()
  })
  api.on(src,'load',key)
  if(p.images?.length)src.src=p.images[0]
  return {seek,play:()=>api.tween(p.duration,seek)}
}
