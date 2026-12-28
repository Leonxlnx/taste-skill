export const meta={
  id:'amalgam-bloom',title:'Amalgam bloom',kind:'component',
  tags:['botanical','liquid','diptych','negative space'],
  use:'Pair two close-ups inside a single pool that pinches apart as the emphasis changes.',
  interaction:'Pull the small lobe inward, tap the study, or use the arrow keys to pass the image between lobes.',
  ratio:1.55,
  defaults:{paper:'#d1d9ff',ink:'#08080c',accent:'#f2faff',font:'Manrope, sans-serif',images:['@garden/1','@garden/8'],duration:1710}
}

export function mount(root,p,api){
  api.css(`
    .pool{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y}
    .pool:focus-visible{outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'pool',role:'slider',tabindex:'0','aria-label':'Emphasis between botanical photographs','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'},root)
  const g=canvas.getContext('2d')
  const backing=api.el('canvas'),layer=backing.getContext('2d')
  let t=0,W=1,H=1,selected=0,hold=null
  const images=p.images.slice(0,2).map(src=>{
    const img=api.el('img',{alt:''})
    api.on(img,'load',()=>render(t));img.src=src;return img
  })
  // Both lobes share one curved axis. Solve for each side of the liquid
  // boundary along its normal, retaining a smooth outline through pinch-off.
  function outlines(A,B,ra,rb,mix){
    const paths=[],xs=A-ra*1.17,xe=B+rb*1.17
    let upper=[],lower=[]
    function close(){
      if(upper.length>2){
        const path=new Path2D()
        path.moveTo(...upper[0])
        for(let i=1;i<upper.length;i++)path.lineTo(...upper[i])
        for(let i=lower.length-1;i>=0;i--)path.lineTo(...lower[i])
        path.closePath()
        paths.push(path)
      }
      upper=[];lower=[]
    }
    const a=ra*ra,b=rb*rb
    for(let i=0;i<=300;i++){
      const x=xs+(xe-xs)*i/300
      const u=Math.exp(2.36*(1-(x-A)**2/a)),v=Math.exp(2.36*(1-(x-B)**2/b))
      if(u+v<1){close();continue}
      let low=0,high=.28
      for(let j=0;j<13;j++){
        const s=(high+low)*.5
        if(u*Math.exp(-2.36*s/a)+v*Math.exp(-2.36*s/b)>1)low=s
        else high=s
      }
      const r=Math.sqrt(low)
      const wave=.032*Math.sin(x*7+mix*4)+.036*Math.cos(x*5-mix*3)
      const radius=r*(.985+.042*Math.cos(x*13+mix*5)+.013*Math.sin(x*22))
      upper.push([x,wave-radius]);lower.push([x,wave+radius])
    }
    close();return paths
  }
  function render(value){
    t=value;canvas.setAttribute('aria-valuenow',String(Math.round(value*100)))
    const m=Math.sin(Math.PI*t)**2
    const a=.39-.18*t+.068*m,b=.21+.18*t+.068*m,d=.72-.5*m
    const A=-(d+b-a)*.5,B=A+d
    const angle=Math.atan2(H*H,W*W),cos=Math.cos(angle),sin=Math.sin(angle)
    const s=Math.max(1,Math.min(W/(d*cos+a+b+.14),H/(d*sin+a+b+.14)))
    const x0=W*.5-s*(A*cos-a+B*cos+b)*.5,y0=H*.5-s*(A*sin-a+B*sin+b)*.5
    const masks=outlines(A,B,a,b,t)
    g.clearRect(0,0,W,H)
    g.save();g.translate(x0,y0);g.scale(s,s);g.rotate(angle)
    function photograph(which,opacity,gfx=g){
      const img=images[which]||images[0]
      if(!img?.naturalWidth)return
      const origin=which?B:A,rad=which?b:a
      const side=2.48*rad+m*.32
      const ratio=side/Math.min(img.naturalWidth,img.naturalHeight)
      const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio
      gfx.save();gfx.translate(origin*(1-m*.68),0);gfx.rotate(-angle);gfx.globalAlpha=opacity
      gfx.drawImage(img,-w/2,-h/2,w,h);gfx.restore()
    }
    masks.forEach((path,i)=>{
      g.save();g.fillStyle=p.ink;g.fill(path);g.clip(path)
      if(masks.length===2)photograph(i,1)
      else{
        photograph(0,1)
        layer.clearRect(0,0,backing.width,backing.height)
        layer.save();layer.setTransform(g.getTransform())
        photograph(1,1,layer)
        const join=A+d*a/(a+b)
        const spread=.004+.47*Math.sin(Math.PI*t)**6
        const shade=layer.createLinearGradient(join-spread,0,join+spread,0)
        shade.addColorStop(0,'transparent');shade.addColorStop(1,'#000')
        layer.globalCompositeOperation='destination-in'
        layer.fillStyle=shade;layer.fillRect(-2,-2,4,4);layer.restore()
        g.save();g.resetTransform();g.drawImage(backing,0,0);g.restore()
      }
      const edge=g.createLinearGradient(-.36,-.49,.22,.46)
      edge.addColorStop(0,p.accent);edge.addColorStop(.31,p.ink)
      edge.addColorStop(.71,p.accent);edge.addColorStop(1,p.ink)
      g.strokeStyle=edge
      for(const weight of [.065,.031,.013]){
        g.lineWidth=weight;g.globalAlpha=.008/weight;g.stroke(path)
      }
      g.globalAlpha=.93;g.lineWidth=.004;g.strokeStyle=p.ink;g.stroke(path)
      g.restore()
    })
    g.restore()
  }
  api.resize((w,h)=>{
    W=w;H=h
    const d=Math.min(2,globalThis.devicePixelRatio||1,1720/Math.max(1,w,h))
    canvas.width=Math.max(1,w*d);canvas.height=Math.max(1,h*d)
    backing.width=canvas.width;backing.height=canvas.height
    g.setTransform(d,0,0,d,0,0);render(t)
  })
  function commit(){
    const index=images.length>1?Math.round(t):0
    if(index===selected)return
    selected=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function shift(target){
    const from=t
    api.tween(p.duration*Math.max(.25,Math.abs(target-from)),u=>{
      render(from+(target-from)*u*u*(3-2*u))
      if(u===1)commit()
    })
  }
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();hold={id:e.pointerId,x:e.clientX,from:t};canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(e.pointerId!==hold?.id)return
    render(Math.max(0,Math.min(1,hold.from+(hold.x-e.clientX)/Math.max(1,.52*W))))
  })
  function end(e){
    if(e.pointerId!==hold?.id)return
    const tap=e.type==='pointerup'&&Math.abs(hold.x-e.clientX)<5
    shift(tap?1-Math.round(hold.from):Math.round(t));hold=null
  }
  api.on(canvas,'pointerup',end);api.on(canvas,'pointercancel',end)
  api.on(canvas,'keydown',e=>{
    if(['ArrowLeft','ArrowDown','Home'].includes(e.key))shift(0)
    else if(['ArrowRight','ArrowUp','End'].includes(e.key))shift(1)
    else if(['Enter',' '].includes(e.key))shift(1-Math.round(t))
    else return
    e.preventDefault()
  })
  function seek(u){render(u*u*(3-2*u));if(u===0||u===1)commit()}
  return {seek,play(){shift(1-Math.round(t))}}
}
