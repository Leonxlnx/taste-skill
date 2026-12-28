export const meta={
  id:'plumage-inlay',title:'Plumage inlay',kind:'component',ratio:1.55,
  tags:['inlay','tessellation','marquetry','wildlife','ornament'],
  use:'Set a portrait into a parquet of rotating stars cut from its neighbours.',
  interaction:'Turn the central star by its points, choose an adjoining inlay, or press an arrow key to bring up a new portrait.',
  defaults:{paper:'#0c2821',ink:'#041811',accent:'#cfb17d',images:['@wild/2','@wild/0','@wild/6','@wild/4','@wild/5'],duration:1420}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline-offset:-4px}canvas:active{cursor:grabbing}canvas:focus-visible{outline-color:var(--accent)}')
  const board=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Marquetry. '+meta.interaction},root)
  const c=board.getContext('2d'),n=Math.max(1,p.images.length),wrap=t=>(t%n+n)%n
  const files=p.images.map(()=>api.el('img',{crossorigin:'anonymous',alt:''}))
  const pi=Math.PI,a=pi/8,b=Math.tan(a),vertex=1/Math.cos(a),point=(t,r)=>[r*Math.cos(t),r*Math.sin(t)]
  let W=1,H=1,size=1,pixel=1,pos=0,chosen=0,hand=null
  function cut(points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath()
  }
  function finish(color,w){
    c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function enamel(color){c.fillStyle=color;c.fill()}
  function sample(index,x,y,w,h,zoom=1){
    const pic=files[wrap(index)]?.naturalWidth?files[wrap(index)]:files.find(k=>k.naturalWidth)
    if(!pic){enamel(p.paper);return}
    const sw=Math.min(pic.naturalWidth,pic.naturalHeight*w/h)/zoom,sh=sw*h/w
    c.save();c.clip()
    c.drawImage(pic,(pic.naturalWidth-sw)*.5,(pic.naturalHeight-sh)*.5,sw,sh,x,y,w,h)
    c.restore()
  }
  function diamond(X,Y,v){
    const edge=1-b
    c.save();c.translate(X,Y)
    cut([[0,-edge],[edge,0],[0,edge],[-edge,0]])
    enamel(p.ink);finish(p.accent,.009)
    for(let i=0;i<4;i++){
      c.rotate(pi/2)
      cut([[0,-edge+.055],[edge-.055,0],[0,0]])
      sample(v+(i%2),-.02,-edge,edge+.02,edge+.03,1.55)
      c.globalAlpha=i%2?.28:.49;enamel(p.ink);c.globalAlpha=1
      finish(p.accent,.0045)
    }
    cut([[0,-.116],[.116,0],[0,.116],[-.116,0]]);enamel(p.accent)
    cut([[0,-.073],[.073,0],[0,.073],[-.073,0]]);enamel(p.ink)
    c.restore()
  }
  function rosette(col,row){
    c.save();c.translate(col*2,row*2)
    const home=col===0&&row===0,indexOffset=col+(row>0?2:row<0?-2:0)
    const phase=pos-Math.floor(pos),bend=Math.sin(pi*phase)**2
    const base=pos+indexOffset,index=Math.floor(base+.5)
    const turn=(col+row)%2===0?1:-1
    const outer=Array.from({length:8},(_,k)=>point(a+k*2*a,vertex))
    cut(outer);enamel(p.paper);finish(p.accent,.009)
    // Each corner carries a pair of opposed grain directions.
    for(let j=0;j<8;j++){
      c.save();c.rotate(j*pi/4)
      for(const s of [-1,1]){
        cut([[.99,0],[.99,s*(b-.005)],[.55,0]])
        c.save();c.scale(1,s)
        sample(index+turn*(s>0?1:-1),.54,-.003,.46,b+.015,1.9)
        c.restore()
        c.globalAlpha=s>0?.66:.43;enamel(p.paper);c.globalAlpha=1
        finish('#c2a66583',.005)
      }
      c.restore()
    }
    const rot=turn*pos*pi/2
    c.rotate(rot)
    const envelope=[]
    for(let j=0;j<8;j++){
      envelope.push(point(2*j*a,(home?.76:.665)-bend*.215))
      envelope.push(point((2*j+1)*a,1.041-bend*.28))
    }
    cut(envelope)
    c.shadowColor='#030a08b0';c.shadowBlur=size*.035;enamel(p.ink);c.shadowBlur=0
    finish(p.accent,.023)
    c.save();c.clip()
    c.rotate(-rot+turn*.32*Math.sin(pi*phase*2))
    const z=1.054+.11*bend
    const before=Math.floor(base)
    sample(before,-z,-z,2*z,2*z,1.025)
    if(phase>.14){
      // A brass-edged iris leaves the framing intact at both ends of a turn.
      const q=Math.min(1,(phase-.14)/.72),r=1.145*q*q*(3-2*q)
      const points=Array.from({length:16},(_,k)=>point((k+phase*2)*a,r*(k%2?1.18:1)))
      cut(points);sample(before+1,-z,-z,2*z,2*z,1.025)
      if(q>0&&q<1)finish(p.accent,.011)
    }
    c.restore()
    if(!home){
      cut(envelope);c.globalAlpha=.31;enamel(p.ink);c.globalAlpha=1
    }
    c.scale(.974,.974);cut(envelope);finish('#efd099b0',.0055)
    c.restore()
  }
  function draw(){
    c.setTransform(pixel,0,0,pixel,0,0)
    c.fillStyle=p.ink;c.fillRect(0,0,W,H)
    c.translate(W*.5,H*.5);c.scale(size,size)
    const limitX=Math.ceil(W/size/4),limitY=Math.ceil(H/size/4)
    for(let j=-limitY;j<limitY;j++)for(let i=-limitX;i<limitX;i++){
      diamond(2*i+1,2*j+1,Math.round(pos)+1+i-j)
    }
    for(let y=-limitY;y<=limitY;y++)for(let x=-limitX;x<=limitX;x++){
      if(Math.abs(x*2)-1>W/(2*size)||Math.abs(y*2)-1>H/(2*size))continue
      rosette(x,y)
    }
    const varnish=c.createLinearGradient(-1.5,-1.2,1.5,1.2)
    varnish.addColorStop(0,'#fffae815');varnish.addColorStop(.37,'#fff6dc00')
    varnish.addColorStop(.75,'#eefce509');varnish.addColorStop(1,'#01080728')
    c.fillStyle=varnish;c.fillRect(-W/size,-H/size,W*2/size,H*2/size)
  }
  function set(value){
    pos=value;draw()
    const index=wrap(Math.floor(pos+.5))
    if(index!==chosen){
      chosen=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function settle(to){
    const from=pos
    api.tween(p.duration*Math.min(1.25,Math.abs(to-from)**.58),t=>set(from+(to-from)*(.5-.5*Math.cos(t*pi))))
  }
  function xy(e){
    const b=board.getBoundingClientRect()
    return [(e.clientX-b.left-W/2)/size,(e.clientY-b.top-H/2)/size]
  }
  api.on(board,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();const [x,y]=xy(e)
    hand={id:e.pointerId,x,y,last:Math.atan2(y,x),pos};board.setPointerCapture(e.pointerId)
  })
  api.on(board,'pointermove',e=>{
    if(hand?.id!==e.pointerId)return
    const [x,y]=xy(e),theta=Math.atan2(y,x),delta=theta-hand.last
    hand.last=theta
    if(Math.hypot(x,y)>.12)hand.pos+=Math.atan2(Math.sin(delta),Math.cos(delta))*2/pi
    set(hand.pos)
  })
  function end(e){
    if(hand?.id!==e.pointerId)return
    const [x,y]=xy(e)
    let target=Math.round(pos)
    if(e.type==='pointerup'&&Math.hypot(x-hand.x,y-hand.y)*size<7)target+=Math.round(x/2)+2*Math.round(y/2)||1
    hand=null;settle(target)
  }
  api.on(board,'pointerup',end);api.on(board,'pointercancel',end)
  api.on(board,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return
    const dir={ArrowUp:-2,ArrowDown:2,ArrowLeft:-1}
    e.preventDefault();settle(Math.round(pos)+(dir[e.key]||1))
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1);pixel=Math.min(1.65,1800/Math.max(W,H))
    size=Math.max(Math.min(W,H)*.433,Math.max(W,H)*.141)
    board.width=Math.max(1,Math.round(W*pixel));board.height=Math.max(1,Math.round(H*pixel));draw()
  })
  files.forEach((f,i)=>{
    api.on(f,'load',draw);api.on(f,'error',()=>{if(f.hasAttribute('crossorigin')){f.removeAttribute('crossorigin');f.src=p.images[i]}else draw()});f.src=p.images[i]
  })
  function seek(t){set(.5-.5*Math.cos(t*pi))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
