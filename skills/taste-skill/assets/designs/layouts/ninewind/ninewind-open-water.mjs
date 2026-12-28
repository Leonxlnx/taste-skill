export const meta = {
  id:'ninewind-open-water',title:'My first tack',kind:'layout',brand:'Ninewind',role:'opening',
  parts:['linen-takeup'],tags:['sailing','wordmark','photography','fabric'],
  use:'Open a sailing school reader with a hand-lettered name and a student’s memory of a tack.',
  interaction:'Open the story by tapping the sea or pressing Enter. Pull sideways to raise the cloth by hand. The arrow keys open and close it.',
  ratio:1.64,
  defaults:{
    brandName:'Ninewind',
    paper:'#081f39',ink:'#fffdf0',accent:'#ff4439',font:'"Newsreader",Georgia,serif',
    images:['@coast/8','@coast/7'],title:'My first tack',
    memory:'Halfway through the turn, the sail went quiet. For the first time that day I could hear the gulls.',
    duration:1780
  }
}

export function mount(root,p,api){
  const {el,svg,on}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .pages,.face,.water,.face::after,.turn{position:absolute;inset:0;width:100%;height:100%}
    .face{overflow:hidden;isolation:isolate;background:var(--paper)}
    .water{display:block;object-fit:cover;object-position:50% 56%;z-index:-2}
    .face::after{content:"";z-index:-1;background:linear-gradient(180deg,#00143089,#02183168 36%,#0529450f 65%,#001c35a1),linear-gradient(115deg,#001f3f42,transparent 58%)}
    .back::after{background:linear-gradient(168deg,#02172593,#03163255 40%,#031d37a8 83%)}
    .mast{position:absolute;left:4%;right:4%;top:6.5%;display:grid;grid-template-columns:50% 50%;align-items:end}
    .mast svg{height:min(33cqh,23cqw);fill:currentColor;display:block;overflow:visible}
    .mast .first{width:100%}
    .mast .second{width:107.7%;margin-left:-7.7%}
    .school{font:800 min(3.35cqh,2.4cqw)/1 "Archivo",Arial,sans-serif;letter-spacing:.32em;padding-left:.32em;text-transform:uppercase;
      display:flex;grid-column:1/-1;align-items:center;justify-content:center;gap:1em;width:100%;margin-top:3.6cqh}
    .school::before,.school::after{content:"";width:2.3em;background:currentColor;transform:skewX(-19deg);height:.22em}
    .story{position:absolute;top:45%;left:10%;width:80%;text-align:center;line-height:1.04;letter-spacing:-.043em;font-weight:450;
      transform:translateY(-50%);text-wrap:balance;overflow-wrap:anywhere;white-space:pre-line;margin:0;text-shadow:0 .04em .6em #02193661}
    .turn{cursor:pointer;appearance:none;background:none;border:0;padding:0;touch-action:pan-y pinch-zoom;outline-offset:-7px;user-select:none;-webkit-tap-highlight-color:transparent}
    .caption{position:absolute;bottom:6.4%;left:5%;width:90%;display:flex;justify-content:center;align-items:center;gap:.45em;font-size:min(7.5cqh,5.5cqw);
      letter-spacing:-.045em;font-weight:470;line-height:1;overflow-wrap:anywhere;text-wrap:balance}
    .caption svg{width:1.38em;height:.7em;transform:translateY(-.1em);flex:none;transition:transform 260ms ease}
    .turn[data-open="true"] .caption{flex-direction:row-reverse}
    .turn[data-open="true"] svg{transform:translateY(-.1em) scaleX(-1)}
    @media (hover:hover){
      .turn[data-open="false"]:hover svg{transform:translate(.14em,-.1em)}
      .turn[data-open="true"]:hover svg{transform:translate(-.14em,-.1em) scaleX(-1)}
    }
    @container (max-aspect-ratio: 9/10){
      .mast{top:8%;left:5%;right:5%;display:block}
      .mast .first,.mast .second{width:94%;height:min(18cqh,32cqw);margin:0}
      .mast .second{margin:1cqh 0 0 4%;width:96%}
      .school{font-size:min(2.7cqh,4cqw);margin-top:3.3cqh;gap:.65em}
      .school::before,.school::after{width:1.55em}
      .caption{font-size:min(10cqw,6cqh);bottom:8%}
      .story{left:6.5%;width:87%}
    }
    @media(prefers-reduced-motion:reduce){.caption svg{transition:none}}
  `)
  const pages=el('div',{class:'pages'},root)
  const faces=[0,1].map(i=>{
    const f=el('div',{class:i?'face back':'face front'})
    // Both live pages keep their own ink when projected through the cloth.
    f.style.setProperty('--ink',p.ink)
    f.style.setProperty('--paper',p.paper)
    f.style.color=p.ink
    f.style.fontFamily=p.font
    if(p.images?.length)el('img',{class:'water',src:p.images[i%p.images.length],alt:'',draggable:false},f)
    return f
  })
  const mast=el('div',{class:'mast',role:'img','aria-label':brandName+' Sailing School'},faces[0])
  let fitMast
  if(brandName===meta.brand){
    // A pair of independently set pieces lets the lettering run over two lines.
    // The November and Whiskey flags form the dots of the lowercase i’s.
    function half(name,width){
      const sheet=svg('svg',{class:name,viewBox:'0 -1 '+width+' 124',preserveAspectRatio:'none','aria-hidden':true},mast)
      return svg('g',{transform:'translate(24 0) skewX(-11)'},sheet)
    }
    const glyph=(g,x,d)=>svg('path',{d,transform:'translate('+x+' 0)','fill-rule':'evenodd'},g)
    function signal(g,x,checker){
      const flag=svg('g',{transform:'translate('+x+' 0)'},g)
      const panel=(x,y,w,h,fill)=>svg('rect',{x,y,width:w,height:h,fill},flag)
      panel(0,0,35,27,'#0e439d')
      if(checker){
        for(let y=0;y<4;y++)for(let x=0;x<4;x++)if((x+y)%2)panel(8.75*x,6.75*y,8.75,6.75,'var(--ink)')
      }else{
        panel(5.8,4.5,23.4,18,'var(--ink)')
        panel(11.6,9,11.8,9,'var(--accent)')
      }
      svg('rect',{x:.35,y:.35,width:34.3,height:26.3,fill:'none',stroke:'#fff8df','stroke-width':.45,'stroke-dasharray':'1.5 .8',opacity:.8},flag)
      glyph(g,x,'M0 33H35V120H0Z')
    }
    const n='M0 33H35V45C42 36 53 30 71 30C93 30 105 41 105 64V120H69V72C69 62 65 57 56 57C43 57 36 64 36 76V120H0Z'
    const first=half('first',425)
    glyph(first,0,'M0 120V21L-10 0H43L87 64V0H124V120H84L37 51V120Z')
    signal(first,131,true)
    glyph(first,172,n)
    glyph(first,282,'M110 84H36Q38 101 57 101Q70 101 75 93H109Q100 122 56 122C23 122 0 106 0 76C0 47 23 30 56 30Q113 30 110 84ZM36 67H75Q74 51 56 51Q39 51 36 67Z')
    const last=half('second',458)
    glyph(last,0,'M0 33H37L49 86L63 33H98L112 86L124 33H161L132 120H93L80 74L67 120H28Z')
    signal(last,163,false)
    glyph(last,204,n)
    glyph(last,314,'M110 0V120H75V109Q64 122 44 122C16 122 0 104 0 76S16 30 44 30Q63 30 74 42V0ZM75 76C75 63 68 56 56 56S36 63 36 76Q36 96 56 96Q75 96 75 76Z')
  }else{
    // Lettered signal flags belong only to the original name.
    api.css('.mast .renamed{grid-column:1/-1;width:100%;min-width:0}'+
      '@container(max-aspect-ratio:9/10){.mast .renamed{height:min(37cqh,65cqw)}}')
    const sheet=svg('svg',{class:'renamed',preserveAspectRatio:'xMidYMid meet','aria-hidden':true},mast)
    const block=svg('g',{'font-family':'Archivo,Arial,sans-serif','font-size':100,'font-weight':900,
      'letter-spacing':'-.052em','text-anchor':'middle'},sheet)
    const ink=svg('g',{transform:'skewX(-11)'},block)
    const lines=[0,1].map(i=>svg('text',{x:0,y:105*i},ink))
    const gaps=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
    const split=gaps.sort((a,b)=>Math.abs(a-brandName.length/2)-Math.abs(b-brandName.length/2))[0]
    fitMast=(w,h)=>{
      const stacked=split&&(w<=.9*h||brandName.length>15)
      const rows=stacked?[brandName.slice(0,split),brandName.slice(split).trimStart()]:[brandName,'']
      lines.forEach((line,i)=>{line.textContent=rows[i]})
      const box=block.getBBox?.()
      const width=72*Math.max(...rows.map(row=>Array.from(row).length))+54
      const bounds=box?.width&&box.height?[box.x-3,box.y-3,box.width+6,box.height+6]:[-width/2,-92,width,stacked?220:115]
      sheet.setAttribute('viewBox',bounds.join(' '))
    }
  }
  el('span',{class:'school'},mast,'Sailing School')
  const memory=String(p.memory||meta.defaults.memory)
  const story=el('p',{class:'story'},faces[1],memory)
  const k=Math.min(1,Math.sqrt(100/Math.max(1,memory.length)))
  story.style.fontSize='min('+k*7.85+'cqw,'+k*9.3+'cqh)'
  const curtain=api.transition('linen-takeup',pages,faces[0],faces[1],{ink:p.paper,paper:p.ink,accent:p.accent})
  const turn=el('button',{class:'turn',type:'button'},root)
  const cap=el('span',{class:'caption'},turn)
  const label=el('span',{},cap)
  const arrow=svg('svg',{viewBox:'0 0 100 48','aria-hidden':true},cap)
  svg('path',{d:'M0 37Q8 10 36 10H92M70 1L94 10L78 36',stroke:'currentColor','stroke-width':4.4,fill:'none'},arrow)
  let t=0,current=-1,grab=null
  function seek(v){
    t=v
    curtain.seek(v)
    const index=Number(v>=.5)
    if(index===current)return
    current=index
    label.textContent=index?brandName:String(p.title||meta.defaults.title)
    turn.dataset.open=String(!!index)
    turn.setAttribute('aria-expanded',String(!!index))
    turn.setAttribute('aria-label',index?'Close the story':'Read '+label.textContent)
    cap.style.setProperty('scale',String(Math.min(1,Math.sqrt(22/label.textContent.length))))
    if(fitMast)fitReturn()
  }
  function fitReturn(){
    cap.style.fontSize=''
    label.style.whiteSpace=current?'nowrap':''
    if(!current)return
    const size=cap.clientHeight
    const needed=label.scrollWidth+1.83*size
    if(size&&cap.clientWidth&&needed>cap.clientWidth)cap.style.fontSize=(size*cap.clientWidth/needed*.98)+'px'
  }
  if(fitMast){
    // Both sheets are in their live slots before measuring either label.
    api.resize((w,h)=>{fitMast(w,h);fitReturn()})
    root.ownerDocument?.fonts?.ready.then(()=>{
      if(!api.signal.aborted){fitMast(root.clientWidth,root.clientHeight);fitReturn()}
    })
  }
  function travel(to){
    const a=t
    api.tween(p.duration*Math.abs(to-a),u=>seek(a+(to-a)*u))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},composed:true,bubbles:true}))
  }
  on(turn,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    grab={id:e.pointerId,x:e.clientX,from:t,begun:false}
    turn.setPointerCapture(e.pointerId)
  })
  on(turn,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const d=(grab.x-e.clientX)/Math.max(turn.clientWidth,1)
    if(!grab.begun&&Math.abs(d)<.016)return
    grab.begun=true
    const sign=grab.from<.5?1:-1
    seek(Math.min(1,Math.max(0,grab.from+sign*Math.abs(d)*1.6)))
  })
  on(turn,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    const {begun,from}=grab
    grab=null
    travel(!begun||Math.abs(t-from)>.18?Number(from<.5):Number(from>=.5))
  })
  on(turn,'pointercancel',()=>{if(grab){const a=grab.from;grab=null;travel(Number(a>=.5))}})
  on(turn,'click',e=>{if(!e.detail)travel(1-current)})
  on(turn,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
    e.preventDefault();travel(Number(e.key==='ArrowRight'))
  })
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
