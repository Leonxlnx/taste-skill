export const meta={
  id:'leaf-pearls',title:'Leaf pearls',kind:'component',ratio:1.55,
  tags:['macro','rain','droplets','magnification'],
  use:'Collect tiny lenses of rain on a leaf. Nearby beads join the moving drop and increase its volume.',
  interaction:'Drag a bead through neighboring drops. Tap to let one slip downward. Arrows carry the largest drop, Space releases it and Escape resets the leaf.',
  defaults:{images:['@garden/7'],paper:'#122718',ink:'#f7ffcf',count:78,magnification:2.1,duration:3200}
}
export function mount(root,p,api){
  api.css(`
    img,canvas{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
    canvas{cursor:grab;touch-action:pinch-zoom}
    canvas:active{cursor:grabbing} canvas:focus-visible{outline-offset:-5px}
  `)
  const img=api.el('img',{alt:'',draggable:false},root)
  const leaf=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Rain on a leaf. Drag droplets together or use arrows and Space. Escape restores the original beads.'},root)
  const c=leaf.getContext('2d',{willReadFrequently:true})
  const clip=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
  const count=clip(Math.round(p.count),10,135),zoom=clip(+p.magnification,1.1,4)
  let w,h,m,drops=[],still,negative,frame,guide=0,mode=0
  function plant(){
    let seed=910
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    drops=[{x:.39,y:.35,r:.151,a:.22},{x:.71,y:.64,r:.115,a:.76},{x:.146,y:.73,r:.078,a:.53}]
    for(let n=0;n<750&&drops.length<count;n++){
      const x=random(),y=random(),r=.006+.064*random()**3
      if(drops.some(b=>Math.hypot((b.x-x)*w,(b.y-y)*h)<(b.r+r+.006)*m))continue
      drops.push({x,y,r,a:random()})
    }
  }
  function focus(){
    if(!c||!w||!h||!img.naturalWidth)return
    leaf.width=w;leaf.height=h
    const s=Math.max(w/img.naturalWidth,h/img.naturalHeight)
    const a=img.naturalWidth*s,b=img.naturalHeight*s
    c.drawImage(img,(w-a)*.5,(h-b)*.5,a,b)
    try {negative=c.getImageData(0,0,w,h).data} catch {negative=null;return}
    // Defocus by mixing a box average and fine texture. No reliance on CSS filters.
    still=negative.slice()
    const result=new Uint8ClampedArray(still.length),rad=Math.max(2,Math.round(m*.012))
    for(let pass=0;pass<2;pass++){
      const input=pass?result:negative,output=pass?still:result
      const length=pass?h:w,lines=pass?w:h,step=pass?w*4:4,skip=pass?4:w*4
      for(let j=0;j<lines;j++)for(let rgb=0;rgb<3;rgb++){
        const start=j*skip+rgb
        let sum=0
        for(let i=-rad;i<=rad;i++)sum+=input[start+step*clip(i,0,length-1)]
        for(let i=0,k=start;i<length;i++,k+=step){
          output[k]=sum/(2*rad+1)
          sum+=input[start+step*clip(i+rad+1,0,length-1)]-input[start+step*clip(i-rad,0,length-1)]
        }
      }
    }
    for(let i=0;i<still.length;i+=4)for(let l=0;l<3;l++)still[i+l]=still[i+l]*.63+negative[i+l]*.25
    frame=c.createImageData(w,h)
    show()
  }
  const flare=x=>1/(1+x*x)
  function bead(b){
    const R=m*b.r,X=w*b.x,Y=h*b.y,pixels=frame.data
    const x0=Math.max(0,Math.floor(X-R*1.48)),x1=Math.min(w,Math.ceil(X+R*1.48))
    const y0=Math.max(0,Math.floor(Y-R*1.37)),y1=Math.min(h,Math.ceil(Y+R*1.6))
    const tilt=(b.a-.5)*.24
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const j=4*(y*w+x)
      const v=(y-Y)/(R*(.93+b.a*.22)),u=(x-X)/R+v*tilt
      const xx=u*(1-.09*v+.048*u*v),yy=v*(1+.045*u-.053*xx*xx)
      const rr=xx*xx+yy*yy
      if(rr>1){
        const shade=clip(1.13-((xx-.105)**2+(yy-.19)**2),0,.38)
        if(shade)for(let l=0;l<3;l++)pixels[j+l]*=1-.94*shade
        continue
      }
      const z=Math.sqrt(1-rr),side=(xx*.55+yy*.84)
      const bend=1/zoom-.132*rr/(z+.13)
      const sx=clip(X+R*(xx*bend-.07*z),0,w-1)
      const sy=clip(Y+R*(yy*bend+.125*z),0,h-1)
      const i=4*(Math.round(sx)+w*Math.round(sy))
      // Window reflection, grazing rim, dark meniscus and lower caustic.
      const windowLight=clip(1-((xx+.37+yy*.13)**2*29+(yy+.56-xx*.23)**2*142))
      const pin=clip(1-((xx+.04)**2+(yy+.73)**2)*210)
      const rim=flare((rr-.945)*28)
      const glow=flare((rr-.61)*5)*clip(side*1.22)
      const whites=clip(windowLight*1.45+pin+.54*rim*(1-.7*side)+.17*flare((rr-.47)*7)*clip(-side*2))
      const illumination=.94+.15*z-.63*rr+.26*side+glow*1.2
      const blend=clip((1-rr)*R*.77+.18)
      for(let l=0;l<3;l++){
        const bright=negative[i+l]*illumination+glow*(l===1?101:61)
        pixels[j+l]=pixels[j+l]*(1-blend)+blend*(bright*(1-whites)+white(l)*whites)
      }
    }
  }
  function white(l){return l===2?236:255}
  function show(){
    if(!negative)return
    frame.data.set(still)
    for(let i=drops.length-1;i>=0;i--)bead(drops[i])
    c.putImageData(frame,0,0)
  }
  function carry(x,y){
    const d=drops[0]
    d.x=clip(x);d.y=clip(y)
    for(let i=drops.length-1;i>=1;i--){
      const other=drops[i]
      if(Math.hypot((d.x-other.x)*w,(d.y-other.y)*h)>m*(d.r+other.r)*.94)continue
      d.r=Math.min(.235,Math.cbrt(d.r**3+other.r**3));drops.splice(i,1)
    }
  }
  function seek(t){
    mode=1;guide=t;plant()
    const n=Math.ceil(t*38)
    for(let i=1;i<=n;i++){
      const z=Math.min(i/38,t)
      carry(.39+.32*z+.07*Math.sin(z*6.28),.35+.45*z*z)
    }
    show()
  }
  function play(){api.tween(p.duration,seek)}
  function slip(){
    mode=0
    const d=drops[0],x=d.x,y=d.y
    const target=y>.77?.275:.86
    api.tween(975,t=>{
      const v=t*t*(3-2*t)
      carry(x+.061*Math.sin(4.4*v),y+(target-y)*v)
      show()
    })
  }
  function at(e){
    const a=leaf.getBoundingClientRect()
    return [(e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height]
  }
  let finger=null,moved=false,queued
  api.on(leaf,'pointerdown',e=>{
    if(e.button||finger!==null)return
    api.stop();mode=0;finger=e.pointerId;leaf.setPointerCapture(finger);moved=false
    const [x,y]=at(e)
    const idx=drops.findIndex(b=>Math.hypot((b.x-x)*w,(b.y-y)*h)<m*Math.max(.035,b.r))
    if(idx>=0)drops.unshift(drops.splice(idx,1)[0])
    else {drops.unshift({x,y,r:.068,a:.21});if(drops.length>count+5)drops.pop()}
    carry(x,y);show()
  })
  api.on(leaf,'pointermove',e=>{
    if(finger!==e.pointerId)return
    moved=true;carry(...at(e))
    if(!queued)queued=api.frame(()=>{queued();queued=null;show()})
  })
  api.on(leaf,'pointerup',e=>{if(finger===e.pointerId&&!moved)slip()})
  api.on(leaf,'lostpointercapture',e=>{if(finger===e.pointerId)finger=null})
  api.on(leaf,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape',' '].includes(e.key))return
    api.stop();mode=0;e.preventDefault()
    if(e.key==='Escape'){plant();show();return}
    drops.sort((a,b)=>b.r-a.r)
    if(e.key===' '){slip();return}
    const d=drops[0]
    carry(d.x+(e.key==='ArrowRight'?.056:e.key==='ArrowLeft'?-.056:0),d.y+(e.key==='ArrowDown'?.069:e.key==='ArrowUp'?-.069:0));show()
  })
  api.on(img,'load',focus)
  api.resize((a,b)=>{
    const d=Math.min(1.55,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(496000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));m=Math.min(w,h)
    negative=null
    if(mode)seek(guide)
    else if(!drops.length)plant()
    focus()
  })
  if(p.images?.[0])img.src=p.images[0]
  return {seek,play}
}
