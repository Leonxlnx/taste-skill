export const meta={
  id:'through-tenon',title:'Through tenon',kind:'component',
  tags:['joinery','furniture','wood','axonometric'],
  use:'Show how the seat, raked uprights and stretcher fit together on a solid timber stool.',
  interaction:'Turn the stool by dragging sideways. Press to separate the joints or refit them. Arrows turn and Enter assembles.',
  ratio:1.19,defaults:{paper:'#fcfcfa',ink:'#331908',accent:'#ba723d',font:'DM Sans, sans-serif',duration:2140}
}

export function mount(root,p,api){
  api.css(`
    .joinery{width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}
    .joinery:active{cursor:grabbing}.joinery:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'joinery',role:'button',tabindex:'0','aria-label':'Assemble or separate the stool. Arrow keys rotate it.'},root)
  const g=canvas.getContext('2d')
  // Each timber has its own cut through one bundle of grain. Draw the grain once.
  let seed=1058
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function timber(end){
    const map=api.el('canvas'),c=map.getContext('2d')
    map.width=780;map.height=360
    c.fillStyle=p.accent;c.fillRect(0,0,780,360)
    c.save()
    c.translate(end?-75:200,end?110:260);c.scale(end?1.15:4.7,1)
    for(let i=0;i<1420;i++){
      const radius=.5+rand()*(end?780:540)
      const pale=rand()<.4
      c.strokeStyle=pale?'#ffe5bf':p.ink
      c.globalAlpha=.015+rand()*.16
      c.lineWidth=.2+rand()**4*3.2
      c.beginPath()
      for(let j=0;j<=60;j++){
        const a=Math.PI+j*Math.PI*2/60
        const r=radius*(1+.029*Math.sin(a*6+radius*.01)+.015*Math.sin(a*13))
        c.lineTo(r*Math.cos(a)+rand()*.24,r*Math.sin(a)+rand()*.45)
      }
      c.stroke()
    }
    c.restore()
    return map
  }
  const planks=[timber(false),timber(false),timber(true)]
  let W=1,H=1,angle=-.55,apart=.37,start=null
  function draw(a,spread){
    angle=a;apart=spread
    const cs=Math.cos(a),sn=Math.sin(a),pitch=.34+spread*.075
    const c=Math.cos(pitch),s=Math.sin(pitch)
    const size=Math.max(1,Math.min(W/3.37,H/3.66))
    g.clearRect(0,0,W,H)
    g.save()
    g.translate(W*.5,H*.48+size*(.84+.37*spread))
    g.scale(size,size)
    const point=([x,y,z])=>[cs*x-sn*z,s*(sn*x+cs*z)-c*y]
    function shadow(x,y,z,rx,rz,density){
      const [u,v]=point([x,y,z])
      g.save()
      g.transform(cs,s*sn,-sn,cs*s,u,v)
      g.scale(rx,rz)
      const grad=g.createRadialGradient(0,0,.03,0,0,1)
      grad.addColorStop(0,'rgba(40,26,13,'+density+')')
      grad.addColorStop(1,'rgba(40,26,13,0)')
      g.fillStyle=grad;g.fillRect(-1,-1,2,2)
      g.restore()
    }
    const foot=1+spread*.32,neck=.676+spread*.32
    shadow(.14,0,.06,1.92,1.14,.135)
    for(const dir of [-1,1]){
      shadow(foot*dir+.064,0,.04,.47,.86,.27)
      shadow(foot*dir,0,0,.16,.68,.6)
    }
    // Orthographic projection maps a whole board face with one affine transform.
    function face(A,B,D,texture,light,grain=false){
      const [x,y]=point(A),b=point(grain?D:B),d=point(grain?B:D)
      g.save()
      g.transform((b[0]-x)/780,(b[1]-y)/780,(d[0]-x)/360,(d[1]-y)/360,x,y)
      g.drawImage(planks[texture],0,0)
      const wash=g.createLinearGradient(0,16,620,358)
      wash.addColorStop(0,light<0?p.ink:'#ffeed7')
      wash.addColorStop(1,light<0?'#100700':'#ffe6b7')
      g.globalAlpha=Math.max(.02,Math.min(.9,Math.abs(light)))
      g.fillStyle=wash;g.fillRect(0,0,780,360);g.restore()
      g.beginPath();g.moveTo(x,y);g.lineTo(...b)
      g.lineTo(b[0]+d[0]-x,b[1]+d[1]-y);g.lineTo(...d);g.closePath()
      g.lineWidth=.003;g.strokeStyle='rgba(62,23,4,.34)';g.stroke()
      g.beginPath();g.moveTo(x,y);g.lineTo(...b)
      g.strokeStyle='rgba(255,235,203,.43)';g.stroke()
    }
    function block(x,y,z,w,h,d,rake,vertical=false){
      function corner(u,v,t){return [x+u*w*.5+v*rake,y+v*h,z+t*d*.5]}
      const front=cs>0?1:-1,side=sn>0?1:-1
      const taper=sn-rake*s/(c*h)
      if(Math.abs(cs)>.0001){
        face(corner(-1,1,front),corner(1,1,front),corner(-1,0,front),0,-.17-.15*(1-Math.abs(cs)),vertical)
      }
      if(Math.abs(taper)>.001){
        const edge=taper>0?1:-1
        face(corner(edge,1,-1),corner(edge,1,1),corner(edge,0,-1),vertical?1:2,side>0?-.47:-.04,vertical)
      }
      face(corner(-1,1,-1),corner(1,1,-1),corner(-1,1,1),vertical?2:1,vertical?-.12:.19)
    }
    const far=sn>0?-1:1
    const leg=dir=>{
      block(dir*foot,0,0,.183,1.65,.8,dir*(neck-foot),true)
      for(const z of [-.222,.222]){
        block(dir*neck,1.65,z,.088,.137,.158,0,true)
      }
    }
    leg(far)
    block(0,.64,0,1.526,.215,.177,0)
    for(const dir of [-1,1])block(.862*dir,.686,0,.20,.12,.096,0)
    leg(-far)
    const y=1.65+spread*.81
    block(0,y,0,2.38,.216,1.028,0)
    if(spread>.045){
      g.save()
      g.lineWidth=Math.max(.003,.7/size)
      g.globalAlpha=Math.min(.48,spread*.8);g.strokeStyle=p.ink;g.setLineDash([.026,.028])
      for(const dir of [-1,1])for(const z of [-.222,.222]){
        const v=point([dir*neck,1.79,z]),q=point([dir*.676,y,z])
        if(v[1]<=q[1])continue
        g.beginPath();g.moveTo(...v);g.lineTo(...q);g.stroke()
      }
      g.restore()
    }
    g.restore()
  }
  api.resize((w,h)=>{
    W=w;H=h
    const d=Math.min(2,globalThis.devicePixelRatio||1,1700/Math.max(1,w,h))
    canvas.width=Math.max(1,w*d);canvas.height=Math.max(1,h*d)
    g.setTransform(d,0,0,d,0,0)
    draw(angle,apart)
  })
  function move(a,j){
    const x=angle,u=apart
    api.tween(p.duration*.45,t=>{
      const v=t*t*t*(10+t*(-15+6*t))
      draw(x+(a-x)*v,u+(j-u)*v)
    })
  }
  function lift(){move(angle,apart>.56?0:1)}
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();start={id:e.pointerId,x:e.clientX,a:angle};canvas.setPointerCapture(e.pointerId)
  })
  api.on(canvas,'pointermove',e=>{
    if(start?.id===e.pointerId)draw(start.a+(e.clientX-start.x)*5/Math.max(1,W),apart)
  })
  api.on(canvas,'pointerup',e=>{
    if(start?.id!==e.pointerId)return
    if(Math.abs(e.clientX-start.x)<4)lift()
    start=null
  })
  api.on(canvas,'pointercancel',()=>{start=null})
  api.on(canvas,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Enter',' '].includes(e.key))return
    e.preventDefault()
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(angle+(e.key==='ArrowLeft'?-1:1)*.52,apart)
    else if(e.key.startsWith('Arrow'))move(angle,e.key==='ArrowUp'?1:0)
    else lift()
  })
  function seek(t){
    const f=t*t*(3-2*t)
    draw(-.55+f*1.23,.37*(1-f)+.79*Math.sin(f*Math.PI))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
