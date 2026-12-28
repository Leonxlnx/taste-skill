export const meta={
  id:'petal-shuttle',title:'Petal shuttle',kind:'component',ratio:1.43,
  tags:['weaving','botanical','contact print','collage','painting'],
  use:'Cut two glossy prints into strips and weave a third composition by changing which strip passes over each crossing.',
  interaction:'Draw on the weave to turn crossings over. Press Space to exchange the two prints, use the arrows for a new pair or Escape to restore the pattern.',
  defaults:{paper:'#edbcb5',ink:'#371624',accent:'#fff7ed',images:['@garden/0','@garden/7','@garden/1','@garden/3','@garden/4'],duration:1790}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair;outline-offset:-4px}canvas:focus-visible{outline-color:var(--ink)}')
  const board=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Interwoven prints. '+meta.interaction},root)
  const c=board.getContext('2d'),n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n
  const files=p.images.map(()=>api.el('img',{crossorigin:'anonymous',alt:''}))
  let W=1,H=1,d=1,cols=16,rows=12,s=1,rotation=-.086,progress=0,chosen=0,hand=null,changes=new Map()
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  function crop(i){
    const pic=files[wrap(i)]?.naturalWidth?files[wrap(i)]:files.find(f=>f.naturalWidth)
    if(!pic)return null
    const scale=Math.min(pic.naturalWidth/(cols+3),pic.naturalHeight/(rows+3))
    return {pic,scale,x:(pic.naturalWidth-cols*scale)/2,y:(pic.naturalHeight-rows*scale)/2}
  }
  function strip(photo,x,y,w,h){
    if(photo){
      const {pic,scale,x:ox,y:oy}=photo
      c.drawImage(pic,ox+x*scale,oy+y*scale,w*scale,h*scale,x,y,w+.004,h+.004)
    }else{
      c.fillStyle=p.ink;c.fillRect(x,y,w,h)
    }
  }
  function bend(horizontal,x,y,magnitude){
    const shade=c.createLinearGradient(x,y,x+(horizontal?1:0),y+(horizontal?0:1))
    shade.addColorStop(0,'#0000006d');shade.addColorStop(.24,'#1c090b05')
    shade.addColorStop(.41,'#fffcec24');shade.addColorStop(.67,'#fff8e70c');shade.addColorStop(1,'#13080d59')
    c.fillStyle=shade;c.fillRect(x,y,1,1)
    c.save();c.globalAlpha=.67+.26*magnitude;c.fillStyle='#fffbec96'
    c.fillRect(x+.004,y+.004,horizontal?.987:.016,horizontal?.016:.987);c.restore()
  }
  function tail(photo,i,horizontal,dir){
    const length=.33+.73*Math.sin(13.13*i+dir+(horizontal?1:0))**2
    const base=dir===-1?-length:horizontal?cols:rows
    const x=horizontal?base:i,y=horizontal?i:base
    const w=horizontal?length:.97,h=horizontal?.97:length
    c.save()
    c.shadowBlur=s*d*.17;c.shadowOffsetX=s*d*.057;c.shadowOffsetY=s*d*.131;c.shadowColor='#220c214a'
    c.fillStyle=p.accent;c.fillRect(x,y,w,h)
    c.shadowColor='transparent'
    strip(photo,x+.008,y+.008,w-.016,h-.016)
    const grad=c.createLinearGradient(x,y,x+(horizontal?w:0),y+(horizontal?0:h))
    grad.addColorStop(dir<0?1:0,'#00000052');grad.addColorStop(.48,'#fff4ea10');grad.addColorStop(dir<0?0:1,'#ffffff2c')
    c.fillStyle=grad;c.fillRect(x,y,w,h)
    c.restore()
  }
  function pattern(i,j){
    const line=cols*(.705+.16*Math.cos(j/rows*5.2+.22)-.22*j/rows)
    if(i>line+1.5)return 1
    if(i<line-2.8)return 0
    return (i+j)%2
  }
  function paint(){
    c.setTransform(d,0,0,d,0,0)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const light=c.createLinearGradient(0,0,.68*W,H)
    light.addColorStop(0,'#fff8ed35');light.addColorStop(.6,'#ffe6e500');light.addColorStop(1,'#592e3522')
    c.fillStyle=light;c.fillRect(0,0,W,H)
    c.save();c.translate(W/2,H/2);c.rotate(rotation);c.scale(s,s);c.translate(-cols/2,-rows/2)
    const phase=progress-Math.floor(progress),base=Math.floor(progress)
    const a=base%2===0?base:base+1,b=base%2===0?base+1:base
    const A=crop(a),B=crop(b),next=crop(base+2)
    c.shadowColor='#2d112e6b';c.shadowBlur=s*d*.66;c.shadowOffsetX=s*d*.19;c.shadowOffsetY=s*d*.39
    c.fillStyle=p.ink;c.fillRect(.04,.04,cols-.08,rows-.08);c.shadowColor='transparent'
    for(let i=0;i<cols;i++)for(const dir of [-1,1]){
      const passes=phase>(.57*i/cols+(dir>0?.31:0)+.07)
      tail(base%2===0&&passes?next:A,i,false,dir)
    }
    for(let j=0;j<rows;j++)for(const dir of [-1,1]){
      const passes=phase>(.57*j/rows+(dir>0?.31:0)+.07)
      tail(base%2!==0&&passes?next:B,j,true,dir)
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const delta=.44*(i+.5)/cols+.36*(j+.5)/rows
      const t=ease((phase-delta)/.2),bendFactor=Math.sin(t*Math.PI)
      const flipped=changes.get(j*cols+i)??pattern(i,j)
      const old=(base%2===0?flipped:1-flipped)===1
      const horizontal=t<.5?old:!old
      const warp=base%2===0&&t>.5?next:A,weft=base%2!==0&&t>.5?next:B
      const current=horizontal?weft:warp
      strip(current,i,j,1,1);bend(horizontal,i,j,bendFactor)
      if(bendFactor>.001){
        // A short standing fold moves diagonally through the crossing.
        c.save();c.translate(i+.5,j+.5)
        if(!horizontal)c.rotate(Math.PI*.5)
        c.fillStyle='rgba(20,6,9,'+(.3*bendFactor)+')';c.fillRect(-.46,-.49,.89,.98)
        const cw=.31*bendFactor,cr=c.createLinearGradient(-cw,0,cw,0)
        cr.addColorStop(0,'#08040429');cr.addColorStop(.45,'#fff7cea3');cr.addColorStop(.58,'#ffffff88');cr.addColorStop(1,'#150c0b80')
        c.fillStyle=cr;c.fillRect(-cw,-.5,2*cw,1);c.restore()
      }
    }
    c.restore()
  }
  function advance(value){
    progress=value;paint()
    const index=wrap(Math.floor(progress+.5))
    if(index!==chosen){
      chosen=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function pair(direction){
    changes.clear()
    const a=progress,b=Math.round(a)+direction
    api.tween(p.duration,t=>advance(a+(b-a)*t*t*(3-2*t)))
  }
  function coordinate(e){
    const box=board.getBoundingClientRect(),x=e.clientX-box.left-W/2,y=e.clientY-box.top-H/2
    return [(Math.cos(rotation)*x+Math.sin(rotation)*y)/s+cols*.5,(-Math.sin(rotation)*x+Math.cos(rotation)*y)/s+rows*.5]
  }
  function thread(X,Y){
    const i=Math.floor(X),j=Math.floor(Y)
    if(i<0||j<0||i>=cols||j>=rows)return
    const key=j*cols+i
    if(hand.value==null)hand.value=1-(changes.get(key)??pattern(i,j))
    changes.set(key,hand.value)
  }
  api.on(board,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();advance(Math.round(progress))
    const [x,y]=coordinate(e)
    hand={id:e.pointerId,x,y};board.setPointerCapture(e.pointerId);thread(x,y);paint()
  })
  api.on(board,'pointermove',e=>{
    if(hand?.id!==e.pointerId)return
    const [x,y]=coordinate(e),steps=Math.ceil(Math.hypot(x-hand.x,y-hand.y)*2)
    for(let i=1;i<=steps;i++)thread(hand.x+(x-hand.x)*i/steps,hand.y+(y-hand.y)*i/steps)
    hand.x=x;hand.y=y;paint()
  })
  api.on(board,'pointerup',()=>{hand=null});api.on(board,'pointercancel',()=>{hand=null})
  api.on(board,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape','Enter',' '].includes(e.key))return
    e.preventDefault()
    if(e.key==='Escape'){changes.clear();paint()}
    else if(e.key===' '){
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const key=j*cols+i;changes.set(key,1-(changes.get(key)??pattern(i,j)))
      }
      paint()
    }else pair(e.key==='ArrowLeft'?-1:1)
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1);d=Math.min(1.7,1700/Math.max(W,H))
    board.width=Math.max(1,Math.round(W*d));board.height=Math.max(1,Math.round(H*d))
    const unit=Math.max(W,H)/18
    const nc=Math.max(5,Math.round(W/unit)-2),nr=Math.max(5,Math.round(H/unit)-2)
    if(nc!==cols||nr!==rows)changes.clear()
    cols=nc;rows=nr;s=Math.min(W/(cols+2.7),H/(rows+2.7));paint()
  })
  files.forEach((f,i)=>{
    api.on(f,'load',paint);api.on(f,'error',()=>{if(f.hasAttribute('crossorigin')){f.removeAttribute('crossorigin');f.src=p.images[i]}else paint()});f.src=p.images[i]
  })
  function seek(t){changes.clear();advance(t*t*(3-2*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
