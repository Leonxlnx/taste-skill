export const meta={
  id:'all-hours',title:'All hours',kind:'text',
  tags:['nesting','counters','negative space','poster'],
  use:'Tuck the middle of a three-part headline into a letter, then open a whole line for it.',
  interaction:'Tap or press Enter to move between counters. Left and Right step through the readings.',
  ratio:1.52,defaults:{text:'OPEN ALL HOURS',font:'Archivo, Arial Black, sans-serif',paper:'#67192e',ink:'#ffddde',accent:'#e5ff55',duration:3400}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  let parts=copy.split(/\s+/u)
  if(parts.length<3){
    const units=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
    const n=Math.max(1,Math.floor(units.length/3))
    parts=units.length>2?[units.slice(0,n).join(''),units.slice(n,-n).join(''),units.slice(-n).join('')]:[parts[0],parts.at(-1),parts[0]]
  }
  const lines=[parts[0],parts.slice(1,-1).join(' '),parts.at(-1)]
  api.css('button,canvas{display:block;width:100%;height:100%}button{background:none;border:0;padding:0;cursor:pointer}button:focus-visible{outline-offset:-6px}')
  const control=api.el('button',{type:'button','aria-label':copy+' — move the inset word'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},control),g=canvas.getContext('2d')
  const film=api.el('canvas'),s=film.getContext('2d',{willReadFrequently:true})
  const font='900 184px '+p.font
  let width=0,height=0,tick=0,metrics
  // Largest rectangle of paper surrounded on all four sides by ink.
  // Rectangles with a hairline dimension are rejected even if exceptionally long.
  function pocket(line){
    const w=film.width=Math.max(2,Math.min(1400,Math.ceil(line.w)))
    const h=film.height=Math.max(2,Math.ceil(line.h))
    s.scale(w/line.w,h/line.h);s.font=font;s.fillText(line.text,line.left,line.top)
    const a=s.getImageData(0,0,w,h).data
    const bounds=new Uint8Array(w*h),rise=new Uint16Array(w+1)
    function rays(i,step,n){
      let seen=0
      for(let j=0;j<n;j++,i+=step){
        if(a[i*4+3]>64)seen=1
        else bounds[i]+=seen
      }
    }
    for(let i=0;i<w;i++){rays(i,w,h);rays(w*(h-1)+i,-w,h)}
    for(let j=0;j<h;j++){rays(w*j,1,w);rays(w*j+w-1,-1,w)}
    let best=null,score=0
    for(let y=0;y<h;y++){
      const stk=[]
      for(let x=0;x<=w;x++){
        rise[x]=x<w&&bounds[y*w+x]===4?rise[x]+1:0
        while(stk.length&&rise[stk.at(-1)]>rise[x]){
          const high=rise[stk.pop()],lo=(stk.at(-1)??-1)+1
          const wide=x-lo,value=high*wide*Math.min(1,wide/(h*.25),high/(h*.26))
          if(value>score&&high>h*.096&&wide>h*.084){
            score=value;best={x:(lo+wide/2)/w,y:(y+1-high/2)/h,w:wide/w,h:high/h}
          }
        }
        stk.push(x)
      }
    }
    return best
  }
  function measure(){
    if(api.signal.aborted)return
    metrics=lines.map((text,i)=>{
      s.font=font
      const m=s.measureText(text)
      const line={text,left:m.actualBoundingBoxLeft,top:m.actualBoundingBoxAscent,
        w:Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),
        h:Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)}
      if(i!==1)line.slot=pocket(line)
      return line
    })
    seek(tick)
  }
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function seek(t){
    tick=t
    if(!metrics||!width||!height)return
    const [above,inside,below]=metrics,windowed=above.slot&&below.slot
    const u=smooth(t/.42)*(1-smooth((t-.58)/.42)),which=t<.5?above:below
    const span=Math.min(width*.895,height*.51*Math.min(above.w/above.h,below.w/below.h))
    const total=Math.min(height*.825,span*1.95*(above.h/above.w+below.h/below.w))
    const step=total*(windowed?.025+.39*u:.14+.275*u),row=(total-step)/2
    const x=(width-span)/2,top=(height-total)/2
    function word(m,x,y,w,h,paint){
      g.save();g.translate(x,y);g.scale(w/m.w,h/m.h);g.fillStyle=paint;g.font=font
      g.fillText(m.text,m.left,m.top);g.restore()
    }
    g.clearRect(0,0,width,height)
    word(above,x,top,span,row,p.ink)
    word(below,x,top+row+step,span,row,p.ink)
    const slot=windowed?which.slot:{x:.5,y:.5,w:.24,h:.24}
    const travel=smooth((u-.04)/.76)
    const homeX=x+span*slot.x,homeY=windowed?top+row*slot.y+(t<.5?0:row+step):height/2
    const cx=homeX+(width/2-homeX)*travel,cy=homeY+(height/2-homeY)*travel
    const startW=Math.min(span*slot.w*.9,row*slot.h*inside.w/inside.h*.93)
    const endW=Math.min(.91*span,total*.385*inside.w/inside.h)
    const scale=smooth((u-.22)/.78),bw=startW+(endW-startW)*scale
    const bh=Math.min(bw*inside.h/inside.w*1.13,total*(.12+.223*scale))
    // Where the word crosses solid type it becomes an unprinted cut in the ink.
    g.globalCompositeOperation='source-atop'
    word(inside,cx-bw/2,cy-bh/2,bw,bh,p.paper)
    g.globalCompositeOperation='destination-over'
    word(inside,cx-bw/2,cy-bh/2,bw,bh,p.accent)
    g.globalCompositeOperation='source-over'
  }
  function play(){api.tween(p.duration,seek)}
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(Math.max(0,Math.min(1,(Math.round(tick*2)+(e.key==='ArrowRight'?1:-1))/2)))
  })
  measure()
  api.resize((w,h)=>{
    const d=Math.min(2,2400/Math.max(1,w,h))
    width=canvas.width=Math.round(w*d);height=canvas.height=Math.round(h*d);seek(tick)
  })
  root.ownerDocument.fonts?.load(font,copy).then(measure,()=>{})
  return {seek,play}
}
