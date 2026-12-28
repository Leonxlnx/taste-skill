export const meta={
  id:'kasaori-views',title:'Kasaori views of Edo',kind:'layout',role:'chooser',brand:'Kasaori',
  parts:['eventail-soie'],ratio:1.55,tags:['silk','fans','woodblock','accessories','textile'],
  use:'Select an Edo woodblock print for a silk folding fan and check which part of the landscape lands on its pleats.',
  interaction:'Pull down a hanging print or press its title image. Try the arrow keys on the prints or drag either outer stick of the fan toward its pin.',
  defaults:{brandName:'Kasaori',paper:'#0b2333',ink:'#f7f0da',accent:'#deb876',font:'"Newsreader", Georgia, serif',images:['@woodcut/5','@woodcut/3','@woodcut/1'],
    artists:Array(3).fill('Utagawa Hiroshige'),
    views:[['Snow','Meguro Drum Bridge'],['Moon','The Moon-Viewing Promontory'],['Rain','Shin-Ōhashi Bridge']],line:'Silk fan   ·   23 cm   ·   ¥17,600',duration:3800}
}
export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .edition{position:absolute;inset:0;user-select:none;isolation:isolate;overflow:hidden}
    .land,.wash{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .land{object-fit:cover;object-position:45% 78%;filter:grayscale(1);mix-blend-mode:luminosity}
    .wash{background:linear-gradient(99deg,transparent 11%,color-mix(in srgb,var(--paper) 60%,transparent) 63%,var(--paper) 94%),
      linear-gradient(13deg,color-mix(in srgb,var(--paper) 40%,transparent),transparent 30%,var(--paper) 90%)}
    .fan{position:absolute;width:72%;height:92%;left:-1.6%;top:6.4%;transform:rotate(-9deg);
      mask:linear-gradient(90deg,transparent,black 2% 98%,transparent),linear-gradient(transparent,black 3% 98%,transparent);mask-composite:intersect}
    .maker{position:absolute;top:7%;left:5%;display:flex;align-items:center;gap:1cqw;font-size:min(3cqw,5.1cqh);font-weight:550;letter-spacing:-.056em;pointer-events:none}
    .maker svg{display:block;width:1em;height:1em;flex:none;margin-top:-.14em}
    .maker.named{width:44%;height:1.55em}
    .maker.named span{flex:1;min-width:0;text-wrap:balance;line-height:1.04;letter-spacing:-.04em}
    .rack{position:absolute;top:0;right:5.7%;width:26.3%;height:44%;display:flex;justify-content:space-between;align-items:flex-start}
    .scroll{cursor:grab;width:27%;padding:0;border:0;background:none;position:relative;touch-action:pinch-zoom;outline-offset:6px;max-height:100%}
    .scroll:active{cursor:grabbing}
    .spine{position:absolute;inset:0;display:block;box-shadow:.6cqw 1cqh 1.8cqh #0209158c;pointer-events:none;background:var(--paper)}
    .spine img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;object-position:53% center;pointer-events:none}
    .spine:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0002,#fff1 28%,transparent 84%,#0002),
      linear-gradient(0deg,#0008,#fff2 5%,transparent 24%,#0006 100%);box-shadow:inset 0 0 0 1px #fff3}
    .scroll[aria-pressed=false] img{filter:saturate(.64) brightness(.83)}
    .scroll[aria-pressed=false]:hover img{filter:none}
    .scroll:focus-visible{outline-offset:4px;outline-color:var(--accent)}
    .roller{position:absolute;top:100%;left:-10%;width:120%;height:clamp(7px,1.3cqh,20px);display:block;pointer-events:none;
      border-radius:1.5px;background:linear-gradient(90deg,#4b351b,#c7a46a 3%,#160b07 6% 9%,#fff6 10%,#ffffff0d 12% 89%,#ddd8 90%,#1d0d06 91% 94%,#d1a66b 97%,#4b351b),
      linear-gradient(#140c06,#986c3b 24%,#67401c 40%,#140907 80%);box-shadow:.12cqw .48cqh .36cqh #0006}
    .streamer{position:absolute;width:26%;height:auto;top:calc(100% + .8cqh);left:37%;opacity:0;pointer-events:none;overflow:visible}
    .scroll[aria-pressed=true] .streamer{opacity:1}
    .caption{position:absolute;left:67%;right:5%;top:57%;text-align:center;display:grid;justify-items:center;align-content:start}
    .caption strong{width:100%;font-size:min(11.9cqw,16cqh);font-weight:370;letter-spacing:-.073em;line-height:1.04;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .caption cite,.caption span{font-size:clamp(14px,min(1.6cqw,2.4cqh),37px);line-height:1.27;text-wrap:balance;max-width:100%;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
    .caption cite{font-style:italic}
    .caption cite:empty,.caption span:empty{display:none}
    .caption small{margin-top:4.7cqh;font:500 clamp(12px,min(1.15cqw,1.95cqh),23px)/1.35 Manrope,Arial,sans-serif;letter-spacing:.02em;white-space:pre-wrap;max-width:100%}
    @container (max-aspect-ratio:6/5){
      .rack{width:33%;right:4%;height:39%}.caption{left:60%;right:3%;top:55%}
      .fan{top:12%;width:68%;left:-1%;height:87%}.maker{font-size:5cqw;top:9%}
      .caption strong{font-size:min(14.2cqw,17cqh)}.caption span,.caption cite{font-size:min(2.2cqw,2.6cqh)}
    }
    @container (max-aspect-ratio:9/10){
      .fan{left:-2%;width:104%;top:auto;bottom:1.5%;height:56%;transform:rotate(-6deg)}
      .rack{top:0;width:42%;right:6%;height:31%}
      .maker{left:6.6%;font-size:min(7.5cqw,5cqh);top:6%;gap:2cqw}
      .maker.named{width:42%;height:min(1.7em,8cqh)}
      .caption{top:15.5%;left:6%;right:50%;text-align:left;justify-items:start}
      .caption strong{font-size:min(17cqw,11cqh);line-height:1.02}
      .caption span,.caption cite{font-size:clamp(13px,min(3.8cqw,2.4cqh),25px)}
      .caption small{font-size:clamp(11px,min(3.3cqw,2cqh),17px);margin-top:2.6cqh;white-space:normal;letter-spacing:-.01em}
      .wash{background:linear-gradient(170deg,var(--paper) 3%,color-mix(in srgb,var(--paper) 80%,transparent) 38%,transparent 88%)}
      .land{object-position:center bottom}
    }
    @container (max-aspect-ratio:58/100){
      .fan{width:110%;left:-5%;height:50%;bottom:4%}
      .caption{top:17.5%}.rack{height:35%}
    }
  `)
  const e=api.el,s=api.svg
  const series=meta.defaults.views.map((v,i)=>v.map((d,k)=>String(p.views?.[i]?.[k]??d).trim()))
  const artists=meta.defaults.artists.map((artist,i)=>String(p.artists?.[i]??artist).trim())
  const workTitle=i=>series[i][1]||series[i][0]||'Print '+(i+1)
  const image=i=>p.images?.length?p.images[i%p.images.length]:null
  const body=e('div',{class:'edition'},root)
  const land=series.map((v,i)=>e('img',{src:image(i),alt:'',class:'land',draggable:false},body))
  e('div',{class:'wash'},body)
  const slot=e('div',{class:'fan'},body)
  const settings=i=>({images:image(i)?[image(i)]:[],paper:'transparent',ink:'#160e0c',accent:p.accent,font:p.font,
    text:brandName.toUpperCase(),alt:[workTitle(i),artists[i]].filter(Boolean).join(' by ')})
  const fan=api.part('eventail-soie',slot,settings(0))
  const maker=e('div',{class:'maker'},body)
  const crest=s('svg',{viewBox:'0 0 88 82',fill:'var(--accent)','aria-hidden':true},maker)
  for(let i=0;i<9;i++){
    s('path',{d:'M42 67L36 8Q44 3 52 8L46 67Z',transform:'rotate('+(i-4)*16+' 44 67)'},crest)
  }
  s('circle',{cx:44,cy:71,r:4.5},crest)
  const imprint=e('span',{},maker,brandName)
  if(brandName!==meta.brand){
    maker.classList.add('named')
    function fitName(){
      if(!maker.clientWidth)return
      imprint.style.fontSize=''
      for(let scale=.95;scale>.1;scale*=.93){
        if(imprint.scrollWidth<=imprint.clientWidth&&imprint.offsetHeight<=maker.clientHeight)break
        imprint.style.fontSize=scale+'em'
      }
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const shared=artists.every(artist=>artist&&artist===meta.defaults.artists[0])
  const descriptor=shared?artists[0].split(/\s+/).pop()+' ':''
  const rack=e('div',{class:'rack',role:'group','aria-label':'Choose a '+descriptor+'print for the fan'},body)
  const caption=e('div',{class:'caption','aria-live':'polite'},body)
  const name=e('strong',{},caption)
  const title=e('cite',{},caption)
  const artist=e('span',{},caption)
  e('small',{},caption,p.line)
  const hangers=series.map(([name,work],i)=>{
    const label=name&&work&&name!==work?name+', '+work:workTitle(i)
    const btn=e('button',{class:'scroll',type:'button','aria-label':label,title:workTitle(i)},rack)
    const spine=e('span',{class:'spine'},btn)
    if(image(i))e('img',{src:image(i),alt:'',draggable:false},spine)
    e('span',{class:'roller'},btn)
    const silk=s('svg',{class:'streamer',viewBox:'0 0 30 88',fill:'var(--accent)','aria-hidden':true},btn)
    s('path',{d:'M14 0Q-2 17 15 34Q33 17 16 0M15 5Q25 16 15 28Q5 16 15 5','fill-rule':'evenodd'},silk)
    s('path',{d:'M11 41Q9 55 5 83L25 83Q21 60 19 41Z'},silk)
    s('circle',{cx:15,cy:37,r:6},silk)
    for(let n=0;n<7;n++)s('path',{d:'M'+(12+n)+' 45L'+(6+3*n)+' '+(85+1.6*Math.sin(n)),fill:'none',stroke:'#9a662b','stroke-width':.8},silk)
    api.on(btn,'click',()=>choose(i))
    api.on(btn,'keydown',ev=>{
      if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(ev.key))return
      ev.preventDefault()
      const j=ev.key==='Home'?0:ev.key==='End'?2:(i+(['ArrowLeft','ArrowUp'].includes(ev.key)?2:1))%3
      hangers[j].focus({preventScroll:true})
      choose(j)
    })
    let start=null
    api.on(btn,'pointerdown',ev=>{
      if(ev.button||!ev.isPrimary)return
      api.stop();fan.stop()
      start={id:ev.pointerId,y:ev.clientY,h:btn.getBoundingClientRect().height,limit:rack.getBoundingClientRect().height}
      btn.setPointerCapture(ev.pointerId)
    })
    api.on(btn,'pointermove',ev=>{
      if(!start||start.id!==ev.pointerId)return
      const diff=ev.clientY-start.y
      btn.style.height=Math.max(.31*start.limit,Math.min(start.limit,start.h+diff))+'px'
    })
    api.on(btn,'pointercancel',()=>{start=null;settle(current)})
    api.on(btn,'lostpointercapture',()=>{start=null})
    return btn
  })
  let current=0
  const resting=[.62,.76,.53]
  const height=(i,j)=>i===j?1:resting[i]
  function settle(i){
    hangers.forEach((b,k)=>{b.style.height=height(k,i)*100+'%';land[k].style.opacity=k===i?'.43':'0'})
  }
  function apply(i){
    if(i!==current)fan.update(settings(i))
    current=i
    hangers.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
    name.textContent=series[i][0]
    title.textContent=series[i][1]===series[i][0]?'':series[i][1]
    artist.textContent=artists[i]
    name.style.fontSize=series[i][0].length>5?'min(7.5cqw,11cqh)':''
  }
  function fold(from,to,t,initial){
    const amount=t*t*(3-2*t)
    const index=t<.37?from:to
    if(index!==current)apply(index)
    hangers.forEach((btn,k)=>{
      const h=initial?.[k]??height(k,from)
      btn.style.height=(h+(height(k,to)-h)*amount)*100+'%'
      land[k].style.opacity=String(.43*((k===from?1-amount:0)+(k===to?amount:0)))
    })
    fan.seek(t)
  }
  function choose(i){
    const from=current
    const h=rack.getBoundingClientRect().height||1
    const start=hangers.map(el=>el.getBoundingClientRect().height/h)
    api.tween(Math.min(+p.duration*.48,1350),t=>fold(from,i,t,start))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function interrupt(){api.stop();settle(current)}
  for(const type of ['pointerdown','keydown'])api.on(slot,type,interrupt,{capture:true})
  function seek(t){if(t<.5)fold(0,1,t*2);else fold(1,2,(t-.5)*2)}
  settle(0);apply(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
