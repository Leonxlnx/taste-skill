export const meta={
  id:'petalpool-trio',title:'Petalpool bath trio',kind:'layout',role:'chooser',brand:'Petalpool',
  tags:['bath','botanicals','packaging','sampler'],parts:['pivoine-crimp'],ratio:1.55,
  use:'Assemble a box of three single-bath sachets, including repeats. The crimped packets in the box follow the order of selection.',
  interaction:'Use plus and minus to fill or change the box. Press and slide on a wrapper to squeeze it, or focus it and hold Space.',
  defaults:{brandName:'Petalpool',paper:'#fff8e4',ink:'#29132e',accent:'#ffabc6',font:'DM Sans, Arial, sans-serif',
    images:['@garden/0','@garden/3','@garden/4'],scents:[['Flare','Calla & pepper'],['Velvet','Peony & iris'],['Grove','Banana leaf']],
    fields:['#b8b6ff','#d7ec75'],duration:3200}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,on,svg}=api
  api.css(`
    .shop{position:absolute;inset:0;display:grid;grid-template-rows:27% 59% 14%;
      background:linear-gradient(90deg,var(--a) 0 33.333%,var(--accent) 33.333% 66.666%,var(--c) 66.666% 100%)}
    .lead{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2.2cqh;padding-top:2cqh}
    .lead svg{display:block;width:min(78cqw,111cqh);height:auto}
    .lead p{margin:0;text-align:center;letter-spacing:-.043em;font-size:min(2.18cqw,3.55cqh);font-weight:600;line-height:1.12}
    .flavours{display:grid;grid-template-columns:repeat(3,1fr);height:100%;min-height:0}
    .blend{height:100%;display:grid;grid-template-rows:65% 35%;min-width:0;min-height:0}
    .packet{position:relative;width:100%;height:100%;min-height:0;
      mask:radial-gradient(ellipse 75% 75% at 50% 50%,#000 58%,transparent 99%)}
    .details{display:flex;align-items:center;justify-content:flex-start;flex-direction:column;gap:1.4cqh;padding-top:1cqh}
    .scent{font-size:min(2.68cqw,4.42cqh);line-height:1.1;letter-spacing:-.055em;font-weight:700;margin:0;
      text-align:center;max-width:95%;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .quantity{display:flex;align-items:center;gap:.45em;font-size:min(3.2cqw,5.25cqh);font-weight:650;font-variant-numeric:tabular-nums}
    button{display:grid;place-items:center;cursor:pointer;touch-action:manipulation;width:1.55em;height:1.55em;padding:0;border:0;
      background:transparent;font:inherit;transition:opacity .2s ease,transform .2s ease}
    button:disabled{opacity:.33;cursor:default}
    button:enabled:hover{transform:scale(1.13)}
    button:enabled:active{transform:scale(.91)}
    button svg{height:.84em;width:.84em}
    .quantity output{min-width:1em;text-align:center}
    .box{position:relative;background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center;
      gap:3.1cqw;font-size:min(2.2cqw,3.85cqh);letter-spacing:-.035em;font-weight:600}
    .box:before{content:'';position:absolute;inset:-1.35cqw 0 99%;background:
      radial-gradient(ellipse 50% 100% at 50% 100%,var(--ink) 98%,transparent 100%) 0 0/3.125cqw 100% repeat-x}
    .rack{display:flex;align-items:center;gap:.75cqw;width:min(32cqw,46cqh)}
    .rack svg{flex:1;display:block;width:30%;overflow:visible}
    .line{line-height:1.08;min-width:8.5em}
    .line span{display:block;font-size:.66em;font-weight:450;letter-spacing:-.012em;margin-top:.24em}
    @container(aspect-ratio < 11/10){
      .shop{grid-template-rows:17% 69% 14%;background:var(--paper)}
      .lead{gap:1.65cqh;padding-top:0}
      .lead svg{width:min(90cqw,63cqh)}
      .lead p{font-size:min(4.7cqw,2.95cqh)}
      .flavours{grid-template-columns:1fr;grid-template-rows:repeat(3,1fr)}
      .blend{grid-template-columns:56% 44%;grid-template-rows:100%;background:var(--field)}
      .details{justify-content:center;gap:1.06cqh;padding:0 3cqw 0 0}
      .scent{font-size:min(5.14cqw,3.55cqh);max-width:100%}
      .quantity{font-size:min(7cqw,4cqh);gap:.22em}
      button{width:max(1.5em,40px);height:max(1.5em,44px)}
      .box{font-size:min(5.3cqw,3.55cqh);gap:4cqw}
      .box:before{top:-2.7cqw;background-size:6.25cqw 100%}
      .rack{width:49cqw;gap:1.17cqw;max-width:46cqh}
      .line{min-width:0;max-width:40cqw}
      .line span{font-size:.72em}
    }
  `)
  const shop=el('div',{class:'shop'},root)
  const fields=[p.fields?.[0]||meta.defaults.fields[0],p.accent,p.fields?.[1]||meta.defaults.fields[1]]
  shop.style.setProperty('--a',fields[0]);shop.style.setProperty('--c',fields[2])
  const lead=el('div',{class:'lead'},shop)
  const mark=svg('svg',{viewBox:'0 0 944 126',role:'img','aria-label':brandName},lead)
  const flower='M57 0C99 0 115 24 115 63C115 104 97 126 57 126C18 126 0 104 0 63C0 24 17 0 57 0ZM49 50Q26 38 38 60Q14 71 43 75Q37 102 56 81Q79 105 72 75Q101 71 76 60Q87 37 66 50Q58 20 49 50Z'
  if(brandName===meta.brand){
    const letter=(x,d)=>svg('path',{d,transform:'translate('+x+' 0)',fill:'currentColor','fill-rule':'evenodd'},mark)
    const cap='M0 3H55Q106 3 106 48Q106 92 55 92H45V123H0ZM45 35V61H51Q64 61 64 48Q64 35 51 35Z'
    const ell='M0 3H46V86H89V123H0Z'
    letter(0,cap)
    letter(109,'M0 3H84V36H43V46H80V77H43V89H85V123H0Z')
    letter(198,'M0 3H108V40H77V123H31V40H0Z')
    letter(286,'M34 3H95L130 123H83L79 105H50L46 123H0ZM64 32L56 77H73Z')
    letter(419,ell);letter(512,cap)
    // Two petal-shaped counters let the colours of the shop print through the mark.
    for(const x of [621,739])letter(x,flower)
    letter(855,ell)
  }else{
    // Keep the flower-shaped counter in every O of the new printing.
    const blocks=brandName.toUpperCase().split('O')
    const ink=svg('g',{fill:'currentColor','font-family':'Archivo,Arial,sans-serif','font-size':100,'font-weight':900},mark)
    const probe=el('canvas').getContext('2d')
    function printName(){
      probe.font='900 100px Archivo,Arial,sans-serif'
      const cap=probe.measureText('H').actualBoundingBoxAscent||72
      const metrics=probe.measureText(brandName.toUpperCase())
      const top=Math.max(cap,metrics.actualBoundingBoxAscent||cap),bottom=Math.max(2,metrics.actualBoundingBoxDescent||0)
      let x=0
      ink.replaceChildren()
      blocks.forEach((text,i)=>{
        if(i){
          svg('path',{d:flower,'fill-rule':'evenodd',transform:'translate('+x+' '+(-cap)+') scale('+(cap/126)+')'},ink)
          x+=cap*.96
        }
        if(!text)return
        const part=svg('text',{x,y:0,'letter-spacing':'-.04em'},ink,text)
        part.style.whiteSpace='pre'
        x+=part.getComputedTextLength?.()||probe.measureText(text).width
      })
      const scale=Math.min(1.7,930/Math.max(1,x),121/(top+bottom))
      ink.setAttribute('transform','translate('+(472-x*scale/2)+' '+(63+(top-bottom)*scale/2)+') scale('+scale+')')
    }
    printName()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)printName()})
  }
  el('p',{},lead,'Mix three bath soaks for £18.')
  const rack=el('div',{class:'flavours'},shop)
  const photo=i=>p.images?.[i%(p.images?.length||1)]||null
  const scents=meta.defaults.scents.map((row,i)=>row.map((v,j)=>String(p.scents?.[i]?.[j]||v)))
  const chosen=[]
  function button(parent,name,plus,fn){
    const b=el('button',{type:'button','aria-label':name},parent)
    const icon=svg('svg',{viewBox:'0 0 30 30','aria-hidden':true},b)
    svg('path',{d:'M2 15H28'+(plus?'M15 2V28':''),fill:'none',stroke:'currentColor','stroke-width':3},icon)
    on(b,'click',fn)
    return b
  }
  const blends=scents.map(([title,description],i)=>{
    const panel=el('div',{class:'blend'},rack)
    panel.style.setProperty('--field',fields[i])
    const packet=el('div',{class:'packet'},panel)
    const part=api.part('pivoine-crimp',packet,{text:title,line:'BATH SOAK   60 G',paper:'transparent',ink:p.paper,
      accent:['#761727','#721034','#254118'][i],images:photo(i)?[photo(i)]:[],duration:p.duration})
    const detail=el('div',{class:'details'},panel)
    el('h3',{class:'scent'},detail,description)
    const quantity=el('div',{class:'quantity',role:'group','aria-label':title+' sachets'},detail)
    const less=button(quantity,'Remove one '+title,false,()=>change(i,-1))
    const number=el('output',{'aria-label':title+' quantity'},quantity,'0')
    const more=button(quantity,'Add one '+title,true,()=>change(i,1))
    return {part,less,more,number}
  })
  const box=el('div',{class:'box'},shop)
  const tray=el('div',{class:'rack','aria-hidden':true},box)
  const summary=el('div',{class:'line',role:'status'},box)
  const remaining=el('div',{},summary)
  el('span',{},summary,'3 × 60 g bath salts')
  const slots=Array.from({length:3},(_,i)=>{
    const mini=svg('svg',{viewBox:'0 0 120 68'},tray)
    const id='pool-sachet-'+i
    const clip=svg('clipPath',{id},svg('defs',{},mini))
    const shape='M3 9L15 9Q60 2 105 9H117L113 14L117 19L113 24L117 29L113 34L117 39L113 44L117 49L113 54L117 59H105Q60 66 15 59H3L7 54L3 49L7 44L3 39L7 34L3 29L7 24L3 19L7 14Z'
    svg('path',{d:shape},clip)
    const fill=svg('g',{'clip-path':'url(#'+id+')'},mini)
    const colour=svg('rect',{width:120,height:68},fill)
    const image=svg('image',{x:14,y:1,width:92,height:66,preserveAspectRatio:'xMidYMid slice'},fill)
    const title=svg('text',{x:60,y:40,'font-size':21,'font-family':'Fraunces, Georgia, serif','font-weight':600,
      fill:'currentColor','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs'},fill)
    const edge=svg('path',{d:shape,fill:'none',stroke:'currentColor','stroke-width':1.7},mini)
    return index=>{
      fill.setAttribute('visibility',index==null?'hidden':'visible')
      edge.setAttribute('opacity',index==null ? .64 : 1)
      if(index==null)return
      colour.setAttribute('fill',fields[index])
      if(photo(index))image.setAttribute('href',photo(index))
      title.textContent=scents[index][0];title.setAttribute('textLength',Math.min(79,title.textContent.length*11))
    }
  })
  function render(){
    blends.forEach(({number,less,more},i)=>{
      const count=chosen.filter(j=>i===j).length
      number.textContent=count;less.disabled=count===0;more.disabled=chosen.length===3
    })
    remaining.textContent=['Pick your trio','Two to choose','One to choose','Your trio is full'][chosen.length]
    slots.forEach((show,i)=>show(chosen[i]))
  }
  function change(index,by){
    if(by>0&&chosen.length<3)chosen.push(index)
    else if(by<0&&chosen.includes(index))chosen.splice(chosen.lastIndexOf(index),1)
    else return
    const {less,more}=blends[index]
    const focus=root.getRootNode().activeElement
    render()
    if(focus===more&&more.disabled)less.focus({preventScroll:true})
    if(focus===less&&less.disabled)more.focus({preventScroll:true})
    root.dispatchEvent(new CustomEvent('select',{detail:{index,items:chosen.map(i=>scents[i][0]),complete:chosen.length===3},bubbles:true,composed:true}))
  }
  let demonstrating=false
  function seek(t){
    demonstrating=t>0&&t<1
    blends.forEach(({part},i)=>part.seek(Math.max(0,Math.min(1,(t-i*.26)/.48))))
  }
  function release(){if(demonstrating){api.stop();seek(1)}}
  on(rack,'pointerdown',release,true);on(rack,'keydown',release,true)
  render()
  return {seek,play(){api.tween(p.duration,seek)}}
}
