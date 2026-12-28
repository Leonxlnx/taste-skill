export const meta = {
  id:'offshoot-print-fair',title:'Offshoot print fair',kind:'layout',brand:'Offshoot',role:'opening',
  parts:['weight-piston','sprout-spectrum'],ratio:1.6,
  tags:['botanical','print fair','programme','die cut','typography'],
  use:'Open an illustrated print fair poster into the timetable for a day in a glasshouse.',
  interaction:'Choose See the workshops to open the programme through six rising arcs. Return with the poster link or Escape.',
  defaults:{
    brandName:'Offshoot',
    paper:'#d6fe8a',ink:'#102c20',accent:'#55e038',font:'Unbounded, Arial, sans-serif',
    text:'OFFSHOOT',subject:'Botanical\nprint fair',date:'18 May',venue:'Fern House, Leeds',
    images:['@garden/0','@garden/7','@garden/2'],
    sessions:[
      ['10.30','Blue prints','Lay fern fronds on coated paper and expose your first cyanotype in the morning sun.'],
      ['13.00','Leaf relief','Roll ink over the veins of a leaf and pull a pair of mirrored impressions.'],
      ['15.30','Pocket herbarium','Fold and stitch the day’s prints into a small field book to take home.']
    ],duration:1770
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const headline=p.text===meta.defaults.text?brandName.toUpperCase():p.text??brandName.toUpperCase()
  api.css(`
    .fair,.page{width:100%;height:100%;position:relative;overflow:hidden}
    .fair{--leaf:var(--ink);--pulp:var(--paper);--bud:var(--accent)}
    .page{background:var(--pulp);color:var(--leaf);font-family:'DM Sans',Arial,sans-serif;isolation:isolate}
    .page button{cursor:pointer;appearance:none;border:0;padding:0;background:none;color:inherit;display:flex;align-items:center;
      gap:.58em;letter-spacing:-.043em;font-weight:650;font-size:clamp(16px,min(2.05cqw,3.8cqh),42px);min-height:44px}
    .page button svg{width:1.93em;height:1.2em;transition:transform 300ms cubic-bezier(.15,.83,.3,1)}
    .page button:hover svg{transform:translateX(.18em)}
    .page button:hover span{text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:.07em}
    .page button:focus-visible{outline:3px solid currentColor;outline-offset:5px}
    .word{position:absolute;width:100%;height:48%;top:26%;left:0;pointer-events:none}
    .imprint{position:absolute;top:6.5%;left:4.3%;width:41%;display:flex;align-items:flex-start;gap:2.1cqw}
    .imprint svg{width:min(7.7cqw,12.3cqh);height:auto;flex:none}
    .imprint strong{font-weight:680;white-space:pre-line;font-size:clamp(20px,min(4.1cqw,6.42cqh),92px);
      line-height:.97;letter-spacing:-.065em;overflow-wrap:anywhere;max-height:27cqh;overflow:auto}
    .where{position:absolute;right:4.4%;bottom:5.6%;display:grid;justify-items:end;align-content:end;text-align:right;width:43%;
      max-height:33cqh;overflow-wrap:anywhere}
    .when{font-size:clamp(26px,min(4.3cqw,7.3cqh),100px);font-weight:670;letter-spacing:-.067em;line-height:1.04}
    .house{font-size:clamp(15px,min(2.04cqw,3.45cqh),48px);font-weight:550;letter-spacing:-.035em;line-height:1.2}
    .where button{margin-top:4.4cqh}
    .cut{position:absolute;isolation:isolate;pointer-events:none;transform-origin:center}
    .cut>div,.cut img{position:absolute;display:block;object-fit:cover;clip-path:var(--shape)}
    .cut>div{inset:0;background:var(--leaf)}
    .cut>div+div{inset:1.5% 1.15%;background:#fbfff0}
    .cut img{left:2.6%;top:3.3%;width:94.8%;height:93.4%;background:var(--bud);filter:saturate(1.13) contrast(1.08)}
    .sun{width:65%;height:64%;top:-26.7%;left:45.7%;rotate:-11deg}
    .fan{width:72%;height:59%;left:-17.9%;top:63.2%;rotate:-10deg}
    .program{background:var(--leaf);color:var(--pulp)}
    .portrait{position:absolute;left:2%;top:5%;height:79%;width:34%;rotate:5deg}
    .portrait>div{background:var(--bud)}
    .portrait>div+div{background:var(--leaf)}
    .portrait img{left:4.5%;top:2.7%;height:94.6%;width:91%}
    .return{position:absolute;left:4.4%;bottom:4.5%}
    .program .return svg{rotate:180deg}
    .list{position:absolute;top:5.4%;bottom:4.8%;left:41%;right:5.2%;display:flex;flex-direction:column;justify-content:space-evenly;
      justify-content:safe space-evenly;gap:2.5cqh;overflow:auto;scrollbar-width:thin}
    .summary{font-size:clamp(17px,min(2cqw,3.6cqh),48px);letter-spacing:-.045em;font-weight:560}
    .entry{display:grid;grid-template-columns:22% 1fr;align-items:baseline;gap:.95cqh 0;overflow-wrap:anywhere}
    .time{font-size:clamp(17px,min(2.5cqw,4.35cqh),52px);font-weight:500;letter-spacing:-.055em;font-variant-numeric:tabular-nums;color:var(--bud)}
    .entry strong{font-weight:640;font-size:clamp(26px,min(4.4cqw,7.8cqh),112px);letter-spacing:-.068em;line-height:.98;text-wrap:balance}
    .entry p{margin:0;grid-column:2;max-width:37ch;font-size:clamp(14px,min(1.54cqw,2.77cqh),38px);letter-spacing:-.02em;line-height:1.33;color:#f8fff8}
    @container (max-aspect-ratio: 1/1){
      .imprint{gap:2.7cqw;top:4.5%;left:5.2%;width:54%}
      .imprint strong{font-size:min(6.6cqw,5.7cqh)}
      .imprint svg{width:11.5cqw}
      .sun{width:88%;height:34%;left:31%;top:2.4%;rotate:-22deg}
      .fan{width:101%;height:35%;left:-33%;top:56%;rotate:-18deg}
      .word{height:32%;top:31%}
      .where{width:68%;right:5.5%;bottom:4%}
      .when{font-size:min(8.7cqw,6.2cqh)}
      .house{font-size:clamp(15px,4.5cqw,26px)}
      .where button{margin-top:2.65cqh;font-size:clamp(17px,5.1cqw,30px)}
      .portrait{width:72%;height:34%;left:43%;top:-12%;rotate:15deg}
      .program .return{top:3.5%;bottom:auto;left:5.3%;font-size:clamp(16px,4.6cqw,30px)}
      .list{left:5.3%;right:5.3%;top:22%;bottom:3.5%;gap:2.4cqh}
      .summary{font-size:clamp(16px,4.6cqw,30px)}
      .entry{grid-template-columns:23% 1fr}
      .time{font-size:clamp(16px,5cqw,32px)}
      .entry strong{font-size:clamp(22px,min(8.4cqw,5.7cqh),58px)}
      .entry p{font-size:clamp(14px,min(4.05cqw,2.6cqh),25px)}
    }
    @container (max-aspect-ratio: 3/5){
      .sun{left:12%;width:96%;height:29%;top:12%;rotate:-8deg}
      .fan{width:92%;height:29%;top:54.3%;left:-16%;rotate:-19deg}
      .where{width:82%}
    }
    @container (min-aspect-ratio: 1/1) and (max-height: 430px){
      .where button{margin-top:.7cqh}
      .entry p{font-size:13px}
      .entry strong{font-size:6.7cqh}
    }
  `)
  const host=el('div',{class:'fair'},root)
  const poster=el('div',{class:'page poster'})
  const program=el('div',{class:'page program'})
  const rings=api.transition('sprout-spectrum',host,poster,program,{
    ink:'#090c09',paper:'#fbfff0',accent:p.accent,lime:p.paper,pine:p.ink
  })
  const pictures=Array.isArray(p.images)?p.images:[]
  // Scallops cut into the same profile at each scale to leave two clean keylines.
  function print(parent,name,index,count,depth,phase){
    const shape=el('div',{class:'cut '+name,'aria-hidden':true},parent)
    const points=Array.from({length:288},(_,j)=>{
      const a=j*Math.PI/144
      const r=49.95*(1-depth*(1-Math.pow(.5+.5*Math.cos(a*count+phase),.34)))
      return (50+r*Math.cos(a)).toFixed(2)+'% '+(50+r*Math.sin(a)).toFixed(2)+'%'
    })
    shape.style.setProperty('--shape','polygon('+points.join(',')+')')
    el('div',{},shape)
    el('div',{},shape)
    if(pictures.length)el('img',{src:pictures[index%pictures.length],alt:'',draggable:false},shape)
    return shape
  }
  const sun=print(poster,'sun',0,9,.265,.54)
  const fan=print(poster,'fan',1,22,.114,.18)
  const word=el('div',{class:'word'},poster)
  const title=api.part('weight-piston',word,{text:headline,ink:p.ink,accent:'#22692f',paper:'transparent',font:p.font})
  const imprint=el('div',{class:'imprint'},poster)
  const mark=svg('svg',{viewBox:'0 0 96 96',fill:'currentColor','aria-hidden':true},imprint)
  for(let turn=0;turn<6;turn++)svg('path',{d:'M48 46C34 38 29 11 48 0C67 11 62 38 48 46Z',transform:'rotate('+(turn*60)+' 48 48)'},mark)
  el('strong',{},imprint,p.subject)
  const place=el('div',{class:'where'},poster)
  el('div',{class:'when'},place,p.date)
  el('div',{class:'house'},place,p.venue)
  function action(parent,label,back){
    const btn=el('button',{type:'button',class:back?'return':'open'},parent)
    if(!back)el('span',{},btn,label)
    const icon=svg('svg',{viewBox:'0 0 64 40',fill:'none','aria-hidden':true},btn)
    svg('path',{d:'M1 20H59M40 2L59 20 40 38',stroke:'currentColor','stroke-width':5.4},icon)
    if(back)el('span',{},btn,label)
    return btn
  }
  const open=action(place,'See the workshops',false)
  const leaf=print(program,'portrait',2,14,.155,.31)
  const back=action(program,'Poster',true)
  const list=el('div',{class:'list'},program)
  el('div',{class:'summary'},list,[p.date,p.venue].filter(Boolean).join(' · '))
  const sessions=Array.isArray(p.sessions)&&p.sessions.length?p.sessions:meta.defaults.sessions
  for(const entry of sessions){
    const row=el('div',{class:'entry'},list)
    el('span',{class:'time'},row,entry[0])
    el('strong',{},row,entry[1])
    el('p',{},row,entry[2])
  }
  let position=0
  const clamp=x=>Math.min(1,Math.max(0,x))
  function seek(t){
    position=clamp(t)
    const travel=clamp((position-.12)/.88)
    const spring=Math.sin(Math.PI*clamp(position/.53))
    rings.seek(travel)
    title.seek(spring<.001?1:1-.875*spring)
    sun.style.transform='translate(0,'+(-4*spring)+'%) rotate('+(7*spring)+'deg)'
    fan.style.transform='translate(0,'+(5*spring)+'%) rotate('+(-6*spring)+'deg)'
    leaf.style.transform='rotate('+(-16*(1-travel))+'deg)'
  }
  function move(to,focus){
    const from=position
    api.tween(p.duration*Math.abs(to-from),t=>{
      seek(from+(to-from)*t)
      if(focus&&t===1)(to?back:open).focus({preventScroll:true})
    })
  }
  api.on(open,'click',()=>move(1,true))
  api.on(back,'click',()=>move(0,true))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&position>0){e.preventDefault();move(0,true)}})
  seek(0)
  return {seek,play:()=>move(position>.5?0:1,false)}
}
