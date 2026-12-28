export const meta={
  id:'egli-on-foot',kind:'layout',brand:'Pension Egli',title:'From our back door',role:'guide',
  parts:['cairn-crossing'],tags:['walking','Alps','route','distance','elevation'],ratio:1.55,
  use:'Compare three illustrative walks from the inn. The time describes the whole walk and the profile measures the selected stretch.',
  interaction:'Follow a yellow arrow to the next walk. Isolate the climb or slide the two cairns to measure a stretch. The arrow keys work on the signs and the cairns.',
  defaults:{brandName:'Pension Egli',paper:'#c8e1e9',ink:'#103d40',accent:'#ffdb6c',font:'Newsreader, Georgia, serif',duration:2350,
    images:['@alpine/3','@alpine/1','@alpine/7'],
    walks:[
      {title:'Dairy loop',time:'1 h 45',note:'Up the old milk road and home through the orchard.',photo:'Farmhouse below the peaks',km:5.2,
        heights:[565,572,595,623,631,659,676,715,729,767,780,800,807,825,813,796,760,751,730,708,669,653,640,618,596,571,565]},
      {title:'Meadow path',time:'3 h',note:'Take a picnic. There’s a spring beside the upper meadow.',photo:'Green mountain pasture and crags',km:8.4,
        heights:[565,573,596,629,643,690,732,761,804,810,844,890,916,932,986,1020,1057,1013,970,894,876,802,745,706,699,659,638,612,565]},
      {title:'Ridge walk',time:'5 h 15',note:'The long way round, with both lakes in sight at the saddle.',photo:'A rocky alpine ridge above the valley',km:12.6,
        heights:[565,581,645,660,720,792,814,881,960,1037,1083,1141,1185,1277,1378,1401,1470,1498,1485,1444,1370,1302,1245,1226,1144,1052,986,970,860,801,750,707,688,645,620,574,565]}
    ]}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {el,svg,on}=api
  const walks=meta.defaults.walks.map((w,i)=>{
    const data={...w,...p.walks?.[i]}
    const points=Array.isArray(data.heights)?data.heights.map(Number).filter(Number.isFinite).slice(0,500):[]
    data.heights=points.length>1?points:w.heights
    data.km=Math.max(.2,Math.min(999,Number(data.km)||w.km))
    return data
  })
  api.css(`
    .outing{position:absolute;inset:0;text-align:center;isolation:isolate}
    .profile{position:absolute;inset:auto 0 0;width:100%;height:64%}
    button{display:inline-flex;align-items:center;justify-content:center;cursor:pointer;background:transparent;padding:0;border:none;touch-action:manipulation}
    .sheet{position:absolute;top:3.3cqh;left:4%;width:92%;display:grid;align-items:center;
       grid-template-columns:8% minmax(0,1fr) min(20.8cqw,31.5cqh) minmax(0,1fr) 8%;
       grid-template-areas:'prev first stamp last next' 'note note note note note' 'range range range range range';
       grid-template-rows:min(14.5cqw,21cqh) auto auto;pointer-events:none}
    .sheet button{pointer-events:auto}
    .route{display:contents}
    .first,.last{min-width:0;max-width:100%;padding:.17em .2em .07em;
       font:450 calc(min(8.35cqw,13.4cqh) * var(--fit,1))/1 var(--font);letter-spacing:-.071em;
       overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .first{grid-area:first;justify-self:end}
    .last{grid-area:last;justify-self:start}
    .stamp{grid-area:stamp;width:100%;height:100%;object-fit:cover;object-position:49% 62%;clip-path:ellipse(49.8% 49.8%);transform:rotate(-7deg);user-select:none}
    .note{grid-area:note;margin:2.5cqh auto 0;font:470 clamp(14px,min(1.61cqw,2.7cqh),26px)/1.44 "DM Sans",Arial,sans-serif;
       letter-spacing:-.026em;max-width:91%;text-wrap:balance;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
    .time{font-weight:680;white-space:nowrap}
    .time::after{content:'·';display:inline-block;font-weight:470;margin:0 .6em}
    .measure{grid-area:range;justify-self:center;display:flex;align-items:center;justify-content:center;gap:.8em;margin-top:.7cqh;
      font:500 clamp(13px,min(1.22cqw,2.23cqh),21px)/1.1 "DM Sans",Arial,sans-serif;letter-spacing:-.017em}
    .scope:empty{display:none}
    .scope{font-weight:680}
    .range{gap:.45em;font:550 clamp(13px,min(1.22cqw,2.23cqh),21px)/1.1 "DM Sans",Arial,sans-serif;
       letter-spacing:-.017em;min-height:max(42px,6.9cqh)}
    .range svg{width:1.5em;height:1.3em;transition:transform .28s}
    .range:hover svg{transform:translateY(-.16em)}
    .sign{width:100%;min-height:44px;height:min(8.6cqw,11cqh);position:relative}
    .sign svg{width:100%;height:auto;overflow:visible;transition:transform .3s cubic-bezier(.15,.83,.3,1)}
    .prev{grid-area:prev;--hop:-8%}
    .next{grid-area:next;--hop:8%}
    .sign:hover svg,.sign:focus-visible svg{transform:translateX(var(--hop))}
    @container(max-aspect-ratio:1/1){
      .profile{height:57%}
      .sheet{grid-template-columns:13% minmax(0,1fr) minmax(0,1fr) 13%;
        grid-template-areas:'. stamp stamp .' 'prev first last next' 'note note note note' 'range range range range';
        grid-template-rows:20cqh auto auto auto;top:3.1cqh}
      .stamp{width:min(57cqw,31cqh);height:min(38cqw,19.5cqh);justify-self:center}
      .route{display:flex;align-items:center;justify-content:center;grid-area:2/2/3/4;min-width:0;margin:0}
      .first,.last{font-size:calc(min(12.4cqw,7.5cqh) * var(--fit,1));padding:.43em .12em .04em}
      .sign{align-self:end;height:7.6cqh;min-height:40px}
      .note{margin-top:1.25cqh;max-width:min(91%,31em);font-size:clamp(13px,min(4.1cqw,2.36cqh),20px);
        line-height:1.38;-webkit-line-clamp:3}
      .measure,.range{font-size:clamp(12.8px,min(3.72cqw,2cqh),17px)}
      .measure{margin-top:.3cqh}
      .range{min-height:max(38px,6cqh)}
    }
    @container(max-height:500px){
      .note{font-size:min(2.4cqw,3.55cqh);margin-top:1.6cqh}
      .measure,.range{min-height:8cqh;font-size:min(2.25cqw,3.3cqh);margin-top:0}
      .profile{height:58%}
    }
    @container(max-height:500px) and (max-aspect-ratio:1/1){
      .note{font-size:3.35cqh;margin-top:.7cqh}
      .measure,.range{font-size:3.08cqh}
      .sheet{top:2cqh;grid-template-rows:16cqh auto auto auto}
      .stamp{width:24cqh;height:15.5cqh}
      .first,.last{font-size:7.3cqh}
      .sign{min-height:7cqh}
    }
  `)
  const stage=el('section',{class:'outing','aria-label':'Walks from '+brandName},root)
  const sheet=el('div',{class:'sheet'},stage)
  function sign(dir){
    const button=el('button',{class:'sign '+(dir<0?'prev':'next'),type:'button'},sheet)
    const plate=svg('svg',{viewBox:'0 0 104 50','aria-hidden':true},button)
    const face=svg('g',{transform:dir<0?'translate(104) scale(-1 1)':null},plate)
    svg('path',{d:'M1 4H82L103 25L82 46H1Z',fill:'var(--accent)'},face)
    for(const y of [12,38])svg('circle',{cx:9,cy:y,r:1.7,fill:'currentColor',opacity:.8},face)
    svg('path',{d:'M26 25H79M66 12L79 25L66 38',fill:'none',stroke:'currentColor','stroke-width':3.3},face)
    on(button,'click',()=>travel(dir))
    on(button,'keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault();travel(e.key==='ArrowLeft'?-1:1)
    })
    return button
  }
  const prev=sign(-1)
  const title=el('h2',{class:'route','aria-live':'polite'},sheet)
  const first=el('span',{class:'first'},title),last=el('span',{class:'last'},title)
  const image=el('img',{class:'stamp',alt:'',draggable:false},sheet)
  const next=sign(1)
  const note=el('p',{class:'note'},sheet)
  const timing=el('span',{class:'time'},note),copy=el('span',{},note)
  const measure=el('div',{class:'measure'},sheet)
  const scope=el('span',{class:'scope','aria-live':'polite'},measure)
  const button=el('button',{class:'range',type:'button'},measure)
  const peaks=svg('svg',{viewBox:'0 0 26 20',stroke:'currentColor','stroke-width':1.6,fill:'none','aria-hidden':true},button)
  svg('path',{d:'M1 17L8 7L15 17ZM11 11L16.5 3L25 17H15'},peaks)
  const action=el('span',{},button)
  const box=el('div',{class:'profile'},stage)
  let index=0,mode='full',target=0,preset='full'
  function settings(){
    const w=walks[index],h=w.heights
    const summit=h.indexOf(Math.max(...h))
    return{paper:p.paper,ink:p.ink,accent:p.accent,font:'"DM Sans",Arial,sans-serif',
      lengthKm:w.km,elevations:h,startKm:0,endKm:preset==='climb'?w.km*summit/(h.length-1):w.km,
      labels:['Distance','Ascent','Descent'],duration:p.duration}
  }
  const profile=api.part('cairn-crossing',box,settings())
  function caption(selection=''){
    const label=mode==='climb'?'To the summit':mode==='custom'?'Selected stretch':selection
    if(scope.textContent!==label)scope.textContent=label
    const command=mode==='full'?'Just the climb':'Show the whole walk'
    if(action.textContent!==command)action.textContent=command
  }
  function setRange(value){
    preset=mode=value;caption()
    profile.update(settings())
  }
  function show(i){
    const w=walks[i]
    const [lead,...rest]=String(w.title).split(/\s+/)
    first.textContent=lead
    last.textContent=rest.join(' ')
    const size=Math.max(lead.length,rest.join(' ').length)
    title.style.setProperty('--fit',Math.max(.58,Math.min(1,5.08/Math.max(1,size))))
    title.setAttribute('aria-label',w.title)
    timing.textContent=w.time+' round trip'
    copy.textContent=w.note
    if(p.images?.length)image.src=p.images[i%p.images.length]
    image.style.objectPosition=['49% 77%','49% 56%','49% 47%'][i]
    image.alt=w.photo
    prev.setAttribute('aria-label','Previous walk, '+walks[(i+2)%3].title)
    next.setAttribute('aria-label','Next walk, '+walks[(i+1)%3].title)
    caption()
  }
  function pause(){api.stop();target=index;opacity(1,0)}
  function custom(){
    pause()
    if(mode==='custom')return
    mode='custom';caption()
  }
  on(box,'pointerdown',custom,true)
  on(box,'keydown',e=>{if(/^(Arrow|Home|End)/.test(e.key))custom()},true)
  on(button,'click',()=>{pause();setRange(mode==='full'?'climb':'full')})
  function opacity(value,offset){
    for(const part of [first,last,image,note,box])part.style.opacity=value
    image.style.transform='translateX('+offset+'%) rotate('+(-7+offset*.38)+'deg)'
  }
  function travel(dir){
    target=(target+dir+3)%3
    let changed=false
    api.tween(.28*p.duration,t=>{
      if(t>=.38&&!changed){
        changed=true;index=target;show(index);setRange('full')
        root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
      }
      const q=t<.38?-1+t/.38:(t-.38)/.62
      opacity(Math.sin(Math.abs(q)*Math.PI/2),Math.sign(q)*dir*(1-Math.abs(q))*12)
    })
  }
  // Each cairn preset travels to the same inspection range. Run the second
  // leg in reverse so that playback finishes on the exact button preset.
  function seek(t){
    const split=.42,reverse=t>=split
    const nextPreset=reverse?'climb':'full'
    const u=reverse?(1-t)/(1-split):t/split
    if(nextPreset!==preset){preset=nextPreset;profile.update(settings())}
    target=index;opacity(1,0);profile.seek(u)
    mode=t===0?'full':t===1?'climb':'sample'
    if(mode!=='sample'){caption();return}
    // Cairn crossing eases both markers towards 45% and 98% of the route.
    // Compare the heights rather than assuming that a given leg goes up.
    const h=walks[index].heights,n=h.length-1
    const peak=h.indexOf(Math.max(...h)),s=(1-Math.cos(u*Math.PI))*.5
    function height(x){
      const i=Math.min(n-1,Math.floor(x))
      return h[i]+(h[i+1]-h[i])*(x-i)
    }
    const gain=height((reverse?peak:n)*(1-s)+n*.98*s)-height(n*.45*s)
    caption(gain<-.5?'Mostly downhill':gain>.5?'Mostly uphill':'Both slopes')
  }
  show(0)
  return{seek,play(){api.tween(p.duration,seek)}}
}
