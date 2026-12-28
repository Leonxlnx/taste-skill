export const meta={
  id:'again-in-a-point',title:'Again in a point',kind:'text',
  tags:['punctuation','recursion','serif','zoom'],
  use:'Set a word inside its own full stop, down to the next full stop.',
  interaction:'Tap or press Enter to dive through two scales. Arrow keys move in smaller increments.',
  ratio:2.08,defaults:{text:'Again.',font:'Newsreader, Georgia, serif',paper:'#36162a',ink:'#ffddd8',accent:'#ffd34e',duration:4500}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim().replace(/\s+/gu,' ')||meta.defaults.text
  const ink=copy.length>1&&copy.endsWith('.')?copy.slice(0,-1).trimEnd():copy
  api.css('button,canvas{display:block;width:100%;height:100%}button{padding:0;background:none;border:0;cursor:zoom-in}button:focus-visible{outline-offset:-6px}')
  const button=api.el('button',{type:'button','aria-label':copy+' — zoom through the punctuation'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button),g=canvas.getContext('2d')
  const face='italic 600 250px '+p.font
  let width=0,height=0,clock=0,layout
  function measure(){
    if(!width||!height||api.signal.aborted)return
    g.font=face
    const m=g.measureText(ink),cap=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    const advance=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
    const em=Math.min(.59*height/cap,.9*width/(advance+.615*cap))
    const r=em*cap*.277,full=em*advance+2.18*r
    const x=-full/2,base=em*(m.actualBoundingBoxAscent-cap/2)
    const cx=full/2-r,cy=Math.max(-em*cap/2+r,Math.min(em*cap/2-r,base-r*.84))
    // The following frame fits wholly in the dot, including the corners of a tall host.
    const ratio=Math.min(.32,1.96*r/Math.hypot(width,height))
    layout={x:x+em*m.actualBoundingBoxLeft,base,em,r,cx,cy,ratio}
    seek(clock)
  }
  function seek(t){
    clock=t
    if(!layout)return
    const {x,base,em,r,cx,cy,ratio}=layout
    const half=t<.5?0:1,u=2*t-half
    const z=ratio**(-u*u*(3-2*u))
    // Anchor the zoom to the fixed point of the nested typesetting transform.
    const ox=width/2+(1-z)*cx/(1-ratio),oy=height/2+(1-z)*cy/(1-ratio)
    g.fillStyle=half?p.accent:p.paper;g.fillRect(0,0,width,height)
    let size=z,dx=ox,dy=oy
    for(let i=0;i<6;i++){
      const invert=(half+i)%2===1
      if(size*r<.17)break
      g.save();g.translate(dx,dy);g.scale(size,size)
      if(size*em<28){
        g.save();g.translate(x,base);g.scale(em,em)
        g.fillStyle=invert?p.paper:p.ink;g.font=face;g.fillText(ink,0,0);g.restore()
      }
      g.fillStyle=invert?p.paper:p.accent
      g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.fill()
      g.restore()
      dx+=size*cx;dy+=size*cy;size*=ratio
    }
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(((Math.round(clock*20)+(e.key==='ArrowRight'?1:-1)+20)%20)/20)
  })
  api.resize((w,h)=>{
    const d=Math.min(2,2400/Math.max(1,w,h))
    width=canvas.width=Math.round(w*d);height=canvas.height=Math.round(h*d);measure()
  })
  root.ownerDocument.fonts?.load(face,ink).then(measure,()=>{})
  return {seek,play}
}
