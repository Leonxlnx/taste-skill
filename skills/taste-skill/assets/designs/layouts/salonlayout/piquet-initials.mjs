export const meta={
  id:'piquet-initials',title:'Piquet initial sampler',kind:'layout',role:'chooser',brand:'Piquet',
  parts:['punto-croce'],tags:['embroidery','monogram','textiles','personalisation'],ratio:1.55,
  use:'Try the pattern for a cross-stitch monogram kit on the worktable, with four skeins and a printed alphabet to choose from.',
  interaction:'Choose an initial and a skein for a fresh pattern. Drag on the linen to stitch, start on a cross to unpick it, or use the arrow keys and Space. Reset restores the pattern.',
  defaults:{brandName:'Piquet',paper:'#fff4db',ink:'#182d36',accent:'#ba1c31',font:'"Bodoni Moda", Georgia, serif',images:['@material/0'],
    text:'P',palette:[['Currant','#bb1532'],['Cobalt','#174094'],['Pine','#17644c'],['Aubergine','#643154']],duration:2900}
}
export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .table,.backdrop{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
    .table{isolation:isolate;user-select:none;background:#923121}
    .backdrop{object-fit:cover;filter:saturate(.91) brightness(.89);pointer-events:none}
    .ring{position:absolute;left:0;top:0;width:106%;height:100%}
    .book{position:absolute;left:1.75%;width:21%;top:50%;height:min(84cqh,58cqw);min-height:0;
      transform:translateY(-50%) rotate(-4deg);filter:drop-shadow(.32cqmin .5cqmin .18cqmin #3512014d) drop-shadow(1cqmin 1.9cqmin 1.6cqmin #24090257)}
    .paper{position:absolute;inset:0;background:linear-gradient(93deg,#fff1,transparent 11%,#f2cd7a1f 65%,#4022060f),
      repeating-linear-gradient(3deg,#42110008 0 1px, transparent 1px 3px),var(--paper);
      mask:radial-gradient(circle at 50% 50%,#000 67%,transparent 72%) center center / 1.24cqmin 1.24cqmin repeat,
        linear-gradient(#000 0 0) center / calc(100% - 1cqmin) calc(100% - 1cqmin) no-repeat}
    .paper:before{content:'';position:absolute;inset:1.65cqmin;border:1px dashed currentColor;opacity:.63;pointer-events:none}
    .brand{position:absolute;top:5%;left:0;width:100%;height:20%;display:grid;place-items:center;align-content:center;gap:.45cqh;pointer-events:none}
    .brand strong{font:italic 780 min(5.55cqw,8.85cqh)/1 var(--font);letter-spacing:-.099em;color:var(--accent);padding-right:.1em}
    .brand small{font:630 min(1.25cqw,2cqh)/1.2 Manrope,Arial,sans-serif;letter-spacing:-.023em}
    .brand.named{padding-inline:9%;grid-template-columns:100%;grid-template-rows:minmax(0,1fr) auto}
    .brand.named strong{width:100%;height:100%;min-width:0;display:flex;align-items:center}
    .brand.named small{flex:none}
    .brand.named span{display:block;min-width:0;width:100%;line-height:1.06;text-align:center;text-wrap:balance;letter-spacing:-.06em}
    .alphabet{position:absolute;inset:29% 10% 18%;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(7,minmax(0,1fr))}
    .alphabet button,.skeins button{border:0;cursor:pointer;background:transparent;padding:0;position:relative;min-width:0;min-height:0}
    .alphabet button{display:grid;place-items:center;font:590 min(2.56cqw,4.07cqh)/1 var(--font)}
    .alphabet button[aria-pressed=true],.alphabet button:hover{color:var(--accent)}
    .alphabet button:before{content:'';position:absolute;inset:5% -4%;border:2px solid currentColor;border-radius:49% 53% 45% 54%;transform:rotate(-18deg);opacity:0}
    .alphabet button[aria-pressed=true]:before{opacity:1}
    .alphabet .reset{grid-column:span 2;font:600 clamp(11px,min(1.17cqw,1.9cqh),28px)/1.1 Manrope,Arial,sans-serif;text-decoration:underline;text-underline-offset:.2em}
    .instruction{position:absolute;top:84%;left:10%;width:80%;text-align:center;text-wrap:balance;font:480 clamp(11px,min(1.11cqw,1.85cqh),26px)/1.32 Manrope,Arial,sans-serif;letter-spacing:-.015em}
    .skeins{position:absolute;right:.7%;width:15.5%;height:74%;top:12%;display:grid;grid-template-rows:repeat(4,minmax(0,1fr));justify-items:center;align-items:center}
    .skeins button{display:block;width:90%;aspect-ratio:245/133;transform:rotate(var(--angle));transition:translate .32s ease,filter .32s ease;filter:drop-shadow(.28cqmin .48cqmin .18cqmin #25060480) drop-shadow(.75cqmin 1.1cqmin .83cqmin #2506044d)}
    .skeins button[aria-pressed=true]{translate:-10% 0}
    .skeins button:hover{translate:-12% -3%}
    .skeins svg{display:block;width:100%;height:100%;overflow:visible}
    .skeins .mark{opacity:0}
    .skeins [aria-pressed=true] .mark{opacity:1}
    @container (max-aspect-ratio:3/2){
      .ring{height:65cqw;top:50%;transform:translateY(-50%);mask:linear-gradient(transparent 0%,black 4% 95%,transparent)}
      .book{width:21.7%;left:1.3%;height:58cqw}
      .skeins{height:53cqw;top:50%;transform:translateY(-50%)}
    }
    @container (max-aspect-ratio:11/10){
      .ring{width:100%;left:0;height:min(60cqh,108cqw);top:36%;mask:linear-gradient(transparent 0%,black 4% 95%,transparent)}
      .book{left:4%;width:61%;height:36%;top:82%;transform:translateY(-50%) rotate(-3deg)}
      .brand{top:7%;height:21%;display:flex;justify-content:center;gap:3cqw}
      .brand.named{padding-inline:7%;gap:2.5cqw}
      .brand strong{font-size:min(9.2cqw,6.6cqh)}
      .brand small{max-width:10ch;text-align:center;font-size:clamp(11px,min(3cqw,2cqh),22px)}
      .alphabet{grid-template-columns:repeat(7,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));inset:31% 6.5% 22%}
      .alphabet button{font-size:min(5.2cqw,3.8cqh)}
      .alphabet .reset{font-size:clamp(10px,min(3.2cqw,2cqh),20px)}
      .instruction{top:81%;font-size:clamp(11px,min(2.9cqw,1.9cqh),20px);left:7%;width:86%}
      .skeins{top:82%;height:32%;right:2%;width:29%;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}
      .skeins button{width:min(17cqw,13cqh);transform:rotate(calc(var(--angle) * .55 + 90deg))}
      .skeins button[aria-pressed=true]{translate:0 -12%}
      .skeins button:hover{translate:0 -14%}
    }
    @container (max-aspect-ratio:7/10){
      .ring{top:43%;height:min(53cqh,106cqw)}
      .book{width:94%;left:3%;height:30%;top:84%;transform:translateY(-50%) rotate(-2.5deg)}
      .brand{height:22%;gap:5cqw}
      .brand strong{font-size:min(10.2cqw,5.3cqh)}
      .brand small{max-width:none;font-size:max(12px,min(3.65cqw,2.1cqh))}
      .alphabet{inset:31% 6% 17%}
      .alphabet button{font-size:min(6.7cqw,3.36cqh)}
      .instruction{top:85%;width:94%;left:3%}
      .skeins{top:9%;height:14%;width:97%;right:1.5%;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:100%}
      .skeins button{width:93%;transform:rotate(calc(var(--angle) - 12deg))}
      .skeins button[aria-pressed=true]{translate:0 12%}
      .skeins button:hover{translate:0 14%}
    }
  `)
  const e=api.el,s=api.svg
  const scene=e('div',{class:'table'},root)
  if(p.images?.[0])e('img',{src:p.images[0],alt:'',class:'backdrop',draggable:false},scene)
  const slot=e('div',{class:'ring'},scene)
  const book=e('div',{class:'book'},scene)
  e('div',{class:'paper'},book)
  const title=e('div',{class:'brand'},book)
  const heading=e('strong',{},title)
  e('small',{},title,'Monogram kit')
  if(brandName===meta.brand)heading.textContent=brandName
  else{
    title.classList.add('named')
    const imprint=e('span',{},heading,brandName)
    function fitName(){
      if(!heading.clientWidth)return
      imprint.style.fontSize=''
      for(let scale=.95;scale>.1;scale*=.93){
        if(imprint.scrollWidth<=imprint.clientWidth&&imprint.offsetHeight<=heading.clientHeight)break
        imprint.style.fontSize=scale+'em'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const rows=e('div',{class:'alphabet',role:'group','aria-label':'Choose the initial for a new pattern'},book)
  const rack=e('div',{class:'skeins',role:'group','aria-label':'Choose thread for a new pattern'},scene)
  const palette=meta.defaults.palette.map((d,i)=>[String(p.palette?.[i]?.[0]||d[0]),p.palette?.[i]?.[1]||d[1]])
  const abc=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  let letter=Math.max(0,abc.indexOf(String(p.text||'P').toUpperCase()[0])),colour=0
  const options=()=>({ink:palette[colour][1],accent:p.ink,paper:p.paper,font:p.font,text:abc[letter],images:p.images,duration:p.duration})
  const ring=api.part('punto-croce',slot,options())
  const letters=abc.map((char,i)=>{
    const button=e('button',{type:'button','aria-label':'Start '+char+' pattern'},rows,char)
    api.on(button,'click',()=>make(i,colour))
    return button
  })
  const reset=e('button',{type:'button',class:'reset','aria-label':'Reset hand stitches'},rows,'Reset')
  api.on(reset,'click',()=>make(letter,colour))
  e('div',{class:'instruction'},book,'Pick a pattern. Stitch on the linen.')
  const bobbins=palette.map(([label,shade],k)=>{
    const btn=e('button',{type:'button','aria-label':'Start fresh in '+label,title:label},rack)
    btn.style.setProperty('--angle',[-13,8,-9,16][k]+'deg')
    const svg=s('svg',{viewBox:'0 0 245 133','aria-hidden':'true'},btn)
    const defs=s('defs',{},svg)
    const grad=(name,stops)=>{
      const g=s('linearGradient',{id:name+k,x1:0,x2:0,y1:0,y2:1},defs)
      for(const [offset,color,opacity] of stops)s('stop',{offset,'stop-color':color,'stop-opacity':opacity??1},g)
      return 'url(#'+name+k+')'
    }
    const card=grad('card',[[0,'#efd3a7'],[.11,'#fff5dc'],[.49,'#ffecbd'],[.84,'#bd8b52'],[1,'#ffeece']])
    const gleam=grad('gleam',[[0,'#230901',.57],[.12,'#fff',.15],[.19,'#fff',.51],[.3,'#fff',.09],[.45,'#fff',.22],[.72,'#240409',.13],[.93,'#170605',.57],[1,'#fff',.3]])
    const shape='M14 13Q7 13 7 23V109Q7 119 17 119H37Q44 119 48 105H197Q202 119 209 119H229Q238 119 238 110V23Q238 13 228 13H208Q202 13 197 27H49Q46 13 39 13Z'
    s('path',{d:shape,fill:card,stroke:'#6f4128','stroke-width':1.4},svg)
    s('circle',{cx:24,cy:66,r:8,fill:'#291607'},svg)
    s('circle',{cx:24,cy:66,r:5,fill:shade},svg)
    s('text',{x:0,y:0,transform:'translate(222 66) rotate(90)','text-anchor':'middle',fill:'var(--ink)','font-family':'var(--font)','font-weight':700,'font-size':16,textLength:67,lengthAdjust:'spacingAndGlyphs'},svg,label)
    const silk='M48 23Q53 16 75 18L183 19Q198 20 199 32L201 96Q199 111 187 112L63 114Q45 111 44 96Z'
    s('path',{d:silk,fill:shade},svg)
    for(let i=0;i<67;i++){
      const x=48+i*2.23
      const d='M'+x+' '+(23+2*Math.sin(i*1.1))+' q'+(-4+Math.sin(i+k)*2.9)+' 53 '+(Math.cos(i*.5)*6.5)+' '+(87+Math.sin(i)*2.8)
      s('path',{d,fill:'none',stroke:i%2?'#fff':'#170709','stroke-opacity':i%2?.28:.29,'stroke-width':i%5===0?1.9:1},svg)
    }
    s('path',{d:silk,fill:gleam},svg)
    s('path',{d:'M66 110Q116 77 161 20M69 112Q127 67 164 20',fill:'none',stroke:shade,'stroke-width':3.3},svg)
    s('path',{d:'M68 110Q119 76 162 19',fill:'none',stroke:'#fff','stroke-opacity':.53,'stroke-width':1.3},svg)
    const mark=s('g',{class:'mark',transform:'translate(112 63) rotate(7)'},svg)
    s('path',{d:'M0 0L42 -38',stroke:'#aaa293','stroke-width':2.8},mark)
    s('path',{d:'M1 0L41 -39',stroke:'#fff','stroke-width':1.3},mark)
    s('circle',{cx:42,cy:-37,r:15,fill:'#33201262'},mark)
    s('circle',{cx:42,cy:-41,r:15,fill:'#ffd763',stroke:'#835620','stroke-width':1.7},mark)
    s('circle',{cx:38,cy:-47,r:4.7,fill:'#fffbe5'},mark)
    api.on(btn,'click',()=>make(letter,k))
    return btn
  })
  function sync(){
    letters.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===letter)))
    bobbins.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===colour)))
  }
  function make(i,k){
    letter=i;colour=k
    sync()
    ring.update(options())
    if(!api.reduced)api.tween(Math.min(+p.duration*.46,1260),t=>ring.seek(1-(1-t)**2))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,thread:k,initial:abc[i]},composed:true,bubbles:true}))
  }
  function finish(){api.stop();ring.seek(1)}
  api.on(slot,'pointerdown',finish,{capture:true})
  api.on(slot,'keydown',finish,{capture:true})
  function seek(t){ring.seek(t)}
  sync()
  return {seek,play:()=>api.tween(p.duration,seek)}
}
