export const meta={
  id:'borrowed-headword',title:'Borrowed headword',kind:'text',ratio:1.55,
  tags:['pull quote','negative space','selection'],use:'Lift one word out of a sentence and hang it over its empty space.',
  interaction:'Choose any word. Left and right move the gap, and Home or End choose the outer words.',
  defaults:{text:'The moth knows every window in this house by touch.',word:'window',
    paper:'#192a23',ink:'#f6f7e9',accent:'#c9f96f',font:'"Newsreader",Georgia,serif',duration:4300}
}
export function mount(root,p,api){
  api.css('.entry{position:absolute;inset:0;overflow:hidden}.entry button,.display{position:absolute;top:0;left:0;padding:0;white-space:pre;line-height:1;font-size:100px;border:0;background:none;letter-spacing:-.043em;transform-origin:0 0}.entry button{cursor:pointer}.entry button:hover{color:var(--accent)}.entry button:focus-visible{outline:2px solid var(--accent)}.display{color:var(--accent);pointer-events:none}.filament{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}')
  const source=String(p.text||' ').trim()
  const stage=api.el('div',{class:'entry',role:'group','aria-label':source,'aria-description':meta.interaction},root)
  const list=[]
  for(const line of source.split(/\r?\n/)){
    line.trim().split(/\s+/).forEach((word,index)=>{
      const button=api.el('button',{type:'button',tabindex:-1,'aria-label':word||'Pause','aria-pressed':false},stage,word)
      button.style.color=''
      list.push({word,button,break:!index})
    })
  }
  const svg=api.svg('svg',{class:'filament','aria-hidden':true},stage)
  const thread=api.svg('path',{stroke:'var(--accent)',fill:'none','stroke-linecap':'round'},svg)
  const quote=api.el('span',{class:'display','aria-hidden':true},stage)
  const n=list.length
  const initial=Math.max(0,list.findIndex(a=>a.word.toLowerCase()===String(p.word).toLowerCase()))
  let W,H,size,active=-1,bloom=1
  const map=(x,y,em)=>'translate('+x+'px,'+y+'px) scale('+em/100+')'
  function place(){
    if(!W||!H)return
    for(const a of list)a.unit=Math.max(.08,a.button.offsetWidth/100)
    function typeset(em){
      let x=0,row=-1
      for(const a of list){
        if(a.break||x+em*a.unit>W*.865){x=0;row++}
        a.x=W*.068+x
        a.line=row
        x+=em*(a.unit+.21)
      }
      return (row+1)*em*1.11
    }
    let low=.001,high=Math.min(H*.19,W*.865/Math.max(...list.map(a=>a.unit)))
    for(let i=0;i<16;i++){
      const m=(low+high)*.5
      if(typeset(m)>H*.405)high=m
      else low=m
    }
    size=low
    typeset(size)
    for(const a of list){
      a.y=.54*H+a.line*size*1.11
      a.button.style.transform=map(a.x,a.y,size)
    }
    show(active<0?initial:active,bloom)
  }
  function show(index,k){
    if(active!==index){
      if(active>=0){
        const prev=list[active].button
        prev.style.color='';prev.tabIndex=-1;prev.setAttribute('aria-pressed','false')
      }
      active=index
      quote.textContent=list[index].word
      list[index].button.tabIndex=0
      list[index].button.setAttribute('aria-pressed','true')
    }
    bloom=k
    if(!size)return
    const a=list[index],x=a.x,y=a.y,tw=size*a.unit
    const giant=Math.min(W*.87/a.unit,.442*H)
    const settle=k*k*(3-2*k)
    const X=x+(W*.062-x)*settle,Y=y+(H*.274-giant*.46-y)*settle
    const em=size+(giant-size)*settle
    quote.style.transform=map(X,Y,em)
    a.button.style.color='transparent'
    const dir=x+tw*.5>W*.5?-1:1
    const rail=dir===1?.96*W:W*.029
    const tail=dir===1?x+tw:x
    const edge=dir===1?X+em*a.unit:X
    const yy=y+.88*size,ex=edge,ey=Y+em*.45
    thread.setAttribute('stroke-width',Math.max(.7,Math.min(W,H)*.0031))
    thread.setAttribute('d','M'+(dir===1?x:x+tw)+' '+yy+'H'+tail+' C'+rail+' '+yy+' '+rail+' '+(yy+size*.1)+' '+rail+' '+((yy+ey)/2)+' S'+rail+' '+ey+' '+ex+' '+ey)
    thread.setAttribute('opacity',settle)
  }
  function choose(i,focus){
    const from=active,open=bloom
    if(focus)list[i].button.focus({preventScroll:true})
    api.tween(680,v=>v<.35?show(from,open*(1-v/.35)):show(i,(v-.35)/.65))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  list.forEach(({button},i)=>{
    api.on(button,'click',()=>choose(i,false))
    api.on(button,'keydown',e=>{
      const idx=({Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n})[e.key]
      if(typeof idx==='number'){e.preventDefault();choose(idx,true)}
    })
  })
  function seek(t){
    const order=[initial,...list.map((a,i)=>i).filter(i=>i!==initial&&list[i].word.length>=4).slice(0,2),initial]
    const v=t*(order.length-1)
    const i=Math.round(v)
    show(order[i],Math.min(1,(.5-Math.abs(i-v))/.39))
  }
  show(initial,1)
  api.resize((w,h)=>{W=w;H=h;place()})
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)place()})
  return {seek,play(){api.tween(p.duration,seek)}}
}
