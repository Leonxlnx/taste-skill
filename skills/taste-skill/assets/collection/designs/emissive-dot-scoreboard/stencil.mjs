// R153. The path is sampled at four times the lamp pitch. Edge coverage sets
// the size of each lit cell, including thin lines and counters. No external bitmaps.
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u)}
export function sign(canvas,source,options={}) {
 const doc=canvas.ownerDocument,win=doc.defaultView,c=canvas.getContext('2d')
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)')
 const {light='#b6fc41',bg='#29332c',units=256,scale=.96,duration=720}=options
 const cols=clamp(Math.round(options.cols||73),24,160),s=4
 const plate=doc.createElement('canvas'),ink=plate.getContext('2d',{willReadFrequently:true})
 const base=doc.createElement('canvas'),back=base.getContext('2d')
 let width,height,ratio,pitch,rows,ox,oy,current,previous,raf=0,start=0,visible=false,initial=true
 function sample(path) {
  plate.width=cols*s;plate.height=rows*s
  const side=Math.min(rows,cols)*s*scale
  ink.translate((plate.width-side)/2,(plate.height-side)/2)
  ink.scale(side/units,side/units)
  ink.fill(new win.Path2D(path))
  const image=ink.getImageData(0,0,plate.width,plate.height).data
  return Float32Array.from({length:cols*rows},(_,i)=>{
   const x=i%cols*s,y=Math.floor(i/cols)*s
   let sum=0
   for(let j=0;j<s;j++)for(let m=0;m<s;m++)sum+=image[((y+j)*cols*s+x+m)*4+3]
   return smooth(.075,.79,sum/(255*s*s))
  })
 }
 function draw(now){
  raf=0
  if(!current)return
  if(start<0)start=now
  const p=duration&&!motion.matches&&previous&&visible?clamp((now-start)/duration,0,1):1
  c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(base,0,0)
  c.scale(ratio,ratio)
  const lit=new win.Path2D()
  for(let i=0;i<current.length;i++){
    const row=Math.floor(i/cols),col=i%cols
    const a=previous?.[i]||0,b=current[i]
    if(!a&&!b)continue
    const w=smooth(0,.35,p-(row/rows*.44+col/cols*.21))
    const bright=a*(1-w)+b*w
    if(bright<=.065)continue
    const X=ox+pitch*col,Y=oy+pitch*row,r=pitch*(.11+.258*bright)
    lit.moveTo(X+r,Y);lit.arc(X,Y,r,0,2*Math.PI)
  }
  c.save()
  c.shadowColor=light;c.shadowBlur=ratio*pitch*.84
  c.fillStyle=light;c.fill(lit)
  c.restore()
  if(p<1)raf=win.requestAnimationFrame(draw)
  else previous=null
 }
 function paint(from=null){
  win.cancelAnimationFrame(raf)
  previous=from;start=-1
  if(current)draw(win.performance.now())
 }
 function size(){
  width=canvas.clientWidth;height=canvas.clientHeight
  if(!width||!height){current=null;paint();return}
  ratio=Math.min(2.5,win.devicePixelRatio||1)
  base.width=canvas.width=Math.round(width*ratio);base.height=canvas.height=Math.round(height*ratio)
  pitch=Math.max(width/cols,height/(cols*2));rows=Math.max(1,Math.floor(height/pitch))
  ox=(width-pitch*cols+pitch)/2;oy=(height-pitch*rows+pitch)/2
  back.scale(ratio,ratio)
  const unlit=new win.Path2D()
  for(let i=0;i<cols*rows;i++){
   const X=ox+pitch*(i%cols),Y=oy+pitch*Math.floor(i/cols)
   unlit.moveTo(X+pitch*.35,Y);unlit.arc(X,Y,pitch*.35,0,2*Math.PI)
  }
  back.fillStyle=bg;back.fill(unlit)
  current=sample(source)
  paint()
 }
 const resize=new win.ResizeObserver(size)
 resize.observe(canvas)
 const io=new win.IntersectionObserver(([e])=>{
  visible=e.isIntersecting
  if(visible&&initial){
   initial=false
   if(current&&options.entry)paint(new Float32Array(current.length))
  }else if(!visible&&raf)paint()
 },{threshold:.18})
 io.observe(canvas)
 const finish=()=>paint()
 motion.addEventListener('change',finish)
 return {
  show(d){if(source===d)return;source=d;const prev=current;if(current)current=sample(d);paint(prev)},
  destroy(){win.cancelAnimationFrame(raf);io.disconnect();resize.disconnect();motion.removeEventListener('change',finish)}
 }
}
