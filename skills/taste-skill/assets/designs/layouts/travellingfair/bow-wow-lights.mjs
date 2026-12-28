export const meta={
  id:'bow-wow-lights',title:'Last light on the wharf',brand:'Bow Wow!',kind:'layout',role:'ending',
  parts:['canal-lanterns'],ratio:1.55,tags:['lantern walk','towpath','London','festival programme'],
  use:'Plan where to meet the lantern procession and follow a family from the wharf to the final chorus.',
  interaction:'Light a time, navigate with the arrow keys or take the next walk link under the towpath. Each stop has a different activity.',
  defaults:{
    brandName:'Bow Wow!',
    paper:'#192359',ink:'#fff2c6',accent:'#ffcf56',font:'Instrument Serif, Georgia, serif',
    night:'#10183e',ridge:'#655d8c',lantern:'#f96752',
    stops:['Bow Wharf','Bell Tent','Moon Stage'],times:['6:10','6:35','7:00'],
    notes:['Fold a paper lantern with the costume makers.','Follow the drummers down to the water.','Sing one last “Bow Wow!” with the band.'],
    series:'Bow Wow! lantern walk',duration:4900
  }
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {paper,ink,accent,night,ridge,lantern}=p
  root.style.setProperty('--night',night)
  api.css(`
    .reach{position:absolute;inset:0 0 15%}
    .river{position:absolute;inset:0}
    .bank{position:absolute;top:31.6%;height:12.5%;width:32%;left:0;pointer-events:none}
    .east{left:auto;right:0;width:31%}
    .path{position:absolute;inset:auto 0 0;width:100%;height:24%;pointer-events:none}
    .party{position:absolute;bottom:14.5%;width:min(27cqw,39cqh);height:19.1%;overflow:visible;
      transform:translateX(-50%);pointer-events:none}
    .send{position:absolute;left:5.7%;right:5.7%;bottom:0;height:14.4%;display:flex;align-items:center;
      justify-content:space-between;font:545 min(2.07cqw,3.8cqh)/1.16 'DM Sans',system-ui,sans-serif;letter-spacing:-.03em}
    .note{max-width:65%;text-wrap:balance;overflow-wrap:anywhere}
    .next{cursor:pointer;background:none;display:inline-flex;gap:.45em;justify-content:center;align-items:center;
      font-size:.91em;font-weight:745;letter-spacing:-.026em;color:var(--accent);border:0;padding:.6em 0;max-width:33%;min-height:44px}
    .next span{border-bottom:.075em solid currentColor;padding:.1em 0}
    .next svg{width:1.65em;flex:none;overflow:visible;transition:transform .25s ease-out}
    .next:hover svg,.next:focus-visible svg{transform:translateX(.27em)}
    .next.back:hover svg,.next.back:focus-visible svg{transform:translateX(-.27em)}
    @container(max-aspect-ratio:6/5){
      .send{font-size:2.55cqw}.party{width:30cqw}
    }
    @container(max-aspect-ratio:1/1){
      .reach{bottom:27%}.path{height:34%}.party{bottom:22%;height:20%;width:43cqw}
      .send{height:21%;justify-content:center;flex-direction:column;text-align:center;gap:1cqh;font-size:min(4.5cqw,3.4cqh)}
      .note{max-width:90%}.next{max-width:100%;font-size:.92em;padding:.35em 0}
    }
    @container(max-aspect-ratio:2/3){
      .reach{bottom:33%}.path{height:40%}.party{bottom:26%;height:21%;width:58cqw}
      .send{height:25%;font-size:min(5.35cqw,3.3cqh);gap:1.6cqh}.next{font-size:.91em}
      .bank{top:33.6%;height:10.4%}
    }
  `)
  const reach=api.el('div',{class:'reach'},root)
  const box=api.el('div',{class:'river'},reach)
  const fit=(data,key)=>meta.defaults[key].map((fallback,i)=>String(data?.[i]||fallback))
  const stops=fit(p.stops,'stops'),times=fit(p.times,'times'),notes=fit(p.notes,'notes')
  const series=p.series===meta.defaults.series?brandName+p.series.slice(meta.brand.length):p.series
  if(notes[2]===meta.defaults.notes[2])notes[2]=notes[2].replace(meta.brand,()=>brandName)
  const details=times.map(s=>series+' at '+s+' pm')
  const river=api.part('canal-lanterns',box,{paper,ink,accent,night,lantern,ridge,font:p.font,
    stops,details,times,naturalAspect:true,duration:p.duration*.32})
  const svg=(holder,className,viewBox,fit='none')=>api.svg('svg',{class:className,viewBox,preserveAspectRatio:fit,'aria-hidden':true},holder)
  const cut=(g,d,fill=night,attrs)=>api.svg('path',{d,fill,...attrs},g)
  const group=(g,transform)=>api.svg('g',{transform},g)
  const disc=(g,cx,cy,r,fill)=>api.svg('circle',{cx,cy,r,fill},g)
  const line=(g,d,stroke,w)=>cut(g,d,'none',{stroke,'stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'})
  // The skyline sits on the waterline, leaving all three paper lanterns touchable.
  const west=svg(reach,'bank','0 0 360 100')
  cut(west,'M0 54L39 26L84 54L124 28L169 56H197V100H0Z M11 51L14 3H27L31 51Z M144 54L148 16H158L162 54Z')
  cut(west,'M0 64H165V66H0Z M12 14H29V18H12Z M147 27H159V30H147Z',ridge)
  const windows=group(west)
  for(let i=0;i<8;i++){
    const x=9+i*21
    cut(windows,'M'+x+' 72h13v17h-13Z',i%3?accent:lantern)
    cut(windows,'M'+(x+6)+' 72h1.7v18h-1.7Z M'+x+' 79h14v1.7h-14Z')
  }
  cut(west,'M173 100V82H218V65H237L243 85L258 95H296V100Z')
  const tent=group(west)
  cut(tent,'M223 99L261 76L288 31Q303 73 351 99Z')
  cut(tent,'M272 99L288 42L312 99Z',lantern)
  cut(tent,'M276 99L289 75L302 99Z')
  line(tent,'M288 45V15',night,2.4)
  cut(tent,'M289 14Q299 7 308 16L317 15L313 28Q299 20 289 27Z',accent)
  const east=svg(reach,'bank east','0 0 360 100')
  const music=group(east)
  cut(east,'M0 100Q54 79 82 79H163V99L185 68L225 89L272 60L324 84L360 58V100Z')
  cut(east,'M53 82V42H56V82H117V42H120V89Z M39 49Q86 -3 134 49Z')
  for(let i=0;i<9;i++){
    const t=i/8
    disc(music,56+60*t,49+12*Math.sin(Math.PI*t),2.6,i%2?lantern:accent)
  }
  for(let j=0;j<5;j++){
    const x=212+29*j
    line(east,'M'+x+' 19V88',night,4)
    if(j<4)line(east,'M'+x+' 25l29 34M'+x+' 59l29 -34',night,2)
  }
  line(east,'M210 24Q266 5 331 24 M210 59Q266 40 331 59',night,4)
  const tow=svg(root,'path','0 0 1200 200')
  cut(tow,'M0 7Q335 10 611 18T1200 8V200H0Z')
  cut(tow,'M0 15L256 18L146 21H0Z M324 23L830 30L672 34Z M870 26L1200 16V19Z',ridge)
  for(let i=0;i<23;i++){
    const x=i*56-14,y=39+10*Math.sin(i*3.1)
    cut(tow,'M'+x+' '+y+'q30 -2 41 2l-32 1Z',ridge,{opacity:.43})
  }
  const party=svg(root,'party','0 0 334 178','xMidYMax meet')
  const cast=group(party)
  const shadow=api.svg('ellipse',{cx:162,cy:170,rx:158,ry:6,fill:'#090f30'},cast)
  const scarf=lantern
  function lamp(parent,x,y){
    const g=group(parent,'translate('+x+' '+y+')')
    const pivot=group(g)
    line(pivot,'M-10 20L0 0L10 20',ink,2)
    cut(pivot,'M-15 17H15L12 45H-12Z',accent)
    cut(pivot,'M6 17H15L12 45H4Z',scarf)
    cut(pivot,'M-15 16H15V20H-15Z M-13 43H13V47H-13Z')
    disc(pivot,-4,30,5,ink)
    return pivot
  }
  function walker(x,y,s,c,coat,hand){
    const person=group(cast,'translate('+x+' '+y+') scale('+s+')')
    const legs=[-1,1].map(side=>{
      const g=group(person)
      cut(g,'M-9 -3H9L7 57H-8Z',c)
      cut(g,'M-9 49Q15 48 20 58H-10Z',coat)
      return {g,side}
    })
    const body=group(person)
    cut(body,'M-11 -64L10 -69L23 9H-30L-25 -37Z',coat)
    cut(body,'M-10 -66L9 -67L16 3H5Z',c)
    line(body,'M-16 -46L-25 -17L-41 -27',coat,12)
    line(body,'M11 -48L23 -30L42 -38',coat,12)
    disc(body,-43,-28,6,c);disc(body,44,-39,6,c)
    disc(body,0,-85,21,c)
    cut(body,'M15 -87L27 -77L12 -76Z',c)
    cut(body,'M-23 -82Q-33 -114 1 -117Q20 -116 24 -93L1 -90L-6 -73Z',coat)
    cut(body,'M-27 -90L25 -99L27 -90L-24 -82Z',ink)
    disc(body,-10,-115,8,scarf)
    disc(body,14,-83,2,night)
    cut(body,'M-17 -69L16 -73L20 -62L-12 -58L-42 -61L-33 -70Z',scarf)
    const light=hand?lamp(body,44,-39):null
    return {body,legs,light}
  }
  const friends=[walker(49,129,.7,ink,lantern,false),walker(126,113,.98,ink,paper,true),walker(212,126,.75,ink,lantern,false)]
  line(cast,'M244 96Q263 151 298 132',ink,2)
  const pup=group(cast,'translate(287 151)')
  const paws=[-17,-6,9,18].map(x=>cut(pup,'M'+x+' 0h5v15h4v4h-9Z',ink))
  cut(pup,'M-20 1Q-26 -21 -34 -19Q-24 -28 -15 -10L8 -13L15 -30L26 -18L38 -19Q37 -6 22 -6L19 4H-18Z',ink)
  cut(pup,'M16 -27L9 -37L23 -27L21 -15Z M33 -19L40 -20L37 -14Z')
  disc(pup,25,-20,1.7,night)
  cut(pup,'M10 -15L24 -10L20 -5L8 -10L-1 -5L2 -15Z',scarf)
  const words=api.el('div',{class:'send'},root)
  const note=api.el('div',{class:'note','aria-live':'polite'},words)
  const next=api.el('button',{class:'next',type:'button'},words)
  const link=api.el('span',{},next)
  const arrow=svg(next,'arrow','0 0 48 23','xMidYMid meet')
  const arrowInk=line(arrow,'M2 12H45M33 2L45 12L33 21',accent,3.2)
  let current=-1,position=0,spread=1/3
  function label(i){
    if(current===i)return
    current=i
    note.textContent=notes[i]
    link.textContent=(i===2?'Back to ':'Walk to the ')+stops[(i+1)%3]
    next.classList.toggle('back',i===2)
    arrowInk.setAttribute('transform',i===2?'translate(48 0) scale(-1 1)':'translate(0 0)')
  }
  function parade(v,lift){
    position=v
    const index=Math.max(0,Math.min(2,Math.round(v)))
    label(index)
    party.style.left=(50+(v-1)*100*spread)+'%'
    ;[windows,tent,music].forEach((g,j)=>g.setAttribute('opacity',.38+.62*Math.max(0,1-Math.abs(j-v))))
    friends.forEach(({body,legs,light},j)=>{
      const step=Math.sin(v*18+j*2)
      const bounce=-lift*5*Math.abs(step)
      body.setAttribute('transform','translate(0 '+bounce+')')
      legs.forEach(({g,side})=>g.setAttribute('transform','rotate('+(side*(13+lift*17*step))+')'))
      light?.setAttribute('transform','rotate('+(lift*19*Math.cos(v*17))+')')
    })
    pup.setAttribute('transform','translate(287 '+(151-lift*4*Math.abs(Math.sin(v*21)))+')')
    paws.forEach((g,i)=>g.setAttribute('transform','rotate('+((i%2?1:-1)*lift*22*Math.sin(v*21))+')'))
    shadow.setAttribute('opacity',1-lift*.45)
  }
  const smooth=t=>t*t*(3-2*t)
  // The river component eases its own position. Invert that curve when walking only one leg.
  const inverse=x=>.5-Math.sin(Math.asin(Math.max(-1,Math.min(1,1-2*x)))/3)
  function walk(to,drive){
    const from=position
    api.tween((drive ? .35 : .2112)*p.duration,t=>{
      const v=from+(to-from)*smooth(t)
      if(drive)river.seek(inverse(v/2))
      parade(v,Math.sin(t*Math.PI))
    })
  }
  api.on(box,'select',e=>walk(e.detail.index,false))
  api.on(next,'click',()=>walk((current+1)%3,true))
  api.resize(w=>{
    spread=Math.min(1/3,Math.max(0,(1-party.clientWidth/Math.max(1,w))*.475))
    parade(position,0)
  })
  function seek(t){river.seek(t);parade(2*smooth(t),Math.sin(t*Math.PI))}
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
