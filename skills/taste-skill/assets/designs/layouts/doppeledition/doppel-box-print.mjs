export const meta={
  id:'doppel-box-print',title:'Doppel box print',brand:'Doppel',role:'ending',kind:'layout',
  tags:['eyewear','packaging','lettering','personalisation'],parts:['split-case'],ratio:1.55,
  use:'Try a short name and a paper colour on the sun collection box before choosing a gift wrap.',
  interaction:'Edit the large name on the hanging tag and choose a paper sample. Turn the box by dragging or using the arrows. Tap the box to lift its lid.',
  defaults:{brandName:'Doppel',paper:'#0f0f0e',ink:'#f6f7f2',accent:'#eaff54',font:'Archivo, Arial, sans-serif',
    images:['@fashion/9'],alt:'A model in dark round sunglasses and a leather jacket',text:'DOPPEL',colours:['Citron','Chalk','Ink'],duration:3600}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const e=api.el,s=api.svg
  api.css(`
    .wrap{position:absolute;inset:0;background:var(--paper);isolation:isolate;color:var(--ink);--s:min(35.6cqw,52cqh)}
    .portrait{position:absolute;inset:0 auto 0 0;width:45%;overflow:hidden}
    .portrait img{position:absolute;display:block;max-width:none;object-fit:cover;filter:grayscale(1) contrast(1.11)}
    .portrait::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,#0006,transparent 58%)}
    .case{position:absolute;width:69%;height:79%;top:24.5%;left:-2.2%}
    .line{position:absolute;width:100%;height:100%;inset:0;pointer-events:none;overflow:visible}
    .tag{position:absolute;top:15.5%;left:77%;width:var(--s);height:calc(var(--s)*1.375);transform-origin:50% 9.5%;color:var(--paper);filter:drop-shadow(.6cqmin 2.4cqmin 1.15cqmin #0006)}
    .stock{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .ink{position:absolute;left:8.5%;right:8.5%;top:23%;height:66%;display:flex;flex-direction:column;justify-content:space-between}
    .edit{display:block;cursor:text}
    .legend{display:flex;align-items:center;justify-content:space-between;gap:3%;font-size:clamp(14px,calc(var(--s)*.063),48px);font-weight:550;letter-spacing:-.042em;line-height:1.1}
    .legend svg{flex:none;width:1em;height:1em}
    .legend .choice{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:51%;text-align:right}
    input{border:none;background:none;width:100%;padding:0;margin:calc(var(--s)*.028) 0 0 -.03em;text-transform:uppercase;display:block;font-weight:840;letter-spacing:-.079em;line-height:1;height:calc(var(--s)*.23);min-width:0;caret-color:var(--paper);border-radius:0}
    input::selection{background:var(--accent);color:var(--paper)}
    input:focus-visible{outline:none;box-shadow:inset 0 -2px var(--paper)}
    input::placeholder{color:inherit;opacity:.5}
    .slips{display:grid;grid-template-columns:repeat(3,1fr);margin:calc(var(--s)*.058) 0 0;gap:5%}
    button{position:relative;cursor:pointer;background:none;padding:0;border:none;min-width:0;min-height:44px;height:calc(var(--s)*.202);color:var(--fg);isolation:isolate;touch-action:manipulation}
    button::before,button::after{content:'';position:absolute;inset:0;background:var(--bg);z-index:-1;box-shadow:inset 0 0 0 1px #0001;transition:transform .23s ease}
    button::before{background:#0002;transform:translate(.025em,.19em);filter:blur(.095em)}
    button::after{background:linear-gradient(115deg,#fff1,transparent 40%,#0001),var(--bg)}
    button svg{display:block;margin:auto;width:48%;height:64%;opacity:0;transition:transform .23s ease}
    button[aria-pressed=true] svg{opacity:1}
    button:hover::after,button:hover svg{transform:translateY(-8%) rotate(-3deg)}
    button:focus-visible{outline-color:var(--paper)}
    @container(max-aspect-ratio:1/1){
      .wrap{--s:min(83cqw,44cqh)}
      .portrait{height:48%;width:100%}
      .case{width:93%;height:40%;left:-4%;top:14%}
      .tag{top:51%;left:51%;width:var(--s);height:calc(var(--s)*1.015);transform-origin:50% 10.5%}
      .ink{top:25%;height:66%;left:8%;right:8%}
      .legend{font-size:clamp(14px,calc(var(--s)*.055),40px)}
      input{height:calc(var(--s)*.205);margin-top:calc(var(--s)*.016)}
      .slips{margin-top:calc(var(--s)*.035)}
      button{height:calc(var(--s)*.16)}
    }
    @container(max-height:520px) and (min-aspect-ratio:1/1){
      .wrap{--s:54cqh}
      .tag{top:13%;left:75%}
      .legend{font-size:max(11px,3.2cqh)}
      button{min-height:24px}
    }
  `)
  const stage=e('div',{class:'wrap'},root)
  const portrait=e('div',{class:'portrait'},stage)
  const picture=e('img',{src:p.images?.[0],alt:p.images?.[0]?String(p.alt??''):'',draggable:false},portrait)
  const rope=s('svg',{class:'line','aria-hidden':true,fill:'none','stroke-linecap':'round'},stage)
  function thread(host){
    return [['#0008',5],['#aba99b',3],['var(--ink)',1.55]].map(([stroke,weight],i)=>
      s('path',{stroke,'stroke-width':weight,transform:'translate('+(i===0?1:0)+' '+(i===0?2:0)+')'},host))
  }
  const knot=thread(rope)
  const carton=e('div',{class:'case'},stage)
  const trims=[[p.accent,p.paper],[p.ink,p.paper],[p.paper,p.ink]]
  const names=meta.defaults.colours.map((v,i)=>String(p.colours?.[i]||v))
  const imprint=brandName.toUpperCase()
  const lettering=p.text===meta.defaults.text?imprint:String(p.text??'').trim()||imprint
  const limit=brandName===meta.brand?10:Math.max(10,imprint.length,lettering.length)
  const initial=lettering.slice(0,limit)
  const box=api.part('split-case',carton,{text:initial,paper:'transparent',ink:p.paper,accent:p.accent,font:p.font,duration:p.duration*.65})
  const tag=e('div',{class:'tag',role:'group','aria-label':'Personalise the box preview'},stage)
  const stock=s('svg',{class:'stock','aria-hidden':true},tag)
  const defs=s('defs',{},stock)
  const sheen=s('linearGradient',{id:'wrap-stock',x1:'0%',x2:'82%',y1:'0%',y2:'100%'},defs)
  for(const [offset,color,opacity] of [[0,'#000',.085],[.14,'#fff',.25],[.5,'#fff',.02],[1,'#000',.07]])
    s('stop',{offset,'stop-color':color,'stop-opacity':opacity},sheen)
  const cuts=['var(--ink)','url(#wrap-stock)'].map(fill=>s('path',{fill,'fill-rule':'evenodd'},stock))
  const grommet=s('g',{},stock)
  for(const [r,stroke,width] of [[15,'#272720',8],[17,'#7d7e76',2.4],[14,'#d7d8ca',2.3],[11,'#76796d',1.8]])
    s('circle',{r,stroke,'stroke-width':width,fill:'none'},grommet)
  const tail=thread(grommet)
  for(const part of tail)part.setAttribute('d','M1 -2C-21 -12 -36 -1 -26 8C-17 17 -8 3 2 -1Q17 12 37 -9')
  const inset=e('div',{class:'ink'},tag)
  const label=e('label',{class:'edit'},inset)
  const writing=e('span',{class:'legend'},label,'Box lettering')
  const pen=s('svg',{viewBox:'0 0 26 26','aria-hidden':true,stroke:'currentColor',fill:'none','stroke-width':1.9},writing)
  s('path',{d:'M3 17L18 2L24 8L9 23L2 24ZM14 6L20 12M3 17L9 23'},pen)
  const input=e('input',{type:'text',value:initial,spellcheck:false,autocomplete:'off',maxlength:limit,placeholder:imprint,'aria-label':'Box lettering, up to '+limit+' characters'},label)
  const chooser=e('div',{},inset)
  const legend=e('div',{class:'legend'},chooser,'Paper colour')
  const choice=e('span',{class:'choice'},legend,names[0])
  const slips=e('div',{class:'slips',role:'group','aria-label':'Paper colour'},chooser)
  let selected=0,time=0
  const samples=names.map((name,i)=>{
    const button=e('button',{type:'button','aria-label':name,'aria-pressed':String(i===0)},slips)
    button.style.setProperty('--bg',trims[i][0])
    button.style.setProperty('--fg',trims[i][1])
    const check=s('svg',{viewBox:'0 0 25 25','aria-hidden':true},button)
    s('path',{stroke:'currentColor','stroke-width':2.8,fill:'none',d:'M2 13L9 20L23 5'},check)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',ev=>{
      const key={Home:0,End:2,ArrowLeft:(i+2)%3,ArrowRight:(i+1)%3}
      if(!Object.hasOwn(key,ev.key))return
      ev.preventDefault();const n=key[ev.key]
      samples[n].focus({preventScroll:true});choose(n)
    })
    return button
  })
  const measure=e('canvas').getContext('2d')
  function fit(){
    measure.font='840 100px '+p.font
    const width=Math.max(1,measure.measureText((input.value.trim()||imprint).toUpperCase()).width)
    input.style.fontSize=Math.max(1,Math.min(tag.clientWidth*.203,98*input.clientWidth/width))+'px'
  }
  function preview(){
    api.stop()
    box.update({text:input.value.trim().toUpperCase()||imprint,accent:trims[selected][0],ink:trims[selected][1]})
    box.seek(time)
  }
  function choose(i){
    selected=i
    samples.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)))
    choice.textContent=names[i]
    preview()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},composed:true,bubbles:true}))
  }
  api.on(input,'focus',()=>input.select())
  api.on(input,'input',()=>{fit();preview()})
  api.on(input,'keydown',ev=>{
    if(ev.key==='Escape'){input.value=initial;fit();preview();input.select()}
    if(ev.key==='Enter'){ev.preventDefault();input.blur()}
  })
  api.on(carton,'pointerdown',api.stop)
  api.on(carton,'keydown',api.stop)
  let portraitMode=false
  function pose(t){
    time=t
    const a=portraitMode?-3.8:5.7
    tag.style.transform='translateX(-50%) rotate('+(a+4.5*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t))+'deg)'
  }
  api.resize((w,h)=>{
    w=w||1;h=h||1
    portraitMode=w<=h
    const imageW=Math.max(1,portrait.clientWidth),imageH=Math.max(1,portrait.clientHeight)
    const span=Math.max(imageW*(portraitMode?1.25:1.03),imageH*.73)
    picture.style.width=span+'px';picture.style.height=1.5*span+'px'
    picture.style.left=Math.min(0,Math.max(imageW-span,(portraitMode?.59:.49)*imageW-.475*span))+'px'
    picture.style.top=Math.min(0,Math.max(imageH-1.5*span,(portraitMode?.27:.25)*imageH-.475*span))+'px'
    const wide=tag.clientWidth||1,tall=tag.clientHeight||1
    const head=tall*(portraitMode?.105:.095)
    const dx=tag.offsetLeft,dy=tag.offsetTop+head
    rope.setAttribute('viewBox','0 0 '+w+' '+h)
    const reach=portraitMode?w*.29:w*.135
    for(const strand of knot)strand.setAttribute('d',
      'M'+(dx+reach*1.3)+' -9C'+[dx+reach,dy*.31,dx+reach*2.15,dy*.9,dx,dy].join(' '))
    const height=400*tall/wide,mid=400*head/wide
    stock.setAttribute('viewBox','0 0 400 '+height)
    for(const cut of cuts)cut.setAttribute('d','M57 0H343L400 57V'+height+'H0V57ZM190 '+mid+'a10 10 0 1 0 20 0a10 10 0 1 0 -20 0')
    grommet.setAttribute('transform','translate(200 '+mid+')')
    fit();pose(time)
  })
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  function seek(t){pose(t);box.seek(t)}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
