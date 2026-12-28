export const meta={
  id:'opal-film',title:'Opal film',kind:'text',
  tags:['interference','pearlescence','contours','optics'],
  use:'Give a collection title the flowing interference colours of a thin film.',
  interaction:'Press to let the film settle. Use Left and Right to inspect its changing thickness.',
  ratio:2,
  defaults:{text:'Nacre',paper:'#101922',ink:'#fff5ed',accent:'#8fceef',font:'Fraunces, Georgia, serif',duration:5400}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'Nacre'
  const font='720 200px '+p.font
  api.css('button{display:grid;place-items:center;position:absolute;inset:0;width:100%;height:100%;background:none;border:none;padding:0;cursor:pointer}canvas{display:block;max-width:100%;max-height:100%}button:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':copy+' — shift the interference colours'},root)
  const sheet=api.el('canvas',{'aria-hidden':'true'},button)
  const ctx=sheet.getContext('2d',{willReadFrequently:true})
  const tau=Math.PI*2
  // Precompute three narrow bands of the reflected spectrum. The phase includes
  // the inversion at the first interface. The film thickness is in nanometres.
  const table=new Uint8ClampedArray(4096*3)
  function rgb(colour){
    ctx.clearRect(0,0,1,1)
    ctx.fillStyle=colour
    ctx.fillRect(0,0,1,1)
    return ctx.getImageData(0,0,1,1).data
  }
  const white=rgb(p.ink),blue=rgb(p.accent)
  for(let n=0;n<4096;n++){
    for(let j=0;j<3;j++){
      const phase=tau*2.65*n/[626,534,458][j]
      const gain=Math.sqrt(.5-.5*Math.cos(phase))
      table[3*n+j]=white[j]*(.19+.81*gain)+blue[j]*(.42-.42*gain)
    }
  }
  let image,indices,body,tilt,flow,swirl,shine,phase=0,count
  function emboss(w,h){
    const rgba=image.data,d=new Float32Array(w*h)
    for(let i=0;i<d.length;i++)d[i]=rgba[4*i+3]<120?0 : 1e4
    // Distance from either side of every stroke, including enclosed counters.
    for(let y=1;y<h-1;y++){
      for(let i=y*w+1;i<(y+1)*w-1;i++){
        if(d[i])d[i]=Math.min(d[i-1]+1,d[i-w]+1,d[i-w-1]+1.414,d[i-w+1]+1.414)
      }
    }
    for(let y=h-2;y>0;y--){
      for(let i=(y+1)*w-2;i>y*w;i--){
        if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+w]+1,d[i+w+1]+1.414,d[i+w-1]+1.414)
      }
    }
    count=0
    for(let i=0;i<d.length;i++)if(rgba[4*i+3])count++
    indices=new Uint32Array(count)
    body=new Float32Array(count)
    tilt=new Float32Array(count)
    flow=new Float32Array(count)
    swirl=new Float32Array(count)
    shine=new Float32Array(count)
    for(let i=0,k=0;i<d.length;i++){
      if(!rgba[i*4+3])continue
      const u=i%w/w,v=Math.floor(i/w)/h
      const lip=Math.exp(-d[i]/Math.max(1,Math.min(w,h)*.026))
      const slope=d[i-1]+d[i-w]-d[i+1]-d[i+w]
      indices[k]=i*4
      body[k]=975+180*u+145*v+110*Math.sin(6*u-3*v)-164*lip
      tilt[k]=103*Math.sin(5.1*u+4*v)+35*u
      flow[k]=119*Math.cos(8*u-1.6*v)+74*v
      swirl[k]=58*Math.sin(9*v+2.8*u)+38*lip
      shine[k]=lip*(.052*slope-.015)+.045*Math.sin(u*2.4+v*1.6)
      k++
    }
  }
  function resize(width,height){
    if(!width||!height)return
    const scale=Math.min(2,1180/width,850/height)
    ctx.font=font
    const rows=[]
    for(const paragraph of copy.split(/\n/)){
      let str=''
      for(const token of paragraph.trim().split(/\s+/)){
        const line=str?str+' '+token:token
        if(str&&ctx.measureText(line).width>Math.max(660,500*width/height)){rows.push(str);str=token}
        else str=line
      }
      if(str)rows.push(str)
    }
    const metrics=rows.map(str=>ctx.measureText(str))
    const dx=Math.max(1,...metrics.map(b=>b.actualBoundingBoxRight+b.actualBoundingBoxLeft))
    const dy=Math.max(1,...metrics.map(b=>b.actualBoundingBoxAscent+b.actualBoundingBoxDescent))
    const block=dy*(rows.length*1.1-.1)
    const k=Math.min(.864*width/dx,.73*height/block)
    const w=sheet.width=Math.ceil(k*dx*scale)+10
    const h=sheet.height=Math.ceil(k*block*scale)+10
    sheet.style.width=(w/scale)+'px'
    sheet.style.height=(h/scale)+'px'
    ctx.font=font
    ctx.fillStyle='#fff'
    ctx.translate(w/2,5)
    ctx.scale(k*scale,k*scale)
    metrics.forEach((b,i)=>ctx.fillText(rows[i],(b.actualBoundingBoxLeft-b.actualBoundingBoxRight)*.5,dy*(1+1.1*i)-b.actualBoundingBoxDescent))
    image=ctx.getImageData(0,0,w,h)
    emboss(w,h)
    seek(phase)
  }
  function seek(t){
    phase=t
    if(!image)return
    const a=t*tau,b=Math.cos(a),c=Math.sin(a),s=Math.sin(2*a+.68)
    const pixels=image.data
    for(let k=0;k<count;k++){
      const sample=3*Math.floor(body[k]+tilt[k]*b+flow[k]*c+swirl[k]*s)
      const i=indices[k],l=1+shine[k]
      pixels[i]=l*table[sample]
      pixels[i+1]=l*table[sample+1]
      pixels[i+2]=l*table[sample+2]
    }
    ctx.putImageData(image,0,0)
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',()=>{
    if(api.reduced)seek((phase+.25)%1)
    else play()
  })
  api.on(button,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    api.stop()
    seek((phase+(e.key==='ArrowRight' ? .03 : -.03)+1)%1)
  })
  api.resize(resize)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)resize(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
