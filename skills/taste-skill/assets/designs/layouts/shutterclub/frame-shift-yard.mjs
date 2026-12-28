export const meta={
  id:'frame-shift-yard',title:'Yard light',kind:'layout',brand:'Frame Shift',role:'story',
  parts:['yard-window'],ratio:1.55,tags:['documentary','colour','archive','photographic essay'],
  use:'Read five short observations on Jack Delano’s railway photographs. Each print pairs a silver crop with a movable window on the colour transparency.',
  interaction:'Choose a scene to read its note and change the print. Drag inside the title to inspect the colour, or use the arrow keys to move the opening.',
  defaults:{paper:'#0d131b',ink:'#dce7f1',accent:'#ff4823',font:'Archivo, Arial, sans-serif',
    title:'Yard light',byline:'Photographs by Jack Delano, 1942–43',
    images:['@people/3','@people/2','@people/6','@people/1','@people/7'],
    scenes:['Switch','Shed','Shops','Lunch','Signal'],
    captions:['Indiana Harbor Belt, February 1943','Roundhouse, December 1942','40th Street, Chicago, December 1942','Clinton, Iowa, April 1943','Chicago, December 1942'],
    notes:[
      'His cap cuts the light off at the eyes. Below it, his two hands shine on the switch like points on a dial.',
      'Daylight comes in sideways. It crosses a whole shed to meet the little fire burning at the foot of the engine.',
      'The window panes leave a second set of rails on the floor. A spanner lies across them.',
      'Follow the blue flasks down the table. Halfway along, an orange catches the light through a twist of wax paper.',
      'Five small lamps face the camera. The man with the pencil has turned to look out of the window.'
    ],duration:4310}
}

export function mount(root,p,api){
  api.css(`
    .story,.print,.window,.type,.prose,.exposure{position:absolute}
    .story{inset:0}
    .print{inset:0 auto 0 0;width:41%;overflow:hidden;isolation:isolate}
    .exposure{width:100%;height:100%;inset:0;object-fit:cover;filter:grayscale(1) contrast(1.13) sepia(.24) hue-rotate(155deg) brightness(.93);transform:scale(1.1);pointer-events:none}
    .type{width:94cqh;height:min(17cqw,25cqh);top:50%;left:27%;transform:translate(-50%,-50%) rotate(-90deg);color:var(--accent);pointer-events:none}
    .type text{font:146px Anton,Impact,sans-serif;letter-spacing:-.02em}
    .window{top:2.5%;left:42.6%;width:55.8%;height:56%}
    .prose{top:64%;left:45.7%;width:49%;height:32%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:3cqh}
    p{margin:0}
    .note{font:420 min(3.12cqw,4.7cqh)/1.07 "Newsreader",Georgia,serif;letter-spacing:-.039em;max-height:5.5em;padding-top:.09em;overflow:auto;overflow-wrap:anywhere;scrollbar-width:thin;text-wrap:pretty}
    .byline{flex:none;font-size:min(1.6cqw,2.52cqh);letter-spacing:-.04em;font-weight:580;line-height:1.14;color:var(--accent);max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    @container(aspect-ratio < 6/5){
      .window{left:41.5%;width:58%;height:53%}
      .prose{top:59%;height:36%}
      .note{font-size:min(3.6cqw,4.1cqh);max-height:7em}
      .byline{font-size:2cqw}
    }
    @container(aspect-ratio < 9/10){
      .print{width:100%;height:28.5%}
      .type{left:50%;top:70%;height:min(15cqh,25cqw);width:94cqw;transform:translate(-50%,-50%)}
      .window{top:29.25%;left:1.75%;width:96.5%;height:36%}
      .prose{top:69%;left:6.25%;width:87.5%;height:27.5%;gap:2.15cqh}
      .note{font-size:min(6.5cqw,3.55cqh);line-height:1.075;max-height:6.75em}
      .byline{font-size:min(4.1cqw,2.4cqh)}
    }
    @container(aspect-ratio < 11/20){
      .print{height:25%}
      .window{top:25.5%;left:3%;width:94%;height:min(47.8cqh,87.6cqw)}
      .prose{top:74%;height:23.5%;gap:1.55cqh}
      .note{font-size:min(6.1cqw,3.2cqh)}
    }
  `)
  const names=(p.scenes?.length?p.scenes:meta.defaults.scenes).slice(0,5).map(String)
  const images=p.images.filter(Boolean)
  const shots=images.length?names.map((_,i)=>images[i%images.length]):[]
  const n=names.length,start=Math.min(1,n-1),end=n-1
  const story=api.el('article',{class:'story','aria-label':p.title},root)
  const print=api.el('div',{class:'print'},story)
  const crops=['46% 41%','65% 53%','57% 51%','31% 42%','83% 44%']
  const photos=shots.map((src,i)=>{
    const image=api.el('img',{src,alt:p.captions?.[i]||names[i],class:'exposure',draggable:false},print)
    image.style.objectPosition=crops[i]
    return image
  })
  const title=api.svg('svg',{class:'type',preserveAspectRatio:'none',viewBox:'0 0 760 156','aria-hidden':true},print)
  api.svg('text',{x:7,y:141,textLength:746,lengthAdjust:'spacingAndGlyphs',fill:'currentColor'},title,String(p.title).toUpperCase())
  const host=api.el('div',{class:'window'},story)
  const loupe=api.part('yard-window',host,{images:shots,scenes:names,captions:p.captions,font:'Anton, Impact, sans-serif',paper:p.paper,ink:p.ink,accent:p.accent,duration:p.duration})
  const prose=api.el('div',{class:'prose'},story)
  const note=api.el('p',{class:'note','aria-live':'polite'},prose)
  api.el('p',{class:'byline'},prose,p.byline)
  let current=-1,partial=null,target=start
  function read(i){
    if(i===current)return
    current=i
    note.textContent=p.notes?.[i]||p.captions?.[i]||names[i]
    note.scrollTop=0
  }
  function reveal(a,b,mix){
    read(mix>.5?b:a)
    photos.forEach((image,i)=>{
      const front=i===b&&a!==b
      image.hidden=i!==a&&i!==b
      image.style.zIndex=front?'1':'0'
      image.style.clipPath=front?'inset(0 0 '+(100-100*mix)+'% 0)':'none'
      image.setAttribute('aria-hidden',String(current!==i))
    })
    title.style.zIndex='2'
  }
  reveal(start,start,1)
  api.on(host,'select',e=>{
    const a=current,b=e.detail.index
    target=b
    if(a===b)return
    api.tween(430,t=>reveal(a,b,t*t*(3-2*t)))
  })
  function interrupt(){
    api.stop()
    if(partial!==null)loupe.seek(partial)
    partial=null
    reveal(target,target,1)
  }
  api.on(host,'pointerdown',interrupt,true)
  api.on(host,'keydown',interrupt,true)
  function seek(t){
    loupe.seek(t)
    const u=Math.max(0,Math.min(1,(t-.26)*2.65))
    const mix=u*u*(3-2*u)
    reveal(start,end,mix)
    target=current
    partial=mix>0&&mix<1?Number(mix>.5):null
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
