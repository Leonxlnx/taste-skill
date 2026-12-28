export const meta={
  id:'dawn-acrostic',title:'Dawn acrostic',kind:'text',
  use:'Draw the title of a poem from the first letter of each line.',
  interaction:'Click the verse or press Space to gather the initials. Activate again to return them.',
  tags:['poetry','initials','title'],ratio:1.55,
  defaults:{text:'Dogs barked out of sight.\nA loose shutter knocked.\nWater ran in the sink.\nNobody spoke.',paper:'#ffd0dc',ink:'#48152a',accent:'#ba0b43',font:'"Archivo", Arial, sans-serif',duration:1850}
}
export function mount(root,p,api){
  api.css('.stanza{position:absolute;inset:0;width:100%;height:100%;outline-offset:-6px;background:none;border:0;text-align:left;padding:0;cursor:pointer;user-select:none;overflow:hidden}.stanza span{position:absolute;white-space:pre;top:0;left:0;line-height:1;font-size:100px;transform-origin:0 0}.stanza .cap{color:var(--accent);font-weight:900;letter-spacing:-.043em}.stanza .copy{font-weight:500;letter-spacing:-.052em}.stanza .ghost{font-weight:900;color:var(--ink)}')
  const txt=String(p.text||' ').trim()
  const wrap=api.el('button',{class:'stanza',type:'button','aria-label':txt,'aria-description':meta.interaction},root)
  const letters=[], segment=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null
  const lines=txt.split(/\r?\n/).flatMap(line=>line.trim().match(/.{1,36}(?:\s+|$)|\S+/gu)||[''])
  const make=(style,text)=>api.el('span',{class:style,'aria-hidden':true},wrap,text)
  for(const line of lines){
    const first=segment?[...segment.segment(line)][0]?.segment||'':Array.from(line)[0]||''
    const copy=make('copy',line.slice(first.length).trimEnd())
    const ghost=make('ghost',first)
    const cap=make('cap',first)
    letters.push({copy,ghost,cap})
  }
  let W,H,t=0,base,lead,head,small,start,stop,capWidth,titleWidth,stackWidth
  const n=letters.length
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function layout(){
    if(!W||!H)return
    let widest=0
    titleWidth=capWidth=0
    for(const a of letters){
      a.width=a.cap.offsetWidth/100
      a.shift=titleWidth
      titleWidth+=a.width
      capWidth=Math.max(a.width,capWidth)
      widest=Math.max(widest,a.copy.offsetWidth/100)
    }
    base=Math.min(W*.88/Math.max(1,widest+1.6*capWidth+.15),H*.8/(1.45*n))
    lead=Math.min(H*.82/n,base*1.72)
    stackWidth=base*(widest+1.6*capWidth+.15)
    start=(W-stackWidth)/2
    head=Math.min((W*.86)/Math.max(titleWidth,1),H*.47)
    small=Math.min(base,H*.395/n)
    stop=(H-head-small*1.18*n)/2
    seek(t)
  }
  function seek(v){
    t=v
    wrap.setAttribute('aria-pressed',t>.5)
    if(!base)return
    const y0=(H-(n-1)*lead)/2
    const initial=base*1.55, bridge=Math.min(initial,head)
    let lowest=0
    // Open the column into a diagonal before closing the rows. At the turn,
    // each initial already owns its final horizontal space.
    for(const [i,a] of letters.entries()){
      const rank=i/Math.max(1,n-1)
      const spread=ease((t-.09-.1*(1-rank))/.31)
      const lift=ease((t-.50-.095*rank)/.275)
      const scale=initial+(bridge-initial)*spread+(head-bridge)*lift
      const x0=start+initial*(capWidth-a.width)
      const slot=(W-titleWidth*head)/2+head*a.shift
      const x=x0+(slot+(head-scale)*a.width/2-x0)*spread
      const y=y0+lead*i+(stop+head*.46-y0-lead*i)*lift
      lowest=Math.max(lowest,y+scale*.5)
      a.cap.style.transform='translate('+x+'px,'+(y-scale*.5)+'px) scale('+scale/100+')'
      const leave=ease((t-.1*(1-rank))/.125)
      if(t<.4){
        const origin=x+scale*a.width+base*(.12+.18*leave)
        a.copy.style.transform='translate('+origin+'px,'+(y-base/2)+'px) scale('+base/100+')'
        a.copy.style.opacity=1-leave
        a.ghost.style.opacity=0
      }
    }
    if(t<.4)return
    // Rebuild the verse from the bottom as the last initial clears its lines.
    const origin=.068*W+small*capWidth
    for(const [i,a] of letters.entries()){
      const row=stop+head+small*(.13+1.18*i)
      const clear=ease((row-lowest)/(.12*small+.035*head))
      const enter=Math.min(clear,ease((t-.6-.19*(n-1-i)/Math.max(1,n-1))/.21))
      const y=row+small*.32*(1-enter)
      const line='px,'+y+'px) scale('+small/100+')'
      a.copy.style.transform='translate('+origin+line
      a.ghost.style.transform='translate('+(origin-a.width*small)+line
      a.copy.style.opacity=a.ghost.style.opacity=enter
    }
  }
  function toggle(){
    const a=t, b=t>.5?0:1
    api.tween(p.duration*Math.max(.2,Math.abs(b-a)),k=>seek(a+(b-a)*k))
  }
  api.on(wrap,'click',toggle)
  api.resize((w,h)=>{W=w;H=h;layout()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)layout()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
