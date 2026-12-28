export const meta={
  id:'spoken-measure',title:'Spoken measure',kind:'text',
  tags:['pull quote','punctuation','reflow','editorial'],
  use:'Let the quotation marks set the indents of a two-line title, then close it into a single utterance.',
  interaction:'Tap or press Enter to draw in the quotation marks. Arrow keys move through the reflow.',
  ratio:1.47,defaults:{text:'Say less',font:'Bodoni Moda, Georgia, serif',paper:'#f8d3dd',ink:'#361224',accent:'#bf1739',duration:3700}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  let body=copy.startsWith('“')&&copy.endsWith('”')?copy.slice(1,-1).trim()||copy:copy
  const lines=body.split(/\n+/u)
  let a,b
  if(lines.length>1){a=lines[0];b=lines.slice(1).join(' ')}
  else{
    const words=body.split(/\s+/u)
    if(words.length===1){
      const parts=Intl.Segmenter?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(body),s=>s.segment):Array.from(body)
      a=parts.slice(0,Math.ceil(parts.length/2)).join('')
      b=parts.slice(Math.ceil(parts.length/2)).join('')
    }else{
      const k=Math.round(words.length/2)
      a=words.slice(0,k).join(' ');b=words.slice(k).join(' ')
    }
  }
  api.css('button,svg{display:block;width:100%;height:100%}button{background:none;border:0;padding:0;cursor:pointer}button:focus-visible{outline-offset:-6px}text{font-family:var(--font);font-size:240px;white-space:pre}')
  const control=api.el('button',{type:'button','aria-label':copy+' — reflow the quotation'},root)
  const stage=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},control)
  const pen=api.el('canvas').getContext('2d')
  const runs=['“',a,b,'”'].map((text,i)=>{
    const mark=i===0||i===3,weight=mark?900:575
    const node=api.svg('text',{fill:mark?p.accent:p.ink,'font-weight':weight},stage,text)
    return {text,node,face:weight+' 240px '+p.font}
  })
  let width=0,height=0,clock=0,ready=false
  function measure(){
    if(api.signal.aborted)return
    for(const run of runs){
      pen.font=run.face
      const m=pen.measureText(run.text)
      run.w=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
      run.h=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
      run.up=m.actualBoundingBoxAscent
      run.node.setAttribute('x',m.actualBoundingBoxLeft)
      run.node.setAttribute('y',run.up)
    }
    ready=true;seek(clock)
  }
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(10+x*(6*x-15))}
  function seek(t){
    clock=t
    if(!ready||!width||!height)return
    const q=Math.min(1,Math.min(t,1-t)/.454),[open,first,second,close]=runs
    const band=Math.min(width*.875,height*2.15),stack=Math.min(height*.816,band*1.14)
    const gap=stack*.047,row=(stack-gap)/2
    const pad=Math.min(row*.12,band*.047),air=body.includes(' ')?59:5
    const total=runs.reduce((sum,r)=>sum+r.w,0)+air+24
    const ascent=Math.max(...runs.map(r=>r.up)),descent=Math.max(...runs.map(r=>r.h-r.up))
    const em=Math.min(.91*width/total,.52*height/(ascent+descent))
    const base=(height+(ascent-descent)*em)/2
    const turn=ease(q/.75),align=ease((q-.47)/.53),compress=ease(q/.57)
    let cursor=(width-em*total)/2
    runs.forEach((run,i)=>{
      const high=i<2,mark=i===0||i===3
      const m=high?open:close
      const ratio=m.w/m.h
      const quoted=Math.max(.194*band,Math.min(.361*band,row*ratio))
      const part=band-quoted-pad
      const size=mark?quoted:part
      const left=(width-band)/2+(i===0||i===2?0:band-size)
      const y=(height-stack)/2+(high?0:row+gap)
      const aw=run.w*em,ah=run.h*em
      const pace=mark?ease((q-.05)/.73):turn
      const sw=size+(aw-size)*compress
      const sh=row+(ah-row)*(mark?ease(q/.715):compress)
      // Complete the horizontal exchange before the two baselines meet.
      const cx=left+size/2+(cursor+aw/2-left-size/2)*pace
      const cy=y+row/2+(base-run.up*em+ah/2-y-row/2)*align
      run.node.setAttribute('transform','translate('+(cx-sw/2)+' '+(cy-sh/2)+') scale('+(sw/run.w)+' '+(sh/run.h)+')')
      cursor+=aw+(i===1?air:12)*em
    })
  }
  function play(){api.tween(p.duration,seek)}
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(Math.max(0,Math.min(.5,Math.min(clock,1-clock)+(e.key==='ArrowRight'?.05:-.05))))
  })
  measure()
  api.resize((w,h)=>{width=w;height=h;stage.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h));seek(clock)})
  const fonts=root.ownerDocument.fonts
  if(fonts)Promise.all(runs.map(r=>fonts.load(r.face,r.text||' '))).then(measure,()=>{})
  return {seek,play}
}
