export const meta={
  id:'bamboo-bell',title:'Bamboo bell',kind:'component',
  tags:['lighting','industrial design','washi','material'],
  use:'Study how an illuminated paper shade changes silhouette as its bamboo ribs spread apart.',
  interaction:'Pull the shade sideways to open it. Tap it or use the arrow keys to compare the two ends of the travel.',
  ratio:1.26,
  defaults:{paper:'#151516',ink:'#28201c',accent:'#ffcf8c',font:'DM Sans, sans-serif',duration:1780}
}

export function mount(root,p,api){
  api.css(`
    .lamp{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
    .lamp:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const view=api.el('canvas',{class:'lamp',tabindex:'0',role:'slider','aria-label':'Spread of the bamboo ribs','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'18'},root)
  const g=view.getContext('2d')
  const fibers=api.el('canvas')
  fibers.width=fibers.height=420
  const f=fibers.getContext('2d')
  let seed=427
  function random(){seed=(seed*48271)%2147483647;return seed/2147483647}
  f.lineWidth=.55
  for(let i=0;i<5800;i++){
    const x=random()*420,y=random()*420,l=random()*15+2
    f.beginPath();f.moveTo(x,y)
    f.quadraticCurveTo(x+2+random()*4,y+random()*4-2,x+l,y+random()*l-l*.5)
    f.strokeStyle=i%3?'#744516':'#ffffff';f.stroke()
  }
  let W=1,H=1,open=.18,drag=null
  function paint(value){
    open=value
    view.setAttribute('aria-valuenow',String(Math.round(100*open)))
    const size=Math.max(1,Math.min(W/1.94,H/1.73))
    const height=.79+open*.475,radius=.78-open*.28
    const top=-height*.43-.027
    const bands=44
    function ring(t){
      const theta=.15+t*(Math.PI-.30)
      const width=.072+(radius-.072)*Math.sin(theta)**(.85+.35*open)*(1+(.5-t)*.24)
      const y=top+height*(.73*(1-Math.cos(theta))*.5+.27*t)
      const a=width*(.088+.036*t)
      return [width,y,a]
    }
    function edge(path,t,dir){
      const [rx,y,ry]=ring(t)
      path.lineTo(dir*rx,y)
      path.ellipse(0,y,rx,ry,0,dir>0?0:Math.PI,dir>0?Math.PI:0,dir<0)
    }
    function metal(x,y,w,h){
      const m=g.createLinearGradient(x,0,x+w,0)
      m.addColorStop(0,'#090908');m.addColorStop(.26,'#685c48')
      m.addColorStop(.48,'#292118');m.addColorStop(.9,'#0c0907');m.addColorStop(1,'#d7c6a9')
      g.fillStyle=m;g.fillRect(x,y,w,h)
    }
    g.clearRect(0,0,W,H);g.save()
    g.translate(W*.5,H*.495);g.scale(size,size)
    const lamp=g.createRadialGradient(0,.01,0,0,.03,1.31)
    lamp.addColorStop(0,p.accent);lamp.addColorStop(.44,p.accent);lamp.addColorStop(1,'transparent')
    g.globalAlpha=.089;g.fillStyle=lamp;g.fillRect(-1.32,-1.32,2.64,2.64);g.globalAlpha=1
    metal(-.007,-H/size,.014,H/size+top)
    metal(-.055,top-.084,.11,.095)
    const [rim]=ring(0)
    metal(-rim*.88,top-.027,rim*1.76,.054)
    const body=new Path2D()
    const [a,y,b]=ring(0)
    body.ellipse(0,y,a,b,0,Math.PI,2*Math.PI)
    for(let i=0;i<=bands;i++){
      const [r,h]=ring(i/bands);body.lineTo(r,h)
    }
    edge(body,1,1)
    for(let i=bands;i>=0;i--){
      const [r,h]=ring(i/bands);body.lineTo(-r,h)
    }
    body.closePath()
    g.save();g.clip(body)
    g.save()
    g.translate(-radius*.06,top+.474*height);g.scale(radius,height*.59)
    const glow=g.createRadialGradient(-.1,-.06,.025,0,0,1.18)
    glow.addColorStop(0,'#fffef2');glow.addColorStop(.42,'#fff4d7');glow.addColorStop(.76,p.accent)
    glow.addColorStop(1,p.ink);g.fillStyle=glow;g.fillRect(-2,-2,4,4);g.restore()
    // One thin translucent strip spans each adjacent pair of bamboo turns.
    for(let i=0;i<bands;i++){
      const t=i/bands,u=(i+1)/bands
      const [r,y,a]=ring(t),[r1,y1,a1]=ring(u)
      const pleat=new Path2D()
      edge(pleat,t,1);edge(pleat,u,-1);pleat.closePath()
      const light=g.createLinearGradient(0,y+a*.5,0,y1+a1*.5)
      light.addColorStop(0,'rgba(118,62,18,.18)')
      light.addColorStop(.26,'rgba(255,255,255,.21)')
      light.addColorStop(.66,'rgba(255,255,255,.03)')
      light.addColorStop(1,'rgba(132,75,15,.12)')
      g.fillStyle=light;g.fill(pleat)
      g.beginPath();g.ellipse(0,y,r,a,0,0,Math.PI)
      g.lineWidth=.003
      g.strokeStyle=p.ink;g.globalAlpha=.24+.2*Math.abs(t-.45);g.stroke()
      g.beginPath();g.ellipse(0,y+.0028,r,a,0,0,Math.PI)
      g.lineWidth=.002;g.strokeStyle='#fffef6';g.globalAlpha=.68;g.stroke()
      g.globalAlpha=1
    }
    for(const seam of [-.68,.74]){
      g.beginPath()
      for(let i=0;i<=bands;i++){
        const [r,y,a]=ring(i/bands)
        g.lineTo(r*seam,y+a*Math.sqrt(1-seam*seam))
      }
      g.strokeStyle='rgba(98,49,12,.14)';g.lineWidth=.0038;g.stroke()
    }
    g.globalAlpha=.136;g.drawImage(fibers,-radius*1.08,top-.03,radius*2.16,height+.09)
    g.restore()
    const [rEnd,yEnd,depth]=ring(1)
    g.beginPath();g.ellipse(0,yEnd,rEnd,depth,0,0,Math.PI*2)
    g.fillStyle='#77522c';g.fill()
    g.strokeStyle=p.ink;g.lineWidth=.009;g.stroke()
    metal(-rEnd*.18,yEnd,rEnd*.36,.055)
    g.restore()
  }
  api.resize((w,h)=>{
    W=w;H=h
    const d=Math.min(2,globalThis.devicePixelRatio||1,1660/Math.max(1,w,h))
    view.width=Math.max(1,w*d);view.height=Math.max(1,h*d)
    g.setTransform(d,0,0,d,0,0);paint(open)
  })
  const clamp=x=>Math.max(0,Math.min(1,x))
  function settle(goal){
    const from=open
    api.tween(p.duration*.68,t=>{
      const response=1-(1-t)**3*Math.cos(t*4.85)
      paint(clamp(from+(goal-from)*response))
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={x:e.clientX,from:open,id:e.pointerId};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id===e.pointerId)paint(clamp(drag.from+(e.clientX-drag.x)/Math.max(1,W*.52)))
  })
  api.on(view,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(Math.abs(e.clientX-drag.x)<4)settle(open>.5?0:1)
    drag=null
  })
  api.on(view,'pointercancel',()=>{drag=null})
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End',' ','Enter'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Home'||e.key==='End')settle(e.key==='Home'?0:1)
    else if(e.key.startsWith('Arrow'))settle(clamp(open+(['ArrowRight','ArrowUp'].includes(e.key)?.17:-.17)))
    else settle(open>.5?0:1)
  })
  function seek(t){paint(.18+.82*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
