export const meta={
  id:'pohutukawa-flush',title:'Pōhutukawa flush',kind:'component',ratio:1.35,
  tags:['pōhutukawa','illustration','stamens','flowering','botany'],
  use:'Open an illustrated spray of pōhutukawa. Each flower loosens at a slightly different point in the gesture.',
  interaction:'Sweep along the branch to spread the filaments. Tap a stage or use the arrow keys to study an intermediate shape.',
  defaults:{font:'Newsreader, Georgia, serif',paper:'#062e32',ink:'#f3efcf',accent:'#ff493e',leaf:'#568677',opening:0.87,labels:['Bud','Flower'],duration:2400}
}
export function mount(root,p,api){
  api.css(`
    .spray{display:block;width:100%;height:100%;touch-action:pan-y;cursor:ew-resize}
    .spray:focus-visible{outline-offset:-4px}
    .phases:before{content:'';position:absolute;inset:-170% -6% -160%;pointer-events:none;background:linear-gradient(transparent,var(--paper) 78%);z-index:-1}
    .phases{position:absolute;isolation:isolate;inset:auto 5% 2.5%;display:grid;align-items:center;grid-template-columns:fit-content(27%) minmax(0,1fr) fit-content(27%);gap:3%}
    button{min-width:0;cursor:pointer;line-height:1.3;font-size:min(4.5cqw,6.6cqh);letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:none;padding:1.3cqh .2em;background:none}
    button:hover{text-decoration:underline;text-underline-offset:.2em}
    .line{height:max(28px,6cqh);position:relative;cursor:ew-resize;touch-action:pan-y}
    .line:before{content:'';position:absolute;top:50%;width:100%;border-top:1px solid;opacity:.65}
    .line i{position:absolute;top:50%;width:2.6cqmin;height:2.6cqmin;background:var(--ink);border-radius:100% 0;transform:translate(-50%,-50%) rotate(-12deg)}
    @container(aspect-ratio < 1/1){button{font-size:6cqw}.phases{bottom:6%}}
  `)
  const canvas=api.el('canvas',{class:'spray',tabindex:0,role:'slider','aria-label':'Pōhutukawa flower opening','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d')
  const row=api.el('div',{class:'phases'},root)
  let line,marker
  for(let i=0;i<2;i++){
    const b=api.el('button',{type:'button'},row,p.labels?.[i]||meta.defaults.labels[i])
    api.on(b,'click',()=>go(i))
    if(i===0){
      line=api.el('div',{class:'line','aria-hidden':true},row)
      marker=api.el('i',{},line)
    }
  }
  const staticArt=api.el('canvas'),s=staticArt.getContext('2d')
  const clamp=x=>Math.max(0,Math.min(1,x))
  const initial=clamp(Number.isFinite(+p.opening)?+p.opening:.88)
  let x=0,y=0,z=1,w=0,h=0,progress=initial,pointer=null
  const leaf=p.leaf, gold='#ffcf77'
  let seed=873
  const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
  function foliage(){
    staticArt.width=w;staticArt.height=h
    s.translate(x,y);s.scale(z,z)
    seed=873
    const draw=(d,color)=>{s.fillStyle=color;s.fill(new Path2D(d))}
    const twig=(d,color,weight)=>{
      s.strokeStyle=color;s.lineWidth=weight;s.lineCap='round';s.stroke(new Path2D(d))
    }
    const blade=(a,b,length,rot,flip,light)=>{
      s.save()
      s.translate(a,b);s.rotate(rot);s.scale(length/260,flip*length/260)
      const path='M8 0C45 -13 100 -70 195 -44Q231 -31 265 2C220 24 177 59 111 42Q37 27 8 0Z'
      const pale=light?p.ink:leaf, dark=light?leaf:p.paper
      twig('M-16 0L42 -2',pale,5)
      draw(path,pale)
      s.globalAlpha=light?.34:.53
      draw('M8 0Q153 -19 265 2C207 36 168 56 105 40Q47 27 8 0Z',dark)
      s.globalAlpha=1
      twig('M0 0Q155 -18 264 2',light?leaf:p.ink,1.8)
      s.clip(new Path2D(path))
      for(let j=0;j<54;j++){
        const d=12+j*4.62, base=-7*Math.sin(d/260*Math.PI)
        s.strokeStyle=j%4===0?p.ink:dark;s.globalAlpha=rand()*.28+.1
        s.lineWidth=j%4===0?1:.7
        s.beginPath();s.moveTo(d,base);s.quadraticCurveTo(d+26,base-22,d+73,base-57);s.stroke()
        s.beginPath();s.moveTo(d,base);s.quadraticCurveTo(d+20,base+22,d+98,base+61);s.stroke()
      }
      s.restore()
    }
    for(const args of [
      [104,651,357,-1.96,1,false],[152,595,335,-1.73,-1,true],[214,524,288,-2.61,1,false],
      [267,494,277,2.88,-1,false],[289,474,282,1.65,1,true],[373,435,340,1.05,1,false],
      [436,417,301,.72,-1,true],[506,417,309,.45,1,false],[514,428,342,.09,-1,false],
      [293,496,300,2.1,1,false],[181,571,281,1.34,-1,false]
    ])blade(...args)
    const limb='M-218 866Q92 706 201 558Q262 467 453 416L565 360Q522 398 451 437Q293 490 230 570Q78 756 -188 889Z'
    draw(limb,'#754533')
    draw('M-100 802Q114 680 207 555Q270 468 453 417Q300 466 220 557Q66 738 -100 802Z','#c77c53')
    twig('M-64 782Q45 756 203 575Q286 474 413 436',p.paper,4)
    for(const [a,b,angle,length] of blooms){
      const start=a<345?[265,500]:a<465?[353,450]:[449,426]
      const d='M'+start.join(' ')+'Q'+(a-8)+' '+(b+60)+' '+a+' '+b
      twig(d,leaf,10);twig(d,p.ink,2)
      s.save();s.translate(a,b);s.rotate(angle)
      draw('M0 19Q-20 1 -21 -16L-9 -12L-7 -26L8 -14L18 -22Q21 5 0 19Z',leaf)
      draw('M0 19Q-20 2 -21 -16L-11 -9L-4 -14Z',p.ink)
      s.restore()
    }
    blade(222,551,245,.47,1,false);blade(299,480,215,.15,-1,true)
    blade(251,522,225,.87,1,false)
  }
  const blooms=[
    [217,395,-.95,133,.48],[258,347,-.59,181,.21],[352,322,-.37,201,.09],
    [451,314,.01,218,.03],[535,325,.42,202,.13],[583,371,1.03,160,.25],
    [380,374,-.51,154,.29],[471,376,.39,158,.16],[303,416,-1.12,126,.38]
  ].map(([a,b,angle,length,delay])=>[a,b,angle,length,delay,
    Array.from({length:72},(_,k)=>({phase:(k+rand())/72*2-1,l:.72+.31*Math.sqrt(rand()),s:rand(),bend:rand()-.5}))])
  function render(t){
    progress=clamp(t)
    marker.style.left=progress*100+'%'
    canvas.setAttribute('aria-valuenow',Math.round(progress*100))
    if(!w||!h)return
    c.resetTransform();c.clearRect(0,0,w,h)
    c.drawImage(staticArt,0,0)
    c.translate(x,y);c.scale(z,z)
    c.lineCap='round'
    for(const [u,v,angle,length,delay,strands] of blooms){
      c.save();c.translate(u,v)
      const a=clamp((progress-delay)*1.8)
      const amount=a*a*(3-2*a)
      c.rotate(angle+.14*(1-amount))
      const scale=length/180
      c.scale(scale,scale)
      c.beginPath();c.ellipse(0,-29,22*(1-.5*amount),32,0,0,Math.PI*2);c.fillStyle=p.ink;c.fill()
      c.beginPath();c.ellipse(5,-26,16,30,.11,0,Math.PI*2);c.fillStyle=leaf;c.fill()
      if(a>0){
        c.save();c.globalAlpha=clamp(a*3)
        for(const [i,{phase,l,s,bend}] of strands.entries()){
          const phi=phase*(.23+amount*.93)+bend*.14
          const len=180*l*(.21+.79*amount)
          const bx=phase*14,ex=Math.sin(phi)*len,ey=-Math.cos(phi)*len-19
          c.beginPath();c.moveTo(bx,-7)
          c.bezierCurveTo(bx*.96,-len*.24,ex*.58+bend*24,-len*.6+ey*.14,ex,ey)
          c.lineWidth=1.6+s*1.1;c.strokeStyle=i%8?p.accent:'#c21d2f';c.stroke()
          c.beginPath();c.ellipse(ex,ey,1.8+s,2.8+s,phi-.5,0,Math.PI*2)
          c.fillStyle=i%3?gold:p.ink;c.fill()
        }
        c.restore()
      }
      for(const side of [-1,1]){
        c.save();c.scale(side,1);c.rotate(amount*.87)
        c.fillStyle=side===1?p.ink:'#acc1a2'
        c.fill(new Path2D('M0 5Q-40 -16 -22 -54Q-12 -69 1 -64Q-6 -30 0 5Z'))
        c.strokeStyle=leaf;c.lineWidth=1.1
        c.stroke(new Path2D('M-7 -3Q-34 -42 -4 -61M-6 -6Q-23 -38 -3 -59'))
        c.restore()
      }
      c.restore()
    }
  }
  function go(index){
    const from=progress
    api.tween(p.duration*.63,t=>render(from+(index-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  for(const handle of [line,canvas]){
    const pick=e=>{
      const r=handle.getBoundingClientRect()
      render(((e.clientX-r.left)/(r.width||1)-(handle===canvas?.09:0))/(handle===canvas?.82:1))
    }
    api.on(handle,'pointerdown',e=>{
      if(e.button||pointer!==null)return
      api.stop();handle.setPointerCapture(pointer=e.pointerId);pick(e)
    })
    api.on(handle,'pointermove',e=>{if(pointer===e.pointerId)pick(e)})
    api.on(handle,'lostpointercapture',()=>{pointer=null})
  }
  api.on(canvas,'keydown',e=>{
    const d=e.shiftKey?.1:.025
    const next={ArrowLeft:progress-d,ArrowRight:progress+d,ArrowUp:progress+d,ArrowDown:progress-d,Home:0,End:1}[e.key]
    if(next==null)return
    e.preventDefault();api.stop();render(next)
  })
  api.resize((width,height)=>{
    const density=Math.min(2,1920/Math.max(1,width,height))
    w=canvas.width=Math.round(width*density);h=canvas.height=Math.round(height*density)
    z=Math.min(w/833,h/663)
    if(w<h)z=Math.min(w/656,h/681)
    x=w*.5-z*400;y=h*.456-z*343
    if(w&&h)foliage()
    render(progress)
  })
  function seek(t){
    if(t<.24)render(initial*(.5+.5*Math.cos(t/.24*Math.PI)))
    else render(.5-.5*Math.cos((t-.24)/.76*Math.PI))
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
