export const meta={
  id:'encore-hire',title:'Encore wardrobe hire',kind:'layout',role:'chooser',brand:'Encore',
  parts:['editors-loop','linen-takeup'],ratio:1.55,tags:['wardrobe','rental','fashion','pricing','archive'],
  use:'Browse four styling options for a wardrobe loan, inspect the details up close and compare the cost of a long or short hire.',
  interaction:'Pull the stack toward a colour or select its name to unroll the matching look. Choose the length of the loan to recalculate the hire including cleaning.',
  defaults:{brandName:'Encore',paper:'#dcd6ff',ink:'#261752',accent:'#e32727',font:'"Instrument Serif", "Times New Roman", serif',
    images:['@fashion/8','@fashion/3','@fashion/5','@fashion/9'],duration:5100,
    looks:[['Citrus','Orange blazer','Low-angle view of an orange blazer against Manhattan towers',65,31,40],
      ['Azure','Blue blazer','A bright blue blazer and a patterned shirt against concrete',49,43,38],
      ['Amber','Amber clutch','A hand holding an amber clutch against a silver blouse',34,74,40],
      ['Russet','Leather jacket','A brown leather jacket over a blue collared shirt',42,50,32]],
    terms:[[3,1],[5,1.35],[8,1.75]]}
}
export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .archive{position:absolute;inset:0;isolation:isolate;overflow:hidden;user-select:none}
    .wall{position:absolute;right:0;top:0;width:49%;height:100%}
    .look,.look img{width:100%;height:100%;position:relative;display:block;overflow:hidden}
    .look img{object-fit:cover;pointer-events:none}
    .cut{position:absolute;inset:0;pointer-events:none;background:var(--paper);clip-path:polygon(0 0,65% 0,54% 100%,0 100%)}
    .imprint{position:absolute;width:60%;left:0;top:4.7%;height:14%;display:flex;align-items:center;justify-content:center;gap:2.6cqw}
    .imprint svg{display:block;width:min(34cqw,63cqh);height:100%;fill:var(--ink)}
    .imprint span{font:500 clamp(20px,min(2.38cqw,3.8cqh),57px)/.93 var(--font);letter-spacing:-.03em;width:7ch}
    .rail{position:absolute;left:1.5%;top:19%;width:55%;height:57%}
    .hire{position:absolute;left:5.15%;width:44%;height:19%;bottom:4.1%;display:flex;flex-direction:column;justify-content:center;gap:1.7cqh}
    .days{display:flex;gap:2.1cqw;align-items:center;position:relative}
    .days button{position:relative;display:block;cursor:pointer;background:transparent;border:0;padding:0;min-height:42px;font:580 clamp(14px,min(1.64cqw,2.55cqh),45px)/1.16 Archivo,Arial,sans-serif;letter-spacing:-.032em}
    .days button:after{position:absolute;content:'';bottom:calc(50% - .8em);left:0;width:100%;height:2px;background:var(--ink);transform:scaleX(0);transition:transform .24s;transform-origin:left}
    .days button:hover:after,.days [aria-pressed=true]:after{transform:scaleX(1)}
    .quote{display:flex;align-items:center;justify-content:space-between;gap:1.3cqw}
    .quote strong{font:610 min(5.9cqw,9.3cqh)/.9 Archivo,Arial,sans-serif;letter-spacing:-.075em;white-space:nowrap;order:2}
    .quote span{display:grid;min-width:0;gap:.55cqh}
    .quote b{font:400 min(3.13cqw,5.25cqh)/1.06 var(--font);letter-spacing:-.03em;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .quote small{font:470 clamp(12px,min(1.24cqw,2.1cqh),23px)/1.2 Archivo,Arial,sans-serif;letter-spacing:-.01em}
    @container (max-aspect-ratio:6/5){
      .imprint{width:62%;top:9%;height:10%}.rail{width:57%;left:0;top:18%;height:52%}
      .hire{height:25%;left:4%;bottom:6%;width:48%}
      .days{gap:3.3cqw}.quote b{font-size:3.5cqw}.quote strong{font-size:6.8cqw}
    }
    @container (max-aspect-ratio:9/10){
      .wall{inset:0 0 auto;width:100%;height:48%}
      .cut{clip-path:polygon(0 33%,100% 41%,100% 100%,0 100%)}
      .imprint{top:40%;left:4%;width:92%;height:8.5%;justify-content:flex-start;gap:3.6cqw;transform:rotate(0deg)}
      .imprint svg{width:min(55cqw,42cqh)}
      .imprint span{font-size:min(5.8cqw,3cqh);width:7ch}
      .rail{top:48.2%;left:0;width:100%;height:32.3%}
      .hire{left:6.4%;width:87.2%;bottom:3.1%;height:16.5%;gap:1.1cqh}
      .quote{gap:3.3cqw}
      .quote b{font-size:min(7.5cqw,5cqh)}.quote strong{font-size:min(13cqw,8cqh)}
      .quote small{font-size:clamp(12px,min(3.65cqw,2.4cqh),22px)}
      .days{gap:6.2cqw;justify-content:flex-start}
      .days button{font-size:min(4.65cqw,3.1cqh)}
    }
    @container (max-height:475px) and (min-aspect-ratio:9/10){
      .hire{height:22%;bottom:4%;gap:0}.quote b{font-size:3.1cqw}.quote small{font-size:11px}
    }
  `)
  const e=api.el,s=api.svg
  const scene=e('div',{class:'archive'},root)
  const looks=meta.defaults.looks.map((row,i)=>row.map((fallback,k)=>p.looks?.[i]?.[k]??fallback))
  const terms=meta.defaults.terms.map(([day,mul],i)=>[Math.max(1,Math.round(Number(p.terms?.[i]?.[0])||day)),Math.max(0,Number(p.terms?.[i]?.[1])||mul)])
  const source=i=>p.images?.length?p.images[i%p.images.length]:null
  const wall=e('div',{class:'wall'},scene)
  const slides=[0,1].map(()=>{
    const node=e('div',{class:'look'})
    const image=e('img',{alt:'',draggable:false},node)
    return {node,image,index:-1}
  })
  function target(k,i){
    const slide=slides[k]
    if(slide.index===i)return
    const src=source(i)
    if(src)slide.image.src=src
    else slide.image.removeAttribute('src')
    const [,,label,,x,y]=looks[i]
    slide.image.alt=String(label)
    const limit=v=>Math.max(0,Math.min(100,+v||0))
    slide.image.style.objectPosition=limit(x)+'% '+limit(y)+'%'
    slide.index=i
  }
  target(0,0);target(1,1)
  const bolt=api.transition('linen-takeup',wall,slides[0].node,slides[1].node,{paper:p.paper,ink:p.ink,accent:p.paper})
  e('div',{class:'cut'},scene)
  const logo=e('div',{class:'imprint'},scene)
  const svg=s('svg',{viewBox:'0 0 558 112',preserveAspectRatio:'none',role:'img','aria-label':brandName},logo)
  // Two return arrows become the arms of the E at either end of the name.
  const glyph='M0 3H85V25H25V46H54V34L84 56L54 78V67H25V87H85V109H0Z'
  const shapes=[[0,glyph],[91,'M0 3H27L63 66V3H88V109H61L25 46V109H0Z'],
    [183,'M93 42H67C66 30 60 24 48 24C32 24 27 36 27 56S32 88 48 88C60 88 66 81 67 69H93C92 96 76 111 48 111C16 111 0 90 0 56S17 1 48 1C76 1 92 17 93 42Z'],
    [278,'M49 1Q98 1 98 56T49 111 0 56 49 1ZM49 24Q27 24 27 56T49 88 71 56 49 24Z'],
    [380,'M0 3H49Q88 3 88 39Q88 60 70 69L90 109H61L44 75H26V109H0ZM26 25V53H46Q61 53 61 39T46 25Z'],[473,glyph]]
  if(brandName===meta.brand){
    shapes.forEach(([x,d])=>s('path',{d,transform:'translate('+x+' 0)','fill-rule':'evenodd'},svg))
  }else{
    svg.setAttribute('preserveAspectRatio','xMaxYMid meet')
    const type={'font-family':'Archivo, Arial, sans-serif','font-weight':900,'font-size':100,'letter-spacing':-4}
    const lines=s('g',{'text-anchor':'middle'},svg)
    const title=brandName.toUpperCase()
    const breaks=Array.from(title.matchAll(/\s+/g),m=>m.index)
    const split=breaks.sort((a,b)=>Math.abs(a-title.length/2)-Math.abs(b-title.length/2))[0]
    if(title.length>12&&split){
      s('text',type,lines,title.slice(0,split))
      s('text',{...type,y:95},lines,title.slice(split).trim())
    }else s('text',type,lines,title)
    function fitMark(){
      const {x,y,width,height}=lines.getBBox()
      if(width>0&&height>0)svg.setAttribute('viewBox',[x-5,y,width+10,height].join(' '))
    }
    api.resize(fitMark)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitMark()})
  }
  e('span',{},logo,'Wardrobe hire')
  const rail=e('div',{class:'rail'},scene)
  const book=api.part('editors-loop',rail,{items:looks.map(row=>String(row[0])),images:p.images,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:2460})
  const hire=e('div',{class:'hire'},scene)
  const options=e('div',{class:'days',role:'group','aria-label':'Hire length'},hire)
  let current=0,term=0
  const choices=terms.map(([count],i)=>{
    const choice=e('button',{type:'button'},options,count+(count===1?' day':' days'))
    api.on(choice,'click',()=>{
      api.stop();book.seek(current/3);expose(current,current,0)
      term=i;quote(current)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:current,days:count,price:amount()},bubbles:true,composed:true}))
    })
    return choice
  })
  const total=e('div',{class:'quote','aria-live':'polite'},hire)
  const details=e('span',{},total)
  const garment=e('b',{},details)
  const note=e('small',{},details)
  const price=e('strong',{},total)
  function amount(){return Math.round(Math.max(0,Number(looks[current][3])||0)*terms[term][1])}
  function quote(index){
    current=index
    garment.textContent=String(looks[current][1])
    note.textContent='Cleaning included'
    price.textContent='£'+amount()
    choices.forEach((choice,k)=>choice.setAttribute('aria-pressed',String(k===term)))
  }
  function expose(from,to,t){
    target(0,from);target(1,to)
    bolt.seek(t)
  }
  function interrupt(){api.stop()}
  for(const type of ['pointerdown','keydown'])api.on(rail,type,interrupt,{capture:true})
  api.on(rail,'select',ev=>{
    const i=ev.detail?.index
    if(!Number.isInteger(i)||!looks[i])return
    const from=current
    quote(i)
    api.tween(Math.min(+p.duration*.17,920),t=>expose(from,i,t))
  })
  function seek(t){
    book.seek(t)
    const travel=t*3,a=Math.floor(travel),b=Math.min(3,a+1)
    const f=Math.min(1,(travel-a)*1.17)
    const i=f<.5?a:b
    if(i!==current)quote(i)
    expose(a,b,f)
  }
  quote(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
