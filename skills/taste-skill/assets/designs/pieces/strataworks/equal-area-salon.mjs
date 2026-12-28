export const meta={
  id:'equal-area-salon',title:'Equal area salon',kind:'component',ratio:1.66,
  tags:['art history','aspect ratio','museum','geometry'],
  use:'Compare the proportions of digitized paintings by holding picture area constant. Ratios come from each loaded reproduction, independent of physical canvas size.',
  interaction:'Choose an artist to redraw the picture at equal area, or use the arrow keys. Press the painting to advance.',
  defaults:{paper:'#edb9dc',ink:'#35223e',accent:'#931543',font:'Fraunces, Georgia, serif',duration:7600,
    images:['@art/7','@art/0','@art/4','@art/3','@art/1','@art/2'],
    works:[{artist:'Bazille',title:'Portrait of Renoir',date:'1867'},{artist:'Van Gogh',title:'Adeline Ravoux',date:'1890'},{artist:'Cézanne',title:'Mount Sainte-Victoire',date:'c. 1904'},{artist:'Morisot',title:'Reading',date:'1873'},{artist:'Vallotton',title:'Corn Fields',date:'1900'},{artist:'Monet',title:'Water Lilies (Agapanthus)',date:'c. 1915–26'}]}
}
export function mount(root,p,api){
  const works=p.works?.length?p.works:meta.defaults.works,n=works.length,images=p.images||[]
  api.css(`
  .salon{position:absolute;inset:0;isolation:isolate}
  .art{position:absolute;cursor:pointer;overflow:hidden;background:var(--ink)}
  .art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
  .extent{position:absolute;pointer-events:none;border:1px solid var(--ink);opacity:.38}
  .rule{position:absolute;display:flex;align-items:center;justify-content:center;gap:.66em;font:500 min(1.7cqw,2.85cqh)/1 "IBM Plex Mono",monospace;white-space:nowrap;letter-spacing:-.04em;color:var(--accent)}
  .rule:before,.rule:after{content:'';flex:1;height:1px;background:currentColor}
  .legend{position:absolute;left:4.7%;bottom:6%;width:57%;font-size:min(2.2cqw,3.8cqh);letter-spacing:-.03em;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .artists{position:absolute;right:3.3%;width:31%;height:90%;top:5%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
  button{position:relative;background:transparent;padding:.05em 0;cursor:pointer;border:none;max-width:100%;font-size:min(5.1cqw,8.75cqh);letter-spacing:-.065em;font-weight:400;line-height:1.13;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  button:hover,button[aria-pressed=true]{color:var(--accent)}
  button[aria-pressed=true]{text-decoration:underline;text-underline-offset:.065em;text-decoration-thickness:.042em}
  @container(aspect-ratio < 1){.artists{left:5%;width:90%;top:67%;height:29%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:center;justify-items:start}button{font-size:min(8.35cqw,5.8cqh)}.legend{width:90%;left:5%;bottom:auto;top:59%;font-size:min(4.6cqw,2.9cqh)}.rule{font-size:min(3.35cqw,2.2cqh)}}
  `)
  const wrap=api.el('div',{class:'salon'},root)
  const outlines=works.map(()=>api.el('div',{class:'extent','aria-hidden':true},wrap))
  const art=api.el('div',{class:'art'},wrap),line=api.el('div',{class:'rule'},wrap),label=api.el('div',{class:'legend'},wrap)
  const list=api.el('div',{class:'artists',role:'group','aria-label':'Paintings at equal area'},wrap)
  let W,H,index=-1,position=Math.round((n-1)*.52)
  const ratios=Array(n).fill(1)
  const pieces=works.map((o,i)=>{
    const button=api.el('button',{type:'button','aria-label':o.artist+', '+o.title+', '+o.date},list,o.artist)
    const img=api.el('img',{alt:o.title,draggable:false},art)
    api.on(img,'load',()=>{
      if(img.naturalWidth&&img.naturalHeight){
        ratios[i]=img.naturalWidth/img.naturalHeight
        if(W&&H)render(position)
      }
    })
    if(images.length)img.src=images[i%images.length]
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      const to={ArrowLeft:(i+n-1)%n,ArrowUp:(i+n-1)%n,ArrowRight:(i+1)%n,ArrowDown:(i+1)%n,Home:0,End:n-1}[e.key]
      if(to!=null){e.preventDefault();pieces[to].button.focus({preventScroll:true});choose(to)}
    })
    return {button,img}
  })
  function render(v){
    position=v
    const a=Math.floor(v),b=Math.min(n-1,a+1),f=v-a,t=f*f*(3-2*f),active=Math.round(v)
    const tall=W<H,maxW=W*(tall?.9:.565),maxH=H*(tall?.463:.727)
    const area=Math.min(maxW*maxW/Math.max(...ratios),maxH*maxH*Math.min(...ratios))
    const r=ratios[a]*(1-t)+ratios[b]*t
    const x=W*(tall?.05:.047),bottom=H*(tall?.556:.848)
    const place=(el,r)=>{
      const w=Math.sqrt(area*r),h=Math.sqrt(area/r)
      Object.assign(el.style,{left:x+'px',top:bottom-h+'px',width:w+'px',height:h+'px'})
      return {w,h}
    }
    const {w,h}=place(art,r)
    Object.assign(line.style,{width:w+'px',left:x+'px',top:(bottom-h-H*(tall?.052:.07))+'px'})
    line.textContent=r.toFixed(2)+' : 1'
    pieces.forEach(({button,img},j)=>{
      place(outlines[j],ratios[j])
      img.style.visibility=(j===a||j===b)?'visible':'hidden'
      img.style.zIndex=j===b?2:1
      img.style.clipPath=j===a?'none':'inset(0 '+(1-t)*100+'% 0 0)'
      button.setAttribute('aria-pressed',j===active)
    })
    if(active===index)return
    const last=index;index=active
    label.textContent=works[active].title+', '+works[active].date
    if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:active},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{W=w;H=h;render(position)})
  function choose(i){const from=position;api.tween(560+193*Math.abs(i-from),t=>render(from+(i-from)*t))}
  api.on(art,'click',()=>choose((index+1)%n))
  const seek=t=>render(t*(n-1))
  return {seek,play:()=>api.tween(p.duration,seek)}
}
