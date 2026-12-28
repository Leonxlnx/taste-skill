export const meta={
  id:'bend-radial',title:'Bend · Type in the round',brand:'Bend',kind:'layout',role:'feature',
  parts:['carbon-copies'],ratio:1.55,tags:['type','monogram','radial repeat','rotation','vector editor'],
  use:'Turn a single typed character into a radial monogram. All the copies stay linked to the source letter and share the same pivot.',
  interaction:'Select the large initial and type a character. Adjust the number of copies with minus and plus. Drag the ring or use the arrow keys to change its sweep. Switch between a fan and a full circle.',
  defaults:{brandName:'Bend',paper:'#ffbfd5',ink:'#29146e',accent:'#c8194c',font:'DM Sans, Arial, sans-serif',
    face:'Bodoni Moda, Georgia, serif',text:'R',copies:8,sweep:267,duration:3500}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .impose{position:absolute;inset:0;--type:min(2.05cqw,3.55cqh);font-size:var(--type);font-weight:550;letter-spacing:-.04em}
    .bend{display:block;position:absolute;left:5cqw;top:7.6cqh;width:min(11cqw,19cqh)}
    .ring{position:absolute;left:35%;width:70%;height:100%;top:0}
    .source{position:absolute;z-index:1;top:47%;transform:translateY(-50%);left:3.3cqw;width:35.3cqw;
      display:flex;align-items:center;justify-content:space-between;font-size:min(19.2cqw,32cqh)}
    .original{display:flex;align-items:center;justify-content:center;position:relative;
      width:17.2cqw;height:1.21em;cursor:text}
    .original input{background:none;border:0;border-radius:0;padding:0;outline:none;
      min-width:0;width:100%;height:100%;line-height:1.14;font-weight:400;letter-spacing:-.035em;
      caret-color:var(--accent);text-align:center;appearance:none}
    .original input::selection{color:var(--paper);background:var(--accent)}
    .original::after{content:'';position:absolute;bottom:0;left:10%;width:80%;height:max(2px,.011em);
      background:var(--accent);transform-origin:left center}
    .original:hover::after,.original:focus-within::after{height:max(3px,.021em)}
    .original svg{position:absolute;bottom:0;right:9%;width:.125em;height:.125em;transform:translate(25%,-50%);color:var(--accent);pointer-events:none}
    .original:focus-within svg{visibility:hidden}
    .times{width:.18em;height:.18em;flex:none}
    .count{display:flex;flex-direction:column;align-items:center;width:12cqw;gap:.03em}
    output{font-size:.64em;line-height:1;letter-spacing:-.085em;font-weight:500;
      padding-right:.085em;font-variant-numeric:tabular-nums}
    button{border:0;background:none;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center;
      min-height:min(44px,9cqh);letter-spacing:inherit;gap:.47em;font-weight:600}
    .count button{width:max(40px,.29em);height:max(40px,.21em);font-size:1em}
    .count svg{width:.127em;height:.127em;min-width:16px;min-height:16px}
    button:hover{color:var(--accent)}
    button:disabled{color:var(--ink);opacity:.28;cursor:default}
    .controls{position:absolute;bottom:7.3%;left:5.2%;display:flex;flex-direction:column;align-items:flex-start;gap:1.5cqh}
    .controls p{margin:0;line-height:1.15;max-width:15.5em;text-wrap:balance}
    .controls svg{height:1.17em;width:1.17em}
    .controls button{color:var(--accent)}
    .controls button:hover{text-decoration:underline;text-underline-offset:.18em}
    @container (max-aspect-ratio: 1/1){
      .impose{--type:min(4.5cqw,2.7cqh)}
      .bend{top:11.2%;left:6cqw;width:min(21cqw,13cqh);transform:translateY(-50%)}
      .source{top:11.2%;left:auto;right:5.25cqw;width:60cqw;font-size:min(19.5cqw,15cqh)}
      .original{width:1.04em}
      .original svg{width:.21em;height:.21em}
      .times{width:.25em;height:.25em}
      .count{width:1.56em;flex-direction:row;justify-content:space-between}
      .count button{height:max(35px,.49em);width:max(28px,.37em)}
      .count svg{width:.2em;height:.2em}
      output{font-size:.55em}
      .ring{width:119%;height:60%;left:-6.6%;top:23%}
      .controls{left:4%;right:4%;bottom:3.8%;align-items:center;gap:1cqh;text-align:center}
      .controls p{max-width:100%}
      .controls button{min-height:min(40px,6cqh)}
    }
    @container (max-aspect-ratio: 3/5){
      .source{width:61cqw}
      .ring{top:21%;height:59%}
      .controls{bottom:4.7%;gap:1.7cqh}
      .controls p{max-width:15em;font-size:1.12em}
    }
    .bend.named span{display:block;width:100%;min-width:0;font:900 20px/.98 Archivo,"Arial Black",sans-serif;
      letter-spacing:-.056em;text-wrap:wrap;overflow-wrap:normal}
    .bend.named{display:flex;align-items:center;width:min(28cqw,45cqh);height:min(5.2cqw,8cqh)}
    @container (max-aspect-ratio: 1/1){
      .bend.named{width:25cqw;height:min(17cqw,13cqh)}
    }
  `)
  function bend(parent){
    if(brandName!==meta.brand){
      const lockup=api.el('div',{class:'bend named',role:'img','aria-label':brandName},parent)
      const title=api.el('span',{dir:'auto','aria-hidden':true},lockup,brandName)
      function fit(){
        const w=lockup.clientWidth,h=lockup.clientHeight
        if(!w||!h)return
        let min=0,max=h
        for(let i=0;i<11;i++){
          const size=(min+max)/2
          title.style.fontSize=size+'px'
          if(title.scrollWidth>w||title.offsetHeight>h)max=size
          else min=size
        }
        title.style.fontSize=min*.97+'px'
      }
      api.resize(fit)
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
      return lockup
    }
    const mark=api.svg('svg',{class:'bend',viewBox:'0 0 473 156',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},parent)
    const letters=[
      'M0 4H68C99 4 116 18 116 42Q116 66 94 74C112 78 122 90 122 109C122 139 103 153 72 153H0ZM42 37V62H60C69 62 74 57 74 49S68 37 59 37ZM42 91V120H62C74 120 79 115 79 105S72 91 61 91Z',
      'M236 105H163C164 119 171 126 183 126Q196 126 201 115H236C230 141 211 156 182 156C146 156 124 133 124 98C124 63 148 39 181 39C218 39 239 64 236 105ZM163 85H198Q197 69 181 69Q166 69 163 85Z',
      'M242 42H281V57Q292 39 315 39C339 39 351 54 351 79V153H310V90Q310 73 297 73Q283 73 283 91V153H242Z',
      'M433 0H473V153H434V138Q424 156 402 156C374 156 356 132 356 97C356 63 374 39 402 39Q422 39 433 55ZM396 97Q396 123 415 123Q434 123 434 97Q434 72 415 72Q396 72 396 97Z'
    ]
    letters.forEach(d=>api.svg('path',{d},mark))
    return mark
  }
  const scene=api.el('div',{class:'impose'},root)
  bend(scene)
  const one=v=>Array.from(String(v??'').trim())[0]||'R'
  const limit=n=>Math.round(360-360/n)
  let letter=one(p.text),copies=Math.max(4,Math.min(14,Math.round(Number(p.copies)||8)))
  let sweep=Math.max(84,Math.min(limit(copies),Math.round(Number(p.sweep)||267)))
  const formula=api.el('div',{class:'source'},scene)
  const source=api.el('label',{class:'original'},formula)
  const input=api.el('input',{'aria-label':'Letter to repeat',type:'text',value:letter,autocomplete:'off',
    autocapitalize:'characters',spellcheck:'false',enterkeyhint:'done'},source)
  input.style.fontFamily=p.face
  const edit=api.svg('svg',{viewBox:'0 0 24 24',fill:'currentColor','aria-hidden':true},source)
  api.svg('path',{d:'M2 22L3.5 16L15 4.5L19.5 9L8 20.5ZM16.3 3.2L18.6 1Q19.3 .3 20.2 1.2L22.8 3.8Q23.7 4.7 23 5.4L20.8 7.7Z'},edit)
  const times=api.svg('svg',{class:'times',viewBox:'0 0 24 24','aria-hidden':true},formula)
  api.svg('path',{d:'M2 2L22 22M2 22L22 2',fill:'none',stroke:'currentColor','stroke-width':3},times)
  const count=api.el('div',{class:'count',role:'group','aria-label':'Number of copies'},formula)
  function step(label,delta){
    const button=api.el('button',{type:'button','aria-label':label},count)
    const icon=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},button)
    api.svg('path',{d:'M1 12H23'+(delta>0?'M12 1V23':''),stroke:'currentColor','stroke-width':2.65},icon)
    api.on(button,'click',()=>{
      api.stop()
      const full=sweep===limit(copies)
      copies=Math.max(4,Math.min(14,copies+delta))
      sweep=full?limit(copies):Math.min(sweep,limit(copies))
      replace()
    })
    return button
  }
  const minus=step('Fewer copies',-1)
  const total=api.el('output',{'aria-label':'Copies'},count)
  const plus=step('More copies',1)
  const host=api.el('div',{class:'ring'},scene)
  const ring=api.part('carbon-copies',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.face,text:letter,copies,sweep})
  const controls=api.el('div',{class:'controls'},scene)
  api.el('p',{},controls,'Type a letter, then turn the ring.')
  const action=api.el('button',{type:'button'},controls)
  const target=api.svg('svg',{viewBox:'0 0 32 32',fill:'none',stroke:'currentColor','stroke-width':2.2,'aria-hidden':true},action)
  const rim=api.svg('path',{},target)
  api.svg('circle',{fill:'currentColor',stroke:'none',r:2.4,cx:16,cy:16},target)
  const label=api.el('span',{},action)
  function display(){
    const full=sweep===limit(copies)
    const title=full?'Make a half circle':'Make a full circle'
    if(label.textContent!==title){
      label.textContent=title
      rim.setAttribute('d',full?'M3 16A13 13 0 0 1 29 16H3Z':'M3 16A13 13 0 1 1 29 16A13 13 0 1 1 3 16Z')
    }
    if(total.textContent!==String(copies))total.textContent=String(copies)
    minus.disabled=copies===4
    plus.disabled=copies===14
    input.style.fontSize=/[WMwm@%]/u.test(letter)?'.76em':'1em'
  }
  function replace(){
    display()
    ring.update({text:letter,copies,sweep})
    root.dispatchEvent(new CustomEvent('select',{detail:{index:copies-4,text:letter,sweep},bubbles:true,composed:true}))
  }
  api.on(action,'click',()=>{api.stop();sweep=sweep===limit(copies)?180:limit(copies);replace()})
  for(const name of ['pointerdown','keydown'])api.on(host,name,api.stop,true)
  api.on(host,'input',e=>{
    if(Number.isFinite(e.detail?.sweep)){sweep=e.detail.sweep;display()}
  })
  api.on(input,'focus',()=>{api.stop();input.select()})
  api.on(input,'click',()=>input.select())
  function type(e){
    if(e.isComposing)return
    const text=Array.from(String(e.data||input.value).trim())
    if(!text.length)return
    letter=text[text.length-1]
    input.value=letter
    input.select()
    replace()
  }
  api.on(input,'input',type)
  api.on(input,'compositionend',type)
  api.on(input,'blur',()=>{input.value=letter})
  api.on(input,'keydown',e=>{if(e.key==='Enter'||e.key==='Escape')input.blur()})
  display()
  function seek(t){ring.seek(t)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
