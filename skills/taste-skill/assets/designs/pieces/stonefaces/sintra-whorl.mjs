export const meta={
  id:'sintra-whorl',title:'Sintra whorl',kind:'text',
  tags:['azulejo','frieze','ceramic','pinwheel'],
  use:'Set a bathhouse name into a continuous frieze of painted ceramic tiles.',
  interaction:'Touch the tilework to start the turn there. Enter sends a diagonal wave across the wall. The arrow keys step the tiles.',
  ratio:1.75,defaults:{text:'SINTRA',paper:'#faf4dd',ink:'#173cac',accent:'#e5af2c',font:'Fraunces, Georgia, serif',duration:3500}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().toUpperCase().replace(/\s+/g,' ')||'SINTRA'
  api.css('button{position:absolute;inset:0;background:none;border:0;cursor:pointer;padding:0;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const wall=api.el('button',{type:'button','aria-label':'Turn the tiles of '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},wall).getContext('2d')
  const mural=api.el('canvas'),m=mural.getContext('2d')
  const face='850 144px '+p.font
  let W,H,U,cols,rows,ox,oy,time=0,center=[0,0]
  function circle(x,y,r,col){
    m.beginPath();m.arc(x,y,r,0,Math.PI*2);m.fillStyle=col;m.fill()
  }
  function flower(x,y,k){
    m.save();m.translate(x,y);m.scale(U,U);m.rotate(Math.PI*.25*k)
    for(let i=0;i<4;i++){
      m.rotate(Math.PI/2)
      m.beginPath();m.moveTo(0,-.045)
      m.bezierCurveTo(-.21,-.19,-.075,-.348,0,-.486)
      m.bezierCurveTo(.075,-.348,.21,-.19,0,-.045)
      m.fillStyle=p.ink;m.fill()
      m.lineWidth=.016;m.strokeStyle=p.paper
      m.beginPath();m.moveTo(0,-.126);m.lineTo(0,-.356);m.stroke()
      circle(.241,-.241,.047,p.accent)
    }
    circle(0,0,.101,p.paper);circle(0,0,.063,p.accent)
    m.restore()
  }
  function glaze(w,h){
    if(!w||!h)return
    const px=Math.min(2.2,1700/w,1440/h)
    W=c.canvas.width=Math.max(1,Math.round(px*w));H=c.canvas.height=Math.max(1,Math.round(px*h))
    U=Math.max(2,Math.round(Math.min(H/5.38,W/7.6)))
    cols=Math.ceil(W/(2*U))*2;rows=Math.max(6,Math.ceil(H/(2*U))*2)
    ox=(W-cols*U)/2;oy=(H-rows*U)/2
    mural.width=cols*U;mural.height=rows*U
    m.fillStyle=p.paper;m.fillRect(0,0,mural.width,mural.height)
    const mid=mural.height/2,band=Math.min(H*.276,U*1.72)
    const field=2*band
    for(const dir of [-1,1]){
      m.save();m.translate(0,mid);m.scale(1,dir)
      m.fillStyle=p.ink;m.fillRect(0,band,mural.width,U*.074)
      m.fillStyle=p.accent;m.fillRect(0,band+U*.112,mural.width,U*.024)
      const y=band+U*.678
      for(let j=0;j<=cols;j++){
        flower((j+.5)*U,y,j%2)
        m.save();m.translate(j*U,y);m.scale(U,U)
        m.fillStyle=p.ink
        for(const sign of [1,-1]){
          m.beginPath();m.moveTo(-.18,sign*.515);m.lineTo(0,sign*.32);m.lineTo(.18,sign*.515);m.fill()
        }
        m.restore()
      }
      m.fillStyle=p.ink;m.fillRect(0,y+.524*U,mural.width,H)
      m.fillStyle=p.accent;m.fillRect(0,y+.598*U,mural.width,.06*U)
      m.lineWidth=.028*U;m.strokeStyle=p.paper
      for(let z=y+.94*U;z<mural.height*.5+U;z+=.522*U){
        for(let x=0;x<=mural.width;x+=.5*U){
          m.beginPath();m.arc(x,z,.245*U,0,Math.PI);m.stroke()
        }
      }
      m.restore()
    }
    m.font=face
    const chars=Array.from(title),n=chars.length
    const lines=Math.max(1,Math.round(Math.sqrt(n*field/(1.59*W))))
    const copy=[]
    for(let i=0;i<n;){
      while(chars[i]===' ')i++
      if(i>=n)break
      let j=i+Math.ceil((n-i)/Math.max(1,lines-copy.length))
      if(j<n&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge-i>.55*(j-i))j=edge
      }
      const text=chars.slice(i,j).join('')
      copy.push({text,metric:m.measureText(text)});i=j
    }
    const width=Math.max(1,...copy.map(({metric:a})=>a.actualBoundingBoxLeft+a.actualBoundingBoxRight))
    const asc=Math.max(1,...copy.map(({metric:a})=>a.actualBoundingBoxAscent))
    const desc=Math.max(0,...copy.map(({metric:a})=>a.actualBoundingBoxDescent))
    const lh=field*.78/copy.length
    const sx=Math.min(.854*W/width,lh*1.24/(asc+desc)),sy=Math.min(lh*.90/(asc+desc),sx*1.42)
    for(const [i,{text,metric:a}] of copy.entries()){
      m.save();m.translate(mural.width*.5,mid+(i-(copy.length-1)/2)*lh)
      m.scale(sx,sy)
      const x=(a.actualBoundingBoxLeft-a.actualBoundingBoxRight)/2,y=(asc-desc)/2
      m.fillStyle=p.accent;m.fillText(text,x+3.1,y+3.6)
      m.fillStyle=p.ink;m.fillText(text,x,y)
      m.restore()
    }
    const joint=Math.max(.82,U*.016)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const x=i*U,y=j*U
      const light=m.createLinearGradient(x,y,x+U,y+U)
      light.addColorStop(0,'#ffffff51');light.addColorStop(.52,'#ffffff04');light.addColorStop(1,'#23112f1a')
      m.fillStyle=light;m.fillRect(x,y,U,U)
      m.strokeStyle='#ddd5b9';m.lineWidth=joint;m.strokeRect(x,y,U,U)
      m.strokeStyle='#4f463e49';m.lineWidth=joint*.71
      m.beginPath();m.moveTo(x+U-joint,y);m.lineTo(x+U-joint,y+U-joint);m.lineTo(x,y+U-joint);m.stroke()
      m.strokeStyle='#ffffffa9';m.beginPath();m.moveTo(x+joint,y+U-joint);m.lineTo(x+joint,y+joint);m.lineTo(x+U-joint,y+joint);m.stroke()
    }
    seek(time)
  }
  function seek(t){
    time=t
    if(!W)return
    c.fillStyle=p.ink;c.fillRect(0,0,W,H)
    c.fillStyle='#07092788';c.fillRect(0,0,W,H)
    const [cx,cy]=center
    const far=Math.hypot(Math.max(cx,1-cx)*cols,Math.max(cy,1-cy)*rows)
    for(let j=0;j<rows;j+=2)for(let i=0;i<cols;i+=2){
      const distance=Math.hypot(i+1-cx*cols,j+1-cy*rows)
      const u=Math.max(0,Math.min(1,(t-.587*distance/far)/.413))
      const q=u*u*u*(10-15*u+6*u*u),sign=(i+j)%4===0?1:-1
      if(u<=0||u>=1){
        c.drawImage(mural,i*U,j*U,2*U,2*U,ox+i*U,oy+j*U,2*U,2*U);continue
      }
      const angle=Math.PI*2*sign*q
      const a=Math.sin(Math.PI*q)
      const scale=1/(Math.abs(Math.cos(angle))+Math.abs(Math.sin(angle)))
      c.save();c.translate(ox+(i+1)*U,oy+(j+1)*U)
      c.rotate(angle);c.scale(scale,scale)
      // The four corners part just enough for the gold underglaze to show.
      c.fillStyle=p.accent;c.fillRect(-U,-U,2*U,2*U)
      for(let k=0;k<4;k++){
        const dx=k%2,dy=k>>1
        c.save();c.translate((dx-.5)*U,(dy-.5)*U)
        const twist=-.776*Math.sin(angle)
        c.rotate(twist);const size=U/(Math.abs(Math.cos(twist))+Math.abs(Math.sin(twist)))*(1-.113*a)
        c.drawImage(mural,(i+dx)*U,(j+dy)*U,U,U,-size/2,-size/2,size,size)
        c.restore()
      }
      c.restore()
    }
  }
  const play=()=>{center=[0,0];api.tween(p.duration,seek)}
  api.on(wall,'click',e=>{
    if(!e.detail)return play()
    const box=wall.getBoundingClientRect()
    center=[((e.clientX-box.left)*W/box.width-ox)/(cols*U),((e.clientY-box.top)*H/box.height-oy)/(rows*U)]
    api.tween(p.duration,seek)
  })
  api.on(wall,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((time+(e.key==='ArrowRight'?.04:.96))%1)
  })
  api.resize(glaze)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)glaze(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
