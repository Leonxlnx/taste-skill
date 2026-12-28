export const meta={
  id:'aeolian-cast',title:'Aeolian cast',kind:'text',
  tags:['wind','erosion','sand','sediment'],
  use:'Cast a desert headline into wind-rippled sand, then let a gust carry it over the ridge.',
  interaction:'Tap the left or right side to choose the wind direction. Enter blows from the left.',
  ratio:2,defaults:{text:'DUNE',paper:'#edcd93',ink:'#582815',accent:'#bf7840',font:'Syne, Arial Black, sans-serif',duration:3400}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:manipulation;background:none;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Blow sand over the ridge'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const terrain=api.el('canvas'),s=terrain.getContext('2d')
  const mark=api.el('canvas'),m=mark.getContext('2d',{willReadFrequently:true})
  const font='800 245px '+p.font,text=String(p.text).trim().replace(/\s+/gu,' ')
  const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
  let w=0,h=0,base=0,L=1,direction=1,time=0,grains=[]
  function ridge(x){
    return base+L*(.099+.039*Math.sin(10*x/w)-.049*Math.sin(5.4*x/w+.82))
  }
  function prepare(){
    if(!w||!h)return
    m.clearRect(0,0,w,h)
    m.font=font
    const met=m.measureText(text),up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const scale=Math.min(.864*w/Math.max(1,met.width),.505*h/Math.max(1,up+low))
    L=Math.max(1,(up+low)*scale)
    base=h*.443+L*.5
    m.save()
    m.translate(w*.5,base-low*scale)
    m.scale(scale,scale);m.textAlign='center'
    m.fillStyle=p.ink;m.fillText(text,0,0)
    m.restore()
    s.fillStyle=p.paper
    s.fillRect(0,0,w,h)
    // Project the shadow of each horizontal cross-section into the sand.
    s.save()
    s.translate(0,base)
    s.transform(1,0,-.87,-.33,0,0)
    s.translate(0,-base)
    s.globalAlpha=.38;s.drawImage(mark,0,0)
    s.restore()
    for(let i=0;i<34;i++){
      const v=i/33,z=.55*h*v**1.5
      s.beginPath()
      for(let j=0;j<=232;j++){
        const x=w*j/232,drift=.024*h*Math.sin(v*18+j*.025)*v
        s.lineTo(x,ridge(x)+z+drift)
      }
      s.lineTo(w,h);s.lineTo(0,h);s.closePath()
      s.fillStyle=i%2?p.paper:p.accent
      s.globalAlpha=i?.39:.85
      s.fill()
      s.globalAlpha=.72
      s.strokeStyle=i%2?p.paper:p.accent
      s.lineWidth=Math.max(.6,h*(.0007+.003*v));s.stroke()
    }
    s.globalAlpha=1
    // Store only occupied grains. Their displacement conserves the original mass.
    grains=[]
    const field=m.getImageData(0,0,w,h).data
    let seed=298465
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const gap=Math.max(1,Math.ceil(w/412))
    for(let y=0;y<h;y+=gap)for(let x=0;x<w;x+=gap){
      if(field[4*(y*w+x)+3]<115)continue
      const v=unit((base-y)/L)
      grains.push({x,y,v,delay:rnd()*.095,fly:.07+.17*rnd(),width:gap+.3,
        run:(.1+.12*Math.sin(y*.18)+.2*rnd())*v,shade:rnd()})
    }
    grains.sort((a,b)=>a.shade-b.shade)
    render()
  }
  function render(){
    if(!w||!h)return
    c.drawImage(terrain,0,0)
    if(time<=0||time>=1){c.drawImage(mark,0,0);return}
    const dust=ease(unit(Math.min(time,1-time)*14))
    c.globalAlpha=1-.93*dust;c.drawImage(mark,0,0)
    c.globalAlpha=dust
    let dark=true
    c.fillStyle=p.ink
    for(const g of grains){
      if(dark&&g.shade>.86){dark=false;c.fillStyle=p.accent}
      const u=direction>0?g.x/w:1-g.x/w
      const delay=.29*u+g.delay
      const t=unit((time-delay)/.605)
      const flight=ease(unit(t*2.35))-ease(unit((t-.54)*2.18))
      const x=g.x+direction*flight*w*(g.run+.057)
      const down=ridge(x)-g.v*L*.185
      const arc=Math.sin(t*Math.PI*2)*flight*L*g.fly
      const y=g.y+(down-g.y)*flight-arc
      const streak=g.width*(1+3.45*Math.abs(arc)/L)
      c.fillRect(x,y,streak,g.width)
    }
    c.globalAlpha=1
  }
  function seek(t){time=t;direction=1;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const b=button.getBoundingClientRect()
    direction=e.clientX-b.left>b.width*.5?-1:1
    api.tween(p.duration,t=>{time=t;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1340/Math.max(x,y))
    canvas.width=terrain.width=mark.width=w=Math.max(1,Math.round(k*x))
    canvas.height=terrain.height=mark.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
