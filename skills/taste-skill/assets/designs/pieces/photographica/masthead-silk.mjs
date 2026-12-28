export const meta = {
  id:'masthead-silk',title:'Masthead silk',kind:'component',
  tags:['poster','fabric','wind','flag'],
  use:'Try successive prints as banners on a brushed mast, with light falling along the moving folds.',
  interaction:'Pull the free edge toward the pole, tap to hoist another print, or use the arrow keys.',
  ratio:1.26,
  defaults:{paper:'#f4f6fa',ink:'#222128',accent:'#fafbff',font:'Archivo, sans-serif',
    images:['@prints/9','@prints/10','@prints/5','@prints/4'],duration:1760}
}

export function mount(root,p,api){
  api.css(`
    .flag{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab;outline-offset:-5px}
    .flag:active{cursor:grabbing}.flag:focus-visible{outline:2px solid currentColor;outline-offset:-4px}
  `)
  const view=api.el('canvas',{class:'flag',tabindex:0,role:'button','aria-label':'Hoist the next print. Use left and right arrows to change direction.'},root)
  const g=view.getContext('2d')
  let width=1,height=1,span=1,at=0,selected=0,hold=null
  const n=Math.max(1,p.images.length),wrap=x=>((x%n)+n)%n
  const plates=p.images.map(src=>{
    const img=api.el('img',{alt:''})
    const map=api.el('canvas')
    api.on(img,'load',()=>{
      map.width=960;map.height=1200
      const k=Math.max(map.width/img.naturalWidth,map.height/img.naturalHeight)
      const w=k*img.naturalWidth,h=k*img.naturalHeight
      map.getContext('2d').drawImage(img,(map.width-w)/2,(map.height-h)/2,w,h)
      render(at)
    })
    img.src=src
    return map
  })
  function render(turn){
    at=turn
    const W=width,H=height
    span=Math.max(1,Math.min(W*.87,H*.635))
    const cycle=turn-Math.floor(turn)
    const x0=(W-span*.922)*.5
    const h=span*1.25, top=(H-h)*.42, r=span*.013
    g.clearRect(0,0,W,H)
    g.save()
    g.translate(x0,top)
    const metal=g.createLinearGradient(-r,0,r,0)
    ;[[0,'#444852'],[.12,'#85858c'],[.24,'#30313a'],[.43,'#cacbd2'],[.56,'#fafcff'],[.71,'#a5a7ab'],[1,'#525357']].forEach(([a,b])=>metal.addColorStop(a,b))
    g.fillStyle=metal;g.fillRect(-r,-h*.073,r*2,H)
    const cap=g.createRadialGradient(r*.45,-h*.079,r*.04,0,-h*.075,r*1.46)
    cap.addColorStop(0,'#fff');cap.addColorStop(.54,'#bfc4cb');cap.addColorStop(.78,'#30343a');cap.addColorStop(1,'#918f94')
    g.fillStyle=cap;g.beginPath();g.arc(0,-h*.075,r*1.43,0,Math.PI*2);g.fill()
    g.lineWidth=Math.max(.55,r*.12);g.strokeStyle='#757787'
    g.beginPath();g.moveTo(-r*.86,-h*.057);g.quadraticCurveTo(-r*4.4,h*.3,-r*1.6,H);g.stroke()
    for(const y of [.022,.978]){
      g.fillStyle=metal;g.fillRect(-r*1.18,h*y-r*.5,r*2.35,r)
      g.strokeStyle=p.ink;g.beginPath();g.moveTo(r,y*h);g.lineTo(r*2.4,y*h+r*.15);g.stroke()
    }
    // March along a constant length of silk. A wave changes the tangent,
    // compressing the silhouette at the same place that catches the light.
    function unfurl(k,extension,delay){
    const cloth=plates[wrap(k)],pressure=1-extension
    const count=Math.max(56,Math.min(190,Math.ceil(span/2.5))),step=span/count
    const phase=turn*Math.PI*4.5+delay
    let x=r*1.9,z=0
    function edge(u,depth){
      const offset=span*u*(.06*Math.sin(u*6.8-phase+.1)+.016*Math.sin(u*14-phase*1.2)-.026)
      const twirl=depth*.13
      return [(offset+twirl)*extension, h*(1+depth/span*.11*extension)]
    }
    for(let i=0;i<count;i++){
      const u=(i+.5)/count
      const a=.59*Math.sin(u*9-phase-.1)+.32*Math.sin(u*18-phase*1.7+.3)+pressure*.28*Math.cos(u*23)
      const dx=step*Math.cos(a)*extension,dz=step*Math.sin(a)
      const [y,hh]=edge(i/count,z),[next]=edge((i+1)/count,z+dz)
      g.save()
      g.transform(1,(next-y)/dx,0,1,x,y)
      const wide=dx+.72
      if(cloth?.width===960){
        g.drawImage(cloth,i*960/count,0,960/count,1200,0,0,wide,hh)
      } else {
        g.fillStyle=p.ink;g.fillRect(0,0,wide,hh)
      }
      const light=.12*Math.sin(a*2.6)-.16*(1-Math.cos(a*1.95))-.23*pressure
      g.fillStyle=light>0?p.accent:'#060519'
      g.globalAlpha=Math.abs(light);g.fillRect(0,0,wide,hh)
      g.restore()
      x+=dx;z+=dz
    }
    }
    const sweep=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
    if(cycle>.001)unfurl(Math.ceil(turn),.035+.965*sweep(cycle/.63),1.1*(1-cycle))
    if(cycle<.998)unfurl(Math.floor(turn),1-.992*sweep((cycle-.11)/.89),0)
    g.fillStyle=p.accent;g.fillRect(r*1.9,0,r*.87,h)
    for(const y of [.022,.978]){
      g.beginPath();g.arc(2.32*r,y*h,r*.27,0,Math.PI*2)
      g.fillStyle=p.ink;g.fill()
    }
    g.restore()
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,1800/Math.max(1,w,h))
    width=w;height=h;view.width=Math.max(1,Math.round(w*d));view.height=Math.max(1,Math.round(h*d))
    g.setTransform(d,0,0,d,0,0);render(at)
  })
  function commit(){
    const index=wrap(Math.round(at))
    if(index!==selected){
      selected=index
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
  }
  function hoist(goal){
    const from=at
    api.tween(p.duration*Math.max(.27,Math.min(1,Math.abs(goal-at))),t=>{
      render(from+(goal-from)*(.5-.5*Math.cos(t*Math.PI)))
      if(t===1)commit()
    })
  }
  api.on(view,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={id:e.pointerId,x:e.clientX,from:at};view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    const d=(hold.x-e.clientX)/span
    render(hold.from+Math.max(-1,Math.min(1,d*.84)))
  })
  function release(e){
    if(hold?.id!==e.pointerId)return
    const d=at-hold.from
    const add=e.type==='pointercancel'?0:Math.abs(d)<.02?1:Math.abs(d)>.19?Math.sign(d):0
    const goal=Math.round(hold.from)+add
    hold=null;hoist(goal)
  }
  api.on(view,'pointerup',release);api.on(view,'pointercancel',release)
  api.on(view,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();hoist(Math.round(at)+(e.key==='ArrowLeft'?-1:1))
  })
  function seek(t){render(.5-.5*Math.cos(t*Math.PI));if(t===0||t===1)commit()}
  return {seek,play(){hoist(Math.round(at)+1)}}
}
