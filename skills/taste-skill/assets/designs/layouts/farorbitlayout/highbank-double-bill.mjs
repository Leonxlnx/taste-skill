export const meta={
  id:'highbank-double-bill',title:'Saturn, twice',kind:'layout',brand:'Highbank Observatory',
  role:'chooser',parts:['saturn-turnover'],ratio:1.55,
  tags:['astronomy','event','programme','poster'],
  use:'Put the two screenings of a single observatory evening on opposite sides of a turning print.',
  interaction:'Turn the print by its rim, press Space or choose the next screening to see its time and synopsis.',
  defaults:{brandName:'Highbank Observatory',paper:'#edfb51',ink:'#101014',accent:'#192abf',font:'Archivo, Arial, sans-serif',
    images:['@cosmos/1'],venue:'Highbank\nObservatory',date:'14 Nov',duration:1450,
    films:[
      {name:'Saturn',time:'19.00',text:'Take a seat in the back row and watch Saturn’s rings fill the dome. Can you spot the tiny moon just above them?'},
      {name:'Cassini',time:'21.00',text:'Ride along with the camera. We run a sequence of Cassini photographs in reverse, all the way back out of the rings.'}
    ]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const venue=String(p.venue&&p.venue!==meta.defaults.venue?p.venue:brandName===meta.brand?meta.defaults.venue:brandName)
  const films=[0,1].map(i=>({...meta.defaults.films[i],...p.films?.[i]}))
  api.css(`
    .sheet{position:absolute;inset:0;display:grid;grid-template-columns:63% 37%;overflow:hidden}
    .sheet>*{min-width:0;min-height:0}
    .plate{width:100%;height:100%;align-self:center;justify-self:center;max-width:121cqh;max-height:76cqw}
    .stub{background:var(--accent);color:var(--paper);display:flex;flex-direction:column;justify-content:space-between;
      padding:5.7cqh 3.8cqw 4.5cqh;gap:3.3cqh;overflow:auto;scrollbar-width:thin}
    .imprint{display:flex;align-items:center;gap:1.3cqw;font-size:min(2.42cqw,4.1cqh);font-weight:770;
      letter-spacing:-.06em;line-height:.91;white-space:pre-line;overflow-wrap:anywhere}
    .dome{height:2.08em;width:2.84em;flex:none;fill:currentColor}
    .when{line-height:.86;letter-spacing:-.082em;font-weight:720;overflow-wrap:anywhere;font-size:min(9.8cqw,16cqh)}
    .start{display:block;font-variant-numeric:tabular-nums;margin-top:.06em}
    .copy{margin:3.9cqh 0 0;font-size:min(1.89cqw,3.05cqh);font-weight:480;line-height:1.2;
      letter-spacing:-.027em;overflow-wrap:anywhere;text-wrap:pretty}
    .turn{cursor:pointer;display:flex;outline-offset:-1px;align-items:center;gap:1em;justify-content:space-between;text-align:left;
      letter-spacing:-.05em;padding:.35em 0;line-height:1.05;font-size:min(2.24cqw,3.65cqh);font-weight:680;
      overflow-wrap:anywhere;border:0;background:transparent}
    .turn:hover span{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:.07em}
    .turn svg{width:2.1em;flex:none;fill:currentColor;transition:transform .28s}
    .turn:hover svg{transform:translateX(.27em)}
    @container (aspect-ratio < 11/10){
      .sheet{grid-template-columns:100%;grid-template-rows:51% 49%}
      .plate{max-height:121cqw;max-width:61.5cqh}
      .stub{padding:3.1cqh 6cqw 2.4cqh;gap:1.6cqh;display:grid;grid-template-columns:1fr 1fr;
        grid-template-rows:auto minmax(min-content,1fr) auto;align-content:space-between}
      .imprint{grid-column:2;grid-row:1;align-self:start;justify-self:end;gap:2cqw;
        font-size:min(4.44cqw,2.7cqh);margin-top:.18em}
      .when{grid-column:1;grid-row:1;font-size:min(15cqw,8.35cqh)}
      .copy{grid-column:1/-1;align-self:center;font-size:min(4.75cqw,2.8cqh);margin:0;line-height:1.22}
      .turn{grid-column:1/-1;font-size:min(5.85cqw,3.15cqh);min-height:40px}
      .act{display:contents}
    }
    @container (min-aspect-ratio:11/10) and (max-aspect-ratio:13/10){
      .sheet{grid-template-columns:58% 42%}
      .plate{max-height:70cqw}
      .copy{font-size:2.18cqw}
      .when{font-size:11.2cqw}
    }
  `)
  const sheet=api.el('section',{class:'sheet','aria-label':venue+' double bill'},root)
  const plate=api.el('div',{class:'plate'},sheet)
  const poster=api.part('saturn-turnover',plate,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,
    images:p.images,names:films.map(f=>f.name),duration:p.duration})
  const stub=api.el('div',{class:'stub'},sheet)
  const logo=api.el('div',{class:'imprint'},stub)
  const dome=api.svg('svg',{class:'dome',viewBox:'0 0 96 72','aria-hidden':true},logo)
  // Two halves of a dome around the open observing slit.
  api.svg('path',{d:'M1 57C1 31 16 13 40 9L54 57ZM60 57 46 8Q62 6 76 17L85 10 92 19 84 26Q95 40 95 57ZM1 63H95V71H1Z'},dome)
  api.svg('circle',{cx:91,cy:4,r:4},dome)
  const venueType=api.el('span',{},logo,venue)
  if(venue!==meta.defaults.venue){
    // Leave the date its full column even when a venue has an unbroken name.
    const gaps=Array.from(venue.matchAll(/\s+/g),m=>m.index)
    const cut=gaps.sort((a,b)=>Math.abs(a-venue.length/2)-Math.abs(b-venue.length/2))[0]
    if(cut&&venue.length>8&&!venue.includes('\n'))venueType.textContent=venue.slice(0,cut)+'\n'+venue.slice(cut).trimStart()
    venueType.style.whiteSpace='pre'
    venueType.style.flex='none'
    logo.style.minWidth='0'
    function fit(){
      logo.style.fontSize=''
      const w=root.clientWidth,phone=w<root.clientHeight*1.1
      const em=dome.getBoundingClientRect().width/2.84
      const room=phone?w*.413:stub.clientWidth-.092*w
      const ratio=Math.min(1,room/Math.max(1,2.84*em+venueType.scrollWidth))
      if(em&&ratio>0&&ratio<1)logo.style.fontSize=em*ratio+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const act=api.el('div',{class:'act','aria-live':'polite','aria-atomic':'true'},stub)
  const when=api.el('div',{class:'when'},act)
  const date=api.el('span',{},when,p.date)
  const time=api.el('span',{class:'start'},when)
  const story=api.el('p',{class:'copy'},act)
  const turn=api.el('button',{class:'turn',type:'button'},stub)
  const label=api.el('span',{},turn)
  const arrow=api.svg('svg',{viewBox:'0 0 60 32','aria-hidden':true},turn)
  api.svg('path',{d:'M0 13H47L37 4 41 0 59 16 41 32 37 28 47 19H0Z'},arrow)
  date.style.fontSize=Math.min(1,6/Math.max(1,String(p.date).length))+'em'
  let active=-1,position=0
  function select(index){
    if(active===index)return
    active=index
    const film=films[index],other=films[1-index]
    time.textContent=film.time
    time.style.fontSize=Math.min(1,5/Math.max(1,String(film.time).length))+'em'
    story.textContent=film.text
    label.textContent=other.name+' at '+other.time
    turn.setAttribute('aria-label','Show '+other.name+' at '+other.time)
  }
  function seek(t){position=t;poster.seek(t);select(t<.5?0:1)}
  function show(index){
    const from=position
    api.tween(Math.max(.12,Math.abs(index-from))*p.duration,t=>seek(from+(index-from)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(plate,'select',e=>{api.stop();position=e.detail.index;select(position)})
  for(const name of ['keydown','pointerdown'])api.on(plate,name,()=>api.stop(),true)
  api.on(turn,'click',()=>show(1-active))
  select(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
