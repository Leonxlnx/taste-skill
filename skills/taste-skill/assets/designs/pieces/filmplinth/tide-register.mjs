export const meta={
  id:'tide-register',title:'Tide register',kind:'component',ratio:1.75,
  tags:['seascape','roll','printmaking','panorama'],
  use:'Pull a sequence of sea photographs from a single roll of mural paper.',
  interaction:'Pull the print out of the coil to the right, or up on a tall display. Pull back to rewind. Tap the core to rewind one image, tap a print to feed the next, or use the arrows.',
  defaults:{paper:'#a9c2c6',ink:'#fcfcf5',accent:'#fa492c',images:['@coast/0','@coast/7','@coast/5','@coast/4','@coast/9'],duration:1760}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline-offset:-4px}canvas:active{cursor:grabbing}')
  const sheet=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Mural proofs. '+meta.interaction},root)
  const c=sheet.getContext('2d'),pictures=p.images.map(()=>api.el('img',{alt:''}))
  const reel=api.el('canvas'),rc=reel.getContext('2d')
  const count=Math.max(1,pictures.length),wrap=n=>(n%count+count)%count
  let W=1,H=1,vertical=false,position=0,chosen=0,hold,pitch=1,unit=1,origin=0,cache=''
  function prepare(first,span,depth){
    const key=[first,W,H,vertical].join('/')
    if(key===cache)return
    cache=key
    reel.width=3*Math.ceil(span);reel.height=Math.ceil(depth)
    rc.fillStyle=p.ink;rc.fillRect(0,0,reel.width,reel.height)
    for(let i=0;i<3;i++){
      const img=pictures[wrap(-first-i)]
      if(!img?.naturalWidth)continue
      rc.save()
      rc.translate((i+.5)*reel.width/3,reel.height/2)
      if(vertical)rc.rotate(Math.PI/2)
      const w=vertical?reel.height:reel.width/3,h=vertical?reel.width/3:reel.height
      const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)
      rc.beginPath();rc.rect(-w*.497,-h*.489,w*.994,h*.978);rc.clip()
      rc.drawImage(img,-img.naturalWidth*scale/2,-img.naturalHeight*scale/2,img.naturalWidth*scale,img.naturalHeight*scale)
      rc.restore()
    }
  }
  function draw(){
    const R=H*.204,D=H*.689,slant=.145,lift=-.724
    const roll=H*.352+W*.05,phase=position-Math.round(position)
    pitch=Math.max(W*.56,H*.61)
    origin=roll-.049*H*Math.sin(phase*Math.PI*2)
    const offset=-position*pitch-H*.18
    // Keep the coil and the free end on the same photographic strip.
    const textureStart=Math.floor(offset/pitch)-1
    prepare(textureStart,pitch,D)
    const source=(offset-textureStart*pitch)
    function sample(u,len,left,width){
      let t=u
      while(t<u+len-.0001){
        let x=(t%(3*pitch)+3*pitch)%(3*pitch)
        if(x>3*pitch-.00001)x=0
        const step=Math.min(3*pitch-x,u+len-t)
        if(step<.00001)break
        c.drawImage(reel,x*reel.width/(3*pitch),0,step*reel.width/(3*pitch),reel.height,left+(t-u)*width/len,-D,step*width/len+Math.min(.55,width*.2),D)
        t+=step
      }
    }
    c.save()
    if(vertical){c.translate(0,W);c.rotate(-Math.PI/2)}
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    let light=c.createLinearGradient(W,0,0,H);light.addColorStop(0,'#ffffff4a');light.addColorStop(1,'#11192334')
    c.fillStyle=light;c.fillRect(0,0,W,H)
    c.transform(.98,-.141,.196,.784,origin,.872*H)
    c.save();c.shadowColor='#1721269c';c.shadowBlur=.024*H;c.shadowOffsetY=.014*H
    c.fillStyle=p.ink;c.fillRect(0,-D,2*W,D);c.restore()
    sample(source,W+.22*H,0,W+.22*H)
    const shade=c.createLinearGradient(0,0,R*1.95,0)
    shade.addColorStop(0,'#070d14df');shade.addColorStop(.4,'#0e20328f');shade.addColorStop(1,'#18223000')
    c.fillStyle=shade;c.fillRect(0,-D,R*1.95,D)
    c.save();c.fillStyle='#06182072';c.shadowColor='#082432be';c.shadowBlur=H*.056
    c.fillRect(-R*.73,-D,R*1.72,D-.015*H);c.restore()
    // The projected circular section becomes a sheared ellipse in desk coordinates.
    const point=t=>[R*(-Math.cos(t)+slant*(1+Math.sin(t))),R*lift*(1+Math.sin(t))]
    const start=-Math.atan(slant)
    const [left]=point(start),[right]=point(start+Math.PI)
    const cuts=Math.max(48,Math.min(186,Math.ceil(R*.72)))
    for(let i=0;i<cuts;i++){
      const a=i*Math.PI/cuts+start,b=(i+1)*Math.PI/cuts+start
      const [x,y]=point(a),[end,z]=point(b),dw=end-x
      c.save();c.transform(1,(z-y)/dw,0,1,x,y)
      sample(source-R*(Math.PI*1.5-a),R*(b-a),0,dw)
      c.restore()
    }
    const finish=c.createLinearGradient(left,0,right,0)
    ;[[0,'#000b'],[.067,'#0005'],[.32,'#11212c0a'],[.48,'#fff2'],[.53,'#fff6'],[.58,'#fff2'],[.76,'#17303b22'],[.94,'#08112598'],[1,'#000c']].forEach(([k,col])=>finish.addColorStop(k,col))
    c.beginPath()
    for(let i=0;i<=64;i++){
      const [x,y]=point(start+i*Math.PI/64);c.lineTo(x,y-D)
    }
    for(let i=64;i>=0;i--)c.lineTo(...point(start+i*Math.PI/64))
    c.fillStyle=finish;c.fill()
    c.save()
    c.transform(R,0,R*slant,R*lift,R*slant,R*lift)
    function circle(r,paint){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fillStyle=paint;c.fill()}
    circle(1,p.ink)
    const edge=c.createLinearGradient(-1,-.4,.74,.87)
    edge.addColorStop(0,'#21272d77');edge.addColorStop(.56,'#15141c20');edge.addColorStop(1,'#fff4')
    circle(.996,edge)
    for(let i=0;i<41;i++){
      c.strokeStyle=i%4?'#151d2429':'#17191859';c.lineWidth=.004
      c.beginPath();c.arc(0,0,.43+i*.0139,0,Math.PI*2);c.stroke()
    }
    circle(.436,p.accent)
    const hole=c.createLinearGradient(-.2,.37,0,-.38)
    hole.addColorStop(0,'#010a0f');hole.addColorStop(.65,'#131d20');hole.addColorStop(1,'#69777a')
    circle(.346,hole)
    c.rotate(position*pitch/R);c.fillStyle=p.accent;c.fillRect(.39,-.014,.596,.029)
    c.restore()
    c.restore()
  }
  pictures.forEach((img,i)=>{api.on(img,'load',()=>{cache='';draw()});if(p.images[i])img.src=p.images[i]})
  api.resize((w,h)=>{
    unit=Math.min(2,1570/Math.max(1,w,h));vertical=w<h
    const a=sheet.width=Math.max(1,Math.round(w*unit)),b=sheet.height=Math.max(1,Math.round(h*unit))
    W=vertical?b:a;H=vertical?a:b
    sheet.style.touchAction=vertical?'pan-x pinch-zoom':'pan-y pinch-zoom';draw()
  })
  function place(t,commit=false){
    position=t;draw()
    const index=wrap(Math.round(position))
    if(commit&&chosen!==index){
      chosen=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function feed(n){
    const from=position
    if(from===n){place(n,true);return}
    api.tween(p.duration*.57,t=>place(from+(n-from)*(1-(1-t)**3),t===1))
  }
  const along=e=>vertical?-e.clientY:e.clientX
  api.on(sheet,'pointerdown',e=>{
    if(e.button||hold)return
    api.stop();hold={id:e.pointerId,x:along(e),from:position}
    sheet.setPointerCapture(e.pointerId)
  })
  api.on(sheet,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dx=along(e)-hold.x
    if(Math.abs(dx)>4)hold.moved=true
    if(hold.moved)place(hold.from+dx*unit/pitch)
  })
  api.on(sheet,'pointerup',e=>{
    if(hold?.id!==e.pointerId)return
    const rect=sheet.getBoundingClientRect()
    const u=(vertical?rect.bottom-e.clientY:e.clientX-rect.left)*unit
    let dest=Math.round(position)
    if(!hold.moved)dest+=u<origin+.15*H?-1:1
    else if(Math.abs(position-hold.from)>.18&&dest===Math.round(hold.from))dest+=Math.sign(position-hold.from)
    hold=null;feed(dest)
  })
  api.on(sheet,'lostpointercapture',e=>{if(hold?.id===e.pointerId){hold=null;feed(Math.round(position))}})
  api.on(sheet,'keydown',e=>{
    if(['ArrowRight','ArrowUp','Enter',' '].includes(e.key))feed(Math.round(position)+1)
    else if(['ArrowLeft','ArrowDown'].includes(e.key))feed(Math.round(position)-1)
    else return
    e.preventDefault()
  })
  function seek(t){place(t*t*(3-2*t),t===1)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
