export const meta={
  id:'reservoir-nib',title:'Reservoir nib',kind:'component',ratio:1.55,
  tags:['cursor','pointer','trail','hover','ink','drawing','fountain pen','illustration'],
  use:'Sign an invitation or draw a flourish with a split brass nib. The pen tilts as it accelerates and the downstroke pools.',
  interaction:'Move to draw. Press, drag or use Shift with the arrows for more ink. Space lifts the pen, Backspace undoes and Home restores the flourish.',
  defaults:{paper:'#faf8f0',ink:'#15296d',accent:'#801928',weight:1,duration:4200}
}

export function mount(root,p,api){
  api.css(`
    .leaf{position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;cursor:none}
    .leaf:focus-visible{outline-offset:-4px}
  `)
  const canvas=api.el('canvas',{class:'leaf',tabindex:0,role:'group','aria-label':meta.interaction},root)
  const c=canvas.getContext('2d'), {max,min,sin,cos,hypot}=Math
  const ink=max(.22,min(+p.weight||1,3))
  let w,h,u,marks=[],active=null,live=false,t=0,lift=false,nib,slant=0,raf
  const clamp=(a,b=0,d=1)=>max(b,min(d,a))
  function fountain(){
    c.save()
    c.translate(nib.x*w,nib.y*h)
    c.rotate(-.8+slant)
    c.scale(u/560,u/560)
    function metal(len,colors){
      const gr=c.createLinearGradient(0,-len,0,len)
      colors.forEach(([at,col])=>gr.addColorStop(at,col))
      return gr
    }
    const brass=metal(17,[[0,'#493317'],[.11,'#aa762f'],[.22,'#fff6b8'],[.35,'#c89549'],[.49,'#ffdea2'],[.58,'#b57931'],[.8,'#6d4119'],[.91,'#ce9e56'],[1,'#795025']])
    const lacquer=metal(26,[[0,'#100f10'],[.14,'#170b10'],[.26,p.accent],[.29,'#ffe9d4'],[.32,p.accent],[.46,p.accent],[.78,'#240914'],[.9,'#0e0710'],[1,p.accent]])
    const grip=metal(21,[[0,'#050302'],[.22,'#201e1c'],[.25,'#b5a992'],[.3,'#434139'],[.5,'#121213'],[.88,'#050508'],[1,'#5d5052']])
    function shape(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
    const body='M0 0 Q28 -5 53 -16 L75 -13 L75 -21 L85 -21 Q100 -15 146 -23 L158 -23 L161 -26 L349 -26 Q392 -25 393 0 Q392 25 349 26 L161 26 L158 23 L146 23 Q100 15 85 21 L75 21 L75 13 L53 16 Q28 5 0 0'
    c.save()
    c.translate(2,7)
    c.shadowBlur=u*.022;c.shadowOffsetY=u*.012;c.shadowColor='#1b1229aa'
    shape(body,'#16132227')
    c.restore()
    shape('M1 -1 Q21 -4 52 -17 L79 -13 L79 13 L52 17 Q21 4 1 1 Z',brass)
    c.lineWidth=.85;c.strokeStyle='#66411b'
    c.stroke(new Path2D('M15 0 Q35 -5 51 -13 L69 -11 M15 0 Q35 5 51 13 L69 11 M55 -8 L67 0 L55 8 L43 0 Z M0 0 L34 0'))
    c.fillStyle='#322217';c.beginPath();c.arc(34,0,2.4,0,Math.PI*2);c.fill()
    shape('M54 -5 L56 -1 L61 0 L56 1 L54 5 L53 1 L48 0 L53 -1 Z','#fcdb94')
    shape('M73 -20 Q111 -16 148 -23 L160 -23 L160 23 L148 23 Q111 16 73 20 Z',grip)
    shape('M159 -26 L349 -26 Q392 -25 393 0 Q392 25 349 26 L159 26 Z',lacquer)
    c.fillStyle=brass
    for(const [x,a,b] of [[74,4,21],[81,1,20],[146,3,23],[151,6,24],[161,2,26],[313,5,26],[321,1.3,26],[329,2.5,26]])c.fillRect(x,-b,a,b*2)
    c.fillStyle='#fff1d7';c.globalAlpha=.46
    c.fillRect(174,-11,118,.85)
    c.restore()
  }
  function mark(pts){
    const L=[],R=[]
    for(let i=0;i<pts.length;i++){
      const a=pts[max(i-2,0)], b=pts[min(i+2,pts.length-1)], q=pts[i]
      const dx=(b.x-a.x)*w,dy=(b.y-a.y)*h, d=hypot(dx,dy)||1
      const pressure=(.11+.89*Math.abs((dx*.43+dy*.9)/d))*(.8+.28*dy/d)
      const r=u*.0095*ink*q.force*(pressure+.08)
      const nx=-dy/d*r,ny=dx/d*r
      L.push([q.x*w+nx,q.y*h+ny]);R.push([q.x*w-nx,q.y*h-ny])
    }
    const path=L.concat(R.reverse())
    c.beginPath();c.moveTo(...path[0])
    for(let i=1;i<path.length;i++){
      const a=path[i-1], b=path[i]
      c.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2)
    }
    c.closePath();c.fill()
    const q=pts.at(-1)
    c.beginPath();c.arc(q.x*w,q.y*h,u*.0022*ink*q.force,0,2*Math.PI);c.fill()
  }
  function render(){
    c.clearRect(0,0,w,h);c.fillStyle=p.ink
    for(const stroke of marks)mark(stroke)
    fountain()
  }
  // Each leg shares its final handle with the next to keep the fine return strokes continuous.
  const gestures=[
    [.082,.73,.01,.42,.52,.039,.398,.333],
    [.398,.333,.30,.604,.17,.82,.238,.529],
    [.238,.529,.34,.20,.437,.935,.626,.354],
    [.626,.354,.794,-.093,.372,.426,.423,.692],
    [.423,.692,.477,.931,.683,.31,.632,.546],
    [.632,.546,.576,.826,.761,.437,.702,.64],
    [.702,.64,.65,.812,.763,.697,.854,.563]
  ]
  function seek(q){
    raf?.();raf=null;t=q;live=false;lift=false;active=null;canvas.style.cursor='none'
    const time=2*Math.PI*q, curve=[]
    for(let i=0;i<gestures.length;i++){
      const a=gestures[i]
      for(let j=0;j<68;j++){
        const s=j/68,v=1-s
        const part=k=>v**3*a[k]+3*v*v*s*a[2+k]+3*v*s*s*a[4+k]+s**3*a[6+k]
        const x=part(0), y=part(1)
        const f=(i+s)/gestures.length
        curve.push({x,y:y+.046*sin(time+f*10),force:1.33*(.67+.33*sin(f*24-time))})
      }
    }
    const end=Math.floor((.69+.29*cos(time+.74))*curve.length)
    const trail=curve.slice(0,end)
    marks=[trail];nib=trail.at(-1);slant=.12*sin(time*2);render()
  }
  function draw(x,y,force){
    api.stop();live=true
    const next={x:clamp(x),y:clamp(y),force}
    const dx=(next.x-nib.x)*w,dy=(next.y-nib.y)*h, d=hypot(dx,dy)
    if(!lift){
      if(!active||d>u*.22){
        active=[next];marks.push(active)
      }else if(d>u*.0015){
        const steps=min(18,Math.ceil(d/(u*.008)))
        for(let i=1;i<=steps;i++){
          const a=i/steps
          active.push({x:nib.x+dx*a/w,y:nib.y+dy*a/h,force:nib.force+(force-nib.force)*a})
        }
      }
      while(marks.length>12)marks.shift()
      if(active.length>1250)active.splice(0,active.length-1250)
      while(marks.length>1&&marks.reduce((s,m)=>s+m.length,0)>2400)marks.shift()
    }
    slant=clamp(slant*.74+dx/(u*.21),-.29,.29);nib=next
    if(api.reduced)render()
    else if(!raf)raf=api.frame(()=>{raf();raf=null;render()})
  }
  function follow(e){
    const b=canvas.getBoundingClientRect()
    draw((e.clientX-b.left)/(b.width||1),(e.clientY-b.top)/(b.height||1),e.buttons?1+.97*(e.pressure||.5):.75)
  }
  api.on(canvas,'pointermove',follow)
  api.on(canvas,'pointerdown',e=>{lift=false;active=null;canvas.style.cursor='none';follow(e)})
  for(const name of ['pointerleave','pointerup','pointercancel'])api.on(canvas,name,()=>{active=null})
  api.on(canvas,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(d){
      if(!active&&!lift){active=[nib];marks.push(active)}
      draw(nib.x+d[0]*.046,nib.y+d[1]*.046,e.shiftKey?1.8:1)
    }else if(['Backspace',' ','Home'].includes(e.key)){
      api.stop();active=null;live=true
      if(e.key==='Home')seek(0)
      else if(e.key==='Backspace'){marks.pop();render()}
      else if(!e.repeat){lift=!lift;canvas.style.cursor=lift?'crosshair':'none'}
    }else return
    e.preventDefault()
  })
  api.resize((W,H)=>{
    w=max(1,W);h=max(1,H);u=min(w,h);const k=min(2,1700/max(w,h))
    canvas.width=max(1,Math.round(k*w));canvas.height=max(1,Math.round(k*h))
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    live?render():seek(t)
  })
  return {seek,play(){api.tween(p.duration,seek)}}
}
