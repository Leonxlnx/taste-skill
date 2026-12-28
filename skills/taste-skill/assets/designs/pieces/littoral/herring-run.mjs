export const meta = {
  "id": "herring-run",
  "title": "Herring run",
  "kind": "component",
  "tags": [
    "shoal",
    "selection",
    "illustration",
    "wildlife"
  ],
  "use": "Follow an individually marked fish through a turning shoal in an aquarium exhibit.",
  "interaction": "Move a pointer to part the shoal. Tap a fish or use the arrow keys to transfer the mark. Space sets the shoal in motion.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#092d39",
    "ink": "#d9ece3",
    "accent": "#ff8a40",
    "density": 100,
    "duration": 5200
  }
}

export function mount(root,p,api){
  api.css(`canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair}canvas:focus-visible{outline-offset:-6px}`)
  const plane=api.el('canvas',{role:'slider',tabindex:'0','aria-label':'Marked fish in the shoal','aria-valuemin':1},root)
  const c=plane.getContext('2d')
  const {sin,cos,PI,atan2,hypot}=Math,tau=PI*2
  function herring(mark){
    const pic=api.el('canvas',{width:480,height:148}),b=pic.getContext('2d')
    const body=mark?p.accent:p.ink
    b.translate(8,78)
    const shape=(d,fill,stroke,width=1)=>{
      const s=new Path2D(d)
      if(fill){b.fillStyle=fill;b.fill(s)}
      if(stroke){b.strokeStyle=stroke;b.lineWidth=width;b.stroke(s)}
      return s
    }
    const fin=(a,v,alpha)=>{
      b.globalAlpha=alpha
      shape(a,body,p.paper,1.8)
      for(let j=1;j<=7;j++){
        const [x,y,x1,y1]=v(j/8)
        shape(`M${x} ${y}L${x1} ${y1}`,null,'#102a367a',1)
      }
      b.globalAlpha=1
    }
    fin('M93 -9Q64 -13 3 -51Q9 -23 42 -2Q14 21 5 54Q40 28 93 9Z',s=>[81,-5,4+35*s,-50+47*s],.94)
    fin('M175 -29Q195 -39 213 -65Q219 -62 251 -31Z',s=>[179+s*68,-30,180+33*s,-32-32*s],.78)
    fin('M119 14Q115 25 91 37L173 25Z',s=>[120+s*47,17,94+s*66,35-9*s],.85)
    fin('M252 24L219 54L280 36Z',s=>[254+s*19,28,220+s*48,52-s*14],.82)
    const silhouette=shape('M68 -6 C157 -13 253 -54 344 -40 Q407 -35 462 -3 L452 8 C380 44 290 51 203 32 Q125 13 68 8 L55 0Z',body,p.paper,2)
    b.save();b.clip(silhouette)
    const shade=b.createLinearGradient(0,-39,0,45)
    for(const [k,v] of [[0,'#061b24d9'],[.25,'#143541b0'],[.41,'#3157603f'],[.51,'#ffffff2e'],[.64,'#ffffff9c'],[.86,'#fff2e61c'],[1,'#0f26334a']])shade.addColorStop(k,v)
    b.fillStyle=shade;b.fillRect(40,-60,430,120)
    b.lineWidth=.85
    for(let i=0;i<26;i++){
      const x=89+11*i
      b.strokeStyle=i%3?'#14334068':'#15343a8c'
      b.beginPath()
      for(let j=-4;j<=4;j++){
        const y=j*8+3*(i%2)
        b.moveTo(x,y-4);b.quadraticCurveTo(x-9,y,x,y+4)
      }
      b.stroke()
    }
    for(let i=0;i<13;i++){
      const x=155+i*15
      shape(`M${x} -40l-9 13 9 10 -6 9`,null,'#06213393',4)
    }
    shape('M65 3Q168 3 237 -3T374 -5',null,'#0b2f3cd4',3)
    shape('M76 4Q158 6 236 0T372 -3',null,'#fffae5de',2.2)
    shape('M369 -31Q332 7 378 32Q356 5 382 -29Z',p.paper)
    shape('M381 -27Q354 8 386 27',null,'#f8f2d89e',2.8)
    shape('M454 8L409 12L456 4Z',p.paper)
    shape('M303 1L361 10Q326 31 293 29L334 13Z','#1b4048bc',body)
    b.restore()
    for(const [r,fill] of [[13,p.paper],[10,'#f9d466'],[7,'#10232b'],[2.7,'#ffffff']]){
      b.fillStyle=fill;b.beginPath();b.arc(r===2.7?415:412,r===2.7?-11:-8,r,0,tau);b.fill()
    }
    return pic
  }
  const grey=herring(false),gold=herring(true)
  let seed=3391
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  const fish=[]
  const crowd=Math.min(1.5,Math.max(.5,(Number(p.density)||100)/100))
  for(let lane=0;lane<7;lane++){
    const r=.152+lane*.114
    const n=Math.ceil((7+lane*5.2)*crowd)
    const start=random()*tau
    for(let j=0;j<n;j++){
      fish.push({lane,angle:start+(j+random()*.23)*tau/n,r:r+(random()-.5)*.045,
        scale:(.16+.054*random())*(1-.058*lane),light:.72+.28*random(),speed:.29+.14/(lane+1)})
    }
  }
  let w=1,h=1,state=0,index=0,pointer
  let drawn=[]
  function draw(t){
    state=t;c.clearRect(0,0,w,h)
    const d=Math.min(w,h),sx=Math.max(w*.83,d),sy=Math.max(h*.92,d)
    drawn=[]
    for(let i=0;i<fish.length;i++){
      const f=fish[i],a=f.angle+tau*t*f.speed
      const r=f.r+.032*sin(3*a+f.lane*.43)+.019*cos(2*a+.2)
      const dx=cos(a)*r*sx,dy=sin(a)*r*sy
      let x=.49*w+dx+.20*dy,y=.50*h+dy-.19*dx
      let heading=atan2(sy*cos(a)+.19*sx*sin(a),-sx*sin(a)+.2*sy*cos(a))+.11*sin(5*a+f.lane)
      if(pointer){
        const ax=x-pointer.x,ay=y-pointer.y,dist=hypot(ax,ay)
        const force=Math.max(0,1-dist/(d*.31))**2*pointer.strength
        x+=ax/(dist+1)*force*d*.135;y+=ay/(dist+1)*force*d*.135
        heading+=force*sin(atan2(ay,ax)-heading)
      }
      const len=Math.min(d*.34,Math.sqrt(sx*sy)*f.scale)*(i===index?1.26:1)
      const alpha=i===index?1:f.light*(1-.105*f.lane)*(.94+.06*sin(3*a+t*tau*2))
      const q={x,y,heading,len,i,alpha}
      drawn.push(q)
    }
    const follow=drawn[index]
    const ox=Math.max(.16*w,Math.min(.84*w,follow.x))-follow.x
    const oy=Math.max(.16*h,Math.min(.84*h,follow.y))-follow.y
    drawn=drawn.filter(f=>{
      f.x+=ox;f.y+=oy
      return f.x>-f.len&&f.y>-f.len&&f.x<w+f.len&&f.y<h+f.len
    })
    drawn.sort((a,b)=>a.alpha-b.alpha)
    for(const {x,y,heading,len,i,alpha} of drawn){
      c.save();c.translate(x,y);c.rotate(heading);c.globalAlpha=alpha
      c.drawImage(i===index?gold:grey,-len*.5,-len*.154,len,len*.308)
      c.restore()
    }
  }
  function mark(i,emit=true){
    index=i;draw(state)
    plane.setAttribute('aria-valuenow',index+1)
    if(emit)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function position(e){
    const r=plane.getBoundingClientRect()
    return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height,strength:1}
  }
  api.on(plane,'pointermove',e=>{if(api.reduced||e.pointerType==='touch')return;pointer=position(e);draw(state)})
  api.on(plane,'pointerleave',()=>{pointer=null;draw(state)})
  api.on(plane,'click',e=>{
    const loc=position(e)
    let nearest=index,dist=Infinity
    for(const f of drawn){
      const d=hypot(f.x-loc.x,f.y-loc.y)
      if(d<dist){dist=d;nearest=f.i}
    }
    mark(nearest)
  })
  function seek(t){pointer=null;draw(t)}
  function play(){api.tween(p.duration,seek)}
  api.on(plane,'keydown',e=>{
    if(e.key===' '){e.preventDefault();play();return}
    const dir={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
    if(!dir&&e.key!=='Home'&&e.key!=='End')return
    api.stop();e.preventDefault()
    const visible=drawn.filter(f=>f.x>0&&f.x<w&&f.y>0&&f.y<h).map(f=>f.i).sort((a,b)=>a-b)
    if(!visible.length)return
    const next=(Math.max(0,visible.indexOf(index))+dir+visible.length)%visible.length
    mark(e.key==='Home'?visible[0]:e.key==='End'?visible.at(-1):visible[next])
  })
  plane.setAttribute('aria-valuemax',fish.length)
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const k=Math.min(2,1920/Math.max(w,h))
    plane.width=Math.ceil(w*k);plane.height=Math.ceil(h*k)
    c.setTransform(k,0,0,k,0,0);draw(state)
  })
  mark(2,false)
  return {seek,play}
}
