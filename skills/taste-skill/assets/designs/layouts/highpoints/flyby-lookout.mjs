export const meta={
  id:'flyby-lookout',title:'Through the binoculars',kind:'layout',brand:'Flyby',role:'opening',
  ratio:1.6,parts:['swift-migration'],tags:['seabirds','coast','photography','lettering','conservation'],
  use:'Open a spring seabird count with two views of the coast. Follow the flock from the surf to a sea stack.',
  interaction:'Move the binoculars over the surf. Tap to follow the birds to the rock. Left and right arrows change views.',
  defaults:{brandName:'Flyby',paper:'#162954',ink:'#f1f8db',accent:'#e1fd57',font:'Archivo, Arial, sans-serif',
    images:['@coast/7','@coast/1'],campaign:'Spring\nSeabird Count',
    actions:['Look toward the stack','Return to the surf'],descriptions:['Birds above the surf','A sea stack seen from shore'],duration:1750}
}
export function mount(root,p,api){
  const {el,svg,on}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css('.flyby{position:absolute;inset:0;display:grid;grid-template-rows:26% 62% 12%;justify-items:center;isolation:isolate}'+
    '.mast{display:flex;align-items:center;justify-content:space-between;width:91%;padding:1cqh 0 0;gap:4%}'+
    '.signature{display:block;width:60%;height:78%;overflow:visible;color:var(--accent)}'+
    '.project{max-width:38%;font-size:min(4.5cqw,7.45cqh);font-weight:760;letter-spacing:-.066em;line-height:.91;white-space:pre-line;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;padding:.06em .04em .1em 0}'+
    '.finder{display:block;position:relative;width:min(95%,193cqh);height:100%;border:0;background:transparent;padding:0;cursor:pointer;outline:0;touch-action:pan-y;overflow:visible}'+
    '.glass,.scene,.scene img{position:absolute;inset:0;width:100%;height:100%;display:block}'+
    '.glass{overflow:hidden;mask-image:radial-gradient(ellipse 29% 50% at 29% 50%,#000 99.45%,transparent 100%),radial-gradient(ellipse 29% 50% at 71% 50%,#000 99.45%,transparent 100%);pointer-events:none}'+
    '.scene{overflow:hidden;background:var(--paper)}'+
    '.scene img{object-fit:cover;object-position:55% 40%;transform:translate(var(--pan,0%),var(--tip,0%)) scale(var(--lens,1.1));transition:transform 500ms cubic-bezier(.15,.55,.3,1)}'+
    '.scene:last-child img{object-position:50% 42%}'+
    '.flight{position:absolute;pointer-events:none;width:24%;height:auto;left:8%;top:6%;color:var(--accent);filter:drop-shadow(0 1px 5px #07182b21);transform-origin:53% 46%}'+
    '.flight.rear{width:12%;left:77%;top:73%;color:var(--ink)}'+
    '.toggle{position:absolute;top:100%;left:0;right:0;height:12cqh;display:flex;align-items:center;justify-content:center;gap:.74em;font-size:min(2.15cqw,3.8cqh);font-weight:580;letter-spacing:-.045em}'+
    '.toggle span{max-width:78%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}'+
    '.toggle svg{width:2.05em;flex:none;color:var(--accent);transition:transform 260ms ease}'+
    '.finder:hover .toggle,.finder:focus-visible .toggle{color:var(--accent)}'+
    '.finder:focus-visible .toggle span{text-decoration:underline;text-underline-offset:.2em}'+
    '.finder:hover .toggle svg{transform:translateX(.18em)}'+
    '.finder[data-back] .toggle svg{transform:scaleX(-1)}'+
    '@container(aspect-ratio < 1){.flyby{grid-template-rows:30% 58% 12%}.mast{display:grid;grid-template-rows:68% 32%;gap:0;align-items:center;width:92%;padding:3cqh 0 1.6cqh}.signature{width:100%;height:98%}.project{max-width:100%;text-align:center;white-space:normal;font-size:min(6.7cqw,5.1cqh);-webkit-line-clamp:2}.glass{mask-image:radial-gradient(ellipse 35.5% 34% at 35.5% 34%,#000 99.4%,transparent 100%),radial-gradient(ellipse 35.5% 34% at 64.5% 66%,#000 99.4%,transparent 100%)}.flight{width:35%;left:62%;top:8%}.flight.rear{width:25%;left:6%;top:77%}.toggle{font-size:min(5.3cqw,4.6cqh)}.scene img{object-position:60% 48%}}'+
    '@container(aspect-ratio > 2.2){.mast{width:86%}.signature{width:55%}.glass{mask-image:radial-gradient(ellipse 28.5% 50% at 28.5% 50%,#000 99.45%,transparent 100%),radial-gradient(ellipse 28.5% 50% at 71.5% 50%,#000 99.45%,transparent 100%)}}')
  const cover=el('div',{class:'flyby'},root)
  const mast=el('div',{class:'mast'},cover)
  // The cut of both Ys follows the split primaries on the bird.
  const mark=svg('svg',{class:'signature',viewBox:'0 0 506 117',preserveAspectRatio:'none',role:'img','aria-label':brandName},mast)
  if(brandName===meta.brand){
    const face=svg('g',{transform:'translate(18 2) skewX(-9)',fill:'currentColor','fill-rule':'evenodd'},mark)
    svg('path',{d:'M0 0H91L82 26H34V46H78L70 70H34V113H0Z M95 0H129V87H181L171 113H95Z'},face)
    svg('path',{d:'M139 0H177L197 43L218 0H254L213 75V113H180V75Z'},face)
    svg('path',{d:'M257 0H320C338 0 354 8 354 28Q354 46 338 53Q358 59 358 80C358 103 342 113 318 113H257ZM289 23V44H308C325 44 325 23 310 23ZM289 66V90H309C328 90 328 66 308 66Z'},face)
    svg('path',{d:'M348 0H386L406 43L427 0H488L469 12H450L465 15L448 25H436L447 28L422 75V113H389V75Z'},face)
  }else{
    // Keep the forward rake, with real type for names that have no drawn glyphs.
    mark.style.minWidth='0'
    const lockup=svg('g',{fill:'currentColor','font-size':100,'font-weight':900,'letter-spacing':'-.045em'},mark)
    const type=svg('g',{transform:'skewX(-9)'},lockup)
    const copy=brandName.toUpperCase()
    const gaps=Array.from(copy.matchAll(/\s+/g),m=>m.index)
    const split=gaps.sort((a,b)=>Math.abs(a-copy.length/2)-Math.abs(b-copy.length/2))[0]
    const rows=copy.length>8&&split?[copy.slice(0,split),copy.slice(split).trimStart()]:[copy]
    rows.forEach((row,i)=>svg('text',{x:0,y:i*96},type,row))
    const guessed=Math.max(...rows.map(row=>Array.from(row).length))*74+24
    mark.setAttribute('viewBox','-5 -90 '+guessed+' '+(110+96*(rows.length-1)))
    function fit(){
      const box=lockup.getBBox?.()
      if(box?.width&&box.height)mark.setAttribute('viewBox',[box.x-2,box.y-2,box.width+4,box.height+4].join(' '))
    }
    api.resize((w,h)=>{mark.setAttribute('preserveAspectRatio',w<h?'xMidYMid meet':'xMinYMid meet');fit()})
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  el('div',{class:'project'},mast,p.campaign)
  const finder=el('button',{class:'finder',type:'button'},cover)
  const lens=el('span',{class:'glass','aria-hidden':true},finder)
  const photos=[0,1].map(i=>{
    const frame=el('div',{class:'scene'})
    frame.style.setProperty('--paper',p.paper)
    if(p.images?.length)el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},frame)
    return frame
  })
  const film=api.transition('swift-migration',lens,photos[0],photos[1],{paper:p.ink,ink:p.paper,accent:p.accent})
  const flock=[0,1].map(i=>{
    const bird=svg('svg',{class:'flight'+(i?' rear':''),viewBox:'0 0 262 91','aria-hidden':true},finder)
    svg('path',{fill:'currentColor',d:'M1 21Q39 20 85 43L120 55L126 53Q129 50 135 55L143 55C169 39 186 7 261 0C232 11 219 21 198 42L203 42L185 53L189 54Q165 66 145 68L138 77L142 87L130 83L119 89L124 74Q98 67 72 56L79 56L53 42L60 43Q34 30 1 21Z'},bird)
    return bird
  })
  const prompt=el('span',{class:'toggle'},finder)
  const action=el('span',{},prompt)
  const arrow=svg('svg',{viewBox:'0 0 62 26',fill:'none','aria-hidden':true},prompt)
  svg('path',{d:'M0 13H59M45 1L59 13L45 25',stroke:'currentColor','stroke-width':3.3},arrow)
  let pos=0,aim=0,index=-1
  function draw(t){
    pos=t
    film.seek(t)
    const k=+(t>=.5)
    if(k!==index){
      index=k
      action.textContent=p.actions?.[k]||meta.defaults.actions[k]
      finder.setAttribute('aria-label',(p.descriptions?.[k]||meta.defaults.descriptions[k])+'. '+action.textContent)
      finder.toggleAttribute('data-back',!!k)
    }
    const lift=Math.sin(t*Math.PI)
    flock.forEach((v,i)=>{
      v.style.transform='translate('+(i?-1:1)*lift*32+'%,'+(-lift*47)+'%) rotate('+((i?22:-16)+(i?-19:22)*lift)+'deg)'
    })
  }
  function change(to){
    aim=to
    const a=pos
    api.tween(p.duration*Math.abs(to-a),t=>draw(a+(to-a)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:to},bubbles:true,composed:true}))
  }
  on(finder,'click',()=>change(1-aim))
  on(finder,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();change(+(e.key==='ArrowRight'))}
  })
  function pan(x,y){
    for(const frame of photos){
      frame.style.setProperty('--pan',x+'%')
      frame.style.setProperty('--tip',y+'%')
    }
  }
  on(finder,'pointermove',e=>{
    if(api.reduced||e.pointerType!=='mouse')return
    const b=finder.getBoundingClientRect()
    pan(7*(.5-(e.clientX-b.left)/Math.max(1,b.width)),7*(.5-(e.clientY-b.top)/Math.max(1,b.height)))
  })
  on(finder,'pointerleave',()=>pan(0,0))
  function seek(t){aim=+(t>=.5);draw(t)}
  seek(0)
  return {seek,play(){aim=1;api.tween(p.duration,draw)}}
}
