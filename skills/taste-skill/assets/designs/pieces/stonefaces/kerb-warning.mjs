export const meta={
  id:'kerb-warning',title:'Kerb warning',kind:'text',
  tags:['crosswalk','stencil','perspective','street'],
  use:'Stretch a short instruction across the tarmac at a pedestrian crossing.',
  interaction:'Pull up or down to walk along the markings. Tap or press Enter to cross. The up and down arrows move by one pace.',
  ratio:1.75,
  defaults:{text:'LOOK LEFT',paper:'#24292d',ink:'#f0f2e7',accent:'#ffd445',font:'Anton, Impact, sans-serif',duration:3500}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().replace(/\s+/g,' ').toUpperCase()||'LOOK LEFT'
  api.css('button{display:block;width:100%;height:100%;border:0;background:none;cursor:ns-resize;touch-action:pan-x;padding:0;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const road=api.el('button',{type:'button','aria-label':'Walk along '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},road).getContext('2d')
  const track=api.el('canvas'),m=track.getContext('2d')
  const face='400 214px '+p.font
  let W,H,position=0,hold
  function mark(w,h){
    if(!w||!h)return
    const px=Math.min(2.1,1710/w,1440/h)
    W=c.canvas.width=Math.max(1,Math.round(px*w));H=c.canvas.height=Math.max(1,Math.round(px*h))
    const A=track.width=Math.ceil(Math.max(320,W)*1.62),B=track.height=Math.ceil(Math.max(250,H)*1.4)
    m.fillStyle=p.paper;m.fillRect(0,0,A,B)
    m.fillStyle=p.ink
    const bars=2*Math.min(11,Math.max(3,Math.floor(W*2.6/H)))+1
    const gap=A*.735/bars
    for(let i=0;i<bars;i++){
      const x=A*.5+(i-(bars-1)/2)*gap
      m.fillRect(x-gap*.278,0,.556*gap,B*.252)
    }
    for(const dir of [-1,1]){
      const x=.5*A+dir*.388*A
      m.fillStyle=p.accent
      m.fillRect(x,0,.009*A,B);m.fillRect(x+dir*A*.017,0,.006*A,B)
      m.fillStyle=p.ink;m.fillRect(.5*A+dir*.354*A,0,A*.005,B)
    }
    m.font=face
    const chars=Array.from(title),n=chars.length
    const count=Math.max(1,Math.round(Math.sqrt(n*.315*H/W)))
    const rows=[]
    for(let i=0;i<n;){
      while(chars[i]===' ')i++
      if(i>=n)break
      let j=i+Math.ceil((n-i)/Math.max(1,count-rows.length))
      if(j<n&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge-i>.43*(j-i))j=edge
      }
      const text=chars.slice(i,j).join('')
      rows.push({text,metrics:m.measureText(text)});i=j
    }
    const length=Math.max(1,...rows.map(({metrics:v})=>v.actualBoundingBoxLeft+v.actualBoundingBoxRight))
    const a=Math.max(1,...rows.map(({metrics:v})=>v.actualBoundingBoxAscent))
    const b=Math.max(0,...rows.map(({metrics:v})=>v.actualBoundingBoxDescent))
    const line=B*.364/rows.length,sx=Math.min(A*.611/length,1.18*line/(a+b)),sy=Math.min(line*.886/(a+b),2.1*sx)
    m.fillStyle=p.ink
    for(const [i,{text,metrics:v}] of rows.entries()){
      m.save();m.translate(A*.5,B*.505+(i-(rows.length-1)/2)*line);m.scale(sx,sy)
      m.fillText(text,(v.actualBoundingBoxLeft-v.actualBoundingBoxRight)/2,(a-b)/2)
      m.restore()
    }
    // A road stencil has bridges where the paint mask must hold a counter in place.
    m.fillStyle=p.paper
    for(let i=0;i<rows.length;i++){
      const y=B*.505+(i-(rows.length-1)/2)*line
      m.fillRect(A*.16,y-line*.053,A*.675,Math.max(.7,line*.012))
    }
    m.save();m.scale(A,B)
    if(/\bRIGHT\b/.test(title)){m.translate(1,0);m.scale(-1,1)}
    m.fillStyle=p.accent;m.beginPath()
    m.moveTo(.181,.801);m.lineTo(.297,.708);m.lineTo(.297,.768);m.lineTo(.819,.768)
    m.lineTo(.819,.834);m.lineTo(.297,.834);m.lineTo(.297,.894);m.closePath();m.fill()
    m.fillStyle=p.paper
    for(let j=0;j<3;j++)m.fillRect(.75+j*.025,.754,.007,.101)
    m.fillStyle=p.ink;m.fillRect(.147,.945,.711,.012)
    m.restore()
    // Broken seams, painted across rather than added on top of the lettering.
    for(const [x,y,run] of [[.135,.35,.28],[.828,.18,-.21],[.33,.68,.39],[.57,.82,-.15]]){
      m.beginPath();m.moveTo(x*A,y*B)
      for(let j=1;j<=16;j++){
        m.lineTo((x+run*j/16)*A,(y+.012*Math.sin(8.76*j)+.033*Math.sin(.53*j)+run*j/37)*B)
      }
      m.strokeStyle=p.paper;m.lineWidth=Math.max(.65,A*.00086);m.stroke()
    }
    walk(position)
  }
  function walk(u){
    position=u
    if(!W)return
    const a=u*Math.PI*2,A=track.width,B=track.height
    const sway=.034*Math.sin(a),q=.475+.19*Math.sin(a*.5)**2
    const stride=.88+.093*Math.sin(2*a)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.save()
    c.transform(1,-.068*H/W+.031*H/W*Math.sin(2*a),0,1,0,H*.034-H*.0155*Math.sin(2*a))
    // Invert the ground-plane projection for each scanline rather than scaling the whole sign.
    const delta=Math.max(1,Math.ceil(H/570))
    for(let y=-Math.ceil(H*.09);y<H*1.1;y+=delta){
      const f=(y+.5*delta)/H-.5,z=1+q*f
      const v=.51+f*stride/z-u
      const src=(v-Math.floor(v))*B
      const sy=Math.max(.1,B*delta/H*stride/(z*z))
      const width=W*1.242*z
      const left=W*(.494+sway+.025*f)-.5*width
      const top=Math.max(0,Math.min(B-sy,src-.5*sy))
      c.drawImage(track,0,top,A,Math.min(B,sy),left,y,width,delta+.45)
    }
    c.restore()
    c.fillStyle='#06132227';c.beginPath()
    const shade=W*(.163+.158*Math.cos(a))
    c.moveTo(0,0);c.lineTo(shade,0);c.lineTo(shade-W*.39,H);c.lineTo(0,H);c.fill()
  }
  function seek(t){walk(t*t*t*(10+t*(-15+6*t)))}
  function play(){
    const start=position%1
    api.tween(p.duration,t=>walk(start+(1-start)*(t*t*t*(10+t*(-15+6*t)))))
  }
  api.on(road,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();road.setPointerCapture(e.pointerId)
    hold={id:e.pointerId,y:e.clientY,start:position,dragged:false}
  })
  api.on(road,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dy=e.clientY-hold.y
    if(!hold.dragged&&Math.abs(dy)<4)return
    hold.dragged=true;walk(hold.start+dy/road.clientHeight)
  })
  api.on(road,'pointerup',e=>{if(hold?.id===e.pointerId){const tap=!hold.dragged;hold=null;if(tap)play()}})
  api.on(road,'lostpointercapture',()=>{hold=null})
  api.on(road,'click',e=>{if(!e.detail)play()})
  api.on(road,'keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault();api.stop();walk(position+(e.key==='ArrowDown'?.125:-.125))
  })
  api.resize(mark)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)mark(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
