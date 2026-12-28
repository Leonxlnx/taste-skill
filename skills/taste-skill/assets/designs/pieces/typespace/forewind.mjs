export const meta={
  id:'forewind',title:'Forewind',kind:'text',
  tags:['sailcloth','billow','flag','maritime'],
  use:'Fly a race name on a large cloth pennant that catches the wind along its free edge.',
  interaction:'Pull right to fill the cloth or left to let it slacken. Tap or use Enter to send a gust. Arrow keys trim the sail.',
  ratio:1.75,defaults:{text:'GALE',paper:'#274455',ink:'#a22224',accent:'#f7f4e5',font:'Barlow Condensed, Impact, sans-serif',duration:3150}
}

export function mount(root,p,api){
  const copy=String(p.text||'GALE').trim()||'GALE'
  api.css('button{display:block;width:100%;height:100%;background:transparent;padding:0;border:0;cursor:grab;outline-offset:-4px!important;touch-action:pan-y}button:active{cursor:grabbing}canvas{display:block;width:100%;height:100%}')
  const stage=api.el('button',{type:'button','aria-label':'Set the wind in '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},stage),g=canvas.getContext('2d')
  const cloth=api.el('canvas'), f=cloth.getContext('2d')
  let w,h,len,high,phase=.33,wind=.69,down,dragged=false,measured
  function line(a,b,x,y,width,color,alpha=1){
    g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.strokeStyle=color;g.lineWidth=width;g.globalAlpha=alpha;g.stroke();g.globalAlpha=1
  }
  function sew(W,H){
    measured=[W,H]
    if(!W||!H)return
    const px=Math.min(2,1440/W,1180/H)
    w=canvas.width=Math.max(2,Math.round(px*W));h=canvas.height=Math.max(2,Math.round(px*H))
    len=cloth.width=Math.max(2,Math.round(Math.min(w*.826,h*1.72)))
    high=cloth.height=Math.max(2,Math.round(Math.min(h*.494,len*.48)))
    f.fillStyle=p.accent;f.fillRect(0,0,len,high)
    f.font='900 160px '+p.font
    const box=f.measureText(copy)
    const span=Math.max(1,box.actualBoundingBoxLeft+box.actualBoundingBoxRight), rise=Math.max(1,box.actualBoundingBoxAscent+box.actualBoundingBoxDescent)
    const sx=Math.min(len*.847/span,high*1.15/rise),sy=Math.min(high*.754/rise,sx*1.44)
    f.save();f.translate(len*.507,high*.5);f.scale(sx,sy);f.fillStyle=p.ink
    f.fillText(copy,box.actualBoundingBoxLeft-span*.5,box.actualBoundingBoxAscent-rise*.5);f.restore()
    f.strokeStyle='rgba(68,45,24,.24)';f.lineWidth=Math.max(.7,high*.0036)
    f.strokeRect(high*.056,high*.025,len-high*.081,high*.95)
    f.setLineDash([high*.011,high*.009])
    f.strokeRect(high*.063,high*.032,len-high*.095,high*.936)
    f.fillStyle='rgba(57,46,16,.077)';f.fillRect(0,0,high*.054,high)
    // Reinforced corners around the two eyelets.
    for(const y of [0,high]){
      f.beginPath();f.moveTo(0,y);f.lineTo(high*.159,y);f.lineTo(0,y===0?high*.16:high*.84)
      f.closePath();f.fill()
    }
    fly(phase,wind)
  }
  function fly(angle,strength){
    phase=angle;wind=Math.max(0,Math.min(1,strength))
    if(!w||!h)return
    g.clearRect(0,0,w,h)
    const x0=Math.round((w-len*.951)*.5), head=(h-high)*.5-high*.039, shift=.284*(1-wind)-.067
    const waves=1.285+(1-wind)*.86, freq=waves*2*Math.PI
    const points=[{x:x0,y:head,s:1,shade:0}]
    let X=x0,last=0
    // Integrate the projected advance of a strip of fixed length. Tight
    // folds consume cloth and pull the trailing edge back towards the mast.
    for(let i=1;i<=len;i++){
      const u=i/len,v=freq*u-angle*2*Math.PI
      const billow=.43+.57*Math.sin(u*Math.PI*.71)
      const slope=(.53+.66*(1-wind))*billow*(Math.cos(v)+.37*Math.cos(2.33*v+2*u))
      X+=1/Math.sqrt(1+slope*slope)
      const lift=.118*Math.sin(v)+.039*Math.sin(v*2.33+2*u)+.055*Math.cos(3.12*u-angle*2*Math.PI)
      const y=head+high*(shift*u*u+lift*u**.742)
      const stretch=1+u*(.089*Math.sin(v+.92)-.043*Math.cos(v*1.8))
      const shade=Math.min(.57,Math.max(-.2,.049+.298*slope+.119*(slope-last)*12-.075*Math.cos(v-.2)))
      points.push({x:X,y,s:stretch,shade});last=slope
    }
    const post=high*.016
    line(x0-post*1.55,0,x0-post*1.55,h,post,p.accent)
    line(x0-post*1.91,0,x0-post*1.91,h,post*.55,'#1c2528',.45)
    // Accumulate to integer destination pixels so no seams open in motion.
    let index=0
    for(let col=x0;col<X-1;col++){
      while(index<len-1&&points[index+1].x<col+.5)index++
      const row=points[index]
      const H=high*row.s
      g.drawImage(cloth,index,0,1,high,col,row.y,1,H)
      g.fillStyle=row.shade>0?'#281423':'#fff'
      g.globalAlpha=Math.abs(row.shade)
      g.fillRect(col,row.y,1,H)
      g.globalAlpha=1
    }
    for(const frac of [.054,.946]){
      const x=x0+high*.029,y=head+high*frac
      g.fillStyle=p.paper;g.beginPath();g.arc(x,y,high*.016,0,Math.PI*2);g.fill()
      g.strokeStyle='#9b8353';g.lineWidth=high*.006;g.stroke()
      line(x0-post*2.3,y-post*.4,x,y,post*.47,p.accent)
      line(x0-post*2.3,y+post*.32,x,y+post*.19,post*.35,p.accent)
    }
  }
  function seek(t){fly(.33+1.86*t+.114*Math.sin(2*Math.PI*t),.69+.294*Math.sin(2*Math.PI*t))}
  function play(){api.tween(p.duration,seek)}
  api.on(stage,'pointerdown',e=>{if(e.button)return;api.stop();down={at:e.clientX,wind,phase};dragged=false;stage.setPointerCapture(e.pointerId)})
  api.on(stage,'pointermove',e=>{
    if(!down||!stage.hasPointerCapture(e.pointerId))return
    const delta=e.clientX-down.at
    if(Math.abs(delta)>3)dragged=true
    const u=delta/Math.max(1,measured[0])
    if(dragged)fly(down.phase+.96*u,down.wind+1.8*u)
  })
  api.on(stage,'lostpointercapture',()=>{down=null})
  api.on(stage,'click',e=>{if(!e.detail||!dragged)play()})
  api.on(stage,'keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){api.stop();e.preventDefault();fly(phase,wind+(e.key==='ArrowRight'?.09:-.09))}})
  api.resize(sew)
  root.ownerDocument.fonts?.load('900 160px '+p.font,copy).then(()=>{if(!api.signal.aborted)sew(...measured)}).catch(()=>{})
  return {seek,play}
}
