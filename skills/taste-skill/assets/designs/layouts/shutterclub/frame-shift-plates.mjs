export const meta={
  id:'frame-shift-plates',title:'The plate index',kind:'layout',brand:'Frame Shift',role:'gallery',
  parts:['quarry-run'],ratio:1.64,tags:['photography','index','perspective','lightbox'],
  use:'Browse six prints in a freestanding display, then check the whole composition and its source in colour.',
  interaction:'Pull the row sideways, select a print or use the arrow keys. Open the full frame for the uncropped image. Press Escape to return.',
  defaults:{paper:'#ff461e',ink:'#10151b',accent:'#e3eff9',font:'Archivo, Arial, sans-serif',title:'Plate index',
    images:['@studio/8','@coast/0','@people/3','@people/2','@art/0','@people/0'],
    works:['Nautilus','Breaker','Switch','Shed light','Adeline','Lynch'],
    captions:['Tiffany Glass & Decorating Company, c. 1899–1902','Jeremy Bishop, Newport Beach, California','Jack Delano, Indiana Harbor Belt, February 1943','Jack Delano, Chicago and North Western, 1942','Vincent van Gogh, Adeline Ravoux, 1890','Jack Delano, James Lynch, December 1942'],
    details:['Nautilus Reading Lamp, Cleveland Museum of Art','A swell about to break at Newport Beach','Throwing a switch in the Indiana Harbor Belt yard','Light entering the roundhouse through a row of windows','Portrait of Adeline Ravoux, Cleveland Museum of Art','James Lynch, a roundhouse worker, photographed in December 1942'],
    duration:2240}
}

export function mount(root,p,api){
  api.css(`
    .index{position:absolute;inset:0;isolation:isolate}
    .rack{position:absolute;left:-6%;width:106%;height:94%;top:5%;filter:grayscale(1) contrast(1.13) sepia(.19) hue-rotate(159deg)}
    h2,h3,p{margin:0}
    h2{position:absolute;top:3.6%;left:5.25%;max-width:64%;font-size:min(7.5cqw,10.5cqh);line-height:1;letter-spacing:-.085em;font-weight:840;pointer-events:none}
    .entry{position:absolute;left:55%;width:40%;bottom:6%;pointer-events:none}
    h3{font:450 min(8.8cqw,13cqh)/1.07 "Newsreader",Georgia,serif;letter-spacing:-.065em}
    .entry p{font-size:min(1.79cqw,2.52cqh);font-weight:550;letter-spacing:-.032em;line-height:1.12;max-width:22em;text-wrap:pretty}
    h2,h3,.entry p,.action,.description{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .entry p,.description{white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
    .action{cursor:pointer;pointer-events:auto;font-weight:680;line-height:1.15;letter-spacing:-.035em;font-size:min(1.72cqw,2.62cqh);border:0;background:none;color:inherit;padding:.45em 0;max-width:100%;margin-top:2cqh;text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:.07em}
    .action svg{margin-left:.5em;display:inline-block;width:1em;height:1em;vertical-align:-.15em}
    .action:hover{color:var(--accent)}
    .viewer{position:absolute;inset:0;background:var(--ink);color:var(--accent);z-index:2;display:grid;grid-template-columns:1fr auto;grid-template-rows:minmax(0,1fr) auto;gap:3.2cqh 4cqw;padding:4cqh 4.5cqw}
    .viewer[hidden]{display:none}
    .viewer img{display:block;width:100%;height:100%;object-fit:contain;grid-column:1/-1;min-height:0;cursor:zoom-out}
    .viewer .action{align-self:center;color:var(--accent);margin-top:0}
    .viewer .action:hover{color:var(--paper)}
    .description{align-self:center;font-size:min(1.85cqw,2.58cqh);letter-spacing:-.035em;font-weight:540}
    @container(aspect-ratio < 6/5){
      .rack{width:103%;left:-3%;top:4%;height:85%}
      .entry{left:54%;width:42%;bottom:5%}
      .entry p,.action,.description{font-size:min(2.42cqw,2.55cqh)}
    }
    @container(aspect-ratio < 9/10){
      h2{top:4%;left:5%;font-size:min(13.4cqw,9cqh);max-width:92%}
      .rack{width:103%;left:-2%;height:62%;top:7%}
      .entry{left:6%;bottom:5.5%;width:88%}
      h3{font-size:min(19.25cqw,11cqh)}
      .entry p,.action{font-size:min(4.78cqw,2.74cqh)}
      .action{margin-top:2.4cqh}
      .description{font-size:min(4.35cqw,2.6cqh);-webkit-line-clamp:3}
      .viewer{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto auto;gap:2cqh;padding:4cqh 5cqw}
      .viewer .action{justify-self:start}
    }
  `)
  const section=api.el('section',{class:'index','aria-label':p.title},root)
  const host=api.el('div',{class:'rack'},section)
  const images=p.images.filter(Boolean).slice(0,6)
  const rack=api.part('quarry-run',host,{images,paper:'transparent',ink:p.ink,accent:p.accent,duration:Math.min(p.duration,1350)})
  const heading=api.el('h2',{},section,p.title)
  const entry=api.el('div',{class:'entry'},section)
  const label=api.el('div',{'aria-live':'polite'},entry)
  const name=api.el('h3',{},label),caption=api.el('p',{},label)
  const trigger=api.el('button',{class:'action',type:'button','aria-expanded':false},entry,'See full frame')
  const icon=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},trigger)
  api.svg('path',{d:'M3 21L21 3M5 3H21V19',stroke:'currentColor','stroke-width':2.4,fill:'none'},icon)
  const viewer=api.el('div',{class:'viewer',hidden:'',role:'group','aria-label':'Full frame'},section)
  const full=api.el('img',{alt:'',draggable:false},viewer)
  const description=api.el('p',{class:'description'},viewer)
  const back=api.el('button',{class:'action',type:'button'},viewer,'Back to index')
  let selected=-1,amount=0,expanded=false,preview=null
  function select(index){
    if(index===selected)return
    selected=index
    name.textContent=p.works?.[index]||'Untitled'
    caption.textContent=p.captions?.[index]||''
    const detail=p.details?.[index]||name.textContent
    if(images[index])full.src=images[index]
    full.alt=detail
    description.textContent=[detail,caption.textContent].filter(Boolean).join(' — ')
    trigger.disabled=!images[index]
  }
  select(0)
  api.on(host,'select',e=>select(e.detail.index))
  function expose(x){
    amount=x
    viewer.style.clipPath='inset('+((1-x)*49.98)+'% 0)'
  }
  function toggle(open){
    if(expanded===open)return
    api.stop()
    if(open&&preview!==null){rack.seek(preview);preview=null}
    expanded=open
    const a=amount,b=Number(open)
    viewer.hidden=false
    viewer.inert=!open
    host.inert=entry.inert=open
    heading.setAttribute('aria-hidden',String(open))
    trigger.setAttribute('aria-expanded',String(open))
    ;(open?back:trigger).focus({preventScroll:true})
    api.tween(440,t=>{
      expose(a+(b-a)*t*t*(3-2*t))
      if(t===1&&!open)viewer.hidden=true
    })
  }
  api.on(trigger,'click',()=>toggle(true))
  api.on(back,'click',()=>toggle(false))
  api.on(full,'click',()=>toggle(false))
  api.on(viewer,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();toggle(false)}})
  function interrupt(){api.stop();if(preview!==null)rack.seek(preview);preview=null;if(!expanded)viewer.hidden=true}
  api.on(host,'pointerdown',interrupt,true)
  api.on(host,'keydown',interrupt,true)
  function seek(t){
    if(expanded){
      host.inert=entry.inert=expanded=false
      trigger.setAttribute('aria-expanded','false')
      heading.removeAttribute('aria-hidden')
    }
    viewer.hidden=true;amount=0
    const u=Math.min(1,Math.max(0,(t-.09)/.77))
    rack.seek(u)
    preview=Number(u>=.5&&images.length>1)
    select(preview)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
