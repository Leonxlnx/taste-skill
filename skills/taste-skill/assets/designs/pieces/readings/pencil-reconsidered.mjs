export const meta={
  id:'pencil-reconsidered',title:'Pencil reconsidered',kind:'text',ratio:1.43,
  use:'Stage a second draft with handwritten proof marks. The last word of each line takes its own correction.',
  interaction:'Click a line or Tab to it and press Space to accept or undo the revision.',
  tags:['proof','rewrite','lines'],
  defaults:{text:'I left at nine.\nI took the bus.\nI went home.',corrections:['midnight','train','north'],paper:'#ebe9f7',ink:'#282035',accent:'#c62132',font:'"DM Sans", Arial, sans-serif',duration:3100}
}
export function mount(root,p,api){
  api.css('.pencil{position:absolute;inset:0}.proof{position:absolute;left:0;width:100%;margin:0;padding:0;border:none;outline-offset:-4px;background:none;text-align:left;cursor:pointer;white-space:pre;line-height:1}.proof span,.proof svg{position:absolute;top:50%;pointer-events:none}.proof span{font-size:100px;letter-spacing:-.062em;font-weight:600;transform-origin:0 50%}.proof svg{overflow:visible}.proof .penned{font-family:"Instrument Serif",Georgia,serif;letter-spacing:-.012em;font-weight:400;color:var(--accent);transform-origin:50% 50%}')
  const sheet=api.el('div',{class:'pencil',role:'group','aria-label':'Revisions','aria-description':meta.interaction},root)
  // A logical line owns one correction, even when it runs over several printed lines.
  const source=String(p.text||' ').split(/\r?\n/)
  const entries=[]
  let count=0,W,H,em,track,origin
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  source.forEach((text,index)=>{
    const line=text.trim()
    if(!line){count++;return}
    const fragments=(line.match(/.{1,28}(?:\s+|$)|\S+/gu)||[line]).map(s=>s.trimEnd())
    const end=fragments.pop()
    const parts=end.match(/^(.*?)(\S+?)([.,!?…]*)$/u)||['','',end,'']
    const replacement=String(p.corrections?.[index]||'').trim()||parts[2].toLocaleUpperCase()
    const revised=[...fragments,parts[1]+replacement+parts[3]].join(' ')
    const btn=api.el('button',{class:'proof',type:'button','aria-label':line+' Change to '+revised},sheet)
    const word=(v,style='')=>api.el('span',{class:style,'aria-hidden':true},btn,v)
    const prefix=fragments.map(s=>word(s))
    const before=word(parts[1]),out=word(parts[2]),period=word(parts[3]),penned=word(replacement,'penned')
    const svg=api.svg('svg',{viewBox:'0 0 100 50',preserveAspectRatio:'none','aria-hidden':true},btn)
    const strike=api.svg('path',{d:'M-1 32 Q35 22 101 19 Q60 19 9 23',stroke:'var(--accent)','stroke-width':3,'stroke-linecap':'round',fill:'none',pathLength:1,'stroke-dasharray':1},svg)
    const row={btn,prefix,before,out,period,penned,svg,strike,v:0,first:count}
    entries.push(row)
    count+=1+prefix.length
    api.on(btn,'click',()=>{
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
      const a=row.v,b=a>.74?0:1
      api.tween(p.duration*.32,x=>{row.v=a+(b-a)*x;paint(row)})
    })
  })
  function arrange(){
    if(!W||!H||!entries.length)return
    let widest=1
    for(const a of entries){
      for(const line of a.prefix)widest=Math.max(widest,line.offsetWidth/100)
      a.left=a.before.offsetWidth/100
      a.old=a.out.offsetWidth/100
      a.pennedWidth=a.penned.offsetWidth
      a.fresh=a.pennedWidth/100*1.05
      a.end=a.period.offsetWidth/100
      widest=Math.max(widest,a.left+Math.max(a.old,a.fresh)+a.end+.05)
    }
    em=Math.min(.83*W/widest,.87*H/(count*2.08))
    track=em*2.08
    origin=(W-widest*em)/2
    for(const a of entries){
      a.btn.style.top=(H/2+(a.first-count/2)*track)+'px'
      a.btn.style.height=track*(a.prefix.length+1)+'px'
      paint(a)
    }
  }
  function paint(a){
    if(!em)return
    const cut=smooth(a.v/.24),write=smooth((a.v-.14)/.42),replace=smooth((a.v-.7)/.3)
    const baseline=em*(.41-.34*replace)
    const start=origin+a.left*em
    const last=a.prefix.length*track/2
    const set=(node,x,y,scale,rotate=0)=>{
      node.style.left=x+'px'
      node.style.transform='translateY('+(last+y-50)+'px) rotate('+rotate+'deg) scale('+scale/100+')'
    }
    a.btn.setAttribute('aria-pressed',a.v>=.92)
    a.prefix.forEach((line,i)=>set(line,origin,baseline-(a.prefix.length-i)*track,em))
    set(a.before,origin,baseline,em)
    set(a.out,start,baseline+.22*replace*em,em)
    a.out.style.opacity=1-replace
    set(a.period,start+(a.old+(a.fresh-a.old)*replace)*em,baseline,em)
    a.strike.setAttribute('stroke-dashoffset',1-cut)
    Object.assign(a.svg.style,{left:start+'px',width:a.old*em+'px',height:.86*em+'px',marginTop:(last+baseline-.43*em)+'px',opacity:1-replace})
    const tilt=Math.min(5,10/Math.max(1,a.fresh))
    set(a.penned,start+a.fresh*em/2-a.pennedWidth/2,em*(-.52+replace*.52),em*1.05,-tilt*(1-replace))
    a.penned.style.clipPath='inset(-20% '+(100-100*write)+'% -20% -4%)'
    a.penned.style.opacity=Math.min(1,write*8)
  }
  function seek(t){
    entries.forEach((a,i)=>{a.v=Math.max(0,Math.min(1,(t-i/Math.max(1,entries.length-1)*.39)/.61));paint(a)})
  }
  seek(.655)
  api.resize((w,h)=>{W=w;H=h;arrange()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)arrange()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
