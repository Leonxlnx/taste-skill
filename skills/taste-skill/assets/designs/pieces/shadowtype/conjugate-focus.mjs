export const meta={
  id:'conjugate-focus',title:'Conjugate focus',kind:'text',
  tags:['rack focus','serif','depth of field','photography'],
  use:'Stage the two halves of a book or film title at different focal distances.',
  interaction:'Press to pull focus between the lines. Up and Down adjust the lens by hand.',
  ratio:1.55,
  defaults:{text:'Far\nNear',paper:'#f4ecec',ink:'#260c19',accent:'#e11745',font:'Bodoni Moda, Georgia, serif',duration:2400}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||'Far\nNear'
  const words=copy.split(/\s+/)
  let split=copy.indexOf('\n')
  if(split<0&&words.length>1){
    const cuts=Array.from(copy.matchAll(/\s+/g),match=>match.index)
    split=cuts.reduce((a,b)=>Math.abs(a-copy.length/2)<Math.abs(b-copy.length/2)?a:b)
  }
  const lines=split<0?[copy,copy]:[copy.slice(0,split),copy.slice(split)].map(s=>s.trim().replace(/\s+/g,' '))
  const font='640 180px '+p.font
  api.css('button{display:block;position:absolute;inset:0;width:100%;height:100%;background:none;border:0;padding:0;cursor:pointer}canvas{display:block;width:100%;height:100%}button:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}')
  const lens=api.el('button',{type:'button','aria-label':copy+' — change the focus distance'},root)
  const screen=api.el('canvas',{'aria-hidden':'true'},lens),c=screen.getContext('2d')
  let w,h,near,far,focal=0
  function negative(text,colour,dx,dy){
    c.font=font
    const box=c.measureText(text)
    const span=Math.max(1,box.actualBoundingBoxLeft+box.actualBoundingBoxRight)
    const high=Math.max(1,box.actualBoundingBoxAscent+box.actualBoundingBoxDescent)
    const k=Math.min(dx/span,dy/high)
    const width=k*span,height=k*high
    const radius=Math.min(.09*height,.034*w)
    const pad=Math.ceil(radius)+4
    const raw=api.el('canvas')
    raw.width=Math.ceil(width)+2*pad
    raw.height=Math.ceil(height)+2*pad
    const g=raw.getContext('2d')
    g.font=font
    g.fillStyle=colour
    g.translate(pad,pad)
    g.scale(k,k)
    g.fillText(text,box.actualBoundingBoxLeft,box.actualBoundingBoxAscent)
    // Integrate the entrance pupil at three focus distances. The six blades
    // give a hexagonal blur kernel, most visible on the tips of the serifs.
    const stops=[raw]
    const pupil=[[0,0]]
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3,b=(i+1)*Math.PI/3
      for(let j=1;j<=3;j++)for(let k=0;k<j;k++){
        pupil.push([((j-k)*Math.cos(a)+k*Math.cos(b))/3,((j-k)*Math.sin(a)+k*Math.sin(b))/3])
      }
    }
    const ratio=Math.min(1,570/raw.width,300/raw.height)
    for(const level of [.333,.667,1]){
      const exposed=api.el('canvas')
      exposed.width=Math.ceil(raw.width*ratio)
      exposed.height=Math.ceil(raw.height*ratio)
      const g=exposed.getContext('2d')
      g.globalCompositeOperation='lighter'
      g.globalAlpha=1/pupil.length
      for(const [x,y] of pupil)g.drawImage(raw,x*level*radius*ratio,y*level*radius*ratio,exposed.width,exposed.height)
      stops.push(exposed)
    }
    const mix=api.el('canvas')
    mix.width=raw.width;mix.height=raw.height
    const m=mix.getContext('2d')
    return {width,height,put(x,y,scale,blur){
      const f=3*blur,i=Math.min(2,Math.floor(f)),t=f-i
      m.clearRect(0,0,mix.width,mix.height)
      m.globalCompositeOperation='lighter'
      m.globalAlpha=1-t
      m.drawImage(stops[i],0,0,mix.width,mix.height)
      m.globalAlpha=t
      m.drawImage(stops[i+1],0,0,mix.width,mix.height)
      c.drawImage(mix,x-mix.width*scale*.5,y-mix.height*scale*.5,mix.width*scale,mix.height*scale)
    }}
  }
  function size(width,height){
    if(!width||!height)return
    const d=Math.min(2,1350/width,1200/height)
    w=screen.width=Math.max(2,Math.round(width*d))
    h=screen.height=Math.max(2,Math.round(height*d))
    far=negative(lines[0],p.accent,.565*w,.345*h)
    near=negative(lines[1],p.ink,.78*w,.46*h)
    focus(focal)
  }
  function focus(f){
    focal=Math.min(1,Math.max(0,f))
    if(!w)return
    c.clearRect(0,0,w,h)
    // Opposing parallax with a small framing change as the lens extends.
    const lower=1.015-.087*focal,upper=.938+.097*focal
    const seam=.5*h+(far.height*upper-near.height*lower)*.5
    const join=.021*Math.min(w,h)
    const back=.5*w+Math.min(.15*w,.38*near.width)*(1-.27*focal)
    const front=.5*w-w*(.048-.071*focal)
    far.put(back,seam-upper*far.height/2+join,upper,1-focal)
    near.put(front,seam+lower*near.height/2-join,lower,focal)
  }
  const ease=t=>t*t*t*(t*(t*6-15)+10)
  function seek(t){focus(ease(t))}
  function play(){api.tween(p.duration,seek)}
  api.on(lens,'click',()=>{
    const start=focal,end=start>.5?0 : 1
    api.tween(p.duration,t=>focus(start+(end-start)*ease(t)))
  })
  api.on(lens,'keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    api.stop();e.preventDefault()
    focus(focal+(e.key==='ArrowUp' ? .09 : -.09))
  })
  api.resize(size)
  const fonts=root.ownerDocument.fonts
  if(fonts&&!fonts.check(font,copy))fonts.load(font,copy).then(()=>{
    if(!api.signal.aborted)size(root.clientWidth,root.clientHeight)
  }).catch(()=>{})
  return {seek,play}
}
