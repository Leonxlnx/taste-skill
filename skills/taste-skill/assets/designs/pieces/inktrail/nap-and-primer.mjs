export const meta={
  id:'nap-and-primer',title:'Nap and primer',kind:'component',ratio:1.55,
  tags:['interiors','paint','comparison'],
  use:'Roll a second material or interior across a photographic study. The nap leaves a dry edge on the last pass.',
  interaction:'Pull the roller across the picture. Start a stroke on the exposed surface to roll it back. Arrows paint, Space reverses the roller and Escape restores the first pass.',
  defaults:{paper:'#e5dfd1',ink:'#28221f',accent:'#a33b1f',images:['@rooms/1','@rooms/3'],duration:3920}
}
export function mount(root,p,api){
  api.css(`
    .wall,.wall img,.wall canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
    .wall{cursor:grab;touch-action:pan-y;user-select:none;isolation:isolate}
    .wall:active{cursor:grabbing}
    .wall:focus-visible{outline-offset:-5px;outline-color:var(--paper)}
    .wall>*{pointer-events:none}
    .wall img{object-fit:cover;filter:grayscale(1) contrast(.87) brightness(1.13)}
  `)
  const wall=api.el('div',{class:'wall',tabindex:0,role:'group','aria-label':meta.interaction},root)
  api.el('img',{src:p.images[0],alt:'',draggable:false},wall)
  const finish=api.el('img',{alt:''})
  const paint=api.el('canvas',{},wall),image=paint.getContext('2d')
  const cover=api.el('canvas'),coat=cover.getContext('2d',{willReadFrequently:true})
  const head=api.el('canvas',{},wall),pen=head.getContext('2d')
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const smooth=n=>clamp(n)**2*(3-2*clamp(n))
  let W=1,H=1,size=.43,x=.57,y=.53,reversed=false,drawing=false,state=0
  function print(){
    if(!finish.naturalWidth)return
    const scale=Math.max(W/finish.naturalWidth,H/finish.naturalHeight)
    const w=finish.naturalWidth*scale,h=finish.naturalHeight*scale
    image.clearRect(0,0,W,H)
    image.drawImage(finish,(W-w)/2,(H-h)/2,w,h)
    image.globalCompositeOperation='destination-in'
    image.drawImage(cover,0,0)
    image.globalCompositeOperation='source-over'
  }
  function mark(a,b,c,d,remove){
    coat.globalCompositeOperation=remove?'destination-out':'source-over'
    const l=a*W,r=c*W,top=b*H,end=d*H
    const half=size*.5
    // A flat-ended pass swept along the axle, with independent shorter tufts at the hems.
    const band=(j,k,breadth)=>{
      const w=l<=r?breadth:-breadth
      coat.beginPath()
      coat.moveTo(l-w,top+j)
      if(top<=end){
        coat.lineTo(l+w,top+j);coat.lineTo(r+w,end+j)
        coat.lineTo(r+w,end+k);coat.lineTo(r-w,end+k)
      }else{
        coat.lineTo(r-w,end+j);coat.lineTo(r+w,end+j)
        coat.lineTo(r+w,end+k);coat.lineTo(l+w,top+k)
      }
      coat.lineTo(l-w,top+k)
      coat.closePath();coat.fill()
    }
    band(-half*.97,half*.97,size*.045)
    for(let i=0;i<11;i++){
      coat.globalAlpha=.78-(i%4)*.136
      const j=half*(.968+i*.0048)
      const k=j+Math.max(1,size*.0022)
      const breadth=size*(.018+.046*(.5+.5*Math.sin(i*37)))
      band(j,k,breadth);band(-k,-j,breadth*.86)
    }
    coat.globalAlpha=1
  }
  function roller(){
    const c=pen
    c.clearRect(0,0,W,H)
    c.save()
    c.translate(x*W,y*H)
    c.scale(size/100,size/100)
    const ramp=(x0,y0,x1,y1,stops)=>{
      const g=c.createLinearGradient(x0,y0,x1,y1)
      stops.forEach(([at,col])=>g.addColorStop(at,col))
      return g
    }
    const box=(l,t,w,h,corner,color)=>{
      c.fillStyle=color;c.beginPath();c.roundRect(l,t,w,h,corner);c.fill()
    }
    const stem=new Path2D('M0 47 V56 Q0 62 6 62 H20 Q26 62 30 55 L43 31 Q47 23 54 23 H65')
    c.lineJoin='round'
    c.lineCap='round'
    c.shadowColor='#080a1088';c.shadowBlur=size*.041;c.shadowOffsetX=size*.019;c.shadowOffsetY=size*.026
    c.lineWidth=2.3;c.strokeStyle='#363733';c.stroke(stem)
    c.shadowColor='transparent'
    c.strokeStyle=ramp(0,58,33,19,[[0,'#a9a8a4'],[.38,'#f9faf7'],[.44,'#40433f'],[.52,'#dbe1e3'],[1,'#73767c']])
    c.lineWidth=1.38;c.stroke(stem)
    c.translate(-.26,-.32);c.lineWidth=.38;c.strokeStyle='#fff';c.stroke(stem);c.translate(.26,.32)
    box(-6.8,-51.8,13.6,104,4,p.ink)
    c.shadowColor='#16100891'
    box(-11,-49.9,22,100,2.1,p.paper)
    c.shadowColor='transparent'
    box(-11,-50,22,100,2.3,ramp(-11,0,11,0,[[0,'#372216ad'],[.16,'#43312932'],[.39,'#ffffff60'],[.67,'#fff0'],[.9,'#592b1754'],[1,'#241919b2']]))
    c.save()
    c.clip()
    for(let i=0;i<580;i++){
      const tx=9.9*Math.sin(2.4*i+x*W/size*8),ty=(i*41.09)%100-50
      c.fillStyle=i%3?'#3e2e191f':'#ffffff65'
      c.fillRect(tx,ty,1.3,.44)
    }
    c.restore()
    c.shadowColor='#100c0966';c.shadowOffsetY=size*.044
    box(57,18,40,10,3,reversed?p.ink:p.accent)
    c.shadowColor='transparent'
    box(57,18,40,10,3,ramp(0,18,0,28,[[0,'#1e060845'],[.19,'#fff6'],[.48,'#fff0'],[1,'#190b07b0']]))
    box(56.7,17,2.6,12,.9,p.ink);box(90.5,21.5,3,3,1.5,p.ink)
    c.restore()
  }
  const route=[
    [-.06,.17,.69,.19],[.69,.49,-.07,.53],[-.07,.84,1.1,.81],
    [1.1,.48,.6,.51],[.6,.18,1.1,.17]
  ]
  function seek(t){
    state=t;drawing=false;reversed=false
    coat.clearRect(0,0,W,H)
    const u=1.30+t*3.70
    for(let i=0;i<route.length;i++){
      if(u<i)break
      const [a,b,c,d]=route[i],s=smooth((u-i)/.84)
      x=a+(c-a)*s;y=b+(d-b)*s+.018*Math.sin(Math.PI*s)
      mark(a,b,x,y,false)
      if(u>i+.84&&i<route.length-1){
        const v=smooth((u-i-.84)/.16)
        x+=(route[i+1][0]-x)*v
        y+=(route[i+1][1]-y)*v
      }
    }
    if(t>.94){x=Math.min(x,1.1-smooth((t-.94)/.06)*.39);y=.17+smooth((t-.94)/.06)*.08}
    print();roller()
  }
  function drag(u,v){
    api.stop()
    state=null
    u=clamp(u);v=clamp(v)
    mark(x,y,u,v,reversed)
    x=u;y=v;print();roller()
  }
  function point(e){
    const r=wall.getBoundingClientRect()
    return [clamp((e.clientX-r.left)/r.width),clamp((e.clientY-r.top)/r.height)]
  }
  api.on(wall,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    const [u,v]=point(e)
    if(Math.abs(x-u)*W>.13*size||Math.abs(y-v)*H>.52*size)
      reversed=coat.getImageData(Math.min(W-1,u*W),Math.min(H-1,v*H),1,1).data[3]>127
    wall.setPointerCapture(e.pointerId)
    drawing=true
    x=u;y=v;drag(u,v)
  })
  api.on(wall,'pointermove',e=>{if(drawing&&e.isPrimary)drag(...point(e))})
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(wall,name,()=>{drawing=false})
  api.on(wall,'keydown',e=>{
    const d={ArrowLeft:[-.057,0],ArrowRight:[.057,0],ArrowUp:[0,-.055],ArrowDown:[0,.055]}[e.key]
    api.stop()
    if(d)drag(x+d[0],y+d[1])
    else if(e.key===' '){reversed=!reversed;state=null;roller()}
    else if(e.key==='Escape')seek(0)
    else return
    e.preventDefault()
  })
  api.on(finish,'load',print)
  finish.src=p.images[1%p.images.length]
  api.resize((w,h)=>{
    const snapshot=api.el('canvas')
    if(state===null){snapshot.width=W;snapshot.height=H;snapshot.getContext('2d').drawImage(cover,0,0)}
    const k=Math.min(1.75,1500/Math.max(1,w,h))
    W=Math.max(1,Math.round(w*k));H=Math.max(1,Math.round(h*k))
    for(const c of [paint,cover,head]){c.width=W;c.height=H}
    size=H*.444
    if(state!==null)seek(state)
    else{
      coat.drawImage(snapshot,0,0,W,H)
      print();roller()
    }
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
