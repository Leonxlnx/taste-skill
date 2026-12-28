export const meta={
  id:'midway-spurs',title:'Midway spurs',kind:'text',
  tags:['showcard','ornamental','letterpress'],
  use:'Engrave a fairground title with stepped outlines, striped returns and a pinched waist.',
  interaction:'Press Enter or tap the type to exchange the upper and lower bows.',
  ratio:2,
  defaults:{text:'RODEO',paper:'#fae6c6',ink:'#213550',accent:'#c03520',font:'Fraunces, Georgia, serif',pinch:.34,duration:2450}
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{padding:0;background:none;border:0;cursor:pointer}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Flex the showcard of '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),ctx=canvas.getContext('2d')
  const face='900 260px '+p.font
  const depth=Math.max(.15,Math.min(.5,+p.pinch||.34))
  const lines=[]
  let zoom=1,state=1,total=0
  function cut(text){
    const sheet=api.el('canvas'),g=sheet.getContext('2d')
    g.font=face;g.letterSpacing='8px'
    const m=g.measureText(text),x=24+Math.ceil(m.actualBoundingBoxLeft),y=20+Math.ceil(m.actualBoundingBoxAscent)
    sheet.width=x+Math.ceil(m.actualBoundingBoxRight)+29
    sheet.height=y+Math.ceil(m.actualBoundingBoxDescent)+38
    g.font=face;g.letterSpacing='8px';g.lineJoin='round'
    // Hatch only the exposed return, then set the inset red face.
    g.strokeStyle=p.ink;g.fillStyle=p.ink;g.lineWidth=17
    g.strokeText(text,x+6,y+14);g.fillText(text,x+6,y+14)
    g.globalCompositeOperation='source-atop'
    g.strokeStyle=p.paper;g.lineWidth=1.8
    g.beginPath()
    for(let i=0;i<sheet.width+sheet.height;i+=7){g.moveTo(i,0);g.lineTo(i-sheet.height,sheet.height)}
    g.stroke()
    g.globalCompositeOperation='source-over'
    for(const [color,width] of [[p.ink,18],[p.paper,11],[p.ink,5]]){
      g.strokeStyle=color;g.lineWidth=width;g.strokeText(text,x,y)
    }
    g.fillStyle=p.accent;g.fillText(text,x,y)
    g.strokeStyle=p.paper;g.lineWidth=1.6;g.strokeText(text,x,y)
    return sheet
  }
  function fit(w,h){
    if(!w||!h)return
    const ratio=Math.min(2.4,2240/w,1650/h)
    canvas.width=w*ratio;canvas.height=h*ratio
    ctx.font=face;ctx.letterSpacing='8px'
    const limit=Math.max(670,930*Math.sqrt(w/h))
    lines.length=0;total=0
    for(const line of copy.split(/\r?\n/)){
      let s=''
      for(const token of line.split(/\s+/)){
        const word=s?s+' '+token:token
        if(s&&ctx.measureText(word).width>limit){lines.push(cut(s));s=token}
        else s=word
        if(ctx.measureText(s).width>limit*1.6){
          const chars=Array.from(s)
          while(chars.length>7){lines.push(cut(chars.splice(0,6).join('')))}
          s=chars.join('')
        }
      }
      if(s)lines.push(cut(s))
    }
    for(const sheet of lines)total+=sheet.height+116
    zoom=Math.min(canvas.width*.92/Math.max(...lines.map(s=>s.width)),canvas.height*.97/total)
    seek(state)
  }
  function ornament(center,top,r,mirror,turn){
    ctx.save();ctx.translate(center,top)
    ctx.scale(r,r*mirror)
    ctx.fillStyle=p.ink
    for(const side of [-1,1]){
      ctx.save();ctx.scale(side,1)
      ctx.beginPath();ctx.moveTo(1.23,.09)
      ctx.quadraticCurveTo(2.22,-.5,4.36,-.84)
      ctx.quadraticCurveTo(2.57,-.2,1.35,.27)
      ctx.closePath();ctx.fill()
      ctx.beginPath();ctx.moveTo(1.4,-.23);ctx.lineTo(1.58,-.39);ctx.lineTo(3,-.89);ctx.closePath();ctx.fill()
      ctx.restore()
    }
    ctx.rotate(turn)
    for(const [rad,color] of [[1,p.ink],[.7,p.paper],[.5,p.accent]]){
      ctx.beginPath()
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8
        const k=(i%2?.33:i%4?.65:1)*rad
        ctx.lineTo(k*Math.cos(a),k*Math.sin(a))
      }
      ctx.fillStyle=color;ctx.fill()
    }
    ctx.restore()
  }
  function seek(t){
    state=t;ctx.clearRect(0,0,canvas.width,canvas.height)
    let top=(canvas.height-total*zoom)/2
    for(const sheet of lines){
      const size=sheet.height*zoom,w=sheet.width*zoom,left=(canvas.width-w)/2
      const center=top+size/2+58*zoom,q=Math.sin(Math.PI*t)**2
      const arch=depth*(1-.82*q)
      const wave=q*Math.sin(t*2*Math.PI)*.17
      const drift=.135*q*Math.cos(2*t*Math.PI)
      const bow=x=>Math.sin(Math.PI*x)**2
      const start=Math.floor(left),end=Math.ceil(left+w)
      // Pixel-aligned destination columns avoid the hairline cracks of transformed strips.
      for(let col=start;col<end;col+=2){
        const u=(col-start)/(end-start)
        const amount=bow(u+drift*Math.sin(u*Math.PI))
        const h=size*(1-arch*amount)
        const y=center+size*(wave*amount-.11*q*Math.sin(2*Math.PI*(u-t))*Math.sin(u*Math.PI))
        ctx.drawImage(sheet,u*sheet.width,0,2/zoom,sheet.height,col,y-h/2,2,h)
      }
      for(const side of [-1,1]){
        const r=Math.min(w*.092,size*.108)*(1-.5*q)
        const y=center+size*(wave+side*(.554-arch/2))
        ornament(canvas.width/2-drift*w*.53,y,r,-side,side*Math.PI*2*t)
      }
      top+=size+116*zoom
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.resize(fit)
  root.ownerDocument.fonts?.load(face,copy).then(()=>{if(!api.signal.aborted)fit(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
