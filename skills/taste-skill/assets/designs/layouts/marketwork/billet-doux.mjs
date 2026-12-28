export const meta={
  id:'billet-doux',title:'Billet doux seal press',kind:'layout',role:'chooser',brand:'Billet doux',
  parts:['lacquer-signet'],ratio:1.58,tags:['correspondence','paper','wax','personalisation'],
  use:'Pair an envelope with sealing wax, then press a personal die into the wax.',
  interaction:'Choose paper and wax, enter up to three initials and press the seal. Tap the envelope to strike the die again.',
  defaults:{brandName:'Billet doux',paper:'#0d332f',ink:'#ffedce',accent:'#ba2638',font:'Instrument Serif, Georgia, serif',text:'JL',
    stocks:[['Petal','#f0cfc6','#69223a'],['Oat','#f1e4c9','#665126'],['Mist','#c2d7dd','#27495b']],
    waxes:[['Garnet'],['Honey','#dda646'],['Juniper','#357466']],duration:1550}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,svg,on}=api
  api.css(`
    .counter{--width:min(60cqw,89cqh);position:absolute;inset:0;display:grid;grid-template-columns:1fr var(--width) 1fr;
      grid-template-rows:21% 56% 23%;grid-template-areas:"name name name" "stock cover wax" "form form form";place-items:center;
      background:radial-gradient(ellipse at 38% 30%,#faf9cc0f,transparent 71%),linear-gradient(100deg,#0001,transparent 35%,#0001)}
    .name{grid-area:name;display:flex;align-items:center;font-size:min(8.7cqw,12.3cqh);line-height:1;letter-spacing:-.043em;gap:.31em}
    .name svg{height:.92em;width:1.44em;flex:none}
    .name svg:last-child{transform:scaleX(-1)}
    .letter{grid-area:cover;position:relative;width:100%;aspect-ratio:1.61;box-shadow:0 .2cqmin .4cqmin #010b0ab0,
      .5cqmin 1.6cqmin 2.8cqmin #0006,.85cqmin 4cqmin 6cqmin #07131260}
    .letter:before,.letter:after{content:'';position:absolute;inset:0;pointer-events:none}
    .letter:before{background:var(--stock);transform:translate(.08%,.7%);filter:brightness(.7)}
    .letter:after{box-shadow:inset 1px 1px 1px #fff9,inset -1px -1px 1px #61343440}
    .die{position:absolute;inset:0}
    button{padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
    .stock,.wax{height:100%;width:95%;display:grid;align-content:space-between;justify-items:center;gap:1cqh;text-align:center}
    .stock{grid-area:stock;justify-self:end}.wax{grid-area:wax;justify-self:start}
    .stock strong,.wax strong,.form label{font:400 min(2.85cqw,4.55cqh)/1 var(--font);letter-spacing:-.02em}
    .stock button,.wax button{font:500 min(1.46cqw,2.1cqh)/1.2 'DM Sans',system-ui,sans-serif;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.82cqh;min-width:55%}
    .chip{width:min(5.2cqw,7.9cqh);height:min(5.2cqw,7.9cqh);position:relative;display:grid;place-items:center;
      transition:transform .28s ease}
    button:hover .chip{transform:translateY(-.46cqh)}
    .chip:after{content:'';position:absolute;inset:-.46cqh;box-shadow:inset 0 0 0 1.5px currentColor;opacity:0}
    [aria-pressed=true] .chip:after{opacity:1}
    .stock .chip{width:min(6cqw,9.7cqh);height:min(4.5cqw,7.18cqh)}
    .chip i{position:absolute;display:block;inset:0;background:linear-gradient(151deg,#fff1,transparent 56%,#2a10140a),
      repeating-linear-gradient(5deg,#0001 0 .4px,transparent 1px 3.5px),var(--stock);
      box-shadow:1px 1px 0 #46262940,2px 3px 4px #04131177,inset 0 1px 1px #fffa}
    .chip i:after{content:'';position:absolute;inset:0 0 38%;
      background:linear-gradient(151deg,#ffffff4a,#fff3 79%,#713b3921),var(--stock);clip-path:polygon(0 0,100% 0,100% 9%,50% 100%,0 9%)}
    .wax .chip:after{border-radius:50%}
    .chip svg{display:block;width:100%;height:100%;filter:drop-shadow(1px 3px 2px #03151299)}
    .form{grid-area:form;display:flex;align-items:center;justify-content:center;gap:2.1cqw}
    .form input{background:none;text-align:center;border:none;border-bottom:1px solid currentColor;border-radius:0;color:inherit;
      width:2.8em;padding:.07em 0 .07em .12em;letter-spacing:.12em;font:500 min(4.55cqw,6.65cqh)/1.1 'Bodoni Moda',Georgia,serif}
    .form button{font:600 min(1.7cqw,2.65cqh)/1.25 'DM Sans',Arial,sans-serif;letter-spacing:-.028em;
      display:flex;align-items:center;justify-content:center;gap:.65em;color:var(--paper);background:var(--ink);
      padding:.8em 1.45em;clip-path:polygon(.6em 0,calc(100% - .6em) 0,100% .6em,100% calc(100% - .6em),calc(100% - .6em) 100%,.6em 100%,0 calc(100% - .6em),0 .6em)}
    .form button:focus-visible{outline-offset:-.55em}
    .form button:hover{background:white}
    .form button:disabled{opacity:.5;cursor:default}
    .form button svg{height:1.38em;width:1.38em;transition:transform .3s ease}
    .form button:active svg{transform:translateY(.17em)}
    @container(aspect-ratio < 11/10){
      .counter{grid-template-columns:1fr 1fr;grid-template-rows:16% 35% 24% 25%;grid-template-areas:"name name" "cover cover" "stock wax" "form form"}
      .name{font-size:min(12.2cqw,9.4cqh);gap:.19em}
      .name svg{width:1.28em}
      .letter{width:min(91cqw,55cqh)}
      .stock,.wax{align-self:center;justify-self:center;width:92%;height:auto;grid-template-columns:repeat(3,1fr);gap:2.25cqh 0}
      .stock strong,.wax strong{grid-column:span 3;font-size:min(7cqw,4cqh)}
      .stock button,.wax button{width:100%;min-height:44px;font-size:min(3.12cqw,2.03cqh);gap:1.15cqh}
      .chip{width:min(10.3cqw,7.4cqh);height:min(10.3cqw,7.4cqh)}
      .stock .chip{width:min(11.25cqw,8cqh);height:min(8.75cqw,6.28cqh);margin-block:min(.78cqw,.56cqh)}
      .form{width:100%;display:grid;grid-template-columns:max-content max-content;gap:1.8cqh 5cqw;justify-items:center}
      .form input{font-size:min(8cqw,4.6cqh)}
      .form label{font-size:min(7cqw,4cqh)}
      .form button{grid-column:span 2;font-size:min(4.5cqw,2.74cqh);min-width:53cqw}
    }
  `)
  const table=el('div',{class:'counter'},root)
  const name=el('div',{class:'name'},table)
  // Two engraved swallows carry the name, each wing cut from the counter colour.
  function swallow(){
    const mark=svg('svg',{viewBox:'0 0 190 120','aria-hidden':true},name)
    const cut=(d,fill='currentColor')=>svg('path',{d,fill},mark)
    cut('M109 65Q86 26 38 6Q67 27 68 42Q77 57 97 70ZM92 78C65 66 40 77 7 110Q36 92 58 94L30 116Q65 98 99 97C127 99 142 90 157 74L181 72L164 67C153 50 131 55 118 63C107 63 82 18 2 2Q40 15 46 32L32 27L58 46L42 42Q68 65 91 73Z')
    cut('M57 25Q85 38 109 67Q83 45 57 25M61 40Q85 54 100 72Q77 54 61 40M114 77Q142 67 153 72Q140 76 129 88Q131 80 114 77M68 90Q110 89 125 83Q104 95 68 90','var(--paper)')
    svg('circle',{cx:151,cy:64,r:2.5,fill:'var(--paper)'},mark)
    svg('path',{d:'M175 69Q184 86 165 92Q152 96 157 102Q163 111 186 94M179 69Q185 58 168 48Q155 42 160 35Q164 30 180 38',fill:'none',stroke:'currentColor','stroke-width':1.8},mark)
  }
  swallow();el('span',{},name,brandName);swallow()
  if(brandName!==meta.brand){
    // Size the entire engraving so both swallows remain in the margin.
    name.style.width='max-content'
    name.style.whiteSpace='nowrap'
    function fitName(){
      name.style.fontSize=''
      const limit=table.clientWidth*.91,natural=name.offsetWidth
      if(limit>0&&natural>limit){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(name).fontSize)
        name.style.fontSize=size*limit/natural+'px'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const stock=el('div',{class:'stock',role:'group','aria-label':'Envelope colour'},table)
  const letter=el('div',{class:'letter'},table),host=el('div',{class:'die'},letter)
  const wax=el('div',{class:'wax',role:'group','aria-label':'Sealing wax'},table)
  const form=el('form',{class:'form'},table)
  el('label',{for:'billet-initials'},form,'Your initials')
  const input=el('input',{id:'billet-initials',autocomplete:'off',spellcheck:'false',autocapitalize:'characters',maxlength:3,required:''},form)
  const imprint=el('button',{type:'submit'},form)
  const icon=svg('svg',{viewBox:'0 0 40 40','aria-hidden':true},imprint)
  svg('path',{d:'M5 33v-5q0-5 5-5h6c4-7-3-10-3-14A7 7 0 0 1 27 9c0 4-7 7-3 14h6q5 0 5 5v5ZM5 36h30',fill:'currentColor',stroke:'currentColor','stroke-width':1.7},icon)
  el('span',{},imprint,'Press seal')
  const read=(key)=>meta.defaults[key].map((row,i)=>row.map((v,j)=>p[key]?.[i]?.[j]||v))
  const stocks=read('stocks'),waxes=read('waxes')
  waxes[0][1]=p.accent
  const letters=value=>Array.from(String(value).toUpperCase().replace(/[^\p{L}]/gu,'')).slice(0,3).join('')
  let selected=0,colour=0,text=letters(p.text)||'JL'
  let pair=[text,text],inks=[0,0]
  input.value=text
  el('strong',{},stock,'Paper');el('strong',{},wax,'Wax')
  const papers=stocks.map(([name,color],i)=>{
    const b=el('button',{type:'button'},stock)
    const chip=el('span',{class:'chip'},b)
    chip.style.setProperty('--stock',color)
    el('i',{},chip);el('span',{},b,name)
    on(b,'click',()=>{selected=i;apply(pair[1],inks[1],false)})
    return b
  })
  const paints=waxes.map(([name,color],i)=>{
    const b=el('button',{type:'button'},wax)
    const chip=el('span',{class:'chip'},b)
    const bead=svg('svg',{viewBox:'0 0 80 80','aria-hidden':true},chip)
    const gradient=svg('radialGradient',{id:'billet-bead-'+i,cx:'.38',cy:'.25',r:'.8'},svg('defs',{},bead))
    for(const [offset,c,v] of [[0,'#fff5ce',.48],[.44,'#ffffff',0],[.8,'#31050b',.26],[1,'#13060a',.67]])svg('stop',{offset,'stop-color':c,'stop-opacity':v},gradient)
    const d='M4 35Q5 23 14 15C20 7 31 5 41 5C57 1 62 12 70 21C78 26 78 42 75 54C71 68 61 70 49 75Q36 79 21 72C10 71 0 57 4 35Z'
    svg('path',{d,fill:color},bead)
    svg('path',{d,fill:'url(#billet-bead-'+i+')'},bead)
    svg('path',{d:'M13 30Q17 14 34 12Q18 19 13 30M44 69Q62 67 68 51Q65 69 44 69',fill:'#ffecbe88'},bead)
    el('span',{},b,name)
    on(b,'click',()=>apply(pair[1],i,true))
    return b
  })
  function flag(){
    letter.style.setProperty('--stock',stocks[selected][1])
    papers.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))
    paints.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===colour)))
  }
  const opts=()=>({paper:stocks[selected][1],ink:stocks[selected][2],accent:waxes[colour][1],marks:[text,text],duration:p.duration})
  const die=api.part('lacquer-signet',host,opts())
  function announce(){
    root.dispatchEvent(new CustomEvent('select',{detail:{index:selected*3+colour,initials:text,stock:stocks[selected][0],wax:waxes[colour][0]},bubbles:true,composed:true}))
  }
  function seek(t){
    const j=t<.49?0:1
    if(text!==pair[j]||colour!==inks[j]){text=pair[j];colour=inks[j];die.update(opts());flag()}
    die.seek(t)
  }
  function apply(value,index,press){
    api.stop()
    if(!press){text=value;colour=index}
    pair=[text,value];inks=[colour,index]
    die.update(opts());flag()
    if(press)api.tween(p.duration,t=>{seek(t);if(t===1)announce()})
    else announce()
  }
  on(input,'input',()=>{input.value=letters(input.value);imprint.disabled=!input.value})
  on(input,'focus',()=>input.select())
  on(form,'submit',e=>{e.preventDefault();const v=letters(input.value);if(v)apply(v,inks[1],true)})
  on(host,'pointerdown',api.stop,true)
  on(host,'keydown',api.stop,true)
  on(host,'select',e=>{
    if(!e.detail?.value)return
    e.stopPropagation()
    text=letters(e.detail.value)||text;input.value=text;imprint.disabled=false
    pair=[text,text];inks=[colour,colour];announce()
  })
  flag()
  return {seek,play(){api.tween(p.duration,seek)}}
}
