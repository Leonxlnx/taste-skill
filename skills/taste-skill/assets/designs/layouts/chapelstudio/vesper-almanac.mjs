export const meta={
  id:'vesper-almanac',title:'Vesper Almanac',brand:'Vesper',kind:'layout',role:'story',
  tags:['Alps','landscape','fables','night sky','photography'],parts:['night-meridian'],
  use:'Read six short fables written for mountain photographs. Each place has an imaginary constellation.',
  interaction:'Turn the sky by dragging it, tapping a star figure or pressing Left and Right. Open the fable for the current landscape. Escape returns to the chart.',
  ratio:1.55,
  defaults:{
    paper:'#08152b',ink:'#fff5da',accent:'#ffdfb4',dome:'#0d1b3b73',
    font:'"Instrument Serif",Georgia,serif',duration:13000,
    images:['@alpine/9','@alpine/7','@alpine/4','@alpine/8','@alpine/1','@alpine/2'],
    stories:[
      {place:'Seceda',name:'The Crown',figure:'crown',lon:0,lat:18,
       caption:'No one wears it twice.',
       story:'At dusk the sun left a crown on the ridge. A shepherd tried it on and saw his whole valley lit from within, right down to the spoons laid out for supper. He ran to fetch his daughter. By the time they reached the top, the crown had risen just beyond his fingers. From her seat on his shoulders she could almost reach.'},
      {place:'Bunderspitz',name:'The Gate',figure:'gate',lon:61,lat:-18,
       caption:'The mountain keeps a spare key.',
       story:'The last walker through the pass had to shut the gate against the wind. One evening a girl coming home with a pail of milk left it a finger’s width ajar. All night a single note rang in the village. By morning every child could whistle it.'},
      {place:'Morteratsch Glacier',name:'The Lyre',figure:'lyre',lon:119,lat:22,
       caption:'Six strings of ice and one of water.',
       story:'The youngest string was always slipping out of tune. Each spring it fell off the mountain altogether. The others listened as it gathered new voices on the way down, first the hollow knocking of stones, then the soft clatter of a mill. In winter they asked it to teach them the songs of the valley.'},
      {place:'Pregasina',name:'The Swan',figure:'swan',lon:178,lat:-12,
       caption:'A white wing over a sea of cloud.',
       story:'A swan mistook a low cloud for a lake. As it settled, one foot touched the peak and the other dipped into an astonishing depth of blue. It stayed there all summer, balancing the weather, until a flock of geese came by and showed it the way to the water.'},
      {place:'Rubihorn',name:'The Kite',figure:'kite',lon:238,lat:20,
       caption:'A long thread tied to a blade of grass.',
       story:'On the last green slope a boy let out his kite until it caught on a star. Afraid of pulling the sky down, he knotted the line to a blade of grass and went to bed. Even now, when the wind stops, one small patch of meadow is always moving.'},
      {place:'Aletsch Glacier',name:'The Silver Fish',figure:'fish',lon:301,lat:-20,
       caption:'A fin beneath the frozen river.',
       story:'A fish was swimming upstream when the river froze. It kept going, one scale’s length each winter. Now and then a party crossing the glacier sees a flash of silver underfoot. They stop to let it pass, and the pause is long enough to hear the mountain breathe.'}
    ]
  }
}

export function mount(root,p,api){
  api.css(`
    .evening,.land,.land img,.dusk,.page{position:absolute;inset:0;width:100%;height:100%}
    .evening{isolation:isolate;--ease:cubic-bezier(.2,.8,.2,1)}
    .land img{display:block;object-fit:cover;object-position:center 55%;opacity:0}
    .land .printed{opacity:1}
    .dusk{background:linear-gradient(to bottom,color-mix(in srgb,var(--paper) 63%,transparent),color-mix(in srgb,var(--paper) 18%,transparent) 43%,color-mix(in srgb,var(--paper) 30%,transparent) 52%,color-mix(in srgb,var(--paper) 86%,transparent) 79%,var(--paper) 109%)}
    .sky{position:absolute;left:50%;top:10%;width:min(86cqh,99cqw);height:81%;transform:translateX(-50%);transition:translate .75s var(--ease),opacity .38s}
    .arch{position:absolute;pointer-events:none;transform:translate(-50%,-50%);overflow:visible;left:50%;top:38.755%;transition:translate .75s var(--ease),opacity .38s}
    .arc{font-family:Newsreader,Georgia,serif;letter-spacing:1.65px;font-weight:450;text-transform:uppercase;fill:var(--ink)}
    .page{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:5cqh 8cqw 13cqh;background:color-mix(in srgb,var(--paper) 74%,transparent);transition:opacity .55s,visibility 0s .6s;visibility:hidden;opacity:0}
    .page h2{margin:0;font:400 min(13cqw,14cqh)/1 var(--font);letter-spacing:-.05em;max-width:90%;overflow-wrap:anywhere}
    .page p{margin:4cqh 0 0;font:400 min(5.65cqw,3.8cqh)/1.31 Newsreader,Georgia,serif;max-width:29em;max-height:53cqh;overflow:auto;overscroll-behavior:contain;text-wrap:pretty;overflow-wrap:anywhere}
    .page .seal{width:min(14cqw,8.5cqh);height:auto;color:var(--accent);margin-bottom:3.3cqh}
    .reading .sky,.reading .arch{translate:0 -43cqh;opacity:0}
    .reading .page{visibility:visible;opacity:1;transition:opacity .5s .1s}
    button{position:absolute;border:0;background:transparent;display:flex;align-items:center;justify-content:center;gap:.65em;padding:.35em;left:50%;bottom:6.7%;transform:translate(-50%,50%);font:500 clamp(13px,min(2.2cqh,2cqw),28px)/1.15 "DM Sans",Arial,sans-serif;letter-spacing:-.025em;white-space:nowrap;cursor:pointer;min-height:40px}
    button svg{width:1.6em;height:auto;transition:transform .35s var(--ease)}
    button:hover span{text-decoration:underline;text-underline-offset:.25em}
    button:hover svg{transform:translateY(-.14em)}
    @container(max-aspect-ratio:.86){
      .sky{width:98%;height:77%;top:11.2%}
      .arch{top:38.535%}
      button{bottom:8.5%;font-size:min(4.5cqw,2.6cqh)}
      .page{padding-inline:7cqw}
    }
    @container(max-aspect-ratio:.6){
      .sky{height:69%;top:13.6%;width:99%}
      .arch{top:38.095%}
      button{bottom:12%}
    }
    @container(max-height:400px){
      button{bottom:6%;font-size:11px;min-height:26px}
      .page .seal{display:none}
    }
  `)
  const wrap=api.el('div',{class:'evening'},root)
  const land=api.el('div',{class:'land','aria-hidden':'true'},wrap)
  const photos=Array.isArray(p.images)?p.images.filter(Boolean):[]
  const tales=(Array.isArray(p.stories)&&p.stories.length?p.stories:meta.defaults.stories).slice(0,12)
    .map((item,i)=>({...meta.defaults.stories[i%6],...item}))
  const images=photos.slice(0,tales.length).map(src=>api.el('img',{src,alt:'',draggable:'false'},land))
  api.el('div',{class:'dusk'},wrap)
  const sky=api.el('div',{class:'sky'},wrap)
  const chart=api.part('night-meridian',sky,{
    paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,dome:p.dome,points:tales,initial:0,duration:p.duration
  })
  // One angular scale keeps the place inscription registered with the turning globe.
  const lettering=api.svg('svg',{class:'arch',viewBox:'-155 -155 310 310','aria-hidden':'true'},wrap)
  const defs=api.svg('defs',{},lettering)
  api.svg('path',{id:'vesper-arch',d:'M-118 0A118 118 0 0 1 118 0'},defs)
  const line=api.svg('text',{class:'arc','text-anchor':'middle'},lettering)
  const location=api.svg('textPath',{href:'#vesper-arch',startOffset:'50%'},line)
  const star='M0 -8C.7 -2.6 2.2 -.8 6.5 0C2.2 .8 .7 2.6 0 8C-.7 2.6 -2.2 .8 -6.5 0C-2.2 -.8 -.7 -2.6 0 -8'
  for(const s of [-1,1]){
    const trim=api.svg('g',{transform:'scale('+s+' 1)',fill:'currentColor'},lettering)
    api.svg('path',{d:star,transform:'translate(111 -51) scale(.66)'},trim)
    api.svg('path',{d:'M114 -45A122.55 122.55 0 0 1 118 33M108 -58A122.55 122.55 0 0 0 90 -83',stroke:'currentColor','stroke-width':.42,fill:'none'},trim)
  }
  api.resize(()=>{
    const r=Math.min(sky.clientHeight*.29,sky.clientWidth*.42)
    lettering.style.width=(r*3.1)+'px'
    lettering.style.height=(r*3.1)+'px'
  })
  const article=api.el('article',{class:'page','aria-label':'Fable'},wrap)
  const emblem=api.svg('svg',{class:'seal',viewBox:'-40 -28 80 56','aria-hidden':'true'},article)
  for(const [x,y,z] of [[-25,5,1.1],[0,-3,2.35],[25,5,1.1]])api.svg('path',{d:star,fill:'currentColor',transform:'translate('+x+' '+y+') scale('+z+')'},emblem)
  const heading=api.el('h2',{},article)
  const copy=api.el('p',{tabindex:'0'},article)
  const key=api.el('button',{type:'button','aria-expanded':'false'},wrap)
  const book=api.svg('svg',{viewBox:'0 0 32 23','aria-hidden':'true'},key)
  const glyph=api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':1.4,'stroke-linejoin':'round'},book)
  const label=api.el('span',{},key)
  let open=false,index=0,scrubbing=false
  function select(i,animate){
    index=i
    const tale=tales[index]
    for(const [j,img] of images.entries()){
      img.style.transition=animate&&!api.reduced?'opacity .64s ease':'none'
      img.classList.toggle('printed',j===i%images.length)
    }
    const name=String(tale.place).toUpperCase().slice(0,27)
    location.textContent=name
    line.setAttribute('font-size',String(Math.min(14,175/Math.max(1,name.length))))
    heading.textContent=tale.name
    copy.textContent=tale.story
  }
  function reading(value){
    open=value
    article.inert=!value
    sky.inert=value
    wrap.classList.toggle('reading',value)
    key.setAttribute('aria-expanded',String(open))
    label.textContent=value?'Back to the sky':'Read the fable'
    glyph.setAttribute('d',value?'M30 11H2M12 1L2 11L12 21':'M16 5Q10 1 1 2V19Q10 18 16 22Q22 18 31 19V2Q22 1 16 5V22')
    if(value){api.stop();chart.seek(index/Math.max(1,tales.length-1));select(index,false);copy.scrollTop=0}
  }
  api.on(sky,'select',e=>{
    if(Number.isInteger(e.detail?.index)&&tales[e.detail.index])select(e.detail.index,!scrubbing)
  })
  api.on(key,'click',()=>reading(!open))
  api.on(wrap,'keydown',e=>{if(e.key==='Escape'&&open){reading(false);key.focus({preventScroll:true})}})
  select(0,false)
  reading(false)
  function seek(t){
    if(open)reading(false)
    scrubbing=true
    chart.seek(t)
    select(index,false)
    scrubbing=false
  }
  return {seek,play(){if(open)reading(false);chart.play()}}
}
