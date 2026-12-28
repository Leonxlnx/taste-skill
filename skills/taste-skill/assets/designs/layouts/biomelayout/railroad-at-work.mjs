export const meta={
  id:'railroad-at-work', title:'The railroad at work', kind:'layout', brand:'Roundhouse Editions',
  role:'opening', parts:['longest-day-june'], ratio:1.6,
  tags:['railway','photographic essay','archive','letterpress'],
  use:'Open an illustrated essay about work on the railroad, then study the untrimmed photographs and their details.',
  interaction:'Pull the prints towards the margins. Open the photographs to browse with the arrows. Escape returns to the cover.',
  defaults:{
    brandName:'Roundhouse Editions',
    paper:'#faf8f3', ink:'#1c1917', accent:'#9a2c20', font:'"Instrument Serif", Georgia, serif',
    lines:['THE','RAILROAD','AT','WORK'], duration:920,
    placement:[[79.6,61.4,31.2,33],[26.5,65,21.4,23],[14.4,55.4,13.8,15.2],
      [87.5,29.3,12,16],[76,17,8,11],[11.4,85.6,9.2,11.3],[90.8,12.8,4.7,6]],
    images:['@people/4','@people/1','@people/2','@people/5','@people/3','@people/6','@people/7'],
    titles:['A double portrait','At the table','The shop','Up on the engine','The signal','Window light','At the controls'],
    notes:[
      'Jack Delano photographed these two workers at the Proviso roundhouse in December 1942. Above the red neckerchief, look for a yellow pencil tucked behind one ear.',
      'Lunch in Clinton, Iowa, in April 1943. Follow the blue flasks down the table, past the orange and the raised cup, to the little clock on the wall.',
      'A bare bulb burns high above the engines at the Chicago and North Western roundhouse. Below, a tongue of fire leans towards the light from the windows.',
      'A cleaning crew stretches along the side of a Chicago and North Western locomotive. At the far end, one more face looks out of the cab.',
      'At the Indiana Harbor Belt yard, the brim of a cap hides the switchman’s eyes. Both hands rest on the lever beneath a bright red circle.',
      'In Chicago’s 40th Street shops, the high windows cast a grid across the floor. In one of the bright squares lies an open sheet of paper.',
      'A pencil pauses in midair at the signal controls in Chicago. Between the clipboard and the numbers on the wall hangs a tangle of cords.'
    ]
  }
}

export function mount(root,p,api) {
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .book,.inside{position:absolute;inset:0;isolation:isolate}
    .jacket{position:absolute;inset:7.6% 0 9.7%}
    .wheel{display:block;position:absolute;top:3.1%;left:50%;width:min(7.7cqw,12.5cqh);height:4.7%;transform:translateX(-50%)}
    button{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;border:none;background:none;
      padding:0;min-height:min(44px,7cqh);font:500 min(1.33cqw,2.1cqh)/1.15 Manrope,Arial,sans-serif;letter-spacing:-.03em}
    button:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    .unfold,.back{gap:.82em}
    .unfold{position:absolute;left:50%;top:94%;transform:translate(-50%,-50%);white-space:nowrap;color:var(--accent)}
    button svg{display:block;width:2em;height:1.15em;overflow:visible}
    .inside{background:var(--ink);color:var(--paper);z-index:2}
    .inside[hidden]{display:none}
    .back{position:absolute;top:4.1%;left:4.6%;z-index:2}
    .sheet{position:absolute;inset:13% 5.2% 8.5% 4.5%;display:grid;grid-template-columns:65% 1fr;align-items:center;gap:6.1%}
    .print{width:100%;height:100%;position:relative;margin:0}
    .print img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain}
    .print img[hidden]{display:none}
    .words{align-self:center;max-height:100%;overflow:auto;scrollbar-width:thin}
    h3{margin:0;font:400 min(6.1cqw,10cqh)/.93 var(--font);letter-spacing:-.04em;text-wrap:balance;overflow-wrap:anywhere}
    p{margin:1.4em 0 0;font:400 min(1.76cqw,2.84cqh)/1.36 Newsreader,Georgia,serif;letter-spacing:-.018em;
      text-wrap:pretty;overflow-wrap:anywhere}
    .move{margin-top:5.5cqh;display:flex;gap:1.6cqw}
    .move button{min-width:44px;font-size:min(2.04cqw,3.8cqh)}
    .prev svg,.back svg{transform:rotate(180deg)}
    @media (prefers-reduced-motion:no-preference) {
      button svg{transition:translate 230ms ease}
      button:is(:hover,:focus-visible) svg{translate:.24em 0}
      .prev:is(:hover,:focus-visible) svg,.back:is(:hover,:focus-visible) svg{translate:-.24em 0}
    }
    @container (max-aspect-ratio: 9/10) {
      .jacket{inset:10.4% 0 12.4%}
      .unfold{top:92.5%}
      .wheel{top:4.65%;width:17cqw;height:4.4%}
      button{font-size:min(4.1cqw,2.5cqh)}
      .back{top:2.3%;left:6.2%}
      .sheet{display:flex;flex-direction:column;justify-content:center;align-items:stretch;inset:11% 6.2% 4.1%;gap:3.5cqh}
      .print{flex:1;min-height:0}
      .words{width:100%;flex:none;max-height:47%;text-align:center}
      h3{font-size:min(12.4cqw,7.65cqh);line-height:1}
      p{font-size:min(4.45cqw,2.65cqh);line-height:1.22;margin:.73em auto 0;max-width:31em;text-wrap:balance}
      .move{margin-top:2.05cqh;gap:11cqw;justify-content:center}
      .move button{font-size:min(6cqw,3.2cqh)}
    }
  `)
  const cover=api.el('div',{class:'book'},root)
  // A small winged driving wheel serves as the publisher's device.
  const seal=api.svg('svg',{class:'wheel',viewBox:'-52 -21 104 42',role:'img','aria-label':brandName},cover)
  const jet=api.svg('g',{fill:'var(--accent)'},seal)
  for(const s of [-1,1]) {
    api.svg('path',{transform:'scale('+s+' 1)',d:'M12 -14 H51 L46 -8 H17 Z M18 -6 H44 L39 0 H18 Z M18 2 H37 L32 8 H16 Z'},jet)
  }
  api.svg('circle',{r:14.6,fill:'none',stroke:'currentColor','stroke-width':3.7},seal)
  for(let i=0;i<8;i++)api.svg('path',{transform:'rotate('+(45*i)+')',d:'M-1.6 -14 L-1 -3 H1 L1.6 -14Z',fill:'currentColor'},seal)
  api.svg('circle',{r:5,fill:'currentColor'},seal)
  api.svg('circle',{r:1.65,fill:'var(--paper)'},seal)
  const host=api.el('div',{class:'jacket'},cover)
  // The switchyard portrait keeps the subject centred when the lead print
  // becomes tall and narrow. The reader always retains the full sequence.
  let part,portrait=false
  api.resize((w,h)=>{
    const narrow=w<.86*h&&p.images?.length>4
    if(part&&narrow===portrait)return
    portrait=narrow
    const images=[...(p.images??[])]
    if(narrow)[images[0],images[4]]=[images[4],images[0]]
    if(part)part.update({images})
    else part=api.part('longest-day-june',host,{
      paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images,lines:p.lines,placement:p.placement,duration:p.duration
    })
  })
  const inside=api.el('section',{class:'inside',hidden:true,'aria-label':'Railroad photographs'},root)
  function button(parent,cls,name,words=false){
    const b=api.el('button',{class:cls,type:'button','aria-label':name},parent)
    if(words&&cls==='unfold')api.el('span',{},b,name)
    const icon=api.svg('svg',{viewBox:'0 0 42 21','aria-hidden':true},b)
    api.svg('path',{d:'M0 10.5H40 M30 1L40 10.5L30 20',fill:'none',stroke:'currentColor','stroke-width':1.65},icon)
    if(words&&cls==='back')api.el('span',{},b,name)
    return b
  }
  const enter=button(cover,'unfold','View the photographs',true)
  const back=button(inside,'back','Back to cover',true)
  const sheet=api.el('div',{class:'sheet'},inside)
  const print=api.el('figure',{class:'print'},sheet)
  const text=api.el('div',{class:'words'},sheet)
  const live=api.el('div',{'aria-live':'polite','aria-atomic':true},text)
  const name=api.el('h3',{},live)
  const copy=api.el('p',{},live)
  const controls=api.el('div',{class:'move'},text)
  const prev=button(controls,'prev','Previous photograph')
  const next=button(controls,'next','Next photograph')
  const list=p.images?.length?p.images:[null]
  const photos=list.map((url,i)=>api.el('img',{src:url,alt:'',hidden:true,draggable:false},print))
  const item=(key,i)=>String(p[key]?.[i]??meta.defaults[key][i%meta.defaults[key].length])
  let index=0,opened=false,position=0
  const smooth=t=>t*t*(3-2*t)
  function choose(i){
    index=(i+photos.length)%photos.length
    photos.forEach((photo,j)=>{photo.hidden=j!==index})
    name.textContent=item('titles',index)
    copy.textContent=item('notes',index)
    photos[index].alt=name.textContent
    text.scrollTop=0
  }
  function turn(direction){
    if(!opened||photos.length<2)return
    reveal(1)
    choose(index+direction)
    api.tween(p.duration*.51,t=>{
      const progress=smooth(t)
      const x=100*(1-progress)
      print.style.clipPath='inset(0 '+(direction>0?x:0)+'% 0 '+(direction<0?x:0)+'%)'
      live.style.opacity=String(.4+.6*progress)
    })
  }
  function reveal(q) {
    position=q
    inside.hidden=q===0&&!opened
    inside.style.clipPath='inset('+(100*(1-q))+'% 0 0)'
    print.style.clipPath='none'
    live.style.opacity='1'
  }
  function read(show) {
    opened=show
    inside.hidden=false
    inside.inert=!show
    cover.inert=show
    const from=position
    api.tween(p.duration*.73,t=>reveal(from+((show?1:0)-from)*smooth(t)))
    ;(show?back:enter).focus({preventScroll:true})
  }
  if(photos.length<2)controls.style.display='none'
  choose(0)
  api.on(enter,'click',()=>read(true))
  api.on(back,'click',()=>read(false))
  api.on(prev,'click',()=>turn(-1))
  api.on(next,'click',()=>turn(1))
  api.on(inside,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
    e.preventDefault()
    if(e.key==='Escape')read(false)
    else turn(e.key==='ArrowRight'?1:-1)
  })
  return {
    seek(t){opened=false;cover.inert=false;inside.inert=true;reveal(0);part.seek(t)},
    play(){
      if(opened&&photos.length>1)turn(1)
      else if(opened)read(false)
      else{reveal(0);part.play()}
    }
  }
}
