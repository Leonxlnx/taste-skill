export const meta={
  id:'now-here',title:'Now here',kind:'text',
  tags:['wordplay','line break','kerning','semantic'],
  use:'Move the last letter of a word across a line break to change how the title reads.',
  interaction:'Tap or press Enter to exchange readings. Arrow keys move the letter through the opening.',
  ratio:1.55,defaults:{text:'NOW HERE',paper:'#bfdbec',ink:'#101932',accent:'#e6411d',font:'Unbounded, Arial Black, sans-serif',duration:2450}
}

export function mount(root,p,api){
  const copy=String(p.text??'').trim()||meta.defaults.text
  const splitter=Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
  const split=s=>splitter?Array.from(splitter.segment(s),g=>g.segment):Array.from(s)
  const parts=copy.split(/\s+/u)
  const leading=split(parts.shift()),rest=split(parts.join(' '))
  if(!rest.length&&leading.length>1)rest.push(...leading.splice(Math.ceil(leading.length*.47)))
  const reversed=leading.length===1&&rest.length>1
  const pivot=reversed?rest.shift():leading.pop()
  const main=leading.join(''),tail=rest.join('')
  api.css('button,svg{display:block;width:100%;height:100%}button{background:none;border:0;padding:0;cursor:pointer}button:focus-visible{outline-offset:-6px}text{font-family:var(--font);font-weight:850;font-size:220px;white-space:pre}')
  const control=api.el('button',{type:'button','aria-label':copy+' — move the line break'},root)
  const stage=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},control)
  const holder=api.svg('g',{},stage)
  const runs=[main,pivot,tail].map((text,i)=>{
    const node=api.svg('text',{fill:i===1?p.accent:p.ink},holder,text)
    return {text,node}
  })
  const g=api.el('canvas').getContext('2d'),font='850 220px '+p.font
  let w=0,h=0,clock=0,ready=false
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  function measure(){
    if(api.signal.aborted)return
    g.font=font
    for(const run of runs){
      const m=g.measureText(run.text)
      run.w=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
      run.h=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
      run.node.setAttribute('x',m.actualBoundingBoxLeft)
      run.node.setAttribute('y',m.actualBoundingBoxAscent)
    }
    ready=true;seek(clock)
  }
  function seek(t){
    clock=t
    if(!ready||!w||!h)return
    const [head,tile,end]=runs
    const u=reversed?1-t:t
    const lift=ease(u/.31),travel=ease((u-.31)/.38),dock=ease((u-.69)/.31)
    const from=Math.min(.52,Math.max(.19,tile.w/(head.w+tile.w)))
    const to=Math.min(.52,Math.max(.16,tile.w/(end.w+tile.w)))
    const width=Math.min(w*.906,h*1.94)
    const height=Math.min(h*.836,width*.96,width*4.8*(head.h+tile.h+end.h)/(head.w+tile.w+end.w))
    const margin=.021,gap=.032
    const ledge=(1-gap)/2-.197*(lift-dock)
    const free=1-2*ledge-gap*2
    holder.setAttribute('transform','translate('+((w-width)/2)+' '+((h-height)/2)+')')
    function place(r,x,y,b,d){
      r.node.setAttribute('transform','translate('+(x*width)+' '+(y*height)+') scale('+(b*width/r.w)+' '+(d*height/r.h)+')')
    }
    if(!main&&!tail){place(tile,0,0,1,1);return}
    const clear=(1-travel)*(from+margin),occupied=travel*(to+margin)
    place(head,0,0,1-clear,ledge)
    place(end,occupied,1-ledge,1-occupied,ledge)
    // The full line opens before the loose letter crosses. Only then can it dock below.
    const extra=.27*Math.sin(Math.PI*travel)**2
    const bw=from+(to-from)*travel+extra
    const middle=.33
    const bh=.484+(middle-.484)*(lift-dock)
    const y=(1-middle)/2*lift+(.516-(1-middle)/2)*dock
    place(tile,(1-bw)*(1-travel),y,bw,Math.min(bh,travel>0&&travel<1?free:1))
  }
  function play(){
    const backwards=clock>=.999
    api.tween(p.duration,t=>seek(backwards?1-t:t))
  }
  api.on(control,'click',play)
  api.on(control,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    api.stop();e.preventDefault()
    seek(Math.min(1,Math.max(0,clock+(e.key==='ArrowRight'?.05:-.05))))
  })
  measure()
  api.resize((a,b)=>{w=a;h=b;stage.setAttribute('viewBox','0 0 '+Math.max(1,w)+' '+Math.max(1,h));seek(clock)})
  root.ownerDocument.fonts?.load(font,copy).then(measure,()=>{})
  return {seek,play}
}
