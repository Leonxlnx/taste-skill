export const meta={
  id:'rake-paint',title:'Rake paint',kind:'text',
  tags:['dry brush','paint','signwriting'],
  use:'Give a racing title the streaks and split ends of a loaded signwriter’s brush.',
  interaction:'Press a letter to drag the brush down through it first. Enter repaints the whole line.',
  ratio:1.88,
  defaults:{text:'RUSH',paper:'#f4f4ef',ink:'#1823d7',accent:'#50badf',font:'Anton, Impact, sans-serif',dryness:.72,duration:1630}
}
export function mount(root,p,api){
  const copy=String(p.text||'').trim().normalize('NFC')||meta.defaults.text
  api.css('button,canvas{display:block;width:100%;height:100%}button{border:none;background:none;cursor:pointer;padding:0}button:focus-visible{outline-offset:-4px}')
  const button=api.el('button',{type:'button','aria-label':'Paint '+copy},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},button)
  const ctx=canvas.getContext('2d')
  const font='400 275px '+p.font
  const dry=Math.min(1,Math.max(0,+p.dryness||0))
  const atlas=new Map(),paint=[]
  let zoom=1,state=1,first=0
  // Slice each glyph along the brush axis. Every positive run is one pulled bristle.
  function rake(ch){
    if(atlas.has(ch))return atlas.get(ch)
    const sheet=api.el('canvas'),s=sheet.getContext('2d',{willReadFrequently:true})
    s.font=font
    const m=s.measureText(ch),left=Math.ceil(m.actualBoundingBoxLeft)+3
    const base=Math.ceil(m.actualBoundingBoxAscent)+3
    const w=sheet.width=Math.max(8,Math.ceil(m.actualBoundingBoxRight)+left+6)
    const h=sheet.height=Math.max(8,Math.ceil(m.actualBoundingBoxDescent)+base+6)
    s.font=font;s.fillStyle=p.accent;s.fillText(ch,left,base)
    const pixel=s.getImageData(0,0,w,h).data
    let seed=ch.codePointAt(0)*619+817
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const strokes=[]
    let tufts=0,color=0
    for(let x=0;x<w;x++){
      if(tufts<=0){tufts=3+rand()*12;color=rand()<.11*dry?2:0}
      tufts--
      const tail=Math.pow(rand(),4)*40*dry
      const start=Math.pow(rand(),4)*23*dry
      const bristle=(rand()>.5?1:-1)*dry
      const opacity=rand()<.076*dry?3:rand()<.14*dry?1:color
      let inside=-1
      for(let y=0;y<h;y++){
        const black=pixel[(x+y*w)*4+3]>70
        if(inside<0&&black)inside=y
        if(inside<0||black)continue
        const rise=(inside<18?start:Math.min(start,5))+.5
        const fall=(y>h-24?tail:Math.min(tail,6))+.5
        const bend=bristle*Math.min(3,(y-inside)*.02)
        const a=inside-rise,b=y+fall
        strokes.push({x,y:a,end:b,bend,opacity,width:opacity===3?.46:1.34+.42*rand(),drag:rand()*34+8*Math.sin(x*.17)})
        inside=-1
      }
    }
    const result={sheet,strokes,left,base,w,h,advance:m.width}
    atlas.set(ch,result);return result
  }
  function fit(w,h){
    if(!w||!h)return
    const d=Math.min(2.35,2300/w,1750/h)
    canvas.width=w*d;canvas.height=h*d;paint.length=0
    const rows=[],max=Math.max(410,722*Math.sqrt(w/h))
    for(const text of copy.split(/\r?\n/)){
      let row=[],width=0
      const flush=()=>{rows.push({row,width});row=[];width=0}
      for(const token of text.split(/(\s+)/)){
        const word=Array.from(token,rake)
        if(width&&token.trim()&&width+word.reduce((sum,c)=>sum+c.advance,0)>max)flush()
        for(const letter of word){
          if(width>max*1.17)flush()
          row.push({letter,x:width})
          width+=letter.advance+2
        }
      }
      flush()
    }
    const span=Math.max(...rows.map(r=>r.width),60)
    zoom=Math.min(canvas.width*.94/(span+87),canvas.height*.895/(rows.length*314+28))
    rows.forEach(({row,width},i)=>{
      for(const {letter,x} of row)if(letter.strokes.length){
        paint.push({...letter,x:x-width/2-letter.left,y:(i-(rows.length-1)/2)*314+100-letter.base})
      }
    })
    seek(state)
  }
  function seek(t){
    state=t
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
    ctx.setTransform(zoom,-.062*zoom,-.219*zoom,zoom,canvas.width/2,canvas.height/2)
    paint.forEach(({sheet,strokes,x,y,w,h},i)=>{
      const order=(i+paint.length-first)%paint.length
      const u=Math.max(0,Math.min(1,(t-.54*order/Math.max(1,paint.length-1))/.46))
      const q=1-(1-u)**2.4,head=(h+155)*q-48
      const up=(i%3===1)
      ctx.save()
      ctx.translate(x,y+.9*[0,9,-7,4][i%4])
      ctx.rotate([-.028,.036,-.018,.021][i%4])
      ctx.globalAlpha=.38*(1-q)
      ctx.drawImage(sheet,0,0)
      ctx.globalAlpha=1
      for(let pass=0;pass<4;pass++){
        ctx.fillStyle=pass===2?p.accent:p.ink
        ctx.globalAlpha=pass===1?.71:pass===3?.48:1
        ctx.beginPath()
        for(const s of strokes){
          if(s.opacity!==pass)continue
          const tip=head+s.drag-14*Math.cos(s.x/w*Math.PI)
          const a=up?Math.max(s.y,h-tip):s.y,b=up?s.end:Math.min(s.end,tip)
          if(a>=b)continue
          const bend=s.bend
          ctx.moveTo(s.x,a)
          ctx.lineTo(s.x+s.width,a+1)
          ctx.lineTo(s.x+s.width+bend,b)
          ctx.lineTo(s.x+bend,b-1)
          ctx.closePath()
        }
        ctx.fill()
      }
      if(u>0&&u<.9){
        // Wet bristles splay at the active edge before the paint separates.
        ctx.fillStyle=p.accent;ctx.globalAlpha=.65*Math.sin(Math.PI*u/.9)
        ctx.beginPath()
        for(const s of strokes){
          const tip=head+s.drag-14*Math.cos(s.x/w*Math.PI),v=up?h-tip:tip
          if(s.y>v||s.end<v)continue
          ctx.rect(s.x,v,1.58,(up?-1:1)*(s.drag+5)*.49)
        }
        ctx.fill()
      }
      ctx.restore()
    })
  }
  function play(){api.tween(p.duration,seek)}
  api.on(button,'click',e=>{
    first=0
    if(e.detail){
      const r=button.getBoundingClientRect()
      const x=((e.clientX-r.left)/r.width-.5)*canvas.width/zoom,y=((e.clientY-r.top)/r.height-.5)*canvas.height/zoom
      let best=Infinity
      paint.forEach((g,i)=>{const d=Math.hypot(g.x+g.w/2-x,g.y+g.h/2-y);if(d<best){best=d;first=i}})
    }
    play()
  })
  api.resize(fit)
  root.ownerDocument.fonts?.load(font,copy).then(()=>{if(!api.signal.aborted){atlas.clear();fit(root.clientWidth,root.clientHeight)}}).catch(()=>{})
  return {seek,play}
}
