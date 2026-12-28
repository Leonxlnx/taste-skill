export const meta={
  id:'brass-flipdots',title:'Brass flipdots',kind:'text',
  tags:['signage','mechanical','matrix'],
  use:'Set a departure time or a short title in a bank of hinged brass discs.',
  interaction:'Touch the board to launch a circular reversal, or use Enter to reset each column in sequence.',
  ratio:2.08,defaults:{text:'18:42',paper:'#101510',ink:'#f3ce4a',accent:'#2b342b',font:'IBM Plex Mono, Consolas, monospace',duration:1980}
}
export function mount(root,p,api){
  api.css('canvas{display:block;width:100%;height:100%;cursor:pointer;touch-action:manipulation}canvas:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}')
  const board=api.el('canvas',{role:'button',tabindex:0,'aria-label':p.text+'. Reverse the discs.'},root)
  const c=board.getContext('2d')
  const template=document.createElement('canvas'), a=template.getContext('2d',{willReadFrequently:true})
  const word=String(p.text).replace(/\s+/gu,' ').trim()
  const type='700 200px '+p.font
  let w=0,h=0,radius=0,cells=[],moment=0,center=null
  function map(){
    if(!w||!h) return
    a.font=type
    const m=a.measureText(word)
    const asc=m.actualBoundingBoxAscent||146,desc=m.actualBoundingBoxDescent||0
    const s=Math.min(.84*w/Math.max(1,m.width),.57*h/(asc+desc))
    const pitch=Math.max(2.4,w/132,h/76,Math.min(w/64,(asc+desc)*s/15))
    const nx=Math.max(1,Math.floor(w/pitch)),ny=Math.max(1,Math.floor(h/pitch))
    const dx=(w-(nx-1)*pitch)/2,dy=(h-(ny-1)*pitch)/2
    radius=pitch*.423
    template.width=nx;template.height=ny
    a.font=type; a.textAlign='center'
    a.translate(nx/2,ny/2);a.scale(s/pitch,s/pitch);a.fillText(word,0,(asc-desc)/2)
    const sample=a.getImageData(0,0,nx,ny).data
    cells=[]
    for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
      const on=sample[(row*nx+col)*4+3]>99
      const delay=(col+.16*row)/(nx+.16*ny)
      cells.push({x:dx+pitch*col,y:dy+pitch*row,on,delay,wobble:.014*Math.sin(row*17+col*13)})
    }
    render(moment,center)
  }
  function render(t,source){
    moment=t;center=source
    c.fillStyle=p.paper;c.fillRect(0,0,w,h)
    const bins=[new Path2D(),new Path2D(),new Path2D()]
    const edge=new Path2D()
    const diagonal=Math.hypot(w,h)
    const v=Math.SQRT1_2*radius
    for(const cell of cells){
      const {x,y,on,delay,wobble}=cell
      const phase=t-.041-wobble-.594*(source?Math.hypot(x-w*source[0],y-h*source[1])/diagonal:delay)
      const phaseAngle=Math.max(0,Math.min(1,phase/.084,(.34-phase)/.084))
      const face=Math.cos(Math.PI*phaseAngle)
      const plane=on===(face>=0)?1:0
      const b=bins[Math.abs(face)<.22?2:plane]
      const r=radius*Math.max(.075,Math.abs(face))
      b.moveTo(x+v,y-v); b.ellipse(x,y,radius,r,-Math.PI/4,0,Math.PI*2)
      if(plane===1&&face>.85){
        edge.moveTo(x-.77*radius,y-.055*radius)
        edge.arc(x,y,radius*.77,Math.PI+.07,Math.PI*1.52)
      }
    }
    const colors=[p.accent,p.ink,'#87836b']
    for(let i=0;i<3;i++){c.fillStyle=colors[i];c.fill(bins[i])}
    c.strokeStyle='#fffced80';c.lineWidth=radius*.11;c.stroke(edge)
  }
  function seek(t){render(t,null)}
  function play(){api.tween(p.duration,seek)}
  api.resize((a,b)=>{
    if(a<=0||b<=0)return
    const d=Math.min(devicePixelRatio||1,2,1460/Math.max(a,b))
    board.width=w=Math.max(1,Math.round(a*d));board.height=h=Math.max(1,Math.round(b*d))
    map()
  })
  document.fonts.load(type,word).then(()=>{if(!api.signal.aborted)map()}).catch(()=>{})
  api.on(board,'click',e=>{
    const b=board.getBoundingClientRect()
    const point=[(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
    api.tween(p.duration,t=>render(t,point))
  })
  api.on(board,'keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();play()}})
  return {seek,play}
}
