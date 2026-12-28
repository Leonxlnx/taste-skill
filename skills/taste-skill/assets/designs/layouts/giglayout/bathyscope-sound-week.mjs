export const meta={
  id:'bathyscope-sound-week',title:'Bathyscope sound week',kind:'layout',brand:'Bathyscope',role:'chooser',
  parts:['marquee-days','camellia-sails'],ratio:1.75,tags:['timetable','performance','sound art','seascape','dot matrix'],
  use:'Explore seven live scores written for a pier and the water below it.',
  interaction:'Scrub across the illuminated sign, select a day or use the arrow keys to change the score, start time and seascape.',
  defaults:{
    brandName:'Bathyscope',
    text:'Bathyscope',venue:'Live sound at North Pier',paper:'#071832',ink:'#f3f5ff',accent:'#faf071',
    font:'"Barlow Condensed", Impact, sans-serif',duration:3420,
    images:['@coast/0','@coast/1','@coast/7','@coast/3','@coast/9','@coast/5','@coast/6'],
    programme:[
      ['Monday','7 July','19.30','Breakwater','A pair of cellos tuned to the swell below the pier.'],
      ['Tuesday','8 July','20.00','Signal Hill','Three distant horns answer a trumpet on the shore.'],
      ['Wednesday','9 July','18.45','Flight Lines','A choir follows the changing pitch of a flock of gulls.'],
      ['Thursday','10 July','19.00','Soundings','A cable stretched across the bay becomes a single string.'],
      ['Friday','11 July','20.15','Salt Current','Six waterphones and the sound of pebbles rolling in the surf.'],
      ['Saturday','12 July','20.30','Fog Index','An organist plays a score written in foghorn signals.'],
      ['Sunday','13 July','21.00','Last Light','A final chord for glass bowls, low tide and a fading sky.']
    ]
  }
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const wordmark=p.text===meta.defaults.text?brandName:String(p.text??brandName)
  const shows=Array.isArray(p.programme)&&p.programme.length?p.programme:meta.defaults.programme
  const shots=Array.isArray(p.images)?p.images:[]
  api.css(`
    .pier,.ocean,.water,.water img,.wash{position:absolute;inset:0;height:100%;width:100%;overflow:hidden}
    .pier{isolation:isolate;color:var(--ink);font-family:'DM Sans',Arial,sans-serif;--deep:var(--paper)}
    .ocean{z-index:-3;pointer-events:none}
    .water{background:var(--deep)}
    .water img{display:block;object-fit:cover;filter:saturate(.92) contrast(1.13)}
    .water img[hidden]{display:none}
    .wash{z-index:-2;pointer-events:none;
      background:linear-gradient(180deg,color-mix(in srgb,var(--paper) 73%,transparent) 0%,color-mix(in srgb,var(--paper) 36%,transparent) 23%,
        color-mix(in srgb,var(--paper) 32%,transparent) 39%,color-mix(in srgb,var(--paper) 77%,transparent) 60%,
        color-mix(in srgb,var(--paper) 92%,transparent) 83%,var(--paper) 103%)}
    .cap{position:absolute;left:4%;right:4%;top:3.7%;height:13%;display:flex;flex-direction:column;justify-content:center;align-items:center;
      gap:.67cqh;text-align:center;pointer-events:none}
    .brand{display:flex;gap:.22em;align-items:center;justify-content:center;font-size:clamp(23px,min(3cqw,5.25cqh),62px);
      font-weight:740;letter-spacing:-.067em;line-height:1}
    .brand svg{width:1.52em;height:1.07em;flex:none}
    .venue{font-size:clamp(14px,min(1.5cqw,2.4cqh),28px);font-weight:500;line-height:1.1;letter-spacing:-.024em}
    .board{position:absolute;width:min(78cqw,99cqh);height:49%;left:50%;top:18%;transform:translateX(-50%)}
    .broadcast{position:absolute;inset:69.5% 3.8% 3.4%;display:flex;flex-direction:column;
      align-items:center;justify-content:center;text-align:center;gap:1.4cqh;overflow-wrap:anywhere;pointer-events:none}
    .broadcast h2{margin:0;font:400 clamp(36px,min(7.7cqw,12.4cqh),155px)/.93 'Instrument Serif',Georgia,serif;
      letter-spacing:-.04em;text-wrap:balance}
    .broadcast p{margin:0;font-size:clamp(15px,min(1.62cqw,2.82cqh),34px);line-height:1.25;letter-spacing:-.025em;text-wrap:balance;max-width:52ch}
    .time{font-size:clamp(14px,min(1.61cqw,2.64cqh),32px);font-weight:580;letter-spacing:-.038em;color:var(--accent);line-height:1.15}
    @container (max-aspect-ratio: 11/10){
      .cap{height:15%;top:4.7%;gap:.95cqh}
      .brand{font-size:min(7.4cqw,5.3cqh)}
      .venue{font-size:clamp(14px,min(4.3cqw,2.5cqh),24px)}
      .board{width:97.8%;height:min(45cqh,65cqw);top:41.5%;transform:translate(-50%,-50%)}
      .broadcast{inset:65% 6% 3.7%;gap:1.7cqh}
      .broadcast h2{font-size:min(16.6cqw,11cqh);line-height:.98}
      .broadcast p{max-width:33ch;font-size:clamp(15px,min(4.6cqw,2.8cqh),28px)}
      .time{font-size:clamp(14px,min(4.65cqw,2.72cqh),24px)}
    }
    @container (max-aspect-ratio: 3/5){
      .cap{top:6.5%}
      .brand{font-size:8.6cqw}
      .board{top:41%;width:99.6%;height:70cqw}
      .broadcast{inset:61% 6.5% 5.7%;gap:2.1cqh}
      .broadcast p{max-width:26ch}
    }
    @container (max-height: 460px) and (min-aspect-ratio: 11/10){
      .cap{top:2.5%}
      .brand{font-size:5.7cqh}
      .venue{font-size:3.5cqh}
      .board{height:47%;top:17.5%}
      .broadcast{inset:66% 3.5% 2%;gap:1.2cqh}
      .broadcast p{font-size:3.7cqh}
      .time{font-size:3.8cqh}
    }
  `)
  const pier=el('div',{class:'pier'},root)
  const sea=el('div',{class:'ocean','aria-hidden':true},pier)
  const frames=[0,1].map(()=>{
    const node=el('div',{class:'water'})
    // Keep decoded stills in both planes so that reversing a scrub never
    // exposes a previous image while a replacement src is being decoded.
    const photos=shots.slice(0,shows.length).map(src=>el('img',{src,alt:'',hidden:'',draggable:false},node))
    return {node,photos,img:null,index:-1}
  })
  const iris=api.transition('camellia-sails',sea,frames[0].node,frames[1].node,{ink:p.paper,paper:'#93c9dc',accent:'#28628c'})
  el('div',{class:'wash'},pier)
  const mast=el('div',{class:'cap'},pier)
  const brand=el('div',{class:'brand'},mast)
  const mark=svg('svg',{viewBox:'0 0 78 54',fill:'none','aria-hidden':true},brand)
  const waves=[0,1,2].map(i=>svg('path',{stroke:'currentColor','stroke-width':6.3,transform:'translate(0 '+(3+13*i)+')'},mark))
  el('span',{},brand,wordmark)
  el('div',{class:'venue'},mast,p.venue)
  if(wordmark!==meta.brand){
    brand.style.whiteSpace='nowrap'
    brand.style.width='max-content'
    function fitMast(){
      brand.style.fontSize=''
      const space=mast.clientWidth-2,full=brand.scrollWidth
      if(space>0&&full>space){
        const size=parseFloat(root.ownerDocument.defaultView.getComputedStyle(brand).fontSize)
        brand.style.fontSize=(size*space/full)+'px'
      }
    }
    api.resize(fitMast)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitMast()})
  }
  const board=el('div',{class:'board'},pier)
  const sign=api.part('marquee-days',board,{
    items:shows.map(x=>String(x[0])),paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,duration:2280
  })
  const info=el('div',{class:'broadcast','aria-live':'polite','aria-atomic':'true'},pier)
  const clock=el('div',{class:'time'},info)
  const name=el('h2',{},info)
  const score=el('p',{},info)
  function assign(frame,index){
    if(index===frame.index)return
    frame.index=index
    if(frame.img)frame.img.hidden=true
    if(frame.photos.length){
      frame.img=frame.photos[index%frame.photos.length]
      frame.img.hidden=false
    }
  }
  let visible=-1
  function render(a,b,u){
    assign(frames[0],a)
    assign(frames[1],b)
    const changing=a!==b
    const rise=changing?Math.sin(u*Math.PI):0
    iris.seek(changing?u:0)
    if(frames[0].img)frames[0].img.style.transform='scale('+(1+.056*rise)+')'
    if(frames[1].img)frames[1].img.style.transform='scale('+(1+.083*rise)+')'
    const active=u<.5?a:b
    if(visible!==active){
      visible=active
      const [,date,time,title,line]=shows[visible]
      clock.textContent=date+' · '+time
      name.textContent=title
      score.textContent=line
    }
    info.style.transform='translateY('+((u<.5?-1:1)*rise**3*6.4)+'%)'
    info.style.opacity=String(1-.38*rise**8)
    waves.forEach((path,i)=>{
      const bow=(1+Math.sin(2*Math.PI*u-i*.48)*rise)*4
      path.setAttribute('d','M2 12 Q14 '+(-bow)+' 26 12 T50 12 T76 12')
    })
  }
  api.on(board,'select',e=>{
    const index=e.detail?.index
    if(!Number.isInteger(index)||index<0||index>=shows.length)return
    const before=visible
    api.tween(before===index?0:Math.min(940,p.duration*.26),u=>render(before,index,u))
  })
  // Match the day board's 24% hold between successive flip-dot changes.
  function seek(t){
    sign.seek(t)
    const travel=t*Math.min(3,shows.length-1)
    const a=Math.floor(travel),b=Math.min(shows.length-1,a+1)
    render(a,b,Math.min(1,(travel-a)*1.24))
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
