export const meta = {
  id:'half-turn-postcard',title:'A print to keep',brand:'Half Turn',role:'ending',kind:'layout',
  parts:['four-way-broadside'],tags:['exhibition','postcard','keepsake','printable'],
  use:'Choose a print and write a message on the reverse. Save both sides together as a local, printable PNG.',
  interaction:'Pull or tap the print to change it. Select the message to edit it. Save the two panels on one sheet and fold down the centre.',
  ratio:1.55,
  defaults:{
    brandName:'Half Turn',
    paper:'#F5F6F8',ink:'#08090C',accent:'#193ED7',font:'DM Sans, Arial, sans-serif',
    images:Array.from({length:12},(_,i)=>'@prints/'+i),
    workIds:Array.from({length:12},(_,i)=>'print-'+(i+1)),
    titles:['Everyday Concrete','Passage','Nazaré','Oxbow','Fonderie','Corvus','Refraction','Shell Chair','Körper und Raum','Breaks','Herbaria','Light and Substance'],
    formats:Array.from({length:12},(_,i)=>['500 × 625 mm','400 × 500 mm','800 × 1000 mm','600 × 750 mm'][i%4]),
    credits:['Photograph by Joel Filipe','Photograph by chuttersnap','Photograph by Dmytro Barylo','Photograph by Neal Herbert, NPS','','Photograph by Jacob W. Frank, NPS','','Photograph by Andrew Jasso','Photograph by Sergej Majboroda','Photograph by William P. Gottlieb','Photograph by Rodion Kutsaev',''],
    note:'I saw this and thought of you.',duration:1650
  }
}

export function mount(root,p,api){
  api.css(`
    .table{position:absolute;inset:0;background:var(--accent);isolation:isolate;overflow:hidden;
      --card:min(38cqw,51.2cqh);--left:calc(50% - var(--card)*.48);--right:calc(50% + var(--card)*.47);--a:43.1%;--b:44.6%}
    .front{position:absolute;width:calc(var(--card)*1.481);height:calc(var(--card)*1.728);left:var(--left);top:var(--a);transform:translate(-50%,-50%)}
    .back{position:absolute;width:var(--card);aspect-ratio:4/5;left:var(--right);top:var(--b);transform:translate(-50%,-50%) rotate(6.5deg);background:var(--paper);box-shadow:0 .6cqmin 1cqmin #04072e29,0 1.8cqmin 3.2cqmin #04072e24;container-type:inline-size}
    .art{display:block;width:100%;height:100%}
    button{cursor:pointer;border:none;background:none;padding:0;touch-action:manipulation}
    .note,.edit{position:absolute;margin:0;left:8%;top:26%;width:84%;height:43%;color:var(--ink);border:0;padding:0}
    .note{background:var(--paper);font:560 var(--size,8cqw)/1.08 var(--font);letter-spacing:-.045em;resize:none;outline:1.5px solid var(--accent);outline-offset:.25em;overflow:auto;overflow-wrap:anywhere;border-radius:0}
    .edit{cursor:text;color:var(--accent)}
    .edit svg{position:absolute;bottom:0;right:0;width:clamp(22px,7cqw,42px);height:auto;transition:transform .28s ease}
    .actions{position:absolute;left:2%;right:2%;bottom:4.7%;display:flex;flex-direction:column;align-items:center;color:var(--paper);gap:.55cqh}
    .tools{display:flex;justify-content:center;align-items:center;gap:clamp(20px,4.3cqw,86px)}
    .tools button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;letter-spacing:-.046em;font-weight:600;min-height:44px;font-size:clamp(16px,min(2cqw,3.2cqh),40px);line-height:1}
    .tools button[hidden]{display:none}
    .tools svg{width:1.32em;height:1.32em;transition:transform .35s cubic-bezier(.16,.76,.19,1)}
    .hint{font-size:clamp(11px,min(1.2cqw,2.1cqh),21px);line-height:1.2;font-weight:460;letter-spacing:-.02em;text-align:center;text-wrap:balance}
    .tools button:disabled{opacity:.6;cursor:progress}
    @media(hover:hover){
      .edit:hover svg{transform:translate(-12%,-10%) rotate(-12deg)}
      .next:hover svg{transform:rotate(45deg)}
      .save:hover svg{transform:translateY(12%)}
    }
    @container (max-aspect-ratio: 6/5) and (min-aspect-ratio: 4/5){
      .table{--card:min(43.6cqw,46.8cqh);--left:29%;--right:70%;--a:35%;--b:51%}
      .actions{bottom:6%}
      .tools button{font-size:min(3cqw,3cqh)}
      .hint{font-size:clamp(12px,min(1.9cqw,2cqh),21px)}
    }
    @container (max-aspect-ratio: 4/5){
      .table{--card:min(66.5cqw,31.5cqh);--left:38%;--right:61%;--a:23%;--b:61.5%}
      .actions{bottom:4.25%;gap:.3cqh}
      .tools{gap:7cqw}
      .tools button{font-size:clamp(15px,min(4.95cqw,3cqh),28px)}
      .hint{font-size:clamp(11px,min(3.1cqw,1.9cqh),18px)}
    }
    @container (max-height:520px) and (min-aspect-ratio:4/5){
      .table{--card:min(39cqw,47cqh);--a:40%;--b:42%}
      .actions{bottom:3%;gap:0}.tools button{font-size:clamp(12px,3.5cqh,17px);min-height:33px}
      .hint{font-size:clamp(9px,2.5cqh,12px)}
    }
  `)
  const brandName=String(p.brandName??'').trim()||meta.brand
  const files=(p.images||[]).filter(Boolean)
  const n=files.length
  const selectedLabels=new Map()
  const get=(key,i,fallback='')=>{
    const label=selectedLabels.get(i)?.[key]
    if(typeof label==='string')return label
    const a=Array.isArray(p[key])?p[key]:[]
    return String(a.length?a[i%a.length]??fallback:fallback)
  }
  const stage=api.el('section',{class:'table','aria-label':'Make a '+brandName+' postcard'},root)
  const host=api.el('div',{class:'front'},stage)
  const card=api.el('div',{class:'back'},stage)
  const W=1200,H=1500
  const art=api.el('canvas',{class:'art',width:W,height:H,role:'img'},card)
  const ctx=art.getContext('2d')
  const edit=api.el('button',{class:'edit',type:'button','aria-label':'Edit your message'},card)
  const note=api.el('textarea',{class:'note','aria-label':'Postcard message',maxlength:84,rows:6,hidden:'',placeholder:'Write a note'},card)
  const actions=api.el('div',{class:'actions'},stage)
  const buttons=api.el('div',{class:'tools'},actions)
  const turn=api.el('button',{class:'next',type:'button'},buttons)
  turn.hidden=n<2
  const save=api.el('button',{class:'save',type:'button'},buttons)
  const hint=api.el('div',{class:'hint',role:'status'},actions)
  const help='Print on one sheet and fold in half, picture out.'
  hint.textContent=help
  function icon(parent,d){
    const svg=api.svg('svg',{viewBox:'0 0 32 32',fill:'none','aria-hidden':'true'},parent)
    api.svg('path',{d,stroke:'currentColor','stroke-width':2,'stroke-linecap':'square','stroke-linejoin':'miter'},svg)
  }
  icon(edit,'M4 28L6 21L23 4L28 9L11 26ZM19 8L24 13')
  icon(turn,'M27 15A11 11 0 1 0 23 25 M20 10L27 17L31 8')
  icon(save,'M16 3V22 M8 14L16 22L24 14 M4 22V28H28V22')
  api.el('span',{},turn,'Next print')
  const saveLabel=api.el('span',{},save,'Save card')
  let selected=0,base=0,url=null
  function fitNote(value){
    let breaks=0
    return Array.from(String(value??'')).slice(0,84).join('').replace(/\n{3,}/g,'\n\n').replace(/\n/g,()=>++breaks>7?' ':'\n')
  }
  note.value=fitNote(p.note)
  const mark=[["half","231","\n    M0 2H20V42H56V2H76V101H56V60H20V101H0Z\n    M82 51C83 34 96 24 118 24C140 24 150 34 150 52V101H132L131 92C125 99 118 103 105 103C89 103 79 94 79 81C79 65 91 59 109 56L123 54C128 53 131 51 131 47C131 41 126 38 117 38C107 38 102 42 101 51Z\n    M131 64C127 66 121 67 114 68C103 70 99 73 99 79C99 85 104 89 112 89C123 89 131 82 131 71Z\n    M156 2H176V101H156Z\n    M179 26H190V24C190 8 200 0 217 0H231V16H220C213 16 210 19 210 26H231V42H210V101H190V42H179Z"],["turn","251","\n    M0 2H82V20H51V101H31V20H0Z\n    M62 26H82V70C82 81 87 86 96 86C106 86 112 78 112 68V26H132V101H113L112 91C107 98 99 103 88 103C71 103 62 93 62 75Z\n    M138 26H157V40C161 29 169 24 181 24H183V44H177C165 44 158 52 158 66V101H138Z\n    M187 26H206L207 36C212 28 220 24 229 24C244 24 251 34 251 52V101H231V57C231 47 228 41 220 41C212 41 207 48 207 58V101H187Z"]].map(([word,w,d])=>new Path2D(d))
  function type(size,weight=550,spacing=-.035){
    ctx.font=weight+' '+size+'px '+p.font
    if('letterSpacing' in ctx)ctx.letterSpacing=(size*spacing)+'px'
  }
  function line(text,x,y,size,weight,color){
    type(size,weight)
    ctx.fillStyle=color
    ctx.fillText(text,x,y,1008)
  }
  function stationery(){
    ctx.fillStyle=p.paper
    ctx.fillRect(0,0,W,H)
    ctx.save()
    ctx.translate(96,107)
    ctx.scale(.95,.95)
    ctx.fillStyle=p.ink
    if(brandName===meta.brand){
      ctx.fill(mark[0],'evenodd')
      ctx.translate(252,0)
      ctx.fill(mark[1],'evenodd')
    }else{
      type(125,730,-.063)
      const size=Math.min(125,125*618/Math.max(1,ctx.measureText(brandName).width))
      type(size,730,-.063)
      ctx.fillText(brandName,0,50+size*.35,618)
    }
    ctx.restore()
    // The twelve leaves of the poster file double as a cancellation mark.
    ctx.save()
    ctx.translate(958,197)
    ctx.rotate(.17)
    ctx.fillStyle=p.accent
    for(let i=0;i<12;i++){
      ctx.beginPath()
      ctx.moveTo(-6,-32)
      ctx.lineTo(-18,-124)
      ctx.lineTo(19,-131)
      ctx.lineTo(7,-32)
      ctx.fill()
      ctx.rotate(Math.PI/6)
    }
    ctx.restore()
    ctx.save()
    ctx.translate(788,214)
    ctx.rotate(-.16)
    ctx.lineWidth=4
    ctx.strokeStyle=p.ink
    for(let j=0;j<4;j++){
      ctx.beginPath()
      ctx.moveTo(-68,j*18)
      for(let x=-68;x<180;x+=100)ctx.bezierCurveTo(x+38,j*18-24,x+61,j*18+24,x+100,j*18)
      ctx.stroke()
    }
    ctx.restore()
  }
  function linesFor(text,size){
    type(size,555,-.045)
    const result=[]
    for(const para of text.split('\n')){
      let line=''
      for(const token of para.split(/\s+/)){
        const candidate=line?line+' '+token:token
        if(ctx.measureText(candidate).width<=1008){line=candidate;continue}
        if(line)result.push(line)
        line=''
        for(const letter of token){
          if(ctx.measureText(line+letter).width>1008){result.push(line);line=''}
          line+=letter
        }
      }
      result.push(line)
    }
    return result
  }
  function draw(){
    const title=get('titles',selected,brandName),format=get('formats',selected),credit=get('credits',selected)
    const text=note.value.trim()
    stationery()
    let size=116,lines=linesFor(text,size)
    while(lines.length*size*1.08>616&&size>30){size-=2;lines=linesFor(text,size)}
    card.style.setProperty('--size',(size/12)+'cqw')
    if(note.hidden){
      ctx.fillStyle=p.ink
      lines.forEach((s,i)=>ctx.fillText(s,96,405+size*(.84+i*1.08),1008))
    }
    line(title,96,1190,77,625,p.accent)
    line(format,96,1263,49,540,p.ink)
    line(credit,96,1390,43,470,p.ink)
    art.setAttribute('aria-label',[title,format,credit,text].filter(Boolean).join('. '))
    edit.setAttribute('aria-label',text?'Edit your message. '+text:'Write a message')
  }
  draw()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)draw()})
  let savedNote=note.value
  api.on(edit,'click',()=>{
    savedNote=note.value
    edit.hidden=true
    note.hidden=false
    draw()
    note.focus({preventScroll:true})
    note.select()
  })
  api.on(note,'input',()=>{
    note.value=fitNote(note.value)
    draw()
  })
  api.on(note,'blur',()=>{
    note.hidden=true
    edit.hidden=false
    draw()
  })
  api.on(note,'keydown',e=>{
    if(e.key==='Escape'||(e.key==='Enter'&&(e.ctrlKey||e.metaKey))){
      e.preventDefault()
      if(e.key==='Escape')note.value=savedNote
      note.blur()
      edit.focus({preventScroll:true})
    }
  })
  const ordered=()=>files.slice(base).concat(files.slice(0,base))
  const book=api.part('four-way-broadside',host,{images:ordered(),duration:p.duration,paper:'transparent',ink:p.ink,accent:p.paper})
  function choose(i){
    if(!n||selected===i)return
    selected=i
    draw()
    hint.textContent=help
    const id=get('workIds',selected,'print-'+(selected+1))
    root.dispatchEvent(new CustomEvent('select',{detail:{id,index:selected,title:get('titles',selected)},bubbles:true,composed:true}))
  }
  // A connected index can change the front without discarding the visitor's
  // note, focus or edits. Incoming choices must not echo back to that index.
  api.on(root,'printselect',e=>{
    const {id,index,work}=e.detail??{}
    let i=id!=null?files.findIndex((_,j)=>(p.workIds?.[j]||'print-'+(j+1))===id):index
    if(i===-1&&work&&Number.isInteger(index)&&n)i=index%n
    if(!Number.isInteger(i)||i<0||i>=n)return
    if(work&&typeof work.image==='string'){
      files[i]=work.image
      selectedLabels.set(i,{workIds:id,titles:work.title,formats:work.format,credits:work.credit})
    }
    api.stop()
    base=selected=i
    book.update({images:ordered()})
    draw()
    hint.textContent=help
  })
  api.on(host,'select',e=>{
    e.stopPropagation()
    if(n)choose((base+e.detail.index)%n)
  })
  function play(){
    if(!n)return
    if(base!==selected){base=selected;book.update({images:ordered()})}
    book.play()
  }
  api.on(turn,'click',play)
  function release(){
    if(url){URL.revokeObjectURL(url);url=null}
  }
  api.on(save,'click',async()=>{
    if(!note.hidden)note.blur()
    const index=selected
    const printName=get('titles',index)
    save.disabled=true
    saveLabel.textContent='Saving…'
    try{
      const paper=api.el('canvas',{width:2*W,height:H})
      const out=paper.getContext('2d')
      out.fillStyle=p.paper
      out.fillRect(0,0,W*2,H)
      out.drawImage(art,W,0)
      const image=api.el('img',{src:files[index],alt:''})
      await image.decode()
      if(api.signal.aborted)return
      const scale=Math.min(W/image.naturalWidth,H/image.naturalHeight)
      const width=image.naturalWidth*scale,height=image.naturalHeight*scale
      out.drawImage(image,(W-width)/2,(H-height)/2,width,height)
      const blob=await new Promise(resolve=>paper.toBlob(resolve,'image/png'))
      if(api.signal.aborted)return
      if(!blob)throw new Error('Empty image')
      release()
      url=URL.createObjectURL(blob)
      const slug=s=>Array.from(s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')).slice(0,52).join('')
      const name=slug(printName)||'print'
      const a=api.el('a',{href:url,download:(slug(brandName)||'card')+'-'+name+'.png',hidden:''},stage)
      a.click()
      a.remove()
      hint.textContent='2400 × 1500 PNG. Fold in half, picture out.'
    }catch{
      hint.textContent='This image could not be saved. Try another print.'
    }finally{
      save.disabled=false
      saveLabel.textContent='Save card'
    }
  })
  return {play,seek(t){book.seek(t)},destroy:release}
}
