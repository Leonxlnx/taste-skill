export const meta={
  id:'yard-light',title:'Yard light',kind:'component',ratio:1.55,
  tags:['railway','window','condensation','archive','drawing'],
  use:'View an archive through misted carriage glass and clear individual details by hand.',
  interaction:'Wipe the glass to leave a clear path. Tap to move to the next view, use left and right to travel, Space to clear the glass or Escape to mist it over.',
  defaults:{paper:'#254740',ink:'#101a19',accent:'#d8be85',images:['@people/5','@people/1','@people/4','@people/2','@people/9'],duration:1760}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair;outline-offset:-5px}canvas:focus-visible{outline-color:var(--accent)}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Carriage window. '+meta.interaction},root)
  const c=view.getContext('2d'),mist=api.el('canvas'),m=mist.getContext('2d')
  const metal=api.el('canvas'),g=metal.getContext('2d'),n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n
  const files=p.images.map(()=>api.el('img',{crossorigin:'anonymous',alt:''}))
  let W=1,H=1,d=1,S=1,X=0,Y=0,w=1,h=1,R=1,pos=0,hand=null,index=0,clean=false,paths=[]
  function gradient(ctx,x,y,u,v,...colors){
    const color=ctx.createLinearGradient(x,y,u,v)
    colors.forEach((v,i)=>color.addColorStop(i/(colors.length-1),v));return color
  }
  function windowPath(ctx,pad=0){
    ctx.beginPath();ctx.roundRect(X-pad,Y-pad,w+2*pad,h+2*pad,Math.max(0,R+pad))
  }
  function trim(){
    metal.width=view.width;metal.height=view.height;g.scale(d,d)
    g.fillStyle=p.paper;g.fillRect(0,0,W,H)
    g.fillStyle=gradient(g,0,0,.7*W,H,'#fdfbda35','#fbf9c908','#0713113b','#050c0d8c');g.fillRect(0,0,W,H)
    for(const x of [X-S*.111,X+w+S*.111]){
      g.fillStyle=gradient(g,x,0,x+S*.006,0,'#0006','#0915089a','#fbffef55')
      g.fillRect(x,0,S*.006,H)
    }
    function frame(v,col){
      windowPath(g,v*S);g.fillStyle=col;g.fill()
    }
    g.shadowColor='#0009';g.shadowBlur=S*d*.016;g.shadowOffsetY=S*d*.012
    frame(.073,p.ink);g.shadowColor='transparent'
    frame(.069,gradient(g,0,0,W,H,'#f4dab0',p.accent,'#726042','#e4dda9','#65563f'))
    frame(.066,gradient(g,0,0,W,H,'#62543a',p.accent,'#a38551','#7c653f','#ddd1a9','#604d30'))
    frame(.038,p.ink)
    frame(.033,gradient(g,0,0,W,H,'#212928','#525851','#27332d','#101616','#303834'))
    frame(.025,'#131813')
    frame(.019,gradient(g,0,0,.6*W,H,'#131e1a','#38423e','#0f1111'))
    frame(.008,'#060a09')
    // Countersunk machine screws follow the brass surround.
    const screw=(x,y,j)=>{
      const r=S*.0085
      g.save();g.translate(x,y)
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.fillStyle=gradient(g,-r,-r,r,r,'#180f07','#675337','#fff1c0');g.fill()
      g.beginPath();g.arc(0,0,r*.78,0,2*Math.PI);g.fillStyle=gradient(g,-r,-r,r,r,'#fff6d8','#afa07e','#392714');g.fill()
      g.rotate(.45+j*2.35);g.fillStyle='#372f21';g.fillRect(-r*.76,-r*.106,1.52*r,.22*r);g.restore()
    }
    for(const sign of [-1,1]){
      const count=Math.max(2,Math.round((w-2*R)/S*3.1))
      for(let j=0;j<=count;j++)screw(X+R+(w-2*R)*j/count,H*.5+sign*(h*.5+.053*S),sign+j)
      for(let j=0;j<=2;j++)screw(W*.5+sign*(w*.5+.053*S),Y+R+(h-2*R)*j/2,sign*3+j)
    }
    g.fillStyle=gradient(g,0,H*.981,0,H,'#03080735','#c2ad8780','#0008');g.fillRect(0,.981*H,W,H*.019)
  }
  function wipe(points,r){
    m.save();m.globalCompositeOperation='destination-out';m.lineCap='round';m.lineJoin='round'
    m.beginPath();for(const [x,y] of points)m.lineTo(X+x*w,Y+y*h)
    for(const [width,opacity] of [[1.14,.22],[1.06,.4],[1,.93]]){
      m.lineWidth=r*S*width;m.strokeStyle='rgba(0,0,0,'+opacity+')';m.stroke()
    }
    m.restore()
  }
  function fog(){
    mist.width=view.width;mist.height=view.height;m.scale(d,d)
    if(clean)return
    m.fillStyle=gradient(m,0,Y,0,Y+h,'#effbefad','#bdd7cb84','#9fbcb4a3');m.fillRect(X,Y,w,h)
    // Condensation beads collect in the unheated corners of the glass.
    const rnd=k=>{const val=Math.sin(k*133.78)*4922.713;return val-Math.floor(val)}
    for(let i=0;i<195;i++){
      const x=X+w*rnd(i+7),y=Y+h*rnd(i+235)
      const radius=S*(.0012+.0068*rnd(i*2.3+292)**3)
      m.strokeStyle='#edf8f68f';m.lineWidth=Math.max(.4,S*.0009)
      m.beginPath();m.ellipse(x,y,radius,radius*1.41,.2,0,Math.PI*2)
      m.fillStyle=gradient(m,x,y-radius,x,y+radius,'#18413e44','#efffff16','#e6fff672');m.fill();m.stroke()
      if(radius>.0065*S){
        m.fillStyle=gradient(m,x,y-S*.118,x,y,'#ffffff00','#506c5d42');m.fillRect(x-radius*.48,y-S*.118,radius*.98,S*.118)
      }
    }
    const base=[[.19,.67],[.29,.57],[.424,.42],[.554,.347],[.709,.32],[.812,.352],[.718,.415],[.61,.473],[.468,.592],[.385,.676],[.338,.746],[.476,.68],[.648,.603],[.795,.576]]
    wipe(base,.365)
    for(const path of paths)wipe(path,.152)
  }
  function draw(){
    c.setTransform(1,0,0,1,0,0);c.drawImage(metal,0,0)
    c.save();c.scale(d,d);windowPath(c);c.clip();c.fillStyle=p.ink;c.fillRect(X,Y,w,h)
    const start=Math.floor(pos)
    for(let i=start;i<=start+1;i++){
      const pic=files[wrap(i)]?.naturalWidth?files[wrap(i)]:files.find(f=>f.naturalWidth)
      const x=X+(i-pos)*(w+.086*S)
      if(!pic||x>X+w)continue
      const sw=Math.min(pic.naturalWidth,pic.naturalHeight*w/h)*.93,sh=sw*h/w
      c.drawImage(pic,(pic.naturalWidth-sw)/2,(pic.naturalHeight-sh)/2,sw,sh,x,Y,w,h)
      if(i!==start){
        c.fillStyle=gradient(c,x-.086*S,0,x,0,'#131712','#515043','#2c352d','#070b09')
        c.fillRect(x-.086*S,Y,.086*S,h)
      }
    }
    c.drawImage(mist,0,0,W,H)
    c.fillStyle=gradient(c,0,Y,0,Y+h,'#02111466','#bddabd05','#00100814','#01121667');c.fillRect(X,Y,w,h)
    const t=W*.055*Math.sin(pos*Math.PI*2)
    c.transform(1,0,-.45,1,t+.3*S,0)
    for(const [x,span] of [[.13,.061],[.211,.002],[.81,.18]]){
      c.fillStyle=gradient(c,0,Y,0,Y+h,'#fffdeb2a','#fdfff208','#ddf8e802');c.fillRect(x*W,Y,span*W,h)
    }
    c.restore()
  }
  function move(t){
    pos=t;draw()
    const id=wrap(Math.round(t))
    if(index!==id){index=id;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))}
  }
  function travel(dir){
    const a=pos,b=Math.round(pos)+dir
    api.tween(p.duration,t=>move(a+(b-a)*t*t*(3-2*t)))
  }
  function location(e){
    const rect=view.getBoundingClientRect()
    return [(e.clientX-rect.left-X)/w,(e.clientY-rect.top-Y)/h]
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,path:[location(e)]}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(hand?.id!==e.pointerId||clean)return
    const here=location(e),last=hand.path.at(-1)
    if(Math.hypot((last[0]-here[0])*w,(last[1]-here[1])*h)<2)return
    if(hand.path.length===1){paths.push(hand.path);if(paths.length>120)paths.shift()}
    hand.path.push(here);wipe([last,here],.152);draw()
  })
  api.on(view,'pointerup',e=>{
    if(hand?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<6)travel(1)
    hand=null
  })
  api.on(view,'pointercancel',()=>{hand=null})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape','Enter',' '].includes(e.key))return
    e.preventDefault()
    if(['Escape',' '].includes(e.key)){paths=[];clean=e.key===' ';fog();draw()}
    else travel(e.key==='ArrowLeft'?-1:1)
  })
  api.resize((a,b)=>{
    W=Math.max(1,a);H=Math.max(1,b);S=Math.min(W,H);d=Math.min(1.7,1750/Math.max(W,H))
    view.width=Math.max(1,Math.round(W*d));view.height=Math.max(1,Math.round(H*d))
    X=.148*S;Y=.132*S;w=W-2*X;h=H-2*Y;R=.133*S
    trim();fog();draw()
  })
  files.forEach((img,i)=>{
    api.on(img,'load',draw);api.on(img,'error',()=>{if(img.hasAttribute('crossorigin')){img.removeAttribute('crossorigin');img.src=p.images[i]}else draw()});img.src=p.images[i]
  })
  function seek(t){if(clean||paths.length){paths=[];clean=false;fog()}move(t*t*(3-2*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
