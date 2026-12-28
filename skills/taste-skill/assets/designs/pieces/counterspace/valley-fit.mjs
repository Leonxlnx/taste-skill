export const meta={
  id:'valley-fit',title:'Valley fit',kind:'text',
  tags:['kerning','shape','optical spacing','grotesk'],
  use:'Turn the actual gaps between sharply cut capitals into a second, moving alphabet.',
  interaction:'Tap or press Enter to pass the space down the line. Arrow keys move one gap.',
  ratio:2,defaults:{text:'AVANT',font:'Manrope, Arial, sans-serif',paper:'#232070',ink:'#f6f2ec',accent:'#c1fa47',duration:2450}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim().replace(/\s+/gu,' ')||meta.defaults.text
  const parts=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(copy),s=>s.segment):Array.from(copy)
  const letters=[],chunk=Math.ceil(parts.length/40)
  for(let i=0;i<parts.length;i+=chunk)letters.push(parts.slice(i,i+chunk).join(''))
  api.css('button{display:block;width:100%;height:100%;padding:0;background:none;border:0;cursor:pointer}canvas{display:block;width:100%;height:100%}button:focus-visible{outline-offset:-5px}')
  const button=api.el('button',{type:'button','aria-label':copy+' — shift the kerning'},root)
  const stage=api.el('canvas',{'aria-hidden':'true'},button),ctx=stage.getContext('2d')
  const proof=api.el('canvas'),s=proof.getContext('2d',{willReadFrequently:true})
  const font='800 216px '+p.font
  let w=0,h=0,cap=0,baseline,rows=[],joins=[],clock=0
  function measure(){
    if(api.signal.aborted)return
    s.font=font
    const m=s.measureText(copy)
    baseline=Math.ceil(m.actualBoundingBoxAscent)+1
    cap=Math.max(2,Math.ceil(baseline+m.actualBoundingBoxDescent)+1)
    rows=letters.map(text=>{
      const stats=s.measureText(text),offset=2+Math.ceil(stats.actualBoundingBoxLeft)
      const width=Math.min(4096,Math.max(4,Math.ceil(offset+stats.actualBoundingBoxRight)+2))
      proof.width=width;proof.height=cap
      s.font=font;s.fillText(text,offset,baseline)
      const field=s.getImageData(0,0,width,cap).data
      const left=[],right=[]
      for(let y=0;y<cap;y++){
        let lo=width,hi=-1
        for(let x=0;x<width;x++)if(field[(x+y*width)*4+3]>100){lo=Math.min(lo,x);hi=x}
        left.push(lo<width?lo-offset:null);right.push(hi>=0?hi+1-offset:null)
      }
      return {text,left,right,advance:stats.width,lo:-stats.actualBoundingBoxLeft,hi:stats.actualBoundingBoxRight}
    })
    // Find the tightest collision-free setting of each pair, including a small vertical tolerance.
    joins=rows.slice(1).map((b,j)=>{
      const a=rows[j]
      let dx=-Infinity
      for(let y=0;y<cap;y++){
        if(a.right[y]===null)continue
        for(let yy=Math.max(0,y-3);yy<=Math.min(cap-1,y+3);yy++){
          if(b.left[yy]!==null)dx=Math.max(dx,a.right[y]-b.left[yy])
        }
      }
      return Number.isFinite(dx)?dx+cap*.034:a.advance
    })
    seek(clock)
  }
  function seek(t){
    clock=t
    if(!rows.length||!w||!h)return
    const count=joins.length,phase=count*(.5-.5*Math.cos(Math.PI*t))
    const spin=phase+Math.min(1,count-1)
    const weights=joins.map((_,j)=>{
      const raw=Math.abs(j-spin%count),dist=Math.min(raw,count-raw)
      return Math.exp(-dist*dist*4.1)
    })
    const share=weights.reduce((a,b)=>a+b,0)||1
    const space=cap*(.44+Math.min(4,count)*.034)*(count===1?.75-.25*Math.cos(2*Math.PI*t):1)
    rows[0].x=0
    for(let i=0;i<count;i++)rows[i+1].x=rows[i].x+joins[i]+(.035*cap+space*weights[i]/share)
    const min=Math.min(...rows.map(g=>g.x+g.lo)),max=Math.max(...rows.map(g=>g.x+g.hi))
    const width=Math.max(1,max-min),sx=Math.min(.91*w/width,.72*h/cap)
    const sy=Math.min(.58*h/cap,sx*1.38)
    ctx.clearRect(0,0,w,h);ctx.save()
    ctx.translate((w-width*sx)/2-min*sx,(h-cap*sy)/2);ctx.scale(sx,sy)
    ctx.fillStyle=p.accent
    // Cast the moving negative shape by tracing both shoulders. No assumed diagonal angle.
    joins.forEach((base,i)=>{
      const a=rows[i],b=rows[i+1],eps=.052*cap
      let strip=[]
      function fill(){
        if(strip.length>1){
          ctx.beginPath()
          for(const [x,,y] of strip)ctx.lineTo(x,y)
          for(let k=strip.length-1;k>=0;k--)ctx.lineTo(strip[k][1],strip[k][2])
          ctx.closePath();ctx.fill()
        }
        strip=[]
      }
      if(b.x-a.x-base<eps*1.55)return
      for(let y=0;y<cap;y++){
        if(a.right[y]===null||b.left[y]===null){fill();continue}
        const lo=a.x+a.right[y]+eps,hi=b.x+b.left[y]-eps
        if(hi>lo)strip.push([lo,hi,y])
        else fill()
      }
      fill()
    })
    ctx.font=font
    if(!count){
      ctx.fillStyle=p.accent
      ctx.fillText(copy,cap*.048*Math.sin(Math.PI*2*t),baseline+cap*.047)
    }
    ctx.fillStyle=p.ink
    for(const g of rows)ctx.fillText(g.text,g.x,baseline)
    ctx.restore()
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',play)
  api.on(button,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();api.stop()
    const n=Math.max(2,joins.length)
    const x=(Math.round(n*(.5-.5*Math.cos(Math.PI*clock)))+(e.key==='ArrowRight'?1:-1)+n)%n
    seek(Math.acos(1-2*x/n)/Math.PI)
  })
  measure()
  api.resize((a,b)=>{
    const d=Math.min(2,2300/Math.max(a,b,1))
    w=stage.width=Math.round(a*d);h=stage.height=Math.round(b*d);seek(clock)
  })
  root.ownerDocument.fonts?.load(font,copy).then(measure,()=>{})
  return {seek,play}
}
