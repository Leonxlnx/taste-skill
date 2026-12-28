export const meta={
  id:'bogenhaus-shortlist',title:'A note to keep',brand:'Bogenhaus',kind:'layout',role:'ending',
  ratio:1.55,parts:['loose-proof'],tags:['portfolio','studio','shortlist','notes','download'],
  use:'Build a personal reference sheet with selected projects, their artwork and a short note. Save it locally as a PNG or as plain text.',
  interaction:'Choose any combination of titles. Lift the proof to write a note and save the result. Return to the titles to change the selection without losing your text.',
  defaults:{
    brandName:'Bogenhaus',paper:'#2738c6',ink:'#fffdf4',accent:'#eaff72',font:'Archivo, Arial, sans-serif',
    images:['@prints/4','@prints/11','@prints/2','@prints/9','@prints/10','@prints/5','@coast/0'],
    works:[
      ['Fonderie','Metal identity'],['Light and substance','Material study'],['Nazaré','Coastal edition'],
      ['Breaks','Music poster'],['Herbaria','Botanical annual'],['Corvus','Listening guide'],
      ['Seaward / Landward','Double-sided photobook']
    ],
    picks:[4,2,0],note:'',duration:4100
  }
}

export function mount(root,p,api){
  const e=api.el,s=api.svg
  const brandName=String(p.brandName??'').trim()||meta.brand
  const works=meta.defaults.works.map((row,i)=>row.map((v,k)=>String(p.works?.[i]?.[k]||v)))
  const chosen=new Set((Array.isArray(p.picks)?p.picks:meta.defaults.picks).filter(i=>Number.isInteger(i)&&works[i]))
  api.css(`
    .pad,.page,.stack,.proof,.index,.pen,.proofs{position:absolute}
    .pad,.page{inset:0;width:100%;height:100%;overflow:hidden;isolation:isolate}
    .page{background:radial-gradient(ellipse at 75% 12%,#ffffff18,transparent 71%),var(--paper);color:var(--ink)}
    .stack{left:54%;width:46%;top:0;height:100%;pointer-events:none;perspective:160cqh}
    .proof{left:46%;top:49%;width:min(30cqw,52cqh);aspect-ratio:4/5;object-fit:cover;display:block;
      background:var(--ink);box-shadow:0 .25cqmin #14113268,.3cqmin .4cqmin .5cqmin #0f103b38,1.3cqmin 2.5cqmin 2.6cqmin #0b134b53}
    .index{left:5%;width:48.2%;top:5.5%;bottom:4.7%;display:grid;grid-template-rows:11% 74% 15%}
    .index p,.findings{margin:0;font:470 clamp(15px,min(2.02cqw,3.53cqh),44px)/1.16 var(--font);letter-spacing:-.03em}
    .index p{align-self:center}
    .proofs{position:relative;display:grid;grid-template-rows:repeat(7,minmax(0,1fr))}
    button{border:0;background:none;cursor:pointer;text-align:left;padding:0;display:flex;align-items:center;min-width:0}
    .pick{gap:1.43cqw;width:100%;font:560 min(4.4cqw,7.85cqh)/1 var(--font);letter-spacing:-.062em}
    .pick span{flex:1;min-width:0;line-height:1.09;white-space:nowrap;letter-spacing:-.058em}
    .pick svg{width:.68em;height:.68em;flex:none;stroke:currentColor;fill:none;stroke-width:2}
    .pick[aria-pressed=true]{color:var(--accent)}
    .pick[aria-pressed=false]{color:color-mix(in srgb,var(--ink) 82%,transparent)}
    .pick[aria-pressed=false]:hover,.pick[aria-pressed=false]:focus-visible{color:var(--ink)}
    .pick:hover span,.pick:focus-visible span{text-decoration:underline;text-decoration-thickness:.048em;text-underline-offset:.09em}
    .page button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    .next,.change,.save,.plain{font:595 clamp(15px,min(2.12cqw,3.46cqh),46px)/1.08 var(--font);letter-spacing:-.04em;
      min-height:44px;width:fit-content;gap:.56em}
    .next{align-self:end;margin-bottom:1.15cqh}
    .next span,.change span,.save span,.plain span{text-decoration:underline;text-decoration-thickness:.065em;text-underline-offset:.19em}
    .page button:disabled{opacity:.5;cursor:default}
    .next svg,.change svg,.save svg{width:1.72em;height:1.08em;fill:none;stroke:currentColor;stroke-width:2.6;transition:transform .28s}
    .next:hover svg{transform:translateX(.15em)}
    .pen{left:6.7%;top:8%;width:41%;bottom:8%;display:flex;align-items:flex-start;flex-direction:column;justify-content:center;gap:3.35cqh}
    .change{margin-bottom:auto;font-size:clamp(14px,min(1.7cqw,2.7cqh),40px)}
    .change:hover svg{transform:translateX(-.15em)}
    .change svg{transform-origin:center}
    .workpage{background:color-mix(in srgb,var(--paper) 89%,black)}
    .output{position:absolute;width:44%;height:85%;right:3.7%;top:7.3%;object-fit:contain;transform:rotate(3deg);
      filter:drop-shadow(.15cqmin .3cqmin .18cqmin #0e0a3438) drop-shadow(1.1cqmin 1.9cqmin 1.4cqmin #100e404f)}
    .pen label{font:570 min(6.7cqw,10cqh)/.93 var(--font);letter-spacing:-.083em}
    .findings{font-size:clamp(15px,min(1.6cqw,2.89cqh),39px);max-width:38ch;text-wrap:pretty;overflow-wrap:anywhere}
    textarea{display:block;width:100%;height:27cqh;padding:1.4cqh 1.1cqw;font:455 clamp(16px,min(1.96cqw,3.06cqh),42px)/1.26 var(--font);
      border:1.5px solid color-mix(in srgb,currentColor 65%,transparent);background:#ffffff09;letter-spacing:-.02em;color:inherit;resize:none;border-radius:0}
    textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
    .downloads{display:flex;align-items:center;gap:3.1cqw;flex-wrap:wrap}
    .save{color:var(--accent)}.save svg{width:1.15em;height:1.15em}
    .save:hover svg{transform:translateY(.11em)}
    .plain{font-size:clamp(15px,min(1.5cqw,2.63cqh),34px)}
    .status{font-size:clamp(13px,min(1.24cqw,2.31cqh),28px);line-height:1.15;min-height:1.15em;max-width:100%;margin-bottom:auto}
    @container(max-aspect-ratio:6/5){
      .proof{width:33cqw}.pick{font-size:4.86cqw}
      .pen{top:6%;bottom:6%;left:5%;width:43%}
      .next,.save{font-size:max(16px,2.8cqw)}
    }
    @container(max-aspect-ratio:9/10){
      .stack{left:0;top:.4%;width:100%;height:36%}
      .proof{left:50%;width:min(53cqw,23.2cqh)}
      .index{top:36%;bottom:2.8%;left:8%;width:84%;grid-template-rows:12% 73% 15%}
      .index p{font-size:max(14px,min(4.2cqw,2.45cqh))}
      .pick{font-size:min(7.7cqw,4.35cqh);gap:3.25cqw}
      .next{font-size:max(16px,min(5.2cqw,3.2cqh));margin-bottom:0}
      .output{top:2.6%;height:40%;width:86%;right:7%}
      .pen{top:45.7%;left:7%;width:86%;bottom:2.5%;gap:1.55cqh;justify-content:flex-start}
      .pen label{font-size:min(10.3cqw,6.1cqh);order:0}
      .findings{font-size:max(14px,min(4.25cqw,2.35cqh));order:1}
      textarea{height:16.5cqh;padding:1.22cqh 2.4cqw;order:2}
      .downloads{order:3;gap:5.3cqw}
      .save{font-size:max(16px,min(5.1cqw,2.84cqh))}
      .change{position:absolute;top:-.6cqh;right:0;font-size:max(14px,min(3.92cqw,2.23cqh))}
      .change svg{display:none}
      .status{order:4;min-height:0;margin:0}
    }
    @container(max-height:500px) and (min-aspect-ratio:9/10){
      .index{top:4%;bottom:1.4%}.pick{font-size:6.9cqh}
      .index p{font-size:max(13px,3.5cqh)}
      .next,.save,.change,.plain{min-height:34px}
      .pen{top:3%;bottom:3%;gap:2.1cqh}
      .pen label{font-size:8.6cqh}
      .status{font-size:12px}
    }
  `)
  const slot=e('div',{class:'pad',role:'group','aria-label':brandName+' project shortlist'},root)
  const front=e('div',{class:'page'})
  const stack=e('div',{class:'stack','aria-hidden':true},front)
  const index=e('div',{class:'index'},front)
  e('p',{},index,'Choose work for your note')
  const rows=e('div',{class:'proofs',role:'group','aria-label':'Projects to include'},index)
  const reverse=e('div',{class:'page workpage'})
  const output=e('canvas',{class:'output',role:'img','aria-label':'Preview of your '+brandName+' reference sheet'},reverse)
  const pen=e('div',{class:'pen'},reverse)
  function action(host,cls,name,path){
    const button=e('button',{class:cls,type:'button'},host)
    const word=e('span',{},button,name)
    if(path){
      const icon=s('svg',{viewBox:cls==='save'?'0 0 32 32':'0 0 44 26','aria-hidden':true},button)
      s('path',{d:path},icon)
      if(cls==='change')button.insertBefore(icon,word)
    }
    return button
  }
  const next=action(index,'next','Make a note','M1 13H41L29 1M41 13L29 25')
  const change=action(pen,'change','Edit picks','M43 13H3L15 1M3 13L15 25')
  e('label',{for:'studio-note'},pen,'Your note')
  const findings=e('div',{class:'findings'},pen)
  const field=e('textarea',{id:'studio-note',maxlength:280,rows:4,'aria-label':'Add a note to your selection'},pen)
  field.value=String(p.note??'')
  const downloads=e('div',{class:'downloads'},pen)
  const save=action(downloads,'save','Save PNG','M16 1V22L7 13M16 22L25 13M2 23V30H30V23')
  const plain=action(downloads,'plain','Save text')
  const status=e('div',{class:'status',role:'status'},pen)
  const link=e('a',{hidden:'',download:'studio-note.png'},root)
  // The cut edge is light. Keep the two faces blue inside the transition slots.
  for(const sheet of [front,reverse]){
    sheet.style.setProperty('--paper',p.paper)
    sheet.style.setProperty('--ink',p.ink)
    sheet.style.setProperty('--accent',p.accent)
    sheet.style.setProperty('--font',p.font)
  }
  const turn=api.transition('loose-proof',slot,front,reverse,{paper:p.ink,ink:'#100c38',accent:p.accent,font:p.font})
  const cards=works.map((_,i)=>{
    const image=e('img',{class:'proof',alt:'',draggable:false,crossorigin:'anonymous'},stack)
    api.on(image,'load',()=>{if(phase>0)render()})
    api.on(image,'error',()=>{
      if(image.hasAttribute('crossorigin')){
        image.removeAttribute('crossorigin')
        image.src=image.getAttribute('src')
      }
    })
    if(p.images?.length)image.src=p.images[i%p.images.length]
    return image
  })
  let phase=0,writing=false,preview=-1,downloadURL='',saveToken=0
  function pose(t){phase=t;turn.seek(t)}
  function show(i=-1,fan=0,animate=true){
    preview=i
    const order=[...chosen].filter(k=>k!==i)
    if(i>=0)order.push(i)
    if(!order.length)order.push(0)
    cards.forEach((image,k)=>{
      const at=order.indexOf(k),rank=at<0?-1:at/(order.length-1||1)
      const delta=order.length>1?rank-.5:0
      const angle=order.length===1?-6:-5+delta*(22+fan*8)
      const x=delta*(28+fan*10),y=-delta*10
      const style=image.style
      style.transition=animate&&!api.reduced?'transform .47s cubic-bezier(.15,.83,.16,1), opacity .26s':'none'
      style.zIndex=String(1+at)
      style.opacity=at<0?'0':!chosen.size&&i<0?'.35':'1'
      style.transform='translate(-50%,-50%) translate('+x+'%,'+y+'%) rotateZ('+angle+'deg) rotateY('+(at<0?-30:-4)+'deg) scale('+(at<0?.69:1)+')'
    })
  }
  const buttons=works.map(([name],i)=>{
    const button=e('button',{class:'pick',type:'button'},rows)
    const glyph=s('path',{},s('svg',{viewBox:'0 0 26 26','aria-hidden':true},button))
    const word=e('span',{},button,name)
    api.on(button,'pointerenter',ev=>{if(ev.pointerType==='mouse')show(i)})
    api.on(button,'focus',()=>{if(button.matches(':focus-visible'))show(i)})
    api.on(button,'click',()=>{
      if(chosen.has(i))chosen.delete(i)
      else chosen.add(i)
      sync();show()
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i,chosen:[...chosen]},bubbles:true,composed:true}))
    })
    api.on(button,'keydown',ev=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(ev.key))return
      ev.preventDefault()
      const n=works.length
      const j=ev.key==='Home'?0:ev.key==='End'?n-1:(i+(ev.key==='ArrowDown'?1:n-1))%n
      buttons[j].button.focus({preventScroll:true})
    })
    return {button,word,glyph}
  })
  function sync(){
    buttons.forEach(({button,glyph},i)=>{
      const selected=chosen.has(i)
      button.setAttribute('aria-pressed',String(selected))
      glyph.setAttribute('d',selected?'M2 13L10 21L24 5':'M2 13H24M13 2V24')
      glyph.setAttribute('stroke-width',selected?3.5:2)
    })
    const count=chosen.size
    findings.textContent=count?count+' project'+(count===1?'':'s')+' on the sheet. Add a thought before saving.':'Write a note or go back to choose a project.'
    status.textContent=''
    saveToken++
    save.disabled=plain.disabled=!count&&!field.value.trim()
  }
  api.on(rows,'pointerleave',()=>{if(preview>=0)show()})
  api.on(rows,'focusout',ev=>{if(!rows.contains(ev.relatedTarget)&&preview>=0)show()})
  function fit(){
    for(const {word} of buttons){
      word.style.fontSize=''
      if(word.clientWidth&&word.scrollWidth>word.clientWidth)word.style.fontSize=97*word.clientWidth/word.scrollWidth+'%'
    }
  }
  // The page shown on the desk is the canvas that gets downloaded.
  const context=output.getContext('2d')
  function render(){
    const ctx=context
    const lines=[]
    ctx.font='455 42px '+p.font
    const paragraphs=field.value.trim()?field.value.trim().split('\n'):[]
    for(const paragraph of paragraphs){
      let line=''
      for(const token of paragraph.split(/(\s+)/)){
        if(ctx.measureText(line+token).width>1050&&line.trim()){
          lines.push(line.trimEnd());line=''
        }
        for(const letter of token){
          if(ctx.measureText(line+letter).width>1050){lines.push(line);line=''}
          line+=letter
        }
      }
      lines.push(line.trimEnd())
    }
    const selected=[...chosen],first=255
    const row=selected.length===1?554:selected.length===2?365:selected.length===3?287:205
    const tile=row-24,art=.8*tile,left=72+art+44
    const bottom=first+selected.length*row
    output.width=1200
    output.height=Math.max(630,bottom+lines.length*56+(lines.length?140:70))
    ctx.fillStyle=p.ink
    ctx.fillRect(0,0,1200,output.height)
    ctx.fillStyle=p.paper
    ctx.font='810 113px '+p.font
    ctx.fillText(brandName,70,158,1055)
    ctx.font='600 35px '+p.font
    ctx.fillText('Project note',74,211,1050)
    selected.forEach((id,j)=>{
      const img=cards[id],y=first+row*j
      if(img.complete&&img.naturalWidth){
        const scale=Math.min(art/img.naturalWidth,tile/img.naturalHeight)
        const w=img.naturalWidth*scale,h=img.naturalHeight*scale
        ctx.drawImage(img,72+(art-w)/2,y+(tile-h)/2,w,h)
      }
      const [name,kind]=works[id]
      ctx.font='625 56px '+p.font
      ctx.fillText(name,left,y+tile*.5,1128-left)
      ctx.font='440 35px '+p.font
      ctx.fillText(kind,left+3,y+tile*.5+51,1125-left)
    })
    ctx.font='455 42px '+p.font
    lines.forEach((line,i)=>ctx.fillText(line,72,bottom+74+56*i,1055))
  }
  function open(on){
    const from=phase
    writing=on
    if(on)render()
    api.tween(Math.min(1050,p.duration*.235),t=>{
      pose(from+(Number(on)-from)*t)
      if(t===1)(on?field:next).focus({preventScroll:true})
    })
  }
  function interrupt(side){
    api.stop()
    writing=Boolean(side)
    if(phase!==side)pose(side)
  }
  for(const type of ['pointerdown','keydown']){
    api.on(front,type,()=>interrupt(0),true)
    api.on(reverse,type,()=>interrupt(1),true)
  }
  api.on(next,'click',()=>open(true))
  api.on(change,'click',()=>open(false))
  api.on(reverse,'keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();open(false)}})
  api.on(field,'input',()=>{sync();render()})
  function download(blob,extension){
    if(downloadURL)URL.revokeObjectURL(downloadURL)
    downloadURL=URL.createObjectURL(blob)
    link.href=downloadURL
    link.download='studio-note.'+extension
    link.click()
    status.textContent=extension==='txt'?'Text file prepared.':'PNG prepared.'
  }
  api.on(plain,'click',()=>{
    const names=[...chosen].map(i=>works[i].join(' — '))
    const page=[brandName,...names,field.value.trim()].filter(Boolean).join('\n\n')
    download(new Blob([page+'\n'],{type:'text/plain;charset=utf-8'}),'txt')
  })
  api.on(save,'click',()=>{
    const token=++saveToken
    const unavailable=()=>{status.textContent='This artwork cannot be exported. Save the text instead.'}
    if([...chosen].some(i=>!cards[i].complete)){status.textContent='The artwork is still loading.';return}
    if([...chosen].some(i=>!cards[i].naturalWidth)){unavailable();return}
    render()
    try{
      output.toBlob(blob=>{
        if(api.signal.aborted||token!==saveToken)return
        if(blob)download(blob,'png')
        else unavailable()
      },'image/png')
    }catch{unavailable()}
  })
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted){fit();render()}})
  function seek(t){
    const fan=Math.sin(Math.PI*Math.min(1,t/.53))
    show(-1,fan,false)
    const q=Math.min(1,Math.max(0,(t-.32)/.43))
    if(q>0&&!writing)render()
    writing=q>0
    pose(q)
  }
  sync();show(-1,0,false);pose(0);render()
  return {seek,play:()=>api.tween(p.duration,seek),destroy(){if(downloadURL)URL.revokeObjectURL(downloadURL)}}
}
