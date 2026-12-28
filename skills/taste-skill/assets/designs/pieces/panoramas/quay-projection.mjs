export const meta={
  id:'quay-projection',title:'Quay projection',kind:'component',ratio:1.9,
  tags:['projection','panorama','installation','industrial','night'],
  use:'Preview a panoramic projection on a bank of silos across a working harbour.',
  interaction:'Aim the light with the pointer. Draw it across the quay to change the projection, tap to advance, or use the arrow keys.',
  defaults:{paper:'#16223d',ink:'#080f1c',accent:'#fedea1',images:['@motion/0','@motion/2','@motion/7','@motion/4','@motion/9'],duration:2100}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;touch-action:pan-y;cursor:crosshair;outline-offset:-5px}canvas:focus-visible{outline-color:var(--accent)}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Harbour projection. '+meta.interaction},root)
  const c=view.getContext('2d'),dock=api.el('canvas'),g=dock.getContext('2d')
  const reflection=api.el('canvas'),rc=reflection.getContext('2d')
  const n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n,pics=p.images.map(()=>api.el('img',{crossorigin:'anonymous',alt:''}))
  let W=1,H=1,d=1,N=8,left=0,width=0,r=1,floor=1,roof=1,pos=0,aim=.56,down=null,selection=0
  function grad(ctx,x,y,u,v,...colors){
    const g=ctx.createLinearGradient(x,y,u,v)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function line(ctx,x,y,X,Y,col,w){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke()
  }
  const top=x=>roof+(x/W-.5)*.069*H
  function rig(ctx,x,y,w,height,posts,col){
    for(let i=0;i<=posts;i++)line(ctx,x+i*w/posts,y,x+i*w/posts,y-height,col,H*.0015)
    line(ctx,x,y-height,x+w,y-height,col,H*.0023)
    line(ctx,x,y-height*.48,x+w,y-height*.48,col,H*.0011)
  }
  function town(){
    dock.width=view.width;dock.height=view.height;g.scale(d,d)
    g.fillStyle=grad(g,0,0,0,H,p.paper,'#465470','#9da2a5','#c6bdab',p.ink);g.fillRect(0,0,W,H)
    // Distant grain elevators and conveyor booms.
    for(let i=0;i<34;i++){
      const x=W*i/34,height=H*(.04+Math.sin(i*837.33)**6*.131)
      g.fillStyle='#213249';g.fillRect(x,floor-height,W*.033,height)
      if(i%3===0)line(g,x,floor,x+W*.067,floor-H*.19,'#233047',H*.005)
    }
    for(const dir of [-1,1]){
      const x=dir===-1?W*.04:W*.946,y=H*(dir===1?.36:.47)
      line(g,x,floor,x,y,p.ink,H*.014)
      line(g,x-H*.10,y+H*.056,x+H*.12,y+H*.052,p.ink,H*.009)
      line(g,x-H*.10,y+H*.056,x,y,p.ink,H*.002)
      line(g,x+H*.12,y+H*.052,x,y,p.ink,H*.002)
      line(g,x+dir*.046*H,y+H*.056,x+dir*.046*H,y+.179*H,p.ink,H*.0015)
    }
    for(let i=0;i<N;i++){
      const x=left+i*r,y=top(x+.5*r)
      g.fillStyle=p.ink;g.fillRect(x,y,r+1,floor-y)
      g.beginPath();g.ellipse(x+r/2,y,r/2,.095*r,0,0,Math.PI*2);g.fill()
      rig(g,x+.06*r,y,.88*r,.021*H,5,p.ink)
    }
    const a=left+r*.3,b=left+width-r*.3
    for(const off of [.012,.025,.048])line(g,a,top(a)-H*off,b,top(b)-H*off,p.ink,off===.025?H*.009:H*.002)
    for(let i=0;i<N*3;i++){
      const x=a+(b-a)*i/(N*3),y=top(x)
      line(g,x,y-H*.049,x,y,p.ink,H*.00175)
    }
    const tower=left+width*.733,base=top(tower)
    g.fillStyle=p.ink;g.fillRect(tower-.39*r,base-.098*H,.73*r,H*.102)
    rig(g,tower-.39*r,base-H*.098,r*.73,.015*H,4,p.ink)
    g.fillStyle=p.accent;g.fillRect(tower-.27*r,base-.077*H,r*.18,H*.013)
    g.fillStyle='#535b66';g.fillRect(tower+.016*r,base-.077*H,r*.18,H*.013)
    g.fillStyle=p.ink;g.fillRect(0,floor,W,H-floor)
    rig(g,0,floor,W,H*.023,Math.max(3,Math.floor(W/H*14)),p.ink)
  }
  function photograph(index){
    const img=pics[wrap(index)]?.naturalWidth?pics[wrap(index)]:pics.find(f=>f.naturalWidth)
    const y=roof-H*.039,h=floor-y
    if(!img){c.fillStyle=p.paper;c.fillRect(left,y,width,h);return}
    const sw=Math.min(img.naturalWidth,img.naturalHeight*width/h),sh=sw*h/width
    c.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,left,y,width,h)
  }
  function paint(){
    c.setTransform(1,0,0,1,0,0);c.drawImage(dock,0,0);c.scale(d,d)
    const q=pos-Math.floor(pos)
    const edge=left+q*(width+H*.38)-H*.19
    c.save();c.beginPath()
    for(let i=0;i<N;i++){
      const x=left+i*r,y=top(x+r*.5)
      c.moveTo(x,floor);c.lineTo(x,y)
      c.bezierCurveTo(x,y+.126*r,x+r,y+.126*r,x+r,y)
      c.lineTo(x+r,floor);c.closePath()
    }
    c.clip()
    photograph(Math.floor(pos))
    if(q>0){
      c.save();c.beginPath();c.moveTo(0,0);c.lineTo(edge+H*.132,0);c.lineTo(edge-H*.104,floor);c.lineTo(0,floor);c.closePath();c.clip()
      photograph(Math.floor(pos)+1);c.restore()
      c.fillStyle=grad(c,edge-H*.068,H*.4,edge+H*.088,H*.444,'#fffada00','#fffbd879','#fff9d400')
      c.fillRect(0,0,W,H)
    }
    for(let i=0;i<N;i++){
      const x=left+i*r
      const shade=c.createLinearGradient(x,0,x+r,0)
      for(const [t,col] of [[0,'#000717c9'],[.052,'#0c182b69'],[.33,'#f1f8ff0f'],[.53,'#ffffdf17'],[.81,'#14152925'],[.964,'#0310209e'],[1,'#040b19fa']])shade.addColorStop(t,col)
      c.fillStyle=shade;c.fillRect(x,0,r+.12,floor)
      for(let j=1;j<11;j++){
        const X=x+r*(1-Math.cos(Math.PI*j/11))/2
        line(c,X,0,X,floor,'#000d291f',Math.max(.5,H*.0011))
      }
      for(let k=1;k<15;k++){
        const y=top(x)+.046*H*k
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+r/2,y+r*(.14-.007*k),x+r,y)
        c.lineWidth=Math.max(.4,H*.00078);c.strokeStyle='#19191c4c';c.stroke()
      }
    }
    const projection=c.createRadialGradient(W*aim,H*.47,H*.03,W*aim,H*.47,W*.723)
    projection.addColorStop(0,'#f9f3d905');projection.addColorStop(.4,'#0f1d2600');projection.addColorStop(1,'#020a1c88')
    c.fillStyle=projection;c.fillRect(0,0,W,H)
    c.fillStyle=grad(c,0,floor-H*.11,0,floor,'#00121a00','#0a121a34','#0a0e17bf');c.fillRect(0,floor-H*.11,W,H*.11)
    c.restore()
    rig(c,0,floor,W,H*.022,Math.max(3,Math.round(W/H*14)),p.ink)
    for(let i=0;i<7;i++){
      const x=W*(.043+i*.151)
      c.fillStyle=p.accent;c.fillRect(x,floor+.008*H,H*.015,H*.0045)
    }
    const water=floor+.027*H
    c.fillStyle=p.paper;c.fillRect(0,water,W,H-water)
    rc.drawImage(view,0,0,reflection.width,reflection.height)
    c.save();c.globalAlpha=.54
    const bands=82,step=(H-water)/bands
    for(let j=0;j<bands;j++){
      const t=j/bands,y=water+j*step,shift=H*(.012+.027*t)*(Math.cos(j*2.15+pos*8)+.39*Math.sin(j*4.29+pos*12))
      const sy=water-(1.4*t+.86*t*t)*(H-water)
      c.drawImage(reflection,0,Math.max(0,sy*reflection.height/H),reflection.width,Math.max(1,step*reflection.height/H*1.52),shift,y,W,step+.53)
    }
    c.restore()
    c.fillStyle=grad(c,0,water,0,H,'#03102408','#050e1d36','#020919aa');c.fillRect(0,water,W,H-water)
  }
  function show(t){
    pos=t;paint()
    const index=wrap(Math.round(pos))
    if(index!==selection){
      selection=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function move(to){
    const from=pos,start=aim
    api.tween(p.duration*Math.min(1,Math.abs(to-from)**.51),t=>{
      aim=start+(.56-start)*t+.18*Math.sin(t*Math.PI*2)
      show(from+(to-from)*t*t*(3-2*t))
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();down={id:e.pointerId,x:e.clientX,pos};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(!down&&(api.reduced||e.pointerType==='touch'))return
    aim=(e.clientX-view.getBoundingClientRect().left)/W
    if(e.pointerId===down?.id)show(down.pos+(e.clientX-down.x)/(.76*W))
    else paint()
  })
  function end(e){
    if(down?.id!==e.pointerId)return
    const tap=e.type==='pointerup'&&Math.abs(e.clientX-down.x)<7
    down=null;move(Math.round(pos)+(tap?1:0))
  }
  api.on(view,'pointerup',end);api.on(view,'pointercancel',end)
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();move(Math.round(pos)+(e.key==='ArrowLeft'?-1:1))
  })
  api.resize((w,h)=>{
    W=Math.max(w,1);H=Math.max(h,1);d=Math.min(1.5,1600/Math.max(W,H))
    view.width=Math.max(1,Math.round(W*d));view.height=Math.max(1,Math.round(H*d))
    reflection.width=Math.max(1,Math.round(view.width*.56));reflection.height=Math.max(1,Math.round(view.height*.56))
    N=Math.max(4,Math.min(11,Math.round(4.5*W/H)))
    left=.071*W;width=W-2*left;r=width/N;roof=.157*H;floor=.746*H
    town();paint()
  })
  pics.forEach((img,i)=>{
    api.on(img,'load',paint);api.on(img,'error',()=>{if(img.hasAttribute('crossorigin')){img.removeAttribute('crossorigin');img.src=p.images[i]}else paint()});img.src=p.images[i]
  })
  function seek(t){aim=.56+.27*Math.sin(2*t*Math.PI);show(t*t*(3-2*t))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
