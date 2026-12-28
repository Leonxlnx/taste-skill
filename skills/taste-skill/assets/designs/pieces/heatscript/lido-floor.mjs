export const meta={
  id:'lido-floor',title:'Lido floor',kind:'text',
  tags:['ceramic','underwater','caustics','ripples'],
  use:'Set a poolside title into a floor of glazed ceramic tiles.',
  interaction:'Tap to drop a stone anywhere in the pool. Enter releases a wave from the middle.',
  ratio:1.75,defaults:{text:'LIDO',paper:'#63dccc',ink:'#103763',accent:'#f2fff8',font:'Unbounded, Arial Black, sans-serif',duration:2450}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:crosshair;touch-action:manipulation;background:none;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Send a wave through the pool'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const floor=api.el('canvas'),g=floor.getContext('2d')
  const light=api.el('canvas'),l=light.getContext('2d')
  const text=String(p.text).trim().replace(/\s+/gu,' '),font='900 215px '+p.font
  let w=0,h=0,ox=.47,oy=.54,phase=0,S=0,extra=0
  function prepare(){
    if(!w||!h)return
    S=Math.min(h,w)
    g.fillStyle=p.paper;g.fillRect(0,0,floor.width,floor.height)
    g.save()
    g.translate(w*.5+extra,h*.5+extra)
    g.rotate(-.091)
    g.transform(1,0,-.153,.903,0,0)
    g.font=font;g.textAlign='center'
    const met=g.measureText(text),up=met.actualBoundingBoxAscent||170,low=met.actualBoundingBoxDescent||0
    const scale=Math.min(w*.784/Math.max(1,met.width),.469*h/Math.max(1,up+low))
    g.save()
    g.scale(scale,scale)
    g.fillStyle=p.ink
    g.fillText(text,0,(up-low)*.5)
    g.restore()
    const tile=Math.max(2,Math.max(w,h)/23)
    let seed=298465
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    for(let i=-19;i<=19;i++)for(let j=-19;j<=19;j++){
      const x=(i+.17)*tile,y=(j+.33)*tile
      g.globalAlpha=rnd()*.068
      g.fillStyle=rnd()>.6?p.ink:p.accent
      g.fillRect(x,y,tile,tile)
      g.lineWidth=tile*.049;g.globalAlpha=.22;g.strokeStyle=p.ink
      g.strokeRect(x,y,tile,tile)
      g.lineWidth=tile*.025;g.globalAlpha=.82;g.strokeStyle=p.accent
      g.strokeRect(x+tile*.023,y+tile*.023,tile,tile)
    }
    g.restore()
    // Trace caustics through intersecting wave trains. A fold focuses more light.
    l.clearRect(0,0,light.width,light.height)
    l.save()
    l.translate(extra,extra)
    l.lineCap='round'
    const freq=Math.max(1,Math.max(w,h)*.123)
    function bend(x,y){
      return [freq*(x+.238*Math.sin(y*1.72+x*.88)+.104*Math.cos(x*3.1-y*2.7)+.043*Math.sin(6*x+y*4)),
              freq*(y+.22*Math.cos(y*1.6-x*1.74)+.116*Math.sin(y*3.14+x*2.6)+.036*Math.sin(x*5.2-y*4.5))]
    }
    for(let side=0;side<2;side++)for(let j=-3;j<16;j++){
      const offset=j*.75
      l.beginPath()
      for(let k=-35;k<=263;k++){
        const d=k/24
        l.lineTo(...(side?bend(offset,d):bend(d,offset)))
      }
      l.strokeStyle=p.accent
      l.lineWidth=.058*freq;l.globalAlpha=.082;l.stroke()
      l.lineWidth=.013*freq;l.globalAlpha=.235;l.stroke()
    }
    l.restore()
    g.drawImage(light,0,0)
    render()
  }
  function render(){
    if(!w||!h)return
    const t=phase,x=ox*w,y=oy*h
    const reach=Math.hypot(w,h)*(1-(1-t)**1.43)
    c.drawImage(floor,-extra,-extra)
    if(t<=0||t>=1)return
    const faded=Math.sin(Math.PI*t)**.54
    const band=.345*S
    // Nested discs sample a continuous radius map so the grout moves with the type.
    for(let i=0;i<64;i++){
      const u=i/63,r=reach-u*band
      if(r<=0)break
      const shift=Math.sin(6*Math.PI*u)*Math.sin(Math.PI*u)**2*.038*S*faded
      const zoom=Math.max(.85,Math.min(1.16,1+shift/r))
      c.save()
      c.translate(x,y)
      c.scale(1,.79)
      c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.clip()
      c.scale(zoom,zoom/.79)
      c.drawImage(floor,-x-extra,-y-extra)
      c.restore()
    }
    for(let i=0;i<3;i++){
      const r=reach-(i+.55)*band/3
      if(r<1)continue
      c.save()
      c.translate(x,y);c.scale(1,.79)
      c.lineCap='round'
      c.beginPath();c.arc(0,0,r,3.54,5.51)
      c.globalAlpha=.65*faded;c.strokeStyle=p.accent;c.lineWidth=Math.max(.7,S*.004)
      c.stroke()
      c.beginPath();c.arc(0,0,r*.991,.25,2.52)
      c.globalAlpha=.17*faded;c.strokeStyle=p.ink;c.lineWidth=S*.007;c.stroke()
      c.restore()
    }
  }
  function seek(t){phase=t;ox=.47;oy=.54;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const b=button.getBoundingClientRect()
    ox=(e.clientX-b.left)/b.width;oy=(e.clientY-b.top)/b.height
    api.tween(p.duration,t=>{phase=t;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1320/Math.max(x,y))
    canvas.width=w=Math.max(1,Math.round(k*x))
    canvas.height=h=Math.max(1,Math.round(k*y))
    extra=Math.ceil(Math.max(w,h)*.125)
    floor.width=light.width=w+2*extra
    floor.height=light.height=h+2*extra
    prepare()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
