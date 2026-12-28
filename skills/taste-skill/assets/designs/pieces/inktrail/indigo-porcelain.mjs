export const meta={
  id:'indigo-porcelain',title:'Indigo porcelain',kind:'component',ratio:1.3,
  tags:['ceramics','rotational symmetry','brush','woodcuts'],
  use:'Paint a repeating underglaze ornament around a gallery of Japanese prints.',
  interaction:'Draw a stroke on the rim to repeat it around the plate. Tap the centre or press Enter for another print. Left and right change the repeat count, up and down adjust the brush, and Space restores the floral border.',
  defaults:{paper:'#fff8e6',ink:'#19437b',accent:'#ba8b43',cloth:'#762a2a',
    images:['@woodcut/2','@woodcut/0','@woodcut/5','@woodcut/7'],duration:3640}
}
export function mount(root,p,api){
  api.css(`
    .table,.porcelain{position:absolute;inset:0;width:100%;height:100%;display:block}
    .table{background-color:var(--cloth);background-image:linear-gradient(123deg,#10030b38,transparent 58%,#120c0847),
        repeating-linear-gradient(3deg,#25130c12 0px,transparent 1px 3px),repeating-linear-gradient(93deg,#fff1 0px,transparent 1px 3px)}
    .porcelain{touch-action:pan-y;cursor:crosshair}
    .porcelain:focus-visible{outline-offset:-4px;outline-color:var(--paper)}
  `)
  const table=api.el('div',{class:'table'},root)
  table.style.setProperty('--cloth',p.cloth)
  const canvas=api.el('canvas',{class:'porcelain',tabindex:0,role:'group','aria-label':meta.interaction},table)
  const c=canvas.getContext('2d')
  const {min,max,PI,atan2,cos,sin,hypot}=Math
  const clamp=(v,a=0,b=1)=>max(a,min(v,b))
  const prints=p.images.map(src=>{
    const im=api.el('img',{alt:''})
    api.on(im,'load',()=>render());im.src=src;return im
  })
  let W=1,H=1,R=1,count=16,rotation=0,index=0,width=1,hand=null,stroke=[],secondary=0
  function disk(r,fill,pen,w){
    c.beginPath();c.arc(0,0,r,0,PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    if(pen){c.strokeStyle=pen;c.lineWidth=w;c.stroke()}
  }
  function gild(){
    const lacquer=c.createLinearGradient(-910,-415,941,636)
    for(const [x,v] of [[0,'#614323'],[.11,p.accent],[.23,'#ffe9b0'],[.32,p.accent],[.59,'#76532f'],[.86,p.accent],[.94,'#ffecb6'],[1,'#81502e']])lacquer.addColorStop(x,v)
    return lacquer
  }
  function seed(x,y,k,f,paint){
    c.save();c.translate(x,y);c.rotate(k);c.scale(f*width,f)
    c.fillStyle=paint
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-31,-28,-26,-79,0,-103)
    c.bezierCurveTo(8,-58,30,-31,0,0);c.fill()
    c.strokeStyle='#fff9e2b8';c.lineWidth=3.4
    c.beginPath();c.moveTo(-2,-5);c.quadraticCurveTo(-10,-35,-5,-63);c.stroke()
    c.restore()
  }
  function spray(){
    const w=16/count
    c.save();c.scale(w,1)
    c.strokeStyle=p.ink;c.lineWidth=6*width;c.lineCap='round'
    c.beginPath();c.moveTo(0,-652);c.bezierCurveTo(-45,-698,37,-757,0,-845)
    c.moveTo(-4,-723);c.bezierCurveTo(-39,-736,-60,-711,-89,-752)
    c.moveTo(-2,-757);c.bezierCurveTo(40,-762,55,-781,68,-814)
    c.stroke()
    seed(-8,-693,-.9,.76,p.ink);seed(-5,-711,.96,.88,p.ink)
    seed(-8,-792,-.82,1.05,p.ink);seed(2,-783,.12,1.12,p.ink)
    seed(15,-789,.8,1.03,p.ink)
    seed(-87,-749,-.33,.75,p.ink);seed(64,-799,.22,.76,p.ink)
    c.translate(0,-777)
    disk(21,p.accent);disk(11,p.ink)
    c.restore()
  }
  function plume(){
    const w=16/count
    c.save();c.scale(w,1)
    c.fillStyle=p.ink
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      c.beginPath();c.moveTo(0,-881)
      c.bezierCurveTo(148,-858,140,-684,45,-692)
      c.bezierCurveTo(-12,-699,10,-779,52,-744)
      c.bezierCurveTo(41,-725,61,-704,73,-736)
      c.bezierCurveTo(95,-786,23,-798,0,-881);c.fill()
      c.restore()
    }
    seed(0,-649,0,.79,p.ink)
    c.translate(0,-830);disk(12,p.accent)
    c.restore()
  }
  function paintStroke(){
    c.strokeStyle=p.ink;c.lineCap='round';c.lineJoin='round'
    c.beginPath();c.moveTo(stroke[0][0],stroke[0][1])
    for(let i=1;i<stroke.length;i++)c.lineTo(stroke[i][0],stroke[i][1])
    c.lineWidth=19*width;c.stroke()
    for(let i=1;i<stroke.length;i+=2){
      const [x,y]=stroke[i]
      const r=width*(8+9*Math.sin(PI*i/stroke.length))
      c.beginPath();c.arc(x,y,r,0,PI*2)
      c.fillStyle=p.ink;c.fill()
    }
  }
  function render(){
    c.clearRect(0,0,W,H)
    c.save()
    c.translate(W/2,H/2);c.scale(R/1000,R/1000)
    c.shadowColor='#180d10a6';c.shadowBlur=R*.173;c.shadowOffsetX=R*.073;c.shadowOffsetY=R*.112
    disk(997,'#907d69')
    c.shadowColor='transparent'
    const metal=gild()
    disk(991,p.paper,metal,12)
    disk(968,null,p.ink,6)
    disk(936,null,p.ink,19)
    disk(916,null,metal,5)
    disk(631,null,p.ink,8)
    disk(614,null,p.ink,11)
    disk(597,p.ink,metal,8)
    c.save()
    c.beginPath();c.arc(0,0,584,0,PI*2);c.clip()
    const im=prints[index]
    if(im?.naturalWidth){
      const k=max(1240/im.naturalWidth,1240/im.naturalHeight)
      c.drawImage(im,-im.naturalWidth*k/2,-im.naturalHeight*k/2,im.naturalWidth*k,im.naturalHeight*k)
    }
    c.restore()
    c.save()
    c.rotate(rotation)
    c.beginPath();c.arc(0,0,967,0,PI*2);c.arc(0,0,640,0,PI*2,true);c.clip('evenodd')
    for(let i=0;i<count;i++){
      c.rotate(2*PI/count)
      c.save()
      c.rotate(PI/count);c.translate(0,-793)
      disk(15,p.accent);c.translate(0,-38);disk(7,p.ink);c.translate(0,76);disk(7,p.ink)
      c.restore()
      c.save()
      const a=clamp(secondary*count-i)
      c.translate(0,-763);c.scale(1,1-.9*sin(PI*a));c.translate(0,763)
      if(stroke.length>1)paintStroke()
      else if(a<.5)spray()
      else plume()
      c.restore()
    }
    for(let j=0;j<count*4;j++){
      c.rotate(PI/(2*count))
      c.strokeStyle=p.paper;c.lineWidth=4
      c.beginPath();c.arc(0,-924,16,PI,2*PI);c.stroke()
    }
    c.restore()
    const glaze=c.createRadialGradient(-26,-37,258,0,0,1003)
    for(const [t,col] of [[0,'#fff0'],[.34,'#fff1'],[.428,'#2e181916'],[.49,'#2c221f33'],[.53,'#754a3815'],[.75,'#fff0'],[.938,'#fff1'],[.97,'#fff7'],[1,'#48391e45']])glaze.addColorStop(t,col)
    disk(993,glaze)
    c.restore()
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    const x=((e.clientX-b.left)/b.width-.5)*W/R*1000
    const y=((e.clientY-b.top)/b.height-.5)*H/R*1000
    return {x,y,r:hypot(x,y),a:atan2(y,x)+PI/2}
  }
  function next(){
    api.stop()
    index=(index+1)%prints.length
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    const a=rotation
    api.tween(540,t=>{rotation=a+(2*PI/count)*(1-(1-t)**3);render()})
  }
  function write(pt){
    const r=clamp(pt.r,665,883),a=pt.a-rotation
    const x=r*sin(a),y=-r*cos(a)
    if(stroke.length&&hypot(stroke.at(-1)[0]-x,stroke.at(-1)[1]-y)<8)return
    if(stroke.length>=72)stroke.shift()
    stroke.push([x,y])
    render()
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    hand=point(e)
    canvas.setPointerCapture(e.pointerId)
    if(hand.r>605){stroke=[];rotation=hand.a;write(hand)}
  })
  api.on(canvas,'pointermove',e=>{
    if(hand&&e.isPrimary&&hand.r>605)write(point(e))
  })
  api.on(canvas,'pointerup',e=>{
    if(!hand||!e.isPrimary)return
    if(hand.r<=605)next()
    else if(stroke.length<2){secondary=secondary>.5?0:1;stroke=[];render()}
    hand=null
  })
  api.on(canvas,'pointercancel',()=>hand=null)
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='ArrowLeft')count=max(6,count-1)
    if(e.key==='ArrowRight')count=min(24,count+1)
    if(e.key==='ArrowUp')width=min(2.2,width+.15)
    if(e.key==='ArrowDown')width=max(.5,width-.15)
    if(e.key==='Enter'){next();return}
    if(e.key===' '){stroke=[];width=1;secondary=rotation=0}
    render()
  })
  api.resize((w,h)=>{
    const k=min(2,1770/max(1,w,h))
    W=canvas.width=max(1,Math.round(w*k));H=canvas.height=max(1,Math.round(h*k))
    R=min(W,H)*.447;render()
  })
  function seek(t){stroke=[];secondary=t;rotation=.792*t*t*(3-2*t);render()}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
