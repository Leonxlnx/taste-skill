export const meta={
  id:'vitrail-slip',title:'Vitrail slip',kind:'component',ratio:1.55,
  tags:['glass','architecture','refraction','material','photography'],
  use:'Compare clear and reeded glazing on the same facade. Test the colour and occlusion where two samples overlap.',
  interaction:'Pull either glass edge sideways, or focus each sample in turn and move it with the arrow keys.',
  defaults:{images:['@city/8'],paper:'#ebe9e6',ink:'#142247',accent:'#ff6039',glass:'#95f2cf',flutes:20,duration:4500}
}

export function mount(root,p,api){
  api.css(`
    .rack,.rack canvas,.rack img{position:absolute;inset:0;width:100%;height:100%;display:block}
    .rack{touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .rack:active{cursor:grabbing}
    .rack img{object-fit:cover;pointer-events:none}
    .rack canvas{pointer-events:none}
    .grip{position:absolute;pointer-events:none;transform:translate(-50%,-50%);border-radius:50%;width:7cqmin;height:7cqmin}
    .grip:focus-visible{outline:2px solid white;box-shadow:0 0 0 6px var(--ink);outline-offset:1px}
  `)
  const rack=api.el('div',{class:'rack'},root)
  const photo=api.el('img',{alt:'',draggable:'false'},rack)
  const sheet=api.el('canvas',{'aria-hidden':'true'},rack)
  const c=sheet.getContext('2d')
  const grips=['Reeded glass, right edge','Clear glass, left edge'].map(label=>
    api.el('div',{class:'grip',tabindex:0,role:'slider','aria-label':label,'aria-valuemin':'0','aria-valuemax':'100'},rack))
  const n=Math.max(8,Math.min(46,Math.round(p.flutes)||20))
  const x=[.59,.48], bounds=[[.19,.94],[.06,.81]], clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
  let w=0,h=0,u=0,ox=0,oy=0,iw=0,ih=0,dx=0,dy=0,grab
  const path=[]
  function gradient(coords,...stops){
    const g=c.createLinearGradient(...coords)
    for(const [loc,col] of stops)g.addColorStop(loc,col)
    return g
  }
  function drawPhoto(ax=0,ay=0,s=1){
    if(!iw)return
    c.drawImage(photo,ox*s+w*(1-s)/2+ax,oy*s+h*(1-s)/2+ay,iw*s,ih*s)
  }
  function paint(i){
    const edge=x[i]*w, dir=i?-1:1, z=edge-dir*.058*u, y=i?.232*h:.885*h
    const radius=.027*u, r=.225*u, shoulder=i?.82*h:.17*h
    const g=new Path2D()
    if(i===0){
      g.moveTo(-2,shoulder);g.lineTo(edge-r,shoulder)
      g.arcTo(edge,shoulder,edge,shoulder+r,r)
      g.lineTo(edge,h+2);g.lineTo(-2,h+2)
    }else{
      g.moveTo(w+2,-2);g.lineTo(edge,-2);g.lineTo(edge,shoulder-r*.68)
      g.lineTo(edge+r*.68,shoulder);g.lineTo(w+2,shoulder)
    }
    g.closePath()
    g.moveTo(z+radius,y);g.arc(z,y,radius,0,Math.PI*2);g.closePath()
    path[i]=g
    grips[i].style.left=z+'px';grips[i].style.top=y+'px'
    const [min,max]=bounds[i]
    grips[i].setAttribute('aria-valuenow',Math.round((x[i]-min)/(max-min)*100))
    c.save()
    c.save();c.translate(dir*.017*u,.019*u)
    c.globalAlpha=.25;c.fillStyle=p.ink;c.fill(g,'evenodd');c.restore()
    c.clip(g,'evenodd')
    // Keep the architecture registered behind the panes as the glass moves.
    c.globalAlpha=i?.46:.96
    drawPhoto(-dir*.013*u,.005*u,i?1.073:1.03)
    if(i===0&&iw){
      const pitch=w/n, slices=10
      const trans=.022*w*(x[0]-.55)
      for(let j=0;j<=n;j++){
        const right=edge-.016*u-j*pitch
        if(right<0)break
        for(let k=0;k<slices;k++){
          const q=k/slices, px=right-pitch+pitch*q, b=pitch/slices+.75
          if(px<0||px+b>w)continue
          const bend=Math.sin((q-.5)*Math.PI)*pitch*.68
          const sx=clamp((px-ox+bend+trans)/iw,0,1-b/iw)
          c.drawImage(photo,sx*photo.naturalWidth,-oy/ih*photo.naturalHeight,
            b/iw*photo.naturalWidth,h/ih*photo.naturalHeight,px,0,b,h)
        }
        c.globalAlpha=1
        c.fillStyle=gradient([right-pitch,0,right,0],
          [0,'#00092096'],[.065,'#00041222'],[.15,'#feffffa7'],[.22,'#ffffff27'],
          [.49,'#99ffc700'],[.87,'#0c27301c'],[1,'#021114af'])
        c.fillRect(right-pitch,0,pitch,h)
      }
    }
    c.globalAlpha=i?.58:.49;c.fillStyle=i?p.accent:p.glass;c.fillRect(0,0,w,h)
    c.globalAlpha=.55;c.globalCompositeOperation='screen'
    c.fillStyle=gradient([edge,0,edge-dir*.48*w,h],
      [0,'#ffffffbe'],[.27,'#ffffff00'],[.64,'#ffffff16'],[.65,'#ffffff70'],[.84,'#ffffff11'],[1,'#ffffff00'])
    c.fillRect(0,0,w,h)
    c.globalCompositeOperation='source-over';c.globalAlpha=.85
    c.fillStyle=gradient([edge,0,edge-dir*.014*u,0],
      [0,p.ink],[.12,'#fcfff9'],[.23,'#141c35bb'],[.39,'#ffffff45'],[.85,'#000f2155'],[1,'#ffffff75'])
    c.fillRect(Math.min(edge,edge-dir*.014*u),0,.014*u,h)
    c.restore()
    c.save();c.lineJoin='round'
    c.lineWidth=.0043*u;c.globalAlpha=.62;c.strokeStyle=p.ink;c.stroke(g)
    c.translate(-dir*.0017*u,-.0017*u);c.globalAlpha=1;c.lineWidth=.0019*u;c.strokeStyle='#f7fffc';c.stroke(g)
    // An etched pair of grooves surrounds each finger pull.
    c.lineWidth=Math.max(.65,u*.0013)
    for(const dr of [.006,.0095]){
      c.beginPath();c.arc(z,y,radius+dr*u,0,Math.PI*2);c.stroke()
    }
    c.restore()
  }
  function render(){
    if(!(w&&h))return
    const factor=Math.max(w/(photo.naturalWidth||1),h/(photo.naturalHeight||1))
    iw=factor*photo.naturalWidth;ih=factor*photo.naturalHeight
    ox=(w-iw)/2;oy=(h-ih)*.5
    c.setTransform(dx,0,0,dy,0,0);c.clearRect(0,0,w,h)
    paint(0);paint(1)
  }
  api.on(photo,'load',render)
  if(p.images?.length)photo.src=p.images[0]
  api.resize((W,H)=>{
    w=W;h=H;u=Math.min(w,h)
    const s=Math.min(2,1800/Math.max(1,w,h))
    sheet.width=Math.ceil(w*s);sheet.height=Math.ceil(h*s)
    dx=sheet.width/(w||1);dy=sheet.height/(h||1);render()
  })
  function move(i,v){x[i]=clamp(v,...bounds[i]);render()}
  api.on(rack,'pointerdown',e=>{
    if(e.button!==0||grab||!w)return
    api.stop()
    const b=rack.getBoundingClientRect(),px=(e.clientX-b.left)/b.width,py=(e.clientY-b.top)/b.height
    const inside=i=>path[i]&&c.isPointInPath(path[i],px*sheet.width,py*sheet.height,'evenodd')
    const i=py>.74&&Math.abs(px-x[0])<.15?0:py<.36&&Math.abs(px-x[1])<.15?1:
      inside(1)?1:inside(0)?0:Math.abs(px-x[0])<Math.abs(px-x[1])?0:1
    grab={i,id:e.pointerId,offset:px-x[i]}
    rack.setPointerCapture(grab.id);grips[i].focus({preventScroll:true})
  })
  api.on(rack,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const b=rack.getBoundingClientRect()
    move(grab.i,(e.clientX-b.left)/b.width-grab.offset)
  })
  api.on(rack,'lostpointercapture',()=>{grab=null})
  grips.forEach((g,i)=>api.on(g,'keydown',e=>{
    const v={ArrowLeft:x[i]-.04,ArrowRight:x[i]+.04,ArrowDown:x[i]-.04,ArrowUp:x[i]+.04,Home:bounds[i][0],End:bounds[i][1]}[e.key]
    if(typeof v!=='number')return
    api.stop();e.preventDefault();move(i,v)
  }))
  const ramp=t=>.5-.5*Math.cos(Math.PI*clamp(t,0,1))
  function seek(t){
    x[0]=.59-.33*ramp(t/.36)+.51*ramp((t-.36)/.64)
    x[1]=.48+.29*ramp((t-.1)/.4)-.46*ramp((t-.5)/.5)
    render()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
