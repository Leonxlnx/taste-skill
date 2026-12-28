export const meta={
  id:'reeded-vitrine',title:'Reeded vitrine',kind:'component',ratio:1.47,
  tags:['glass','interior','poster','gallery'],
  use:'View framed works through sliding architectural glass. Each convex reed bends a strip of the real image.',
  interaction:'Pull either handle or use arrow keys to part the glass. Tap an exposed print or press Enter to change it.',
  defaults:{paper:'#d1c6b7',ink:'#22221e',accent:'#77968f',images:['@prints/9','@prints/7','@prints/5'],opening:40,reedWidth:22,duration:1900}
}
export function mount(root,p,api) {
  api.css('canvas{display:block;width:100%;height:100%;cursor:grab;touch-action:pan-y pinch-zoom}canvas:active{cursor:grabbing}canvas:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const view=api.el('canvas',{role:'slider','aria-label':'Reeded glass opening. Enter changes the print.','aria-valuemin':0,'aria-valuemax':100,tabindex:0},root)
  const c=view.getContext('2d'), wall=api.el('canvas'), room=wall.getContext('2d')
  const clamp=x=>Math.max(0,Math.min(1,x))
  function stops(g,a) {
    a.forEach((v,i)=>Array.isArray(v)? g.addColorStop(v[0],v[1]):g.addColorStop(i/(a.length-1),v))
    return g
  }
  const fade=(a,b,d,e,...colors)=>stops(c.createLinearGradient(a,b,d,e),colors)
  const glow=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)
  function oval(x,y,rx,ry,fill) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2); c.fillStyle=fill; c.fill()
  }
  function wash(x,y,rx,ry,...colors) {
    c.save(); c.translate(x,y); c.scale(rx,ry); oval(0,0,1,1,glow(0,0,1,...colors)); c.restore()
  }
  function line(a,b,d,e,width,color) {
    c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.lineWidth=width; c.strokeStyle=color; c.stroke()
  }
  function rect(x,y,w,h,fill) { c.fillStyle=fill; c.fillRect(x,y,w,h) }
  const colors=new Map()
  function rgb(key) {
    if(!colors.has(key)){
      const sample=api.el('canvas',{width:1,height:1}).getContext('2d',{willReadFrequently:true})
      sample.fillStyle=key; sample.fillRect(0,0,1,1)
      colors.set(key,[...sample.getImageData(0,0,1,1).data].slice(0,3))
    }
    return colors.get(key)
  }
  function tint(from,to,t,opacity=1){
    const a=rgb(from),b=rgb(to)
    return 'rgba('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+','+opacity+')'
  }
  function tooth(size,amount,seed=29) {
    const tile=api.el('canvas',{width:size,height:size}), g=tile.getContext('2d'), pixels=g.createImageData(size,size)
    for(let i=0;i<pixels.data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=seed&0x80000000?255:0
      pixels.data[i+3]=(seed>>>18 & 255)*amount
    }
    g.putImageData(pixels,0,0)
    return c.createPattern(tile,'repeat')
  }
  const black=p.ink,glass=p.accent, pane=(a)=>tint(glass,black,.19,a)
  const dust=tooth(213,.045),reed=Math.min(48,Math.max(9,Number(p.reedWidth)||22))
  const photos=[],sources=(p.images||[]).filter(Boolean)
  const count=Math.max(1,sources.length),at=i=>(i+count)%count
  let value=clamp((Number(p.opening)||0)/100),index=0,painted=-1,w=0,h=0,k
  function picture(i,x,y){
    room.save();room.translate(x,y)
    room.shadowColor='#22181265';room.shadowBlur=15*k;room.shadowOffsetX=11*k;room.shadowOffsetY=10*k
    room.fillStyle=black;room.fillRect(-168,-202,336,404)
    room.shadowColor='transparent'
    room.fillStyle='#48433a';room.fillRect(-168,-202,336,2)
    room.fillStyle='#fffef6';room.fillRect(-161,-195,322,390)
    room.fillStyle='#e7e1d7';room.fillRect(-139,-172,278,345)
    const source=photos[at(i)]
    const sw=source?.naturalWidth,sh=source?.naturalHeight
    if(sw&&sh){
      const cover=Math.max(274/sw,342/sh)
      room.drawImage(source,(sw-274/cover)*.5,(sh-342/cover)*.5,274/cover,342/cover,-137,-171,274,342)
    }else{
      // The unprinted plate doubles as a fallback if a replacement image fails.
      room.fillStyle=black;room.beginPath();room.arc(-24,-51,93,0,Math.PI*2);room.fill()
      room.fillStyle=glass;room.beginPath();room.arc(29,52,80,0,Math.PI*2);room.fill()
    }
    const reflection=room.createLinearGradient(-161,-100,161,120)
    reflection.addColorStop(0,'#fffdec1e');reflection.addColorStop(.38,'#fffffd02')
    reflection.addColorStop(.39,'#fffffc14');reflection.addColorStop(1,'#fafcff00')
    room.fillStyle=reflection;room.fillRect(-161,-195,322,390)
    room.restore()
  }
  function backdrop(){
    if(!k)return
    room.setTransform(k,0,0,k,wall.width/2,wall.height/2)
    const left=-w/2,top=-h/2
    const g=room.createLinearGradient(left,top,w*.4,h*.3)
    g.addColorStop(0,tint(p.paper,'#fff',.53));g.addColorStop(.59,p.paper);g.addColorStop(1,tint(p.paper,black,.4))
    room.fillStyle=g;room.fillRect(left,top,w,h)
    room.fillStyle=tint(p.paper,black,.33);room.fillRect(left,235,w,23)
    room.fillStyle=tint(p.paper,black,.48);room.fillRect(left,258,w,h)
    room.fillStyle=black;room.fillRect(left,255,w,2)
    picture(index,0,-12)
    if(count>1){
      picture(index-1,-429,-12);picture(index+1,429,-12)
    }
    painted=index
  }
  function paneSide(dir,edge){
    const top=-h/2
    c.save();c.scale(dir,1)
    // Each narrow sample is drawn from the clear wall. A convex profile compresses the middle of the reed.
    for(let x=edge;x<w*.5;x+=reed){
      const q=reed/6
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6
        const src=t=>x+reed*(.5+.47*Math.sin((t-.5)*Math.PI*1.52))+(x-edge)*.016
        const ax=src(a),bx=src(b)
        const left=wall.width/2+dir*(dir===1?Math.min(ax,bx):Math.max(ax,bx))*k
        c.save();c.translate(x+j*q,top)
        if(dir<0){c.translate(q,0);c.scale(-1,1)}
        c.drawImage(wall,left,0,Math.max(1,Math.abs(bx-ax)*k),wall.height,-.35,0,q+.7,h)
        c.restore()
      }
      rect(x,top,reed+.35,h,fade(x,0,x+reed,0,
        pane(.53),[.07,'#ffffff8e'],[.16,'#f9fffd32'],[.3,pane(.17)],[.68,pane(.08)],[.93,pane(.41)],pane(.69)))
      line(x+.85,top,x+.85,h*.5,.9,'#feffffa0')
    }
    rect(edge,top,w*.5,h,fade(edge,-h*.5,edge+108,h*.45,pane(.14),'#eef4ef24','#fcfdff02',pane(.21)))
    rect(edge-5,top,12,h,fade(edge-5,0,edge+7,0,black,'#ddd7ce','#555a52',black,'#91a7a4'))
    line(edge+8,top,edge+8,h*.5,1.3,'#fffffff2')
    // Drilled glass ferrules and projecting round-section stainless pulls.
    c.translate(edge+39,49)
    wash(6,1,29,116,'#1c1e19a8','#22292100')
    for(let y of [-54,54]){
      oval(5,y+2,15,15,'#2c372f89')
      oval(2,y,14,14,fade(-10,y-8,12,y+11,'#211d1a','#fbf7f0','#53615a','#29271f'))
      oval(1,y,9,9,black);rect(-9,y-7,10,14,fade(0,y-7,0,y+7,'#ede7d3','#a8a492','#292720'))
    }
    rect(-16,-82,15,164,fade(-16,0,-1,0,'#232423','#666c62','#eae6d8','#faf7e9','#343630','#1c241f','#838278'))
    oval(-8.5,-82,7.5,2.4,'#e5e2d5');oval(-8.5,82,7.5,2.3,'#36322e')
    c.restore()
  }
  function render(u,i=index) {
    value=clamp(u);index=at(i)
    view.setAttribute('aria-valuenow',Math.round(100*value))
    view.setAttribute('aria-valuetext',Math.round(100*value)+' percent open, print '+(index+1)+' of '+count)
    if(!k)return
    if(index!==painted)backdrop()
    c.setTransform(k,0,0,k,view.width/2,view.height/2)
    const gap=6+value*211
    c.drawImage(wall,-w/2,-h/2,w,h)
    paneSide(-1,gap);paneSide(1,gap)
    rect(-w/2,-h/2,w,h,dust)
  }
  for(const src of sources){
    const img=api.el('img',{alt:''})
    api.on(img,'load',()=>{painted=-1;render(value)})
    photos.push(img);img.src=src
  }
  api.resize((a,b)=>{
    const d=Math.min(2,1750/Math.max(a,b,1))
    view.width=wall.width=Math.max(1,Math.round(a*d));view.height=wall.height=Math.max(1,Math.round(b*d))
    k=Math.min(view.width/594,view.height/544);w=view.width/k;h=view.height/k
    painted=-1;render(value)
  })
  let drag
  const ease=t=>t*t*(3-2*t)
  function move(t){const from=value;api.tween(+p.duration*.48,q=>render(from+(clamp(t)-from)*ease(q)))}
  function change(){
    if(count<2){move(value<.5?1:0);return}
    const from=value,old=index,next=at(index+1)
    let sent=false
    api.tween(+p.duration*.77,t=>{
      if(t<.42)render(from*(1-ease(t/.42)),old)
      else{
        render(ease((t-.42)/.58),next)
        if(!sent){sent=true;root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))}
      }
    })
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop(); view.setPointerCapture(e.pointerId)
    const r=view.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5)*w
    drag={id:e.pointerId,x:e.clientX,dir:x<0?-1:1,from:value,moved:false,print:Math.abs(x)<value*205}
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.moved)render(drag.from+drag.dir*dx*w/(211*Math.max(1,view.getBoundingClientRect().width)))
  })
  api.on(view,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(!drag.moved){if(drag.print&&value>.72)change();else move(value<.72?1:0)}
    drag=null
  })
  api.on(view,'lostpointercapture',()=>{drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();change();return}
    const v={ArrowLeft:value-.1,ArrowRight:value+.1,ArrowUp:value+.1,ArrowDown:value-.1,Home:0,End:1,' ':value<.5?1:0}[e.key]
    if(v!=null){e.preventDefault();move(v)}
  })
  const start=value
  function seek(t){render(t<.3?start*(1-ease(t/.3)):ease((t-.3)/.7),t<.3?0:at(1))}
  return {seek,play(){api.tween(+p.duration,seek)}}
}
