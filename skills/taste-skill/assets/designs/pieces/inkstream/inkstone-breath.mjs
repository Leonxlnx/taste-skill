export const meta={
  id:'inkstone-breath',title:'Inkstone breath',kind:'component',ratio:1.55,
  tags:['ink wash','calligraphy','bristle','circle'],
  use:'Frame an imprint or a short title in the opening of a single, dry-ended brushstroke.',
  interaction:'Press farther to the right for a fuller, wetter stroke. Use arrows to change the ink load.',
  defaults:{paper:'#f4f3ec',ink:'#10161b',accent:'#365368',load:.61,center:.614,duration:2700}
}
export function mount(root,p,api) {
  api.css(`
    .brush{width:100%;height:100%;display:block;touch-action:pan-y;cursor:ew-resize}
    .brush:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'brush',tabindex:0,role:'slider','aria-label':'Ink load','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d',{alpha:false}), paper=api.el('canvas')
  const clip=x=>Math.max(0,Math.min(1,x))
  let seed=3814
  function jitter(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const sin=Math.sin,cos=Math.cos, N=232
  const hairs=Array.from({length:285},(_,i)=>({
    n:(i+jitter())/142.5-1,life:jitter(),pressure:jitter(),break:jitter(),grain:jitter()*6.28,spread:jitter()
  }))
  const fibrous=Array.from({length:22},()=>{
    const a=new Float32Array(N+1)
    for(let i=0;i<=N;i++)a[i]=(jitter()-.5)*.8+(jitter()-.5)*.3
    return a
  })
  let w=1,h=1,ink=clip(+p.load),amount=1
  const spine=new Float32Array(4*(N+1))

  function wash(){
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(paper,0,0)
    const s=Math.min(w,h)
    const center=.5*w+Math.min(w-s,w*.6)*(clip(+p.center)-.5)*2.65
    c.translate(center,h*.503)
    c.scale(s,s)
    const arc=5.45+.26*ink
    const stretch=.795+.205*amount
    for(let i=0;i<=N;i++){
      const u=i/N*stretch, theta=-1.245+u*arc
      const x=cos(theta),y=sin(theta)
      const radius=.372+.013*sin(3*theta+.14)+.006*sin(6*theta+.9)+.004*sin(11*theta-2)+.012*u
      const width=(.077+.037*ink)*(.87+.22*sin(u*7.9+.3)+.21*cos(14*u-.65)-.37*u*u)
      const k=i*4
      spine[k]=x*radius+.024*sin(u*4.8)-.006
      spine[k+1]=y*radius*.981-.011*cos(u*5)
      spine[k+2]=x*width
      spine[k+3]=y*width
    }
    // Successive small runs of pigment overlap in the outer wet edge.
    c.fillStyle=p.accent
    for(let j=0;j<20;j++){
      const n=(j+1)/20
      c.globalAlpha=.031+.025*ink
      c.beginPath()
      for(const side of [1,-1]){
        const last=Math.round(N*(.54+.23*ink+.13*n))
        for(let l=0;l<=last;l++){
          const i=side===1?l:last-l, k=i*4, u=i/N
          const cap=Math.min(1,.3+Math.sqrt(clip(i/6)),Math.sqrt(clip((last-i)/(.35*N))))
          const plume=.077*sin(25*u+side*n*3)+.039*sin(93*u+n)+fibrous[j][i]*(.15+.18*n)
          const b=side*cap*(.74+.39*n+.12*ink+plume)
          c.lineTo(spine[k]+spine[k+2]*b,spine[k+1]+spine[k+3]*b)
        }
      }
      c.closePath();c.fill()
    }
    // Groups of adjacent hairs lift together as the brush runs out of ink.
    c.lineCap='round';c.lineJoin='round'
    for(let j=0;j<hairs.length;j++){
      const q=hairs[j], band=Math.floor(j/14)
      const r=q.n, edge=Math.abs(r), ruffle=fibrous[band]
      const toe=.025*(1-Math.sqrt(1-r*r))+.012*q.spread
      const end=clip(.91+.134*ink+.062*sin(14*r)+.031*sin(57*r)+.071*q.life-.066*edge)
      c.lineWidth=(.00056+(.0015+.00135*ink)*q.pressure)*(1.13-.49*edge)
      c.strokeStyle=(q.life<.16||edge>.93)?p.accent:p.ink
      c.globalAlpha=(.44+.53*q.life)*(1-.32*edge**5)
      c.beginPath()
      let down=false
      for(let i=Math.ceil(toe*N);i<=end*N;i++){
        const k=i*4,t=i/N, u=t*stretch
        const drying=clip((u-.35)*1.69)
        const d=sin(21*u+band*2.7)+.63*sin(53*u+q.grain)
        const dropout=drying*(.69+.38*edge+.23*d)-.47*ink
        if(dropout>q.break){down=false;continue}
        const b=r*(.86+.13*ink)+.044*sin(24*u+4*r)+.033*sin(u*10+band)+
          .055*ruffle[i]+(u**4)*(.16*sin(18*r)-.59+.22*q.spread)
        const jitter=.001*ruffle[(i+j)%N]
        const x=spine[k]+spine[k+2]*b+jitter, y=spine[k+1]+spine[k+3]*b+jitter
        if(down)c.lineTo(x,y)
        else c.moveTo(x,y)
        down=true
      }
      c.stroke()
    }
    c.globalAlpha=1
  }
  function load(n){
    ink=clip(n);canvas.setAttribute('aria-valuenow',Math.round(ink*100));wash()
  }
  api.resize((a,b)=>{
    const d=Math.min(2,Math.sqrt(1550000/Math.max(1,a*b)),2140/Math.max(1,a,b))
    w=paper.width=canvas.width=Math.max(1,Math.round(a*d))
    h=paper.height=canvas.height=Math.max(1,Math.round(b*d))
    const grain=paper.getContext('2d')
    grain.fillStyle=p.paper;grain.fillRect(0,0,w,h)
    const img=grain.getImageData(0,0,w,h)
    seed=59378
    for(let y=0;y<h;y++){
      const fiber=(jitter()-.5)*1.5
      for(let x=0;x<w;x++){
        const v=4*(x+y*w), n=(jitter()-.5)*9+fiber
        img.data[v]+=n;img.data[v+1]+=n;img.data[v+2]+=n
      }
    }
    grain.putImageData(img,0,0)
    load(ink)
  })
  const touch=e=>{
    api.stop();const b=canvas.getBoundingClientRect()
    load((e.clientX-b.left)/Math.max(1,b.width))
  }
  api.on(canvas,'pointerdown',e=>{if(e.button===0){canvas.setPointerCapture(e.pointerId);touch(e)}})
  api.on(canvas,'pointermove',e=>{if(canvas.hasPointerCapture(e.pointerId))touch(e)})
  api.on(canvas,'keydown',e=>{
    const action={ArrowRight:ink+.05,ArrowLeft:ink-.05,ArrowDown:ink-.05,ArrowUp:ink+.05,Home:0,End:1}[e.key]
    if(typeof action==='number'){api.stop();e.preventDefault();load(action)}
  })
  function seek(t){amount=.5+.5*cos(Math.PI*2*t);wash()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
