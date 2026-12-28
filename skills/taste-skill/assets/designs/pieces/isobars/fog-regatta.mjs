export const meta={
  id:'fog-regatta',title:'Fog regatta',kind:'component',ratio:1.75,
  tags:['fog','marine','visibility','contrast'],
  use:'Compare the contrast of sails at chosen distances in kilometres. In this uniform fog model contrast falls to five percent at the displayed visual range.',
  interaction:'Slide across the sea to lift the fog. Arrows adjust the range in steps of 0.1 km. Home and End find the extremes.',
  defaults:{paper:'#f4d0b8',ink:'#0a3443',accent:'#bd402a',sea:'#7e9c9b',font:'Newsreader, Georgia, serif',distances:[0.3,1.3,2.4,4.7,7.2],visibility:6.4,duration:6200}
}
export function mount(root,p,api) {
  api.css('.bay{position:absolute;inset:0;width:100%;height:100%;outline-offset:-4px;cursor:ew-resize;touch-action:pan-y}')
  const sea=api.el('canvas',{class:'bay',tabindex:0,role:'slider','aria-label':'Visual range over the bay in kilometres','aria-valuemin':.5,'aria-valuemax':16},root)
  const c=sea.getContext('2d')
  const distances=(Array.isArray(p.distances)&&p.distances.length?p.distances:meta.defaults.distances).slice(0,8).map(n=>Math.max(0,Math.min(100,+n||0))).sort((a,b)=>a-b)
  const clamp=m=>Math.max(.5,Math.min(16,m))
  let w=1,h=1,s=1,mist=clamp(+p.visibility||6.4),pointer=null
  function hull(ctx){
    const patch=(color,points)=>{
      ctx.fillStyle=color;ctx.beginPath()
      for(const [x,y] of points)ctx.lineTo(x,y)
      ctx.closePath();ctx.fill()
    }
    const line=(color,stroke,points)=>{
      ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.beginPath()
      for(const [x,y] of points)ctx.lineTo(x,y)
      ctx.stroke()
    }
    // Gaff cutter. The waterline lies on y = 0.
    patch(p.ink,[[-93,-22],[-11,-16],[85,-21],[66,-5],[53,0],[-60,0],[-85,-11]])
    patch(p.paper,[[-82,-18],[-18,-14],[73,-18],[63,-15],[-25,-10]])
    patch(p.ink,[[-27,-27],[8,-27],[18,-15],[-31,-14]])
    line(p.ink,2.6,[[-4,-13],[-4,-258]])
    line(p.ink,2,[[46,-20],[111,-28]])
    line(p.ink,.9,[[-83,-20],[-4,-253],[105,-27]])
    line(p.ink,1,[[-4,-232],[93,-42],[79,-19]])
    patch(p.ink,[[-10,-225],[-58,-172],[-80,-49],[-61,-43],[-10,-41]])
    patch(p.ink,[[2,-225],[9,-44],[34,-39],[77,-40]])
    patch(p.ink,[[16,-199],[82,-47],[97,-38]])
    patch(p.accent,[[-6,-255],[-45,-253],[-20,-247],[-6,-244]])
    line(p.ink,2,[[-66,-174],[-5,-236]])
    line(p.ink,2.8,[[-85,-43],[-6,-39]])
    for(let i=0;i<5;i++){
      const y=-158+i*24
      line(p.paper,1,[[-59-i*4,y],[-40,y-2],[-11,y+3]])
      line(p.paper,.7,[[8,y],[21,y+2],[25+10*i,y]])
    }
    for(let i=0;i<4;i++)patch(p.paper,[[-23+9*i,-24],[-17+9*i,-24],[-17+9*i,-20],[-23+9*i,-20]])
    line(p.ink,.8,[[-74,-42],[-41,-16],[-13,-42]])
    line(p.ink,.9,[[48,-40],[18,-21],[73,-40]])
  }
  const boat=api.el('canvas');boat.width=436;boat.height=530
  const b=boat.getContext('2d');b.setTransform(2,0,0,2,200,524);hull(b)
  function opacity(km){return Math.pow(.05,km/mist)}
  function paint() {
    c.clearRect(0,0,w,h)
    const slim=w<h*.98,level=h*(slim?.64:.58)
    const r=Math.min(w*.213,h*.275),cx=w*(slim?.704:.702),cy=slim?h*.323:level-r*.82
    c.fillStyle=p.accent;c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.fill()
    c.save();c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.clip()
    c.fillStyle=p.paper
    for(let i=0;i<10;i++)c.fillRect(cx-r,cy+r*(.395+.064*i),2*r,r*(.008+i*.0037))
    c.textAlign='center';c.textBaseline='middle'
    c.font='500 '+r*.58+'px '+p.font;c.fillText(mist.toFixed(1),cx,cy-.166*r,1.5*r)
    c.font='500 '+r*.19+'px '+p.font;c.fillText('km',cx,cy+.205*r,1.2*r)
    c.restore()
    for(let tier=0;tier<3;tier++){
      c.globalAlpha=opacity(7+5*(2-tier));c.fillStyle=p.ink;c.beginPath();c.moveTo(0,level)
      for(let i=0;i<=220;i++){
        const x=i/220,edge=tier===1?x:1-x
        const rise=Math.max(0,edge-.49+tier*.026)
        const y=level-s*(rise*(.42+.04*tier+.13*Math.sin(13*x+tier)+.054*Math.sin(23*x+tier)+.023*Math.sin(91*x)+.016*Math.cos(i*2)))
        c.lineTo(x*w,y)
      }
      c.lineTo(w,level);c.closePath();c.fill()
    }
    c.globalAlpha=1;c.fillStyle=p.paper;c.fillRect(0,level,w,h)
    c.fillStyle=p.sea;c.globalAlpha=.46;c.fillRect(0,level,w,h)
    // Broken horizontal cuts carry the sun down into the channel.
    for(let i=0;i<58;i++){
      const t=i/58,dx=Math.sin(23.1*i),width=r*(.78+.22*dx)*(1-.59*t)
      c.globalAlpha=.63*(1-t);c.fillStyle=i%4?p.accent:p.paper
      c.fillRect(cx-width+dx*r*t*.37,level+(h-level)*t,2*width,.0026*h*(1+2*t))
    }
    for(let i=0;i<96;i++){
      const t=(.5+.5*Math.sin(i*12.1933))**1.5
      c.globalAlpha=.19+t*.12;c.fillStyle=i%3?p.paper:p.ink
      c.fillRect((.455+.54*Math.sin(i*3.667))*w,level+(h-level)*t*t,s*(.035+.31*t),s*(.0008+.002*t))
    }
    const placements=[.244,.549,.867,.696,.417,.955,.117,.354]
    for(let i=distances.length-1;i>=0;i--){
      const d=distances[i],z=1/(1+1.23*d),height=Math.min(w*.58,h*.743)*z
      const x=w*placements[i],y=level+(h-level)*.65*z,width=height*boat.width/boat.height
      const left=x-width*100/218,top=y-height*524/530
      c.globalAlpha=opacity(d)
      c.drawImage(boat,left,top,width,height)
      c.globalAlpha*=.68
      for(let j=0;j<39;j++){
        const slice=j*13,shift=Math.sin(j*1.35+mist*.92+i*3.2)*height*(.006+j*.0017)
        c.drawImage(boat,0,514-slice,436,9,left+shift,y+(slice/530)*height*.432,width,height*(.006+.0001*j))
      }
    }
    c.globalAlpha=1
    sea.setAttribute('aria-valuenow',mist.toFixed(1))
    sea.setAttribute('aria-valuetext',mist.toFixed(1)+' kilometres visibility, '+distances.filter(d=>d<=mist).length+' of '+distances.length+' boats in range')
  }
  api.resize((a,b)=>{
    w=Math.max(a,1);h=Math.max(b,1);s=Math.min(w,h)
    const d=Math.min(2.2,1650/Math.max(w,h))
    sea.width=Math.round(w*d);sea.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);paint()
  })
  function place(e){
    const r=sea.getBoundingClientRect()
    mist=clamp(Math.round(5+155*(e.clientX-r.left)/r.width)/10);paint()
  }
  api.on(sea,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();pointer=e.pointerId;sea.setPointerCapture(pointer);place(e)
  })
  api.on(sea,'pointermove',e=>{if(pointer===e.pointerId)place(e)})
  api.on(sea,'lostpointercapture',()=>{pointer=null})
  api.on(sea,'keydown',e=>{
    const v={Home:.5,End:16,ArrowRight:mist+.1,ArrowUp:mist+.1,ArrowLeft:mist-.1,ArrowDown:mist-.1}[e.key]
    if(v==null)return
    api.stop();e.preventDefault();mist=clamp(v);paint()
  })
  function seek(t){mist=.86+14.34*(.5-.5*Math.cos(t*Math.PI));paint()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
