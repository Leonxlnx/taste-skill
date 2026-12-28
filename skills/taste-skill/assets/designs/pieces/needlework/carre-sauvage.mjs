export const meta={
  id:'carre-sauvage',title:'Carré sauvage',kind:'component',ratio:1.55,
  tags:['silk','scarf','photographic print','cloth'],
  use:'Preview botanical prints, rolled edges and a signature on a scarf lifted by a breeze.',
  interaction:'Catch and pull the cloth. Release it to let it settle. Tap or use the arrow keys to turn over the next print.',
  defaults:{paper:'#94b1ac',ink:'#ffedb9',accent:'#65142a',font:'Bodoni Moda, Georgia, serif',images:['@garden/3','@garden/4','@garden/1'],text:'FLEURS DE NUIT',prints:['Peony','Banana leaf','Arum lily'],duration:3100}
}
export function mount(root,p,api) {
  api.css(`
    .ground{position:absolute;inset:0;background:linear-gradient(165deg,#fff3,transparent 70%,#10211714),var(--paper)}
    canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y;outline-offset:-5px}
    canvas:active{cursor:grabbing}
  `)
  const ground=api.el('div',{class:'ground'},root)
  const canvas=api.el('canvas',{role:'button',tabindex:0,'aria-label':'Change silk print'},ground)
  const c=canvas.getContext('2d')
  const sources=p.images?.length?p.images:[null]
  const photos=sources.map(src=>api.el('img',{src,alt:'',draggable:false,hidden:true},ground))
  // Paint the border on the textile before bending the surface, so it travels with the printed image.
  const tw=1260,th=840,print=api.el('canvas',{width:tw,height:th}),q=print.getContext('2d')
  let painted=-1,previousWind=0
  function texture(index,wave,wind) {
    if(painted===index&&!wave&&wind===previousWind)return
    painted=wave?-1:index;previousWind=wind
    function transfer(img) {
      q.fillStyle=p.accent;q.fillRect(0,0,tw,th)
      if(!img?.naturalWidth||!img.complete)return
      const z=Math.max(tw/img.naturalWidth,th/img.naturalHeight)
      const w=img.naturalWidth*z,h=img.naturalHeight*z
      q.drawImage(img,(tw-w)*.5,(th-h)*.5,w,h)
    }
    transfer(photos[wave?wave.a:index])
    if(wave) {
      // The new print follows a travelling crease, keeping the outer trim continuous.
      const x=tw*(wave.t*1.35-.18)
      q.save();q.beginPath();q.moveTo(0,0);q.lineTo(x+115,0)
      q.bezierCurveTo(x-180,th*.32,x+75,th*.62,x-110,th)
      q.lineTo(0,th);q.closePath();q.clip()
      transfer(photos[wave.b]);q.restore()
    }
    for(const [margin,width,col] of [[11,22,p.accent],[5,5,p.ink],[18,2,p.ink],[31,8,p.ink],[43,2,p.ink],[62,1.8,p.ink]]) {
      q.strokeStyle=col;q.lineWidth=width;q.strokeRect(margin,margin,tw-2*margin,th-2*margin)
    }
    q.strokeStyle=p.ink;q.lineWidth=3
    for(const [x,y,a] of [[70,70,0],[tw-70,70,Math.PI/2],[tw-70,th-70,Math.PI],[70,th-70,-Math.PI/2]]) {
      q.save();q.translate(x,y);q.rotate(a)
      q.beginPath()
      for(let d=0;d<2;d++) {
        q.moveTo(-26,205);q.bezierCurveTo(-3,158,92,156,62,81);q.bezierCurveTo(53,58,28,58,28,83);q.bezierCurveTo(28,114,89,116,117,6)
        q.moveTo(-17,164);q.bezierCurveTo(6,123,51,170,52,111)
        q.moveTo(-14,50);q.bezierCurveTo(-2,6,40,43,59,-19)
        q.transform(0,1,1,0,0,0)
      }
      q.stroke()
      q.translate(26,26)
      for(let i=0;i<8;i++) {
        q.rotate(Math.PI*.25);q.beginPath();q.ellipse(0,-17,5,14,0,0,2*Math.PI);q.fillStyle=p.ink;q.fill()
      }
      q.restore()
    }
    q.save()
    q.translate(tw*.5,th-96);q.fillStyle=p.ink
    q.font='600 23px '+p.font;q.textAlign='center'
    if('letterSpacing' in q)q.letterSpacing='5px'
    const label=String(p.text),len=Math.min(625,q.measureText(label).width+61)
    q.fillRect(-len*.5,-25,len,51);q.fillStyle=p.accent;q.fillText(label,0,9,len-31)
    q.restore()
    // Paint one continuous reflection onto the silk before the mesh bends it.
    const slope=1.08*tw/(8*th),reach=tw*1.14/(1+slope*slope)
    const sheen=q.createLinearGradient(0,0,reach,reach*slope)
    for(let i=0;i<=72;i++) {
      const phase=(1.14*i/72-.5)*8+wind*2.7
      const light=.081*Math.cos(phase)+.061*Math.sin(phase*2.2)+.052*Math.pow(Math.max(0,Math.cos(phase-.6)),12)
      sheen.addColorStop(i/72,light<0?'rgba(13,0,9,'+(-light*1.8)+')':'rgba(255,244,218,'+light+')')
    }
    q.fillStyle=sheen;q.fillRect(0,0,tw,th)
  }
  let w=1,h=1,state={index:0,turn:0,wind:0,dx:0,dy:0,rx:0,ry:0},held=null
  const pi=Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
  const N=32,M=7
  function triangle(a,b,d) {
    const x=(a.x+b.x+d.x)/3,y=(a.y+b.y+d.y)/3
    const ux=b.u-a.u,uy=b.v-a.v,vx=d.u-a.u,vy=d.v-a.v
    const div=ux*vy-uy*vx,ax=b.x-a.x,ay=b.y-a.y,bx=d.x-a.x,by=d.y-a.y
    const m=(ax*vy-bx*uy)/div,n=(ay*vy-by*uy)/div,r=(bx*ux-ax*vx)/div,t=(by*ux-ay*vx)/div
    c.save()
    c.beginPath()
    for(const p of [a,b,d]){
      const f=1.15/(Math.hypot(p.x-x,p.y-y)||1)
      c.lineTo(p.x+(p.x-x)*f,p.y+(p.y-y)*f)
    }
    c.closePath();c.clip()
    c.transform(m,n,r,t,a.x-m*a.u-r*a.v,a.y-n*a.u-t*a.v)
    c.drawImage(print,0,0)
    c.restore()
  }
  function draw(next) {
    state=next
    const {index,turn,wind,dx,dy,rx,ry}=state
    texture(index,state.wave,wind)
    const portrait=w/h<1.03,angle=portrait?-1.31:-.122,co=Math.cos(angle),si=Math.sin(angle)
    const fold=Math.sin(turn*pi)
    const scale=(portrait?Math.min(h*.787,w*1.014):Math.min(w*.842,h*1.032))*(1-fold*.17)
    const grid=[]
    for(let i=0;i<=N;i++) {
      const row=[],u=i/N
      for(let j=0;j<=M;j++) {
        const v=j/M
        const base=(u-.5)*8+v*1.08+wind*2.7
        const sx=Math.sin(base),sy=Math.sin(2.2*base-.86)
        const x=(u-.5)*(1-.18*fold)+.016*sy*(v-.5)+.043*wind*(v-.5)+.035*sx
        const y=(v-.5)*.6667*(1+.07*sx)+.054*sx+.019*sy+.044*Math.sin(u*pi)*wind
        const xx=(x*co-y*si),yy=(x*si+y*co)
        const weight=Math.exp(-((xx-rx)**2+(yy-ry)**2)*7)
        const angle=(1.68*u-.87+turn)*pi
        row.push({
          u:u*tw,v:v*th,
          x:w*.5+scale*(xx+dx*weight+.073*fold*Math.cos(angle)),
          y:h*.505+scale*(yy+dy*weight+.153*fold*Math.sin(angle))
        })
      }
      grid.push(row)
    }
    c.clearRect(0,0,w,h)
    c.save()
    c.beginPath()
    for(let i=0;i<=N;i++)c.lineTo(grid[i][0].x,grid[i][0].y)
    for(let i=N;i>=0;i--)c.lineTo(grid[i][M].x,grid[i][M].y)
    c.closePath()
    c.shadowBlur=scale*.044;c.shadowOffsetX=scale*.025;c.shadowOffsetY=scale*.046;c.shadowColor='#17232468'
    c.fillStyle=p.accent;c.fill();c.restore()
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
      const a=grid[i][j],b=grid[i+1][j],d=grid[i][j+1],e=grid[i+1][j+1]
      triangle(a,b,d);triangle(e,d,b)
    }

    canvas.setAttribute('aria-label',(p.prints?.[index]||'Silk')+'. Tap for the next print, or pull to drape.')
  }
  photos.forEach((img,i)=>api.on(img,'load',()=>{if(i===state.index||state.wave){painted=-1;draw(state)}}))
  root.ownerDocument.fonts?.load('600 23px '+p.font).then(()=>{if(!api.signal.aborted){painted=-1;draw(state)}}).catch(()=>{})
  api.resize((W,H)=>{
    const d=Math.min(1.7,1550/Math.max(W,H,1))
    w=canvas.width=Math.max(1,Math.round(W*d));h=canvas.height=Math.max(1,Math.round(H*d))
    draw(state)
  })
  function flip(t,a,b) {
    draw({index:t<.5?a:b,wave:t>0&&t<1&&a!==b?{t,a,b}:null,turn:t,wind:Math.sin(t*2*pi)*.88,rx:0,ry:0,dx:0,dy:0})
  }
  function change(direction) {
    const a=state.index,b=(a+direction+photos.length)%photos.length
    api.tween(990,t=>{
      flip(t*t*(3-2*t),a,b)
      if(t===1&&a!==b)root.dispatchEvent(new CustomEvent('select',{detail:{index:b},bubbles:true,composed:true}))
    })
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    api.stop()
    const b=canvas.getBoundingClientRect(),size=Math.min(b.width,b.height)
    held={x:e.clientX,y:e.clientY,size,rx:(e.clientX-b.left-b.width*.5)/size,ry:(e.clientY-b.top-b.height*.5)/size}
    canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(!held||!canvas.hasPointerCapture(e.pointerId))return
    const x=e.clientX-held.x,y=e.clientY-held.y
    if(Math.hypot(x,y)>4)held.moved=true
    if(!held.moved)return
    const dx=(clamp(.5+x/held.size)-.5)*.28,dy=(clamp(.5+y/held.size)-.5)*.36
    draw({...state,wave:null,rx:held.rx,ry:held.ry,dx,dy,wind:(dx+dy)*2.65,turn:0})
  })
  function release(cancel=false) {
    if(!held)return
    const tap=!held.moved&&!cancel,prev=state
    held=null
    if(tap){change(1);return}
    api.tween(850,t=>{
      const v=Math.cos(10*t)*(1-t)**3
      draw({...prev,wave:null,dx:prev.dx*v,dy:prev.dy*v,wind:prev.wind*v,turn:0})
    })
  }
  api.on(canvas,'pointerup',()=>release())
  api.on(canvas,'lostpointercapture',()=>release(true))
  api.on(canvas,'keydown',e=>{
    const v={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1,Enter:1,' ':1}
    if(Object.hasOwn(v,e.key)){e.preventDefault();change(v[e.key])}
  })
  function seek(t) {flip(t*t*(3-2*t),0,1%photos.length)}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
