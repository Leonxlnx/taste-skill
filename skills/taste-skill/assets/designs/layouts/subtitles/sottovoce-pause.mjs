export const meta={
  id:'sottovoce-pause',title:'Sottovoce • At the break',kind:'layout',brand:'Sottovoce',role:'chooser',
  parts:['subtitle-breath'],ratio:1.55,
  tags:['subtitles','reading','line breaks','copyediting'],
  use:'Review a two-line subtitle against a photograph. Revise the wording or change where it breaks.',
  interaction:'Pull the marker between words, use the arrows or choose Balance. Edit the subtitle to rewrite it. A newline sets the preferred break. Escape cancels an edit.',
  defaults:{brandName:'Sottovoce',paper:'#172822',ink:'#f7f5e1',accent:'#ffd668',font:'"Newsreader",Georgia,serif',
    images:['@people/1'],text:'They sit down to eat while the engine cools.',breakAfter:5,
    edit:'Edit subtitle',apply:'Use subtitle',duration:4500}
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .page{position:absolute;inset:0;isolation:isolate}
    .proof{position:absolute;left:5.2%;top:12%;width:35%;height:62%;display:flex;align-items:center}
    .proof[hidden],.draft[hidden]{display:none}
    .passage,.draft{font-weight:460;letter-spacing:-.051em;line-height:1.015;overflow-wrap:anywhere;white-space:normal}
    .passage{margin:0;max-width:100%}
    .first,.last{display:block;text-wrap:pretty}
    .first{color:var(--accent)}
    .last{margin-top:.22em}
    .turn{display:inline-block;width:.58em;height:.52em;margin-left:.13em;
      stroke:currentColor;fill:none;stroke-width:1.6;overflow:visible}
    .draft{position:absolute;left:5.2%;top:12%;width:35%;height:62%;resize:none;text-align:left;background:none;
      padding:.14em .04em;border:0;white-space:pre-wrap;caret-color:var(--accent);line-height:1.13}
    .draft:focus{outline:none;box-shadow:inset 0 -2px var(--accent)}
    .image{position:absolute;left:45.2%;top:11.5%;width:51.4%;height:77%}
    .rewrite{position:absolute;left:5.2%;top:78.5%;width:35%;height:9%;display:flex;align-items:center}
    .rewrite button{display:inline-flex;align-items:center;gap:.45em;max-width:100%;min-height:min(44px,9cqh);border:0;
      cursor:pointer;background:none;padding:.25em .04em;text-align:left;font:510 1em/1.1 "DM Sans",Arial,sans-serif;letter-spacing:-.035em}
    .rewrite button:hover,.rewrite button[aria-expanded=true]{color:var(--accent)}
    .rewrite button:disabled{opacity:.5;cursor:default}
    .rewrite svg{width:1em;height:1em;flex:none;color:var(--accent)}
    .rewrite span{overflow-wrap:anywhere}
    @container(max-aspect-ratio:11/10){
      .proof,.draft{left:6.25%;top:4.7%;width:87.5%;height:27%}
      .passage,.draft{letter-spacing:-.044em}
      .passage{line-height:1.05}
      .last{margin-top:.08em}
      .rewrite{left:6.25%;top:32.7%;width:87.5%;height:7.8%}
      .image{inset:43% 0 1%;width:auto;height:auto}
    }
    @container(min-aspect-ratio:2/1){
      .proof,.draft{top:9%;height:65%}
      .image{top:6%;height:88%}
    }
  `)
  const page=api.el('section',{class:'page','aria-label':name+' subtitle break'},root)
  const proof=api.el('div',{class:'proof'},page)
  const paragraph=api.el('p',{class:'passage'},proof)
  const first=api.el('span',{class:'first'},paragraph)
  const text=api.el('span',{},first)
  const turn=api.svg('svg',{class:'turn',viewBox:'0 0 24 22','aria-hidden':true},first)
  api.svg('path',{d:'M22 1V13H2M10 5L2 13L10 21'},turn)
  const last=api.el('span',{class:'last'},paragraph)
  const draft=api.el('textarea',{class:'draft',hidden:'','aria-label':p.edit,spellcheck:true},page)
  const actions=api.el('div',{class:'rewrite'},page)
  const button=api.el('button',{type:'button','aria-expanded':'false'},actions)
  const icon=api.svg('svg',{viewBox:'0 0 28 28',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},button)
  const pen=api.svg('path',{},icon)
  const label=api.el('span',{},button)
  const host=api.el('div',{class:'image'},page)
  const tokens=s=>s.trim().split(/\s+/u).filter(Boolean)
  const supplied=String(p.text??'').trim()||meta.defaults.text
  let words=tokens(supplied),editing=false
  const bound=k=>Math.min(Math.max(1,words.length-1),Math.max(1,Math.round(k)))
  const prefer=(s,fallback)=>bound(s.includes('\n')?tokens(s.split('\n')[0]).length:fallback)
  let initial=prefer(supplied,+p.breakAfter||words.length/2),split=initial
  const material=()=>({text:words.join(' '),breakAfter:initial})
  const picture=api.part('subtitle-breath',host,{...material(),paper:p.paper,ink:p.ink,accent:p.accent,
    font:'"DM Sans",Arial,sans-serif',images:p.images,duration:p.duration})
  function contain(box,item,max){
    const w=box.clientWidth,h=box.clientHeight
    if(!w||!h)return
    let lo=2,hi=max
    for(let i=0;i<10;i++){
      const n=(lo+hi)*.5
      box.style.fontSize=n+'px'
      if(Math.max(item.offsetHeight,item.scrollHeight)>h+1||item.scrollWidth>w+1)hi=n
      else lo=n
    }
    box.style.fontSize=lo+'px'
  }
  function size(){
    const w=root.clientWidth,h=root.clientHeight,narrow=w<=h*1.1
    const cap=Math.min(w*(narrow?.115:.068),h*(narrow?.074:.12))
    if(editing)contain(draft,draft,cap*.91)
    else contain(proof,paragraph,cap)
    contain(actions,button,Math.min(w*(narrow?.055:.0235),h*.044))
  }
  function render(k){
    split=bound(k)
    text.textContent=words.slice(0,split).join(' ')
    last.textContent=words.slice(split).join(' ')
    turn.style.display=last.textContent?'':'none'
    size()
  }
  function form(open){
    api.stop()
    editing=open
    proof.hidden=open
    draft.hidden=!open
    button.setAttribute('aria-expanded',String(open))
    button.disabled=false
    label.textContent=open?p.apply:p.edit
    pen.setAttribute('d',open?'M3 15L11 23L26 5':'M3 25L5 18L20 3L25 8L10 23ZM16 7L21 12')
    if(open)draft.value=[text.textContent,last.textContent].filter(Boolean).join('\n')
    size()
  }
  function apply(){
    if(!draft.value.trim())return
    const next=draft.value.trim()
    words=tokens(next)
    initial=prefer(next,words.length/2)
    picture.update(material())
    render(initial)
    form(false)
  }
  api.on(button,'click',()=>{
    if(editing)apply()
    else{form(true);draft.focus()}
  })
  api.on(draft,'input',()=>{button.disabled=!draft.value.trim();size()})
  api.on(draft,'keydown',e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){e.preventDefault();form(false);button.focus()}
    else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();apply();button.focus()}
  })
  api.on(host,'select',e=>{
    if(!Array.isArray(e.detail?.lines))return
    api.stop()
    render(e.detail.index+1)
    if(editing&&tokens(draft.value).join(' ')===words.join(' '))draft.value=e.detail.lines.join('\n')
  })
  api.on(host,'pointerdown',()=>api.stop())
  api.on(host,'keydown',()=>api.stop())
  // Match the word selected on each side of the animated handoff in subtitle-breath.
  function seek(t){
    picture.seek(t)
    const n=words.length,stops=[initial,bound(n*.32),bound(n*.68),bound(n*.47)]
    const i=Math.min(2,Math.floor(t*3)),k=stops[i+(t*3-i>=.1+1/3?1:0)]
    if(k!==split)render(k)
  }
  form(false);render(initial)
  api.resize(size)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)size()})
  return {seek,play(){api.tween(p.duration,seek)},destroy(){api.stop()}}
}
