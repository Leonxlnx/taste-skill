export const meta={
  id:'subtitle-breath',title:'Subtitle breath',kind:'component',
  tags:['subtitles','copy fitting','film','line breaks'],
  use:'Set a two-line subtitle against a still, with a character count for each line and an option to balance their widths.',
  interaction:'Drag the break along the word marks, tap a gap, or move one word with the arrows. Balance finds the closest visual match. Escape restores the original split.',
  ratio:1.75,defaults:{paper:'#15191d',ink:'#f8f8f6',accent:'#f2cc71',font:'DM Sans, Arial, sans-serif',
    images:['@coast/5'],text:'When the tide came in, the path back to our house disappeared.',breakAfter:5,duration:2800}
}

export function mount(root,p,api){
  api.css(`
    .film{position:absolute;inset:0 0 23%;overflow:hidden;isolation:isolate}
    .film img,.film:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
    .film:after{content:'';background:linear-gradient(transparent 38%,#080b11bf);z-index:-1}
    .letters{position:absolute;inset:0;pointer-events:none;line-height:1.2;font-weight:600;letter-spacing:-.02em;
      text-shadow:0 .06em .15em #000a}
    .word{position:absolute;white-space:pre;left:50%;bottom:7%}
    .controls{position:absolute;inset:77% 5% 0;display:flex;align-items:center;gap:3.1cqw;font-size:min(2.1cqw,3.8cqh)}
    .meter{font-size:1.55em;line-height:1.1;letter-spacing:-.05em;text-align:center;min-width:1.2em;
      font-variant-numeric:tabular-nums}
    .meter small{display:block;font-size:.4em;font-weight:500;letter-spacing:0;opacity:.72}
    .track{flex:1;position:relative;height:min(12cqh,8cqw);touch-action:pan-y;cursor:ew-resize}
    .mark{position:absolute;top:44%;height:12%;border-radius:.06em;opacity:.78;background:currentColor}
    .break{position:absolute;height:82%;width:max(1.5px,.11em);top:9%;transform:translateX(-50%);background:var(--accent)}
    .break:before,.break:after{content:'';position:absolute;left:50%;width:.6em;height:.35em;background:var(--accent);
      transform:translateX(-50%);clip-path:polygon(0 0,100% 0,50% 100%)}
    .break:after{bottom:0;transform:translateX(-50%) rotate(180deg)}
    button{display:flex;gap:.45em;align-items:center;padding:.65em 0 .65em .7em;background:none;border:0;
      cursor:pointer;font-weight:500;letter-spacing:-.02em}
    button svg{width:1.2em;height:1.2em;color:var(--accent)}
    button:hover{color:var(--accent)}
    @container (aspect-ratio < 11/10){
      .film{bottom:29%}
      .controls{inset:71% 6% 1%;display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:55% 45%;
        column-gap:4cqw;row-gap:0;font-size:min(3.9cqw,4.2cqh)}
      button{grid-column:1/-1;justify-self:center;padding:0 .5em;height:100%}
      .track{height:min(11cqh,11cqw)}
    }
  `)
  const film=api.el('div',{class:'film'},root)
  api.el('img',{src:p.images?.[0],alt:'',draggable:false},film)
  const copy=api.el('div',{class:'letters','aria-label':p.text,role:'img'},film)
  const words=String(p.text||'').trim().split(/\s+/)
  const parts=words.map(w=>api.el('span',{class:'word','aria-hidden':true},copy,w))
  const bar=api.el('div',{class:'controls'},root)
  const count=()=>{
    const m=api.el('div',{class:'meter'},bar)
    const n=api.el('span',{},m)
    api.el('small',{},m,'chars')
    return n
  }
  const left=count()
  const n=words.length,max=Math.max(1,n-1)
  const rail=api.el('div',{class:'track',tabindex:0,role:'slider','aria-label':'Break after word',
    'aria-valuemin':1,'aria-valuemax':max},bar)
  const marks=words.map(()=>api.el('span',{class:'mark'},rail))
  const head=api.el('span',{class:'break'},rail)
  const right=count()
  const button=api.el('button',{type:'button','aria-label':'Balance the lines'},bar)
  const icon=api.svg('svg',{viewBox:'0 0 22 22','aria-hidden':true},button)
  api.svg('path',{d:'M1 6H21M4 11H18M1 16H21',stroke:'currentColor','stroke-width':1.8},icon)
  api.el('span',{},button,'Balance')
  const bound=k=>Math.min(max,Math.max(1,Math.round(k)))
  const initial=bound(+p.breakAfter||n/2)
  let split=initial,prefix=[],W=0,H=0,held=null
  const space=.25
  const lines=k=>[words.slice(0,k).join(' '),words.slice(k).join(' ')]
  const at=k=>100*prefix[k]/prefix[n]
  function layout(k){
    const first=prefix[k]-space, second=prefix[n]-prefix[k]-space
    const size=Math.max(1,Math.min(W*.054,H*.086,W*.88/Math.max(.5,first,second)))
    const xy=words.map((_,i)=>i<k?[prefix[i]-first*.5,k===n?0:-1.16]:[prefix[i]-prefix[k]-second*.5,0])
    return {size,xy}
  }
  function draw(a,b,t){
    const lerp=(x,y)=>x+(y-x)*t
    const l=layout(a),r=layout(b)
    copy.style.fontSize=lerp(l.size,r.size)+'px'
    parts.forEach((s,i)=>{
      const [x,y]=l.xy[i].map((v,j)=>lerp(v,r.xy[i][j]))
      s.style.transform='translate('+x+'em,'+y+'em)'
      s.style.opacity=(i<a)!==(i<b)?1-.8*Math.sin(Math.PI*t):1
      marks[i].style.background=i<split?'var(--accent)':'currentColor'
    })
    head.style.left=lerp(at(a),at(b))+'%'
    const text=lines(split)
    left.textContent=Array.from(text[0]).length
    right.textContent=Array.from(text[1]).length
    rail.setAttribute('aria-valuenow',split)
    rail.setAttribute('aria-valuetext',text.join(' / '))
  }
  function measure(){
    if(api.signal.aborted)return
    copy.style.fontSize='100px'
    prefix=[0]
    for(const word of parts)prefix.push(prefix.at(-1)+word.offsetWidth/100+space)
    marks.forEach((m,i)=>{
      m.style.left=at(i)+'%'
      m.style.width='max(1px,calc('+(at(i+1)-at(i))+'% - .27em))'
    })
    draw(split,split,1)
  }
  function choose(k,animate=true,notify=true){
    const from=split
    split=bound(k)
    api.stop()
    if(animate&&from!==split)api.tween(310,t=>draw(from,split,t*t*(3-2*t)))
    else draw(split,split,1)
    if(notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:split-1,lines:lines(split)},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{W=w;H=h;measure()})
  root.ownerDocument.fonts?.ready.then(measure)
  function locate(e){
    const box=rail.getBoundingClientRect()
    const x=(e.clientX-box.left)*100/box.width
    let best=1
    for(let k=2;k<=max;k++)if(Math.abs(at(k)-x)<Math.abs(at(best)-x))best=k
    return best
  }
  api.on(rail,'pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    rail.setPointerCapture(e.pointerId)
    held={id:e.pointerId,split}
    choose(locate(e),false,false)
  })
  api.on(rail,'pointermove',e=>{if(held?.id===e.pointerId)choose(locate(e),false,false)})
  api.on(rail,'pointerup',e=>{if(held?.id===e.pointerId){choose(locate(e),false);held=null}})
  api.on(rail,'pointercancel',e=>{if(held?.id===e.pointerId){choose(held.split,false,false);held=null}})
  api.on(rail,'keydown',e=>{
    const v={Home:1,End:max,ArrowLeft:split-1,ArrowRight:split+1,ArrowDown:split-1,ArrowUp:split+1,Escape:initial}[e.key]
    if(v!=null){e.preventDefault();choose(v)}
  })
  api.on(button,'click',()=>{
    let best=1
    for(let k=2;k<=max;k++)if(Math.abs(at(k)-50)<Math.abs(at(best)-50))best=k
    choose(best)
  })
  function seek(t){
    const stops=[initial,bound(n*.32),bound(n*.68),bound(n*.47)]
    const i=Math.min(2,Math.floor(t*3)),u=Math.min(1,Math.max(0,(t*3-i-.1)*1.5))
    split=stops[i+(u>=.5?1:0)]
    draw(stops[i],stops[i+1],u*u*(3-2*u))
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
