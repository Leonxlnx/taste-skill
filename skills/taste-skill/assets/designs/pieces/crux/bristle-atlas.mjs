export const meta={
  id:'bristle-atlas',title:'Bristle atlas',kind:'component',ratio:1.75,
  tags:['scroll','paint','museum','brush stroke','landscape','collage','art direction'],
  use:'Compare the brushwork of four paintings before drawing one complete landscape across the samples.',
  interaction:'Pull to the right to make the stroke or back to lift it. Tap to finish a pass. Use the arrow keys to scrub or Enter to replay.',
  defaults:{paper:'#e8e8d8',ink:'#193633',accent:'#afb862',images:['@art/6','@art/4','@art/1','@art/2','@art/5'],duration:4850}
}
export function mount(root,p,api){
  api.css(`
    .marks{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none}
    .marks:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'marks',tabindex:0,role:'slider','aria-label':'Paint across the gallery studies','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d')
  const sources=p.images.map(src=>{
    const im=api.el('img',{src,alt:''})
    api.on(im,'load',()=>render())
    return im
  })
  const clamp=x=>Math.min(1,Math.max(0,x))
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,t)=>a+(b-a)*t
  const sin=Math.sin
  function brush(seed){
    let state=seed
    const noise=()=>((state=(state*16807)%2147483647)/2147483647-.5)
    const shape=new Path2D()
    const path=(x,y)=>shape.lineTo(x,y)
    shape.moveTo(.018,.034)
    for(let i=0;i<110;i++){
      const u=i/109;path(.018+.942*u,.032+.023*sin(3*u+seed)+.015*noise())
    }
    // Long ridges and short clumps leave different lengths of wet paint.
    let tuft=0
    for(let i=0;i<=260;i++){
      if(i%8===0)tuft=noise()*.056
      const u=i/260
      path(.948+.033*sin(5*u+seed)+.035*sin(18*u)+.051*noise()+tuft,u)
    }
    for(let i=109;i>=0;i--){
      const u=i/109;path(.018+u*.932,.956+.025*sin(4*u+seed)+.023*noise())
    }
    for(let i=190;i>=0;i--){
      const u=i/190
      path(.034+.024*sin(u*8+seed)+.048*noise(),u)
    }
    shape.closePath()
    for(let j=0;j<23;j++){
      const y=j%2===0?.016+noise()*.044:.983+noise()*.044
      const left=.06+.44*(noise()+.5),right=.68+.33*(noise()+.5)
      shape.moveTo(left,y);shape.quadraticCurveTo(.55,y+noise()*.028,right,y+.014)
      shape.lineTo(left+.012,y+.004);shape.closePath()
    }
    return shape
  }
  const marks=Array.from({length:6},(_,i)=>brush(19+i*7))
  let w=1,h=1,time=0,grab
  function image(i,x,y,width,height,fx=.5,fy=.5){
    const pic=sources[i%sources.length]
    if(!pic?.naturalWidth)return
    const scale=Math.max(width/pic.naturalWidth,height/pic.naturalHeight)
    const sw=pic.naturalWidth*scale,sh=pic.naturalHeight*scale
    c.drawImage(pic,x+(width-sw)*fx,y+(height-sh)*fy,sw,sh)
  }
  function mark(i,x,y,width,height,angle,paint){
    if(width<1||height<1)return
    c.save()
    c.translate(x,y);c.rotate(angle)
    c.translate(-width/2,-height/2)
    c.scale(width,height);c.clip(marks[i]);c.scale(1/width,1/height)
    paint(width,height)
    c.restore()
  }
  function render(){
    const t=time,twist=smooth(.01,.46,t),settle=smooth(.39,.96,t)
    const sweep=smooth(.25,.87,t),wipe=smooth(.54,.94,t)
    const narrow=w<h*.98,u=Math.min(w,h)
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    for(let i=0;i<4;i++){
      const a=i/3,b=a-.5
      const kick=smooth(.036*i,.29+.047*i,t)
      const spread=smooth(.32+.041*i,.79+.045*i,t)
      const angle=mix(-.127+.047*sin(i*3),-.244-b*.565,kick)
      const endX=w*(.24+a*.17),endY=h*(.912-.04*a)
      const startX=w*(.495+.098*sin(i*4.2))
      const startY=h*(.197+a*.62)
      const x=mix(startX-.115*w*kick,endX,spread)
      const y=mix(startY-b*.25*h*kick,endY,spread)
      const width=mix((.835+.082*sin(i*1.1))*w,w*.278,spread)
      const height=mix(h*(.312+.033*sin(i*2)),h*.083,spread)
      mark(i,x,y,width,height,mix(angle,-.097,spread),(sw,sh)=>{
        c.fillStyle=i%2?p.ink:p.accent;c.fillRect(-2,-2,sw+4,sh+4)
        image(i+1,-sw*.065,-sh*.06,sw*1.13,sh*1.13,.37+.32*twist,.36+.17*a)
      })
    }
    if(!sweep)return
    const size=w*(narrow?.95:.93),height=h*(.91-.052*settle)
    const length=size*sweep
    const angle=mix(-.175,.017,wipe)
    const start=w*.5-size/2
    const offset=.463*h+Math.sin(angle)*(length-size)/2
    mark(5,start+.5*length,offset+u*.033,length,height*1.007,angle-.018,(sw,sh)=>{
      c.fillStyle=p.accent;c.fillRect(-3,-3,sw*1.1,sh*1.1)
    })
    mark(4,start+.5*length,offset,length,height,angle,(sw,sh)=>{
      c.fillStyle=p.ink;c.fillRect(-3,-3,sw*1.1,sh*1.1)
      // The brush moves, the landscape below it remains fixed.
      const pad=(.046+.079*(1-sweep))
      image(0,-size*pad,-sh*pad,size*(1+pad*2),sh*(1+pad*2),.55-.08*sweep)
    })
  }
  function seek(t){time=t;canvas.setAttribute('aria-valuenow',Math.round(100*t));render()}
  api.resize((width,height)=>{
    const ratio=Math.min(2,1750/Math.max(1,width,height))
    w=canvas.width=Math.max(1,Math.round(width*ratio))
    h=canvas.height=Math.max(1,Math.round(height*ratio))
    seek(time)
  })
  function play(){api.tween(p.duration,seek)}
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)seek(clamp(grab.t+dx/(canvas.clientWidth*.76)))
  })
  api.on(canvas,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved){
      const start=time,end=start<.25?.265:start<.99?1:0
      api.tween(1560,u=>seek(mix(start,end,smooth(0,1,u))))
    }
    grab=null
  })
  api.on(canvas,'lostpointercapture',()=>grab=null)
  api.on(canvas,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.05,ArrowRight:.05,ArrowUp:.05,ArrowDown:-.05,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
