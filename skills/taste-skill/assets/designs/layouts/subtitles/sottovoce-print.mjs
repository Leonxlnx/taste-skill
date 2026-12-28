export const meta={
  id:'sottovoce-print',title:'Sottovoce • The finished file',kind:'layout',brand:'Sottovoce',role:'ending',
  parts:['latent-silver'],ratio:1.55,
  tags:['subtitle editing','WebVTT','download','photography'],
  use:'Finish a two-cue subtitle track. Set each duration, preview the cut and save a plain WebVTT file locally.',
  interaction:'Edit either subtitle or its length in seconds. Preview plays the two cues in order. Download saves the current text, line breaks and timings as a .vtt file.',
  defaults:{brandName:'Sottovoce',paper:'#722820',ink:'#ffefdc',accent:'#ffdc6b',font:'"Instrument Serif",Georgia,serif',
    images:['@people/3','@people/5'],alts:['A worker at a switch in the railway yard','Workers cleaning a locomotive'],
    lines:['A worker throws the switch.','The crew wipes down the engine.'],duration:6000,cut:2800,
    preview:'Preview both',pause:'Pause',action:'Download .vtt'}
}

function stamp(ms){
  const pair=v=>String(Math.floor(v)).padStart(2,'0')
  return pair(ms/3600000)+':'+pair(ms/60000%60)+':'+pair(ms/1000%60)+'.'+String(ms%1000).padStart(3,'0')
}

function plain(s){
  // A blank line ends a WebVTT cue. Keep intentional breaks and quote all markup as text.
  return s.replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g,'')
    .split('\n').map(l=>l.trim()).filter(Boolean).join('\n')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .print{position:absolute;inset:0;isolation:isolate}
    .stock{position:absolute;left:5.5%;top:0;width:36%;height:68%;background:var(--paper)}
    .surface{width:100%;height:100%;position:relative;overflow:hidden}
    .surface img{position:absolute;inset:-6%;width:112%;height:112%;object-fit:cover;object-position:50% 50%}
    .surface:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 62%,#07060bb0)}
    .subtitle{position:absolute;inset:50% 5% 7%;margin:0;z-index:1;display:grid;align-content:end;justify-items:center;
      text-align:center;pointer-events:none;color:#fff;text-shadow:0 .06em .18em #000;white-space:pre-wrap;overflow-wrap:anywhere;
      text-wrap:balance;font:560 min(1.95cqw,3.8cqh)/1.18 "DM Sans",Arial,sans-serif;letter-spacing:-.02em}
    .subtitle span{max-width:100%;background:#000c;padding:.08em .3em}
    .edit{position:absolute;top:6.7%;right:5.7%;width:46%;height:62%;display:grid;grid-template-rows:16% 39% 39%;row-gap:3%}
    button{cursor:pointer;border:none;background:none;color:inherit;padding:0}
    .sound{font-family:"DM Sans",Arial,sans-serif;display:flex;align-items:center;gap:.45em;font-weight:500;
      letter-spacing:-.035em;justify-self:start;max-width:100%;line-height:1.12;text-align:left;overflow-wrap:anywhere}
    .sound svg{flex:none;width:.9em;height:.97em;fill:var(--accent)}
    .sound:hover,.sound:focus-visible{color:var(--accent)}
    .row{position:relative;display:grid;grid-template-columns:74% 22%;column-gap:4%;align-items:center;min-height:0}
    .row:before{content:'';position:absolute;right:104%;width:min(.74cqw,1.3cqh);aspect-ratio:1;border-radius:50%;
      background:var(--accent);opacity:0}
    .row.active:before{opacity:1}
    .words{width:100%;height:100%;min-height:0;display:grid;align-items:center}
    textarea{width:100%;min-height:0;resize:none;overflow:auto;background:none;border:0;padding:0 .05em;display:block;
      letter-spacing:-.019em;line-height:1.05;caret-color:var(--accent);overflow-wrap:anywhere}
    textarea:focus,.time input:focus{outline:none;box-shadow:0 2px var(--accent)}
    textarea::placeholder{color:var(--ink);opacity:.73}
    .time{display:flex;align-items:baseline;gap:.2em;justify-content:flex-end;min-width:0;
      font:500 min(2.03cqw,3.3cqh)/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.038em}
    .time input{appearance:textfield;min-width:0;width:100%;font-variant-numeric:tabular-nums;padding:.12em 0;
      text-align:right;border:none;border-bottom:1px solid currentColor;background:none;color:inherit}
    .time input::-webkit-outer-spin-button,.time input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
    .save{position:absolute;left:5.5%;bottom:3.3%;width:89%;height:24%;display:flex;align-items:center;
      justify-content:space-between;line-height:1;white-space:nowrap;letter-spacing:-.044em;color:var(--accent)}
    .save span{padding:0 .04em 0 0}
    .save svg{flex:none;width:.91em;height:.91em;stroke:currentColor;fill:none;stroke-width:3.5;transition:translate .25s}
    .save:hover svg{translate:0 .07em}
    .save:disabled{opacity:.55;cursor:default}
    @container(max-aspect-ratio:1/1){
      .stock{left:0;top:0;width:100%;height:37%}
      .subtitle{font-size:min(5.5cqw,3.1cqh);bottom:9%}
      .edit{top:39%;left:8.7%;right:auto;width:85%;height:39%;grid-template-rows:21% 37% 37%;row-gap:2.5%}
      .row{grid-template-columns:72% 24%}
      .row:before{width:1.45cqw}
      .time{font-size:min(4.5cqw,2.7cqh)}
      .save{bottom:3%;height:15%}
    }
    @container(min-aspect-ratio:2/1){
      .stock{width:40%;height:67%}
      .edit{width:43%}
    }
  `)
  const stage=api.el('section',{class:'print','aria-label':name+' WebVTT editor'},root)
  const stock=api.el('div',{class:'stock'},stage)
  const images=(p.images||[]).filter(Boolean)
  const surfaces=[0,1].map(i=>{
    const surface=api.el('div',{class:'surface'})
    if(images.length)api.el('img',{src:images[i%images.length],alt:p.alts?.[i]||'',draggable:false},surface)
    const caption=api.el('div',{class:'subtitle'},surface)
    const text=api.el('span',{},caption)
    return {surface,caption,text}
  })
  const dissolve=api.transition('latent-silver',stock,surfaces[0].surface,surfaces[1].surface,
    {paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:760})
  const edit=api.el('div',{class:'edit'},stage)
  const preview=api.el('button',{class:'sound',type:'button'},edit)
  const svg=api.svg('svg',{viewBox:'0 0 29 32','aria-hidden':true},preview)
  const sign=api.svg('path',{},svg)
  const title=api.el('span',{},preview,p.preview)
  const limit=n=>Math.max(100,Math.min(3600000,Math.round(n)))
  const total=Math.max(200,Math.min(7200000,+p.duration||6000))
  const cut=Math.min(total-100,Math.max(100,+p.cut||total/2))
  const holds=[limit(cut),limit(total-cut)]
  const rows=surfaces.map(({text},i)=>{
    const row=api.el('div',{class:'row'},edit)
    const words=api.el('div',{class:'words'},row)
    const field=api.el('textarea',{rows:1,spellcheck:true,'aria-label':i?'Second subtitle':'First subtitle',placeholder:'Type a subtitle'},words)
    field.value=String(p.lines?.[i]??meta.defaults.lines[i])
    text.textContent=field.value
    const time=api.el('label',{class:'time'},row)
    const seconds=api.el('input',{type:'number',inputmode:'decimal',min:.1,max:3600,step:.001,
      'aria-label':i?'Second duration in seconds':'First duration in seconds'},time)
    seconds.value=String(holds[i]/1000)
    api.el('span',{'aria-hidden':true},time,'s')
    return {row,words,field,seconds}
  })
  const save=api.el('button',{type:'button',class:'save'},stage)
  api.el('span',{},save,p.action)
  const arrow=api.svg('svg',{viewBox:'0 0 68 70','aria-hidden':true},save)
  api.svg('path',{d:'M34 4V56M8 31L34 57L60 31M2 66H66'},arrow)
  let playing=false,active=-1,previous=-1,link
  function state(on){
    playing=on
    title.textContent=on?p.pause:p.preview
    sign.setAttribute('d',on?'M1 1H11V31H1ZM18 1H28V31H18Z':'M1 1L28 16L1 31Z')
  }
  function show(t){
    if(previous!==t)dissolve.seek(t)
    previous=t
    const i=t>.5?1:0
    if(i===active)return
    active=i
    rows.forEach(({row},j)=>row.classList.toggle('active',i===j))
  }
  function pause(){api.stop();state(false)}
  function at(i){pause();show(i)}
  function seek(t){
    const ms=t*(holds[0]+holds[1]),w=Math.min(900,holds[0]*.54,holds[1]*.54)
    show(api.reduced?+(ms>=holds[0]):Math.min(1,Math.max(0,.5+(ms-holds[0])/w)))
  }
  function play(){
    state(true)
    api.tween(holds[0]+holds[1],t=>{seek(t);if(t===1)state(false)})
  }
  function fitCue(i){
    const {words,field,seconds}=rows[i],{caption,text}=surfaces[i]
    if(!words.clientWidth||!caption.clientWidth)return
    let lo=2,hi=Math.min(words.clientHeight*.44,words.clientWidth*.155)
    field.style.height='1px'
    for(let n=0;n<9;n++){
      const em=(lo+hi)*.5
      field.style.fontSize=em+'px'
      if(field.scrollHeight>words.clientHeight-3||field.scrollWidth>words.clientWidth+1)hi=em
      else lo=em
    }
    field.style.fontSize=lo+'px'
    field.style.height=Math.min(words.clientHeight,field.scrollHeight+3)+'px'
    caption.style.fontSize=''
    const base=parseFloat(getComputedStyle(caption).fontSize)
    lo=1;hi=base
    for(let n=0;n<9;n++){
      const em=(lo+hi)*.5
      caption.style.fontSize=em+'px'
      if(text.offsetHeight>caption.clientHeight||text.scrollWidth>caption.clientWidth+1)hi=em
      else lo=em
    }
    caption.style.fontSize=lo+'px'
    seconds.style.fontSize=Math.min(1,4/Math.max(1,seconds.value.length))+'em'
  }
  function fit(){
    const w=root.clientWidth,h=root.clientHeight
    if(!w||!h)return
    fitCue(0);fitCue(1)
    let lo=1,hi=save.clientHeight*.99
    for(let n=0;n<10;n++){
      const em=(lo+hi)*.5
      save.style.fontSize=em+'px'
      if(save.scrollWidth>save.clientWidth)hi=em
      else lo=em
    }
    save.style.fontSize=lo+'px'
    preview.style.fontSize=Math.min(w*(w<=h?.058:.023),h*.042)+'px'
    if(preview.scrollHeight>preview.clientHeight)preview.style.fontSize=
      parseFloat(getComputedStyle(preview).fontSize)*preview.clientHeight/preview.scrollHeight*.96+'px'
  }
  function validate(){
    const valid=rows.every(({field,seconds})=>plain(field.value)&&seconds.value&&seconds.validity.valid)
    save.disabled=!valid;preview.disabled=!valid
  }
  api.on(preview,'click',()=>playing?pause():play())
  rows.forEach(({field,seconds},i)=>{
    api.on(field,'focus',()=>at(i))
    api.on(field,'input',()=>{
      at(i)
      surfaces[i].text.textContent=field.value
      fitCue(i);validate()
    })
    api.on(seconds,'focus',()=>at(i))
    api.on(seconds,'input',()=>{
      at(i)
      if(seconds.value&&seconds.validity.valid)holds[i]=limit(Number(seconds.value)*1000)
      fitCue(i);validate()
    })
    api.on(seconds,'change',()=>{
      if(seconds.value)holds[i]=limit(Number(seconds.value)*1000)
      seconds.value=String(holds[i]/1000)
      fitCue(i);validate()
    })
  })
  function release(){if(link){URL.revokeObjectURL(link);link=null}}
  api.on(save,'click',()=>{
    if(save.disabled)return
    let ms=0
    const cues=rows.map(({field},i)=>{
      const start=ms
      ms+=holds[i]
      return stamp(start)+' --> '+stamp(ms)+'\n'+plain(field.value)
    })
    const vtt='WEBVTT\n\n'+cues.join('\n\n')+'\n'
    const slug=Array.from(name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-')).slice(0,55).join('').replace(/^-+|-+$/g,'')
    release()
    link=URL.createObjectURL(new Blob([vtt],{type:'text/vtt;charset=utf-8'}))
    const a=api.el('a',{href:link,download:(slug?slug+'-':'')+'subtitles.vtt',hidden:''},stage)
    a.click();a.remove()
  })
  state(false);show(0);validate()
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {seek(t){if(playing)pause();seek(t)},play,destroy(){api.stop();release()}}
}
