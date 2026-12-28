export const meta={
  id:'stellar-facets',title:'Stellar facets',kind:'text',
  tags:['specular','glint','jewellery','serif'],
  use:'Catch a narrow studio light on the cut edges of a jewellery or fashion name.',
  interaction:'Touch a stroke to start the light nearby. Use the arrows to visit each glint or Enter for a full sweep.',
  ratio:1.75,
  defaults:{text:'Éclat',paper:'#103931',ink:'#fff9dc',accent:'#bd8c43',font:'Instrument Serif, Georgia, serif',duration:4500}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'Éclat'
  const font='400 215px '+p.font
  api.css('button{display:block;width:100%;height:100%;border:0;padding:0;background:none;cursor:crosshair}button:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':copy+' — move the light along the letter edges'},root)
  const screen=api.el('canvas',{'aria-hidden':'true'},button)
  const c=screen.getContext('2d',{willReadFrequently:true})
  function rgb(colour){c.fillStyle=colour;c.fillRect(0,0,1,1);return c.getImageData(0,0,1,1).data}
  const lit=rgb(p.ink),gold=rgb(p.accent)
  let w,h,image,indices,normals,position,weight,points,cap,wide,instant=0,chosen=0
  const turn=2*Math.PI
  function cut(){
    const rgba=image.data,d=new Float32Array(w*h)
    let count=0
    for(let i=0;i<d.length;i++){
      const alpha=rgba[i*4+3]
      d[i]=alpha>120?65535 : 0
      if(alpha)count++
    }
    // Trace an inward bevel. The medial ridges separate opposing facets,
    // including the extremely narrow cuts at hairlines and accents.
    for(let i=w+1;i<d.length-w-1;i++)if(d[i])d[i]=Math.min(d[i-w]+1,d[i-1]+1,d[i-w-1]+1.414,d[i-w+1]+1.414)
    for(let i=d.length-w-2;i>w;i--)if(d[i])d[i]=Math.min(d[i],d[i+w]+1,d[i+1]+1,d[i+w+1]+1.414,d[i+w-1]+1.414)
    const n=Math.max(2,Math.min(7,Math.round(3.2*wide/cap)))
    points=Array(n)
    indices=new Uint32Array(count)
    normals=new Uint8Array(count)
    position=new Float32Array(count)
    weight=new Float32Array(count)
    for(let i=w+1,k=0;i<d.length-w-1;i++){
      if(!rgba[i*4+3])continue
      const x=i%w,y=Math.floor(i/w),u=(x-w/2)/wide+.5
      const angle=Math.atan2(d[i+w]-d[i-w],d[i+1]-d[i-1])
      indices[k]=i*4
      normals[k]=(Math.round(16*angle/turn)+16)%16
      weight[k]=Math.max(0,1-d[i]/Math.max(1,.031*cap))
      position[k]=u+.17*(y-h/2)/cap
      k++
      // Alternate upper and lower extrema of the actual silhouette.
      if(d[i]===1){
        const bin=Math.max(0,Math.min(n-1,Math.floor(u*n)))
        const score=(bin%2?1 : -1)*(y-h*.5)-cap*.16*Math.abs(u*n-bin-.5)
        if(!points[bin]||score>points[bin].score)points[bin]={x,y,score}
      }
    }
    points=points.filter(Boolean)
  }
  function resize(width,height){
    if(!width||!height)return
    const scale=Math.min(2,1410/width,1050/height)
    w=screen.width=Math.max(3,Math.round(width*scale))
    h=screen.height=Math.max(3,Math.round(height*scale))
    c.font=font
    const lines=[]
    for(const paragraph of copy.split(/\n/)){
      let soFar=''
      for(const token of paragraph.trim().split(/\s+/)){
        const run=soFar?soFar+' '+token:token
        if(soFar&&c.measureText(run).width>Math.max(550,360*w/h)){lines.push(soFar);soFar=token}
        else soFar=run
      }
      if(soFar)lines.push(soFar)
    }
    const bounds=lines.map(s=>c.measureText(s))
    const dx=Math.max(1,...bounds.map(b=>b.actualBoundingBoxLeft+b.actualBoundingBoxRight))
    const lineH=Math.max(1,...bounds.map(b=>b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    const dy=(lines.length*1.1-.1)*lineH
    const k=Math.min(.761*w/dx,.658*h/dy)
    cap=Math.max(1,dy*k);wide=Math.max(1,dx*k)
    c.save()
    c.translate(w/2,(h-cap)/2);c.scale(k,k)
    c.fillStyle=p.ink
    bounds.forEach((b,i)=>c.fillText(lines[i],.5*(b.actualBoundingBoxLeft-b.actualBoundingBoxRight),lineH*(1+i*1.1)-b.actualBoundingBoxDescent))
    c.restore()
    image=c.getImageData(0,0,w,h)
    cut()
    seek(instant)
  }
  function star(point,size,angle){
    if(size<1)return
    c.save()
    c.translate(point.x,point.y);c.rotate(angle)
    c.scale(size*.68,size)
    c.beginPath()
    c.moveTo(0,-1)
    c.bezierCurveTo(.04,-.095,.06,-.061,1,0)
    c.bezierCurveTo(.06,.061,.04,.095,0,1)
    c.bezierCurveTo(-.04,.095,-.06,.061,-1,0)
    c.bezierCurveTo(-.06,-.061,-.04,-.095,0,-1)
    c.fillStyle=p.ink
    c.fill()
    c.restore()
  }
  function illuminate(index,a){
    if(!image||!points.length)return
    chosen=Math.max(0,Math.min(points.length-1,Math.round(index)))
    const n=Math.floor(index),f=index-n
    const first=points[n]||points[0],last=points[n+1]||first
    const spot=.5+((1-f)*first.x+f*last.x-w*.5)/wide
    const light=new Float32Array(16)
    for(let i=0;i<16;i++){
      const dot=Math.cos(turn*i/16-a)
      light[i]=.34+.42*dot+.24*Math.pow(dot,10)
    }
    const rgba=image.data
    for(let i=0;i<indices.length;i++){
      const j=indices[i],dist=Math.abs(position[i]-spot)
      const glint=1/(1+dist*dist*98)
      const foil=.54+.42*glint-.31/(1+Math.abs(dist-.23)*32)
      const intensity=foil+(light[normals[i]]-foil)*weight[i]
      for(let channel=0;channel<3;channel++){
        rgba[j+channel]=gold[channel]+(lit[channel]-gold[channel])*intensity
      }
    }
    c.putImageData(image,0,0)
    const strength=1-Math.min(1,Math.abs(chosen-index)*2)
    const size=Math.min(.254*cap,.115*w,.154*h)*strength*strength*(3-2*strength)
    star(points[chosen],size,.39*Math.cos(a)-.19)
  }
  function seek(t){
    instant=t
    if(!points?.length)return
    const bias=Math.min(1,2/Math.max(1,points.length-1))
    const a=turn*t+Math.acos(1-2*bias)
    illuminate(.5*(1-Math.cos(a))*(points.length-1),a)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail||!points?.length){
      if(api.reduced&&points?.length)illuminate((chosen+1)%points.length,turn*(chosen+1)/points.length)
      else play()
      return
    }
    const box=button.getBoundingClientRect()
    const x=(e.clientX-box.left)*w/box.width,y=(e.clientY-box.top)*h/box.height
    const distance=q=>Math.hypot(q.x-x,q.y-y)
    const start=points.reduce((best,q,i)=>distance(q)<distance(points[best])?i:best,0)
    const a=Math.acos(1-2*start/Math.max(1,points.length-1))
    api.tween(p.duration,t=>illuminate(.5*(1-Math.cos(a+turn*t))*(points.length-1),a+turn*t))
  })
  api.on(button,'keydown',e=>{
    if(!points?.length||!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    const next=(chosen+(e.key==='ArrowRight'?1 : -1)+points.length)%points.length
    illuminate(next,turn*next/points.length)
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
