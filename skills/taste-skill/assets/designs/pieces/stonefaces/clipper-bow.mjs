export const meta={
  id:'clipper-bow',title:'Clipper bow',kind:'text',
  tags:['hull','ocean liner','perspective','maritime'],
  use:'Paint a name around a clipper bow and send a breaking wave under the type.',
  interaction:'Pull sideways to pass the bow, step the swell with the arrow keys, or tap or press Enter to set sail.',
  ratio:1.69,
  defaults:{text:'PACIFIC',paper:'#bee5df',ink:'#142c44',accent:'#e64936',font:'Barlow Condensed, Impact, sans-serif',duration:4100}
}

export function mount(root,p,api) {
  const title=String(p.text||'').trim().replace(/\s+/g,' ').toUpperCase()||'PACIFIC'
  api.css('button{display:block;width:100%;height:100%;border:0;background:transparent;cursor:ew-resize;touch-action:pan-y;padding:0;outline-offset:-4px!important}canvas{display:block;width:100%;height:100%}')
  const launch=api.el('button',{type:'button','aria-label':'Sail past '+title},root)
  const c=api.el('canvas',{'aria-hidden':'true'},launch).getContext('2d')
  const face='800 180px '+p.font, white='#fff5d6', sea='#18858a'
  let W,H,lines=[],phase=0,hold
  function measure(w,h){
    if(!w||!h)return
    const px=Math.min(2.1,1780/w,1540/h)
    W=c.canvas.width=Math.max(1,Math.round(px*w));H=c.canvas.height=Math.max(1,Math.round(px*h))
    const chars=Array.from(title),n=chars.length
    const rows=n<=9&&!title.includes(' ')?1:Math.max(1,Math.round(Math.sqrt(n*H/(3.35*W))))
    c.font=face;lines=[]
    for(let i=0;i<n;){
      while(chars[i]===' ')i++
      if(i>=n)break
      let j=i+Math.ceil((n-i)/Math.max(1,rows-lines.length))
      if(j<n&&chars[j]!==' '){
        const edge=chars.lastIndexOf(' ',j)
        if(edge-i>(j-i)*.54)j=edge
      }
      const blocks=chars.slice(i,j).map(g=>({g,m:c.measureText(g)}))
      const width=blocks.reduce((a,b)=>a+b.m.width+9,0)
      const cap=Math.max(1,...blocks.map(({m})=>m.actualBoundingBoxAscent))
      const desc=Math.max(0,...blocks.map(({m})=>m.actualBoundingBoxDescent))
      lines.push({blocks,width,cap,desc});i=j
    }
    seek(phase)
  }
  function fill(color){c.fillStyle=color;c.fill()}
  function stroke(col,weight){c.strokeStyle=col;c.lineWidth=weight;c.stroke()}
  function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function wave(t,offset,strength,fillColor,lip){
    const shift=2*Math.PI*t, x0=1.38-1.83*(t*t*(3-2*t))
    const y=x=>offset+.026*Math.sin(x*11+shift*2)+.016*Math.sin(x*18+shift*3)
      -strength*(.5+.5*Math.sin(Math.PI*t))*Math.exp(-((x-x0)**2)/.027)
    c.save();c.scale(W,H)
    c.beginPath();c.moveTo(0,1.2)
    for(let i=0;i<=124;i++)c.lineTo(i/124,y(i/124))
    c.lineTo(1,1.2);fill(fillColor)
    if(lip){
      c.beginPath()
      for(let i=0;i<=124;i++)c.lineTo(i/124,y(i/124))
      for(let i=124;i>=0;i--){
        const x=i/124,q=x-x0
        c.lineTo(x,y(x)+(.032+.68*q*q)*Math.exp(-q*q/.038)*(1+.47*Math.cos(x*42+shift*4)))
      }
      fill(white)
    }
    c.restore()
  }
  function seek(t){
    phase=t
    if(!W)return
    const turn=Math.PI*2*t,sway=Math.sin(turn),heave=Math.sin(Math.PI*t)**2
    const u=Math.min(W,H)
    rect(p.paper,0,0,W,H)
    c.beginPath();c.arc(.802*W,.176*H,u*.114,0,Math.PI*2);fill(white)
    for(const [x,y,r] of [[.218,.111,.066],[.31,.074,.035],[.361,.138,.047]]){
      const size=r*u,dx=x*W+u*.049*sway
      c.beginPath();c.moveTo(dx-size,H*y)
      c.quadraticCurveTo(dx-.4*size,y*H-.43*size,dx,y*H+size*.22)
      c.quadraticCurveTo(dx+size*.48,y*H-.54*size,dx+size,y*H-size*.25)
      c.quadraticCurveTo(dx+size*.38,y*H-.27*size,dx,y*H+size*.43)
      c.quadraticCurveTo(dx-size*.47,y*H-.24*size,dx-size,y*H)
      fill(p.ink)
    }
    rect(sea,0,.68*H,W,H*.33)
    c.save()
    c.transform(1,(-.203+.189*heave)*H/W,0,1,W*(.03*sway-.051*heave),H*(.352-.084*heave+.038*sway))
    const rail=.079*u
    rect(p.ink,-.22*W,-rail,W*1.153,.005*u)
    const posts=Math.max(7,Math.round(10*W/H))
    for(let i=-2;i<=posts;i++)rect(p.ink,i*W*.928/posts,-rail,.0045*u,rail+.01*H)
    c.beginPath();c.moveTo(-.24*W,0);c.lineTo(.967*W,0)
    c.bezierCurveTo(.934*W,.305*H,.798*W,.351*H,.841*W,.845*H)
    c.lineTo(-.24*W,.845*H);c.closePath();fill(p.ink);c.clip()
    rect(p.accent,-W,0,W*2,.021*H)
    rect(white,-W,.026*H,W*2,.006*H)
    rect(p.accent,-W,.437*H,W*2,.44*H)
    const curve=.72-.484*heave+.111*sway
    c.beginPath();c.moveTo(curve*W,0)
    c.bezierCurveTo((curve+.09)*W,H*.24,(curve-.18)*W,H*.355,(curve-.057)*W,H*.8)
    c.lineTo(W,H*.8);c.lineTo(W,0);fill('#00071542')
    c.fillStyle=white;c.font=face;c.textAlign='center'
    const lineH=.303*H/lines.length
    for(const [r,{blocks,width,cap,desc}] of lines.entries()){
      const sy=Math.min(lineH*.876/(cap+desc),W*.77/width*1.54)
      const sx=Math.min(.749*W/width,sy*1.55)
      const center=.448*W+.032*W*heave
      const warp=z=>Math.sin(z*1.29)*.5/Math.sin(.645)+(.28*heave-.128)*(.25-z*z)
      let x=-width/2
      for(const {g,m} of blocks){
        const d=m.width+9,mid=(x+d/2)/width
        const local=(warp((x+d)/width)-warp(x/width))*width/d
        c.save();c.translate(center+sx*width*warp(mid),H*.206+(r-(lines.length-1)/2)*lineH)
        c.scale(sx*local,sy*(1-.37*mid*heave))
        c.fillText(g,0,(cap-desc)*.5)
        c.restore();x+=d
      }
    }
    for(let j=0;j<posts;j++){
      const x=j*W*.843/posts
      c.beginPath();c.arc(x,H*.393,u*.012,0,Math.PI*2);fill('#081625');stroke('#f3ebca9e',u*.0028)
    }
    c.restore()
    wave(t,.834,.351,sea,true)
    wave(t,.927,.128,p.ink,false)
    wave(t,.991,.09,sea,false)
  }
  const play=()=>api.tween(p.duration,seek)
  api.on(launch,'pointerdown',e=>{
    if(!e.isPrimary||e.button)return
    api.stop();launch.setPointerCapture(e.pointerId)
    hold={start:e.clientX,from:phase,id:e.pointerId,dragged:false}
  })
  api.on(launch,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const dx=e.clientX-hold.start
    if(Math.abs(dx)<4&&!hold.dragged)return
    hold.dragged=true;seek(((hold.from+dx/launch.clientWidth)%1+1)%1)
  })
  api.on(launch,'pointerup',e=>{if(hold?.id===e.pointerId){const tap=!hold.dragged;hold=null;if(tap)play()}})
  api.on(launch,'lostpointercapture',()=>{hold=null})
  api.on(launch,'click',e=>{if(!e.detail)play()})
  api.on(launch,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop();seek((phase+(e.key==='ArrowRight'?.05:.95))%1)
  })
  api.resize(measure)
  root.ownerDocument.fonts?.load(face,title).then(()=>{if(!api.signal.aborted)measure(root.clientWidth,root.clientHeight)}).catch(()=>{})
  return {seek,play}
}
