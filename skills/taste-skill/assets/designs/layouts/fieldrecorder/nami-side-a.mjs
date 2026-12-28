export const meta={
  id:'nami-side-a',title:'North pier, side A',brand:'Nami Audio',role:'chooser',
  kind:'layout',parts:['oxide-twins'],ratio:1.75,
  tags:['field recordings','cassette','chapters','ocean'],
  use:'Find one of three coastal takes on a thirty-minute side of a field tape.',
  interaction:'Choose a landscape to wind the tape to its cue. Scrub directly across the cassette or use its arrow keys to move by a minute.',
  defaults:{brandName:'Nami Audio',paper:'#0b2333',ink:'#f3f6eb',accent:'#ff6842',font:'"Instrument Serif",Georgia,serif',images:['@coast/5','@coast/0','@coast/7'],recording:'North pier',takes:['Sea mist','The swell','Gull colony'],duration:5100}
}

export function mount(root,p,api) {
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .recording{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .take,.still,.wash{position:absolute;inset:0}
    .take{appearance:none;height:100%;border:0;border-radius:0;padding:0;background:none;cursor:pointer;text-align:left;color:var(--ink);font:inherit;touch-action:manipulation}
    .take:focus-visible{outline:2px solid var(--ink);outline-offset:-6px}
    .still{overflow:hidden;pointer-events:none;background:var(--paper)}
    .still img{display:block;width:100%;height:100%;object-fit:cover;filter:saturate(.88) contrast(1.05);transform:scale(1.055)}
    .still:nth-child(1) img{object-position:72% 50%}
    .still:nth-child(2) img{object-position:61% 50%}
    .still:nth-child(3) img{object-position:55% 50%}
    .wash{pointer-events:none;background:linear-gradient(180deg,#071d3227 0%,transparent 25%,#05152808 50%,#0517288a 77%,#041221df 100%)}
    .tape{position:absolute;left:50%;top:40%;width:min(55cqw,86cqh);aspect-ratio:1146/798;transform:translate(-50%,-50%) rotate(12deg);filter:drop-shadow(.45cqw 2.6cqh 1.6cqw #0716234d)}
    .caption{position:absolute;left:9.5%;right:5%;bottom:6.25%;line-height:1;letter-spacing:-.032em;font-size:min(5.2cqw,9.3cqh);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
    .cue{position:absolute;left:9.9%;bottom:calc(7.85% + min(5.2cqw,9.3cqh));font:550 min(1.31cqw,2.38cqh)/1 "Archivo",Arial,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.021em}
    .take:hover .caption{text-decoration:underline;text-underline-offset:.09em;text-decoration-thickness:.03em}
    .rule{position:absolute;left:0;top:75%;width:100%;height:3.1%;color:var(--ink);pointer-events:none;opacity:.8}
    .cursor{position:absolute;top:74%;height:5.1%;width:max(3px,.3cqw);background:var(--accent);pointer-events:none;transform:translateX(-50%)}
    .cursor::before{content:'';position:absolute;bottom:100%;left:50%;width:0;height:0;transform:translateX(-50%);border:min(.74cqw,1.28cqh) solid transparent;border-top:min(1.35cqw,2.25cqh) solid var(--accent);border-bottom:0}
    .take[aria-pressed=true] .cue{font-weight:750}
    @container (max-aspect-ratio:11/10){
      .tape{top:39%;width:min(86cqw,90cqh)}
      .caption{bottom:8%;font-size:5.9cqw}
      .cue{bottom:calc(10.2% + 5.9cqw);font-size:2cqw}
      .rule{top:73.5%}
      .cursor{top:72.6%}
    }
    @container (max-aspect-ratio:4/5){
      .tape{top:28.2%;width:min(101cqw,72cqh);transform:translate(-50%,-50%) rotate(10deg)}
      .wash{background:linear-gradient(180deg,transparent 35%,#0513217a 58%,#051321ed 100%)}
      .still{left:0!important;right:0!important;width:100%!important}
      .take{inset:auto 0 auto 0!important;top:calc(58.5% + var(--i) * 12.5%)!important;width:100%!important;height:12.5%}
      .take:not([aria-pressed=true]){color:color-mix(in srgb,var(--ink) 70%,transparent)}
      .caption{left:6.5%;right:26%;bottom:50%;transform:translateY(50%);font-size:min(11.9cqw,7.9cqh);letter-spacing:-.027em}
      .cue{left:auto;right:7%;bottom:50%;transform:translateY(50%);font-size:min(4cqw,2.7cqh)}
      .take[aria-pressed=true] .cue::before{content:'';display:inline-block;margin-right:.45em;border:.38em solid transparent;border-left:.6em solid var(--accent)}
      .rule{top:52%;height:2.6%}
      .cursor{top:51%;height:4.65%}
      .cursor::before{border-width:1.75cqw;border-top-width:2.5cqw;border-bottom:0}
    }
  `)
  const {el,svg}=api
  const scene=el('div',{class:'recording',role:'group','aria-label':p.recording+', side A'},root)
  const sets=p.images?.length?p.images:[]
  const photos=[],choices=[]
  for(let i=0;i<3;i++) {
    const frame=el('div',{class:'still','aria-hidden':true},scene)
    frame.style.left=(i*100/3)+'%'
    frame.style.width='33.37%'
    if(sets.length)el('img',{src:sets[i%sets.length],alt:'',draggable:false},frame)
    photos.push(frame)
  }
  el('div',{class:'wash'},scene)
  for(let i=0;i<3;i++){
    const name=String(p.takes?.[i]||meta.defaults.takes[i])
    const time=i+'0:00'
    const button=el('button',{class:'take',type:'button','aria-label':'Cue '+name+' at '+time},scene)
    button.style.left=(100*i/3)+'%'
    button.style.width=100/3+'%'
    button.style.setProperty('--i',i)
    el('span',{class:'cue'},button,time)
    el('span',{class:'caption'},button,name)
    choices.push(button)
    api.on(button,'click',()=>windTo(i/3,true))
  }
  const rule=svg('svg',{class:'rule',viewBox:'0 0 1800 30',preserveAspectRatio:'none','aria-hidden':true},scene)
  let marks=''
  // A major mark is one minute. The subdivisions are ten seconds of tape.
  for(let i=0;i<=180;i++)marks+='M'+(10*i)+' 0v'+(i%30===0?30:i%6===0?19:8)
  svg('path',{d:marks,stroke:'currentColor','stroke-width':1.4,fill:'none'},rule)
  const cursor=el('div',{class:'cursor','aria-hidden':true},scene)
  const host=el('div',{class:'tape'},scene)
  const start=.147
  let value=start,active=-1,narrow=false
  function reflect(position){
    value=position
    cursor.style.left='clamp(2px,'+(position*100)+'%,calc(100% - 2px))'
    const hit=Math.min(2,Math.floor(position*3+1e-8))
    if(hit!==active){
      active=hit
      choices.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)))
    }
    photos.forEach((photo,i)=>{
      // Cross the exposure just before the next cue. A cued photograph is always fully readable.
      const distance=position*3-i
      const amount=Math.max(0,Math.min(1,1+distance*8,i===2?1:(1-distance)*8))
      const mix=amount*amount*(3-2*amount)
      photo.style.opacity=String(narrow?mix:.62+.38*mix)
      if(photo.firstChild&&!api.reduced) photo.firstChild.style.transform='scale(1.055) translateX('+((.5-position)*3.1)+'%)'
    })
  }
  api.resize((w,h)=>{narrow=w<=h*.8;reflect(value)})
  api.on(host,'position',e=>reflect(e.detail.value))
  api.on(host,'pointerdown',()=>api.stop(),true)
  api.on(host,'keydown',()=>api.stop(),true)
  const imprint=brandName===meta.brand?'Nami':brandName
  // The shell has room for 38 characters. Keep the model and recording on longer imprints.
  const divider=brandName!==meta.brand&&imprint.length+String(p.recording).length>28?'/':'  /  '
  const tape=api.part('oxide-twins',host,{paper:'transparent',ink:'#0b1821',accent:p.accent,font:'"Archivo",Arial,sans-serif',title:imprint+' FR–2'+divider+p.recording,side:'A',minutes:30,start,duration:p.duration})
  function seek(t){tape.seek(t)}
  function windTo(end,notify){
    const from=value
    api.tween(notify?p.duration*(.12+Math.abs(from-end)*.28):p.duration,t=>{
      const s=t*t*(3-2*t)
      seek(from+(end-from)*s)
      if(t===1&&notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:active},bubbles:true,composed:true}))
    })
  }
  return {seek,play:()=>windTo(value>.72?0:1,false)}
}
