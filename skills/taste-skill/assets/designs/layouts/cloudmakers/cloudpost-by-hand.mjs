export const meta = {
  id:'cloudpost-by-hand', title:'Delivered by hand', kind:'layout', brand:'Cloudpost',
  role:'ending', parts:['salt-postmark','northlight-lapse'], ratio:1.55,
  tags:['postcard','outdoors','writing','photography','print'],
  use:'Finish a walk by turning over a postcard. Let readers pick a sky, write a message and keep a printable picture of both sides.',
  interaction:'Choose a picture stamp. Tap or turn the card to read it. Write and preview your own message, then save an image on this device.',
  defaults:{
    brandName:'Cloudpost', paper:'#fcfaec', ink:'#113945', accent:'#b44833', font:'Newsreader, Georgia, serif',
    images:['@coast/1','@alpine/0','@coast/7'], views:['Island','First light','Gulls'], duration:1150,
    title:'Which sky would you keep?', hint:'Pick a stamp. Turn the card over to read the last line of Nell’s letter.',
    single:'A card from the shore', read:'Turn the card over to read the last line of the letter.',
    greeting:'Dear Kit,', note:'The cloud won. I missed the last collection and walked the extra two streets to your door.',
    sign:'Nell', recipient:'Kit\nUpstairs\nFerry Steps', date:'SUNDAY',
    write:'Write your own', revise:'Edit your note', keepsake:'Save both sides as one image to keep or print.', save:'Save image', preview:'Preview card', cancel:'Cancel',
    fields:['Greeting','Message','Signature'], error:'The picture isn’t ready. Try again in a moment.'
  }
}

export function mount(root,p,api) {
  const name=String(p.brandName??'').trim()||meta.brand
  const images=p.images||[]
  const views=(Array.isArray(p.views)&&p.views.length?p.views:meta.defaults.views).slice(0,Math.min(3,images.length||1))
  const single=views.length===1
  const photo=i=>images[i%images.length]
  api.css(`
    .desk{position:absolute;inset:0;background:var(--ink);color:var(--paper)}
    .card{position:absolute;left:-.8%;top:7%;width:63%;height:86%}
    .side{width:100%;height:100%}
    .writing{position:absolute;left:64%;top:6%;width:29%;height:88%;display:flex;flex-direction:column;
      justify-content:center;font:450 min(1.43cqw,2.4cqh)/1.44 'DM Sans',Arial,sans-serif;overflow-wrap:anywhere}
    .writing [hidden]{display:none}
    .writing h2{margin:0;font:430 min(4.65cqw,7.7cqh)/1 var(--font);letter-spacing:-.043em;text-wrap:pretty}
    .writing p{margin:0;max-width:95%;text-wrap:pretty}
    .stamps[hidden]+p{margin-top:1.55em}
    .stamps{display:flex;gap:1.72cqw;align-items:center;margin:4.7cqh 0 4cqh;padding-left:.3em}
    .stamps button{appearance:none;display:block;position:relative;cursor:pointer;background:var(--paper);
      width:min(7.37cqw,11.4cqh);aspect-ratio:.86;transform:rotate(-4deg);border:0;padding:.4em;
      mask:radial-gradient(circle,transparent .14em,#000 .164em) -.25em -.25em/.5em .5em,
        linear-gradient(black,black) center/94% 95% no-repeat}
    .stamps button:nth-child(2){transform:rotate(5deg)}
    .stamps button:nth-child(3){transform:rotate(-2deg)}
    .stamps button:hover{translate:0 -.34em}
    .stamps button[aria-pressed=true]{background:var(--accent);rotate:-5deg}
    .stamps button:focus-visible{outline:2px solid currentColor;outline-offset:-.5em}
    .stamps img{width:100%;height:100%;display:block;object-fit:cover}
    .stamps svg{position:absolute;bottom:.17em;right:.1em;width:36%;height:auto;color:var(--paper)}
    .stamps [aria-pressed=false] svg{display:none}
    .row{margin-top:3cqh;display:flex;gap:1.45em;align-items:center}
    .row button{appearance:none;border:0;background:none;color:inherit;text-align:left;cursor:pointer;
      min-height:44px;padding:0;line-height:1.17;letter-spacing:-.02em;font-weight:600;
      overflow-wrap:anywhere;text-decoration:underline;text-underline-offset:.36em;text-decoration-thickness:1px}
    .row button:hover{text-decoration-thickness:2px}
    .row .save{display:flex;gap:.45em;align-items:center;text-decoration:none}
    .save svg{width:1.2em;flex:none}
    .save:hover span{text-decoration:underline;text-underline-offset:.36em}
    .row button:focus-visible,.editing :is(input,textarea):focus-visible{outline:2px solid currentColor;outline-offset:4px}
    .writing .status{font-size:.87em;margin-top:.85em}
    .editing label{display:block;font-weight:550;margin-bottom:1.45em}
    .editing input,.editing textarea{display:block;appearance:none;width:100%;padding:.32em 0;resize:none;
      color:inherit;background:none;border:0;border-bottom:1px solid currentColor;border-radius:0;
      font:400 1.33em/1.26 var(--font);margin-top:.1em;overflow-wrap:anywhere}
    .editing textarea{height:5.7em}
    .editing label:last-of-type{margin-bottom:0}
    @container(max-aspect-ratio:6/5){
      .card{width:59%;left:-1%}
      .writing{left:59%;width:35%;font-size:min(1.92cqw,2.15cqh)}
      .writing h2{font-size:5.8cqw}
      .stamps button{width:9cqw}
    }
    @container(max-aspect-ratio:9/10){
      .card{width:105%;left:-2.5%;top:0;height:46%}
      .writing{width:84%;left:8%;top:46%;height:50%;font-size:min(4.05cqw,2.13cqh)}
      .writing h2{font-size:min(9.95cqw,5.6cqh);text-wrap:balance}
      .stamps{gap:4.5cqw;margin:2.6cqh 0}
      .stamps button{width:min(17cqw,8.6cqh)}
      .row{margin-top:1.8cqh;gap:1.7em}
      .writing p{max-width:100%}
      .editing label{margin-bottom:.82em}
      .editing input,.editing textarea{font-size:max(16px,1.15em);padding:.18em 0}
      .editing textarea{height:4.45em}
    }
  `)
  const desk=api.el('div',{class:'desk'},root)
  const host=api.el('div',{class:'card'},desk)
  const writing=api.el('div',{class:'writing'},desk)
  const choice=api.el('div',{class:'choice'},writing)
  const heading=api.el('h2',{},choice,single&&p.title===meta.defaults.title?p.single:p.title)
  const tray=api.el('div',{class:'stamps'},choice)
  tray.hidden=single
  let selected=0
  let letter={text:String(p.greeting),note:String(p.note),signature:String(p.sign),recipient:String(p.recipient)}
  function options(){
    return {...letter,town:name.toUpperCase(),date:String(p.date),font:p.font,
      images:[photo(selected),photo((selected+1)%views.length)].filter(Boolean),
      duration:p.duration,paper:p.paper,ink:p.ink,accent:p.accent}
  }
  // Alternate two live cards so the outgoing picture can fade as the new one develops.
  const sides=[0,1].map(()=>api.el('div',{class:'side'}))
  const light=api.transition('northlight-lapse',host,sides[0],sides[1],
    {paper:p.ink,ink:p.accent,accent:p.paper})
  const cards=sides.map(side=>api.part('salt-postmark',side,options()))
  let current=0,card=cards[0]
  function settle(){
    api.stop();light.seek(current);host.inert=false
  }
  function change(){
    settle();card.stop()
    current=1-current;card=cards[current]
    card.update(options())
    host.inert=true
    api.tween(p.duration*.82,t=>{
      light.seek(current?t:1-t)
      if(t===1)host.inert=false
    })
  }
  const stamps=views.map((view,i)=>{
    const stamp=api.el('button',{type:'button','aria-label':view,'aria-pressed':i===0},tray)
    const image=api.el('img',{src:photo(i)||null,alt:'',draggable:false},stamp)
    const mark=api.svg('svg',{viewBox:'0 0 32 32','aria-hidden':true},stamp)
    api.svg('circle',{cx:16,cy:16,r:15,fill:'var(--accent)'},mark)
    api.svg('path',{d:'M8 16L13 21L24 10',fill:'none',stroke:'currentColor','stroke-width':3},mark)
    api.on(stamp,'click',()=>{
      selected=i
      stamps.forEach((s,j)=>s.stamp.setAttribute('aria-pressed',j===i))
      change()
      status.hidden=true
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    return {image,stamp}
  })
  const hint=api.el('p',{},choice,single&&p.hint===meta.defaults.hint?p.read:p.hint)
  const row=api.el('div',{class:'row'},choice)
  const write=api.el('button',{type:'button'},row,p.write)
  const save=api.el('button',{type:'button',class:'save'},row)
  const down=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-linecap':'round',
    'stroke-width':1.7,'aria-hidden':true},save)
  api.svg('path',{d:'M12 2V16M6 10L12 16L18 10M3 16V21H21V16'},down)
  api.el('span',{},save,p.save)
  const status=api.el('p',{class:'status',role:'status',hidden:''},choice,p.error)
  save.hidden=!images.length
  const editor=api.el('div',{class:'editing',hidden:''},writing)
  const fields=['text','note','signature'].map((key,i)=>{
    const label=api.el('label',{},editor,p.fields?.[i]??meta.defaults.fields[i])
    return api.el(i===1?'textarea':'input',{maxlength:[18,92,18][i],autocomplete:'off',spellcheck:true},label)
  })
  const actions=api.el('div',{class:'row'},editor)
  const preview=api.el('button',{type:'button'},actions,p.preview)
  const cancel=api.el('button',{type:'button'},actions,p.cancel)
  function edit(active){
    choice.hidden=active;editor.hidden=!active;status.hidden=true
    fit()
    if(active)fields[0].focus({preventScroll:true})
    else write.focus({preventScroll:true})
  }
  api.on(write,'click',()=>{
    fields.forEach((field,i)=>field.value=[letter.text,letter.note,letter.signature][i])
    settle();card.seek(1);edit(true)
  })
  api.on(preview,'click',()=>{
    const [text,note,signature]=fields.map(field=>field.value.trim().replace(/\s+/g,' '))
    letter={text,note,signature,recipient:text===p.greeting?String(p.recipient):text}
    hint.textContent=p.keepsake;write.textContent=p.revise
    card.update(options());card.seek(1);edit(false)
  })
  api.on(cancel,'click',()=>edit(false))
  api.on(editor,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();edit(false)}})
  // Compose one printable image directly from the selected local pictures and plain text.
  function print(){
    const picture=stamps[selected].image,corner=stamps[(selected+1)%stamps.length].image
    if(!picture.naturalWidth||!corner.naturalWidth)throw Error('Missing photo')
    const print=api.el('canvas');print.width=1480;print.height=1850
    const c=print.getContext('2d')
    const font=(size,style='400')=>style+' '+size+'px '+p.font
    function fill(tone,x,y,w,h){c.fillStyle=tone;c.fillRect(x,y,w,h)}
    function image(im,x,y,w,h){
      const k=Math.max(w/im.naturalWidth,h/im.naturalHeight)
      const sw=w/k,sh=h/k
      c.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)/2,sw,sh,x,y,w,h)
    }
    function lines(text,width){
      const rows=[]
      let line=''
      for(const word of text.split(/\s+/)){
        const trial=line?line+' '+word:word
        if(line&&c.measureText(trial).width>width){rows.push(line);line=''}
        if(line)line+=' '
        for(const letter of Array.from(word)){
          if(line&&c.measureText(line+letter).width>width){rows.push(line);line=''}
          line+=letter
        }
      }
      if(line)rows.push(line)
      return rows
    }
    fill(p.paper,0,0,1480,1850)
    image(picture,36,36,1408,852)
    const fade=c.createLinearGradient(0,430,0,888)
    fade.addColorStop(0,'transparent');fade.addColorStop(1,p.ink)
    fill(fade,36,430,1408,458)
    c.fillStyle=p.paper;c.font=font(159,'italic 590')
    c.fillText(letter.text,96,784,1280)
    fill(p.accent,36,932,1408,3);fill(p.accent,846,1036,2,700)
    fill(p.accent,1162,1016,226,257)
    image(corner,1175,1029,200,231)
    let size=59,rows
    do{
      c.font=font(size)
      rows=lines(letter.note,681)
      if(rows.length*size*1.25<525||size<=13)break
      size-=2
    }while(true)
    c.fillStyle=p.ink
    rows.forEach((line,i)=>c.fillText(line,87,1116+i*size*1.25,680))
    c.fillStyle=p.accent;c.font=font(58,'italic 500');c.fillText(letter.signature,87,1720,680)
    c.fillStyle=p.ink;c.font=font(45,'500')
    letter.recipient.split('\n').slice(0,4).forEach((value,i)=>c.fillText(value,921,1430+i*75,466))
    c.font=font(32,'italic 490');c.fillText(name,921,1740,465)
    return print
  }
  const urls=root.ownerDocument.defaultView.URL
  let lastURL=null
  api.on(save,'click',()=>{
    status.hidden=true
    try{
      const picture=print()
      picture.toBlob(blob=>{
        if(api.signal.aborted)return
        if(!blob){status.hidden=false;fit();return}
        if(lastURL)urls.revokeObjectURL(lastURL)
        lastURL=urls.createObjectURL(blob)
        api.el('a',{href:lastURL,download:'weather-postcard.png'}).click()
      },'image/png')
    }catch{status.hidden=false;fit()}
  })
  function fit(){
    writing.style.fontSize='';heading.style.fontSize=''
    const panel=choice.hidden?editor:choice
    const getSize=el=>parseFloat(root.ownerDocument.defaultView.getComputedStyle(el).fontSize)
    const body=getSize(writing),title=getSize(heading)
    for(let i=1;i<=12&&panel.scrollHeight>writing.clientHeight;i++){
      writing.style.fontSize=body*(1-.042*i)+'px'
      heading.style.fontSize=title*(1-.05*i)+'px'
    }
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  return {
    seek(t){settle();card.seek(t)},
    play(){settle();card.play()},
    destroy(){api.stop();if(lastURL)urls.revokeObjectURL(lastURL)}
  }
}
