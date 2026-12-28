export const meta={
  id:'estuary-verse',title:'Estuary verse',kind:'component',ratio:1.75,
  tags:['ribbon','gesture','coast','lettering'],
  use:'Letter a moving shoreline with woven type. The long edges retain the shape of the last sweep.',
  interaction:'Draw a ribbon across the water. Tap or press Enter to change the view. Arrows steer the crest and Escape releases the ribbon.',
  defaults:{paper:'#fff5da',ink:'#153731',accent:'#db492d',font:'Barlow Condensed, Impact, sans-serif',
    images:['@coast/4','@coast/0','@coast/6'],text:'CONTRE-COURANT',duration:3720}
}
export function mount(root,p,api){
  api.css(`
    .reach,.reach img,.reach canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
    .reach{isolation:isolate;touch-action:pan-y;cursor:crosshair;user-select:none;background:var(--ink)}
    .reach:focus-visible{outline-offset:-4px;outline-color:var(--paper)}
    .reach>*{pointer-events:none}
    .reach img{object-fit:cover}
  `)
  const reach=api.el('div',{class:'reach',role:'group',tabindex:0,'aria-label':p.text+'. '+meta.interaction},root)
  const photos=p.images.map((src,i)=>{const a=api.el('img',{src,alt:'',draggable:false},reach);a.style.opacity=i===0?1:0;return a})
  const plane=api.el('canvas',{},reach),c=plane.getContext('2d')
  const {min,max,sin,cos,hypot,PI}=Math
  const label=Array.from(String(p.text).toUpperCase()).slice(0,120)
  let W=1,H=1,size=1,phase=0,height=.22,offset=0,index=0,finger=null,path=[]
  function trace(){
    const points=[]
    for(let i=0;i<=100;i++){
      const u=i/100,x=(u*1.22-.11)*W
      const a=PI*2*(x/W-.085+phase)
      const y=H*(.51-height*sin(a)+.045*sin(a*2.03+.7)+offset)
      points.push([x,y])
    }
    return points
  }
  function smooth(list){
    // Repeated corner cutting keeps a hand-drawn path tangent-continuous at speed.
    let a=list
    for(let pass=0;pass<3;pass++){
      const b=[a[0]]
      for(let j=1;j<a.length;j++){
        const [x,y]=a[j-1],[u,v]=a[j]
        b.push([.73*x+.27*u,.73*y+.27*v],[.27*x+.73*u,.27*y+.73*v])
      }
      b.push(a.at(-1));a=b
    }
    return a
  }
  function render(){
    const track=path.length>1?smooth(path.map(([x,y])=>[x*W,y*H])):trace()
    const pnts=[]
    let dist=0
    for(let i=0;i<track.length;i++){
      const [x,y]=track[i],b=track[min(i+1,track.length-1)],a=track[max(0,i-1)]
      const len=hypot(b[0]-a[0],b[1]-a[1])
      if(len<.01)continue
      const prev=pnts.at(-1)
      if(prev)dist+=hypot(x-prev.x,y-prev.y)
      pnts.push({x,y,tx:(b[0]-a[0])/len,ty:(b[1]-a[1])/len,s:dist})
    }
    if(!dist)return
    c.clearRect(0,0,W,H)
    const radius=min(size,dist*.139)
    for(const a of pnts){
      a.r=radius*(.875+.114*cos(4.5*PI*a.s/dist+phase*6))
    }
    function rail(f,reverse=false){
      const start=reverse?pnts.length-1:0
      for(let j=0;j<pnts.length;j++){
        const a=pnts[reverse?start-j:j]
        c.lineTo(a.x-a.ty*a.r*f,a.y+a.tx*a.r*f)
      }
    }
    c.beginPath();rail(-1);rail(1,true);c.closePath()
    c.save()
    c.shadowBlur=radius*.29;c.shadowColor='#080c11a3';c.shadowOffsetY=radius*.24
    c.fillStyle=p.paper;c.fill();c.restore()
    c.save();c.clip()
    for(const [f,w,col] of [[-.902,.038,p.ink],[.902,.038,p.ink],[-.796,.025,p.accent],[.796,.025,p.accent]]){
      c.beginPath();rail(f);c.strokeStyle=col;c.lineWidth=max(.8,radius*w);c.stroke()
    }
    // Position each glyph by measured advance instead of dividing the path into equal slots.
    c.font='800 '+(radius*1.81)+'px '+p.font
    c.textAlign='center';c.textBaseline='middle'
    const widths=label.map(ch=>max(.13*radius,c.measureText(ch).width+.024*radius))
    const total=widths.reduce((a,b)=>a+b,0)
    let scale=min(1.48,dist*(path.length?.84:.718)/max(total,1))
    let start=(dist-total*scale)/2,j=1
    const here=s=>{
      while(j<pnts.length-1&&pnts[j].s<s)j++
      const b=pnts[j],a=pnts[j-1],t=(s-a.s)/max(.001,b.s-a.s)
      return [a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,Math.atan2(b.ty,b.tx),b.r/radius]
    }
    const knot=(s)=>{
      if(s<radius*.27||s>dist-radius*.27)return
      const [x,y,t,sy]=here(s)
      c.save();c.translate(x,y);c.rotate(t);c.scale(1,sy)
      c.fillStyle=p.accent;c.beginPath();c.arc(0,0,radius*.177,0,2*PI);c.fill();c.restore()
    }
    knot(start-.41*radius)
    label.forEach((letter,i)=>{
      const step=widths[i]*scale
      const [x,y,t,sy]=here(start+step*.5)
      c.save();c.translate(x,y);c.rotate(t);c.scale(scale,sy)
      c.fillStyle=p.ink;c.fillText(letter,0,-radius*.037);c.restore()
      start+=step
    })
    knot(start+.41*radius)
    const shade=c.createLinearGradient(0,0,W,H*.115)
    for(let i=0;i<=20;i++){
      const k=sin(i*.858+phase*6)
      shade.addColorStop(i/20,k<0?'rgba(26,35,38,'+(-k*.22)+')':'rgba(255,255,255,'+k*.13+')')
    }
    c.fillStyle=shade;c.fillRect(0,0,W,H)
    c.restore()
  }
  function water(){
    const before=photos.map(im=>+im.style.opacity)
    index=(index+1)%photos.length
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    api.tween(480,t=>photos.forEach((im,i)=>im.style.opacity=before[i]+((i===index?1:0)-before[i])*t))
  }
  function pos(e){
    const box=reach.getBoundingClientRect()
    return [(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]
  }
  api.on(reach,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    finger={start:pos(e),marks:[]}
    reach.setPointerCapture(e.pointerId)
  })
  api.on(reach,'pointermove',e=>{
    if(!finger||!e.isPrimary)return
    const pt=pos(e),a=finger.marks.at(-1)||finger.start
    if(hypot((a[0]-pt[0])*W,(a[1]-pt[1])*H)<size*.195)return
    if(!finger.marks.length){api.stop();finger.marks.push(finger.start)}
    finger.marks.push(pt)
    if(finger.marks.length>86)finger.marks.shift()
    const first=finger.marks[0]
    const long=hypot((first[0]-pt[0])*W,(first[1]-pt[1])*H)>size*2.2
    if(!long&&finger.marks.length<9){
      path=[];offset=max(-.15,min(.15,pt[1]-.5))
      phase=.37-pt[0]
    }else{
      path=finger.marks.slice()
      if(path[0][0]>pt[0])path.reverse()
    }
    render()
  })
  api.on(reach,'pointerup',e=>{if(finger&&e.isPrimary){if(!finger.marks.length)water();finger=null}})
  api.on(reach,'pointercancel',()=>finger=null)
  api.on(reach,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();water();return}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape'].includes(e.key))return
    e.preventDefault();api.stop();path=[]
    if(e.key==='ArrowRight')phase-=.045
    if(e.key==='ArrowLeft')phase+=.045
    if(e.key==='ArrowUp')height=min(.32,height+.035)
    if(e.key==='ArrowDown')height=max(.06,height-.035)
    if(e.key==='Escape'){phase=offset=0;height=.22}
    render()
  })
  api.resize((w,h)=>{
    const k=min(2,1980/max(w,h,1))
    W=plane.width=max(1,Math.round(w*k));H=plane.height=max(1,Math.round(h*k))
    size=min(H*.142,W*.131)
    render()
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)render()})
  function seek(t){
    phase=.74*t*t*(3-2*t);height=.22+.077*sin(PI*t*2)
    offset=.05*sin(PI*t);path=[]
    render()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
