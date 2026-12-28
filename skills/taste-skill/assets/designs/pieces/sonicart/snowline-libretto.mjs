export const meta={
  id:'snowline-libretto',title:'Snowline libretto',kind:'component',
  tags:['libretto','landscape','lyric timing'],
  use:'Stage a call and response across an alpine skyline, with one timed accent for each sung word.',
  interaction:'Scrub horizontally through the vocal phrases. Tap to advance or use the arrow keys to revisit a line. Space traces the whole verse.',
  ratio:1.75,
  defaults:{paper:'#edbcb0',ink:'#201431',accent:'#fff7ed',font:'Instrument Serif, Georgia, serif',
    images:['@alpine/9'],calls:['Carry','Above','Over','Home'],replies:['me higher','the last light','the high peaks','to the sea'],duration:8700}
}
export function mount(root,p,api){
  api.css(`
    .libretto{position:absolute;inset:0;isolation:isolate;overflow:hidden;touch-action:pan-y;
      cursor:ew-resize;user-select:none;outline-offset:-6px;background:var(--paper)}
    .libretto:focus-visible{outline:2px solid var(--accent)}
    .summit{position:absolute;inset:0;pointer-events:none}
    .summit img{position:absolute;display:block;max-width:none;object-fit:cover;pointer-events:none}
    .sky{z-index:-3}
    .sky::after{content:'';position:absolute;inset:0;background:linear-gradient(to bottom,var(--paper),transparent 65%);opacity:.23}
    .voice{position:absolute;left:4%;right:4%;top:7%;height:64%;z-index:-2;color:var(--ink);pointer-events:none}
    .voice svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .voice text{font:400 200px var(--font);letter-spacing:-.06em;fill:currentColor}
    .peak{z-index:-1;background:linear-gradient(transparent 65%,var(--ink))}
    .peak img{clip-path:polygon(
      0% 64.55%,1.3% 64.33%,1.6% 65.2%,2.5% 64.55%,3% 63.33%,4.8% 62.8%,5.7% 63.1%,6.7% 61.55%,7.6% 61.9%,8.6% 62.7%,
      10.1% 60.9%,11.2% 58.55%,11.6% 58.66%,13.15% 61.75%,15.5% 65.2%,17.1% 66.87%,18% 66.2%,19.1% 64.12%,20% 63.2%,21.1% 61.5%,
      22% 60.93%,22.6% 61.41%,23.6% 63.72%,25.2% 65.1%,27% 68.15%,27.55% 66.5%,29.4% 68.5%,30.2% 67.1%,31.75% 66.4%,33.8% 62.09%,
      34.3% 61.5%,35.55% 61.75%,36.45% 61.1%,38.2% 65%,39.6% 63.9%,40.35% 64%,41.7% 66%,43.1% 65.55%,45.4% 64.13%,47.15% 63.1%,
      48.8% 64.86%,50.9% 66.4%,53.8% 66.97%,55% 65.67%,56.9% 66.66%,58.7% 63.98%,59.69% 63.1%,61.3% 64.7%,62.65% 63.1%,64.68% 60.4%,
      65.93% 59.64%,67.06% 60.07%,69% 61.26%,71.5% 64.05%,72.7% 65.13%,74.4% 68%,75.1% 66.58%,76.55% 68.19%,77.63% 66.96%,79.7% 65.1%,
      80.4% 64.54%,81% 65.03%,82.43% 62.8%,83.6% 64.07%,86.4% 66.82%,88% 69.11%,89.33% 69.35%,91.6% 71.55%,93.1% 71.06%,96% 72.62%,
      96.9% 70.5%,98.3% 72.27%,100% 71.3%,100% 100%,0% 100%)}
    .peak::after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 65%,var(--ink) 108%);opacity:.42}
    .replies{position:absolute;inset:68% 8% 5%;display:grid;place-items:center;pointer-events:none;color:var(--accent)}
    .verse{position:absolute;width:100%;display:flex;justify-content:center;align-items:baseline;gap:.22em;white-space:nowrap;
      font-size:min(var(--fit),12cqh);letter-spacing:-.044em;line-height:1;font-family:var(--font)}
    .verse span{display:inline-block;position:relative}
    .verse span::after{content:'';position:absolute;left:0;right:0;bottom:-.14em;height:max(1px,.021em);
      background:currentColor;transform:scaleX(var(--length));transform-origin:left}
    @container(max-aspect-ratio: 1/1){
      .voice{top:15%;height:55%;left:5%;right:5%}
      .replies{inset:66% 4% 10%}
      .verse{font-size:min(var(--fit),9cqh)}
    }
  `)
  const stage=api.el('div',{class:'libretto',role:'slider','aria-label':'Sung line',tabindex:'0','aria-valuemin':1},root)
  const sky=api.el('div',{class:'summit sky','aria-hidden':'true'},stage)
  const voice=api.el('div',{class:'voice','aria-hidden':'true'},stage)
  const peak=api.el('div',{class:'summit peak','aria-hidden':'true'},stage)
  const below=api.el('div',{class:'replies','aria-hidden':'true'},stage)
  const image=p.images?.[0]
  const photos=[sky,peak].map(layer=>api.el('img',{src:image||null,alt:'',draggable:false,decoding:'async'},layer))
  if(!image)photos.forEach(photo=>photo.hidden=true)
  const calls=Array.isArray(p.calls)&&p.calls.length?p.calls.slice(0,12):meta.defaults.calls
  const replies=Array.isArray(p.replies)&&p.replies.length?p.replies:meta.defaults.replies
  stage.setAttribute('aria-valuemax',calls.length)
  const lines=calls.map((call,i)=>{
    const text=String(call||'…')
    const reply=String(replies[i%replies.length]||'…').trim()
    const block=api.svg('svg',{viewBox:'0 -150 500 190',preserveAspectRatio:'none'},voice)
    const word=api.svg('text',{x:0,y:0},block,text)
    const phrase=api.el('div',{class:'verse'},below)
    const words=reply.split(/\s+/).map(s=>api.el('span',{},phrase,s))
    return {text,reply,block,word,phrase,words}
  })
  const pen=root.ownerDocument.createElement('canvas').getContext('2d')
  function measure(){
    pen.font='400 200px '+p.font
    for(const {text,reply,block,phrase} of lines){
      pen.letterSpacing='-12px'
      const m=pen.measureText(text)
      const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight
      const h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
      if(width>0&&h>0){
        const border=Math.max(0,(width/5.65-h)/2)
        block.setAttribute('viewBox',[-m.actualBoundingBoxLeft,-m.actualBoundingBoxAscent-border,width,h+2*border].join(' '))
      }
      pen.letterSpacing='-8.8px'
      phrase.style.setProperty('--fit',Math.min(16,16400/Math.max(1,pen.measureText(reply).width))+'cqw')
    }
  }
  measure()
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)measure()})
  let travel=0,now=-1,drag=null,range=0
  function frame(w,h){
    const scale=Math.max(w/1600,h/900)*1.12
    range=1600*scale-w
    for(const photo of photos){
      photo.style.width=1600*scale+'px'
      photo.style.height=900*scale+'px'
      photo.style.left=-range/2+'px'
      photo.style.top=(h*.60-900*scale*.639)+'px'
    }
    show(travel)
  }
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  function show(t){
    travel=clamp(t)
    const raw=travel*lines.length,index=Math.min(lines.length-1,Math.floor(raw))
    const drift=(.5-travel)*Math.min(range*.75,root.clientWidth*.137)
    for(const photo of photos)photo.style.transform='translateX('+drift+'px)'
    if(index!==now){
      now=index
      stage.setAttribute('aria-valuenow',index+1)
      stage.setAttribute('aria-valuetext',lines[index].text+' '+lines[index].reply)
    }
    lines.forEach(({block,phrase,words},i)=>{
      const x=raw-i
      const rise=i===0?1:smooth((x+.1)/.33)
      const fall=i===lines.length-1?0:smooth((x-.76)/.36)
      const height=rise-fall
      block.style.visibility=height>0?'visible':'hidden'
      block.style.transform='translateY('+((1-height)*113-1.6*Math.sin(Math.PI*clamp(x)))+'%)'
      block.style.opacity=String(smooth(height/.73))
      phrase.style.opacity=String((i===0?1:smooth((x-.09)/.14))*(i===lines.length-1?1:1-smooth((x-1.015)/.11)))
      phrase.style.transform='translateY('+((1-height)*.6)+'em)'
      words.forEach((word,j)=>{
        const local=clamp((x-.16)*words.length/.68-j)
        word.style.setProperty('--length',smooth(local))
        word.style.opacity=String(.72+.28*smooth(local))
        word.style.transform='translateY('+(-.065*Math.sin(local*Math.PI))+'em)'
      })
    })
  }
  api.resize(frame)
  const rest=i=>(i+.56)/lines.length
  show(rest(0))
  function choose(i){
    const target=Math.max(0,Math.min(lines.length-1,i)),a=travel
    api.tween(670,t=>show(a+(rest(target)-a)*smooth(t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:target},bubbles:true,composed:true}))
  }
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,t:travel}
    stage.setPointerCapture(e.pointerId)
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const d=e.clientX-drag.x
    if(Math.abs(d)>4||drag.moved){
      drag.moved=true
      show(drag.t-d/Math.max(1,stage.clientWidth))
    }
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    choose(drag.moved?now:(now+1)%lines.length)
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{if(drag)show(rest(now));drag=null})
  function play(){api.tween(p.duration,show)}
  api.on(stage,'keydown',e=>{
    if(e.key===' '){e.preventDefault();play();return}
    const k={ArrowRight:now+1,ArrowUp:now+1,ArrowLeft:now-1,ArrowDown:now-1,Home:0,End:lines.length-1,Enter:(now+1)%lines.length}[e.key]
    if(typeof k!=='number')return
    e.preventDefault();choose(k)
  })
  return {seek:show,play}
}
