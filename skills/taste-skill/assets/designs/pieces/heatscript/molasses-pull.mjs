export const meta={
  id:'molasses-pull',title:'Molasses pull',kind:'text',
  tags:['viscosity','drip','gravity','syrup'],
  use:'Let the lower edges of a food wordmark collect and pour into a pool below.',
  interaction:'Touch the nearest stroke to start a pour there, or use Enter to pour from left to right.',
  ratio:1.75,defaults:{text:'Melt',paper:'#f3df45',ink:'#371b17',accent:'#fff6b8',font:'Fraunces, Georgia, serif',duration:2900}
}

export function mount(root,p,api){
  api.css('button{display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation;background:none;border:0;padding:0}button:focus-visible{outline-offset:-6px}canvas{display:block;width:100%;height:100%}')
  const button=api.el('button',{type:'button','aria-label':p.text+' · Pour the syrup'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),c=canvas.getContext('2d')
  const solid=api.el('canvas'),s=solid.getContext('2d',{willReadFrequently:true})
  const font='900 225px '+p.font,text=String(p.text).trim().replace(/\s+/gu,' ')
  const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>t*t*(3-2*t)
  let w=0,h=0,L=1,baseline=0,origin=0,phase=0,nozzles=[]
  function prepare(){
    if(!w||!h)return
    s.clearRect(0,0,w,h)
    s.font=font
    const met=s.measureText(text),up=met.actualBoundingBoxAscent||165,low=met.actualBoundingBoxDescent||0
    const scale=Math.min(.827*w/Math.max(1,met.width),.436*h/Math.max(1,up+low))
    L=(up+low)*scale
    baseline=.422*h+L*.5
    s.save()
    s.translate(w*.5,baseline-low*scale)
    s.scale(scale,scale)
    s.textAlign='center'
    s.lineJoin='round';s.lineWidth=3
    s.strokeStyle=p.ink;s.fillStyle=p.ink
    s.strokeText(text,0,0);s.fillText(text,0,0)
    s.restore()
    // Find contiguous runs near the baseline so every meniscus stays attached.
    nozzles=[]
    const field=s.getImageData(0,0,w,h).data
    const bottom=new Int32Array(w)
    for(let x=0;x<w;x++){
      let row=Math.min(h-1,Math.ceil(baseline+L*.02))
      while(row>baseline-.32*L&&field[4*(row*w+x)+3]<150)row--
      if(row>baseline-.32*L)bottom[x]=row
    }
    let left=-1,seed=1093
    function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    for(let i=0;i<=w;i++){
      if(bottom[i]){if(left<0)left=i;continue}
      if(left<0)continue
      const width=i-left
      if(width>L*.052){
        const count=Math.max(1,Math.floor(width/Math.max(L*.41,w*.087)))
        for(let j=0;j<count;j++){
          const x=left+Math.floor(width*(j+.34+.27*rnd())/count)
          const r=Math.min(width*.125/count,(.027+.029*rnd())*L)
          nozzles.push({x,y:bottom[x]-r*.54,r,len:L*(.05+.19*rnd()),lag:rnd()*.14})
        }
      }
      left=-1
    }
    render()
  }
  function drop(x,y,r,stretch){
    c.fillStyle=p.ink;c.beginPath();c.ellipse(x,y,r,r*stretch,0,0,Math.PI*2);c.fill()
    c.save()
    c.translate(x,y)
    c.scale(1,stretch)
    c.strokeStyle=p.accent;c.lineWidth=r*.134;c.lineCap='round'
    c.beginPath();c.arc(0,0,r*.673,3.54,4.27);c.stroke()
    c.restore()
  }
  function render(){
    if(!w||!h)return
    c.clearRect(0,0,w,h)
    const pool=baseline+Math.min(.235*h,L*.62)
    const wave=Math.sin(phase*Math.PI)**2
    const radius=.28*w*(.63+.37*wave)
    c.fillStyle=p.ink;c.beginPath()
    c.moveTo(w*.5-radius,pool)
    c.bezierCurveTo(w*.5-radius*.78,pool-.036*L,w*.5+radius*.53,pool-.043*L,w*.5+radius,pool)
    c.bezierCurveTo(w*.5+radius*.67,pool+.068*L,w*.5-radius*.59,pool+.082*L,w*.5-radius,pool)
    c.fill()
    c.strokeStyle=p.accent;c.lineWidth=Math.max(.65,L*.006);c.lineCap='round'
    c.beginPath();c.moveTo(w*.5-.69*radius,pool);c.quadraticCurveTo(w*.5-radius*.55,pool-.006*L,w*.5-.36*radius,pool);c.stroke()
    for(const n of nozzles){
      const t=clamp((phase-.235*Math.abs(n.x/w-origin)-n.lag)/.61)
      const length=n.len+L*.116*ease(clamp(t*2.7))-L*.116*ease(clamp((t-.38)*4))
      const neck=1-.93*Math.sin(Math.PI*clamp((t-.1)/.72))**2
      const R=n.r*(1+.38*Math.sin(Math.PI*t)),a=R*neck
      const x=n.x,y=n.y,end=y+length
      c.fillStyle=p.ink
      c.beginPath()
      c.moveTo(x-2.21*R,y)
      c.bezierCurveTo(x-a,y+.4*R,x-a,end-1.6*R,x-a*.76,end)
      c.lineTo(x+a*.76,end)
      c.bezierCurveTo(x+a,end-1.6*R,x+a,y+.4*R,x+2.21*R,y)
      c.closePath();c.fill()
      drop(x,end,R*(.66+.34*neck),1.2)
      if(t>.36&&t<.87){
        const fall=clamp((t-.36)/.435)
        const start=y+n.len+.085*L
        const reach=start+(pool-start)*fall**2
        const width=R*1.04*ease(clamp((t-.36)*13))
        if(fall<1)drop(x,reach,width,1+.63*fall)
        else{
          const squash=clamp((t-.795)/.075)
          c.fillStyle=p.ink;c.beginPath()
          c.ellipse(x,pool,width*(1+squash*3),width*(1-squash)*.7,0,0,Math.PI*2)
          c.fill()
        }
      }
    }
    c.drawImage(solid,0,0)
  }
  function seek(t){origin=0;phase=t;render()}
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    if(!e.detail){play();return}
    const b=button.getBoundingClientRect()
    origin=clamp((e.clientX-b.left)/b.width)
    api.tween(p.duration,t=>{phase=t;render()})
  })
  api.resize((x,y)=>{
    if(!x||!y)return
    const k=Math.min(2,1460/Math.max(x,y))
    canvas.width=solid.width=w=Math.max(1,Math.round(k*x))
    canvas.height=solid.height=h=Math.max(1,Math.round(k*y))
    prepare()
  })
  root.ownerDocument.fonts.load(font,text).then(()=>{if(!api.signal.aborted)prepare()}).catch(()=>{})
  return {seek,play}
}
