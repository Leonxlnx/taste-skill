export const meta={
  id:'foehn-coda',kind:'layout',role:'ending',title:'A chord to go',brand:'Föhn',ratio:1.6,
  parts:['weather-chimes'],tags:['sound','instrument','wind','WAV','souvenir'],
  use:'Finish a listening session by taking the last phrase home as a mono WAV file.',
  interaction:'Press a tube to damp or release it. Listen plays the phrase once. Save WAV renders just those notes, in the same order, on your device.',
  defaults:{brandName:'Föhn',paper:'#bfdff0',ink:'#131838',accent:'#fa5244',font:'DM Sans, Arial, sans-serif',
    pitches:[55,62,59,64,69,67,74],line:'Which notes would you take home?',duration:4150}
}

// A small offline render follows the instrument’s strike order, overtones and envelope.
// The sample at each end is silent. Rendering does not open a second audio device.
function recording(notes,seconds){
  const hz=44100,n=Math.ceil(hz*seconds)
  const mix=new Float32Array(n)
  for(const {pitch,at} of notes){
    const first=Math.ceil(hz*at*seconds)
    for(const [ratio,peak,tail] of [[1,1,.28],[2.756,.18,.14],[4.13,.052,.062]]){
      const step=2*Math.PI*440*2**((pitch-69)/12)*ratio/hz
      const attack=Math.round(.009*hz),length=Math.round(seconds*hz*tail)
      const rise=(peak/1e-5)**(1/attack),fall=(1e-5/peak)**(1/(length-attack))
      let amplitude=1e-5
      for(let j=0;j<length&&j+first<n;j++){
        mix[first+j]+=.066*amplitude*Math.sin(j*step)
        amplitude*=j<attack?rise:fall
      }
    }
  }
  const bytes=new ArrayBuffer(44+n*2),data=new DataView(bytes)
  const word=(offset,value)=>data.setUint16(offset,value,true)
  const long=(offset,value)=>data.setUint32(offset,value,true)
  const ascii=(offset,s)=>Array.from(s,(c,i)=>data.setUint8(offset+i,c.charCodeAt(0)))
  ascii(0,'RIFF');long(4,n*2+36);ascii(8,'WAVEfmt ');long(16,16);word(20,1);word(22,1)
  long(24,hz);long(28,2*hz);word(32,2);word(34,16);ascii(36,'data');long(40,2*n)
  for(let i=0;i<n;i++)data.setInt16(44+i*2,Math.round(32767*Math.min(1,Math.max(-1,mix[i]))),true)
  return bytes
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .instrument{position:absolute;inset:0 0 31%}
    .sleeve{position:absolute;inset:69% 0 0;background:var(--ink);color:var(--paper);
      display:grid;grid-template-columns:37% 1fr 24%;align-items:center;padding:0 4cqw;gap:4.2cqw}
    .press{display:block;width:100%;height:23.5cqh}
    .caption{font-size:min(3.14cqw,5.6cqh);font-weight:520;letter-spacing:-.056em;line-height:1.04;
      margin:0;text-wrap:balance;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
    .file{display:grid;grid-template-columns:1fr auto;align-items:center;gap:1cqh .5em;
      min-width:0;padding:1.2cqh 0;color:inherit;cursor:pointer;background:none;border:0;text-align:left;
      font-size:min(2.42cqw,4.6cqh);font-weight:560;letter-spacing:-.05em;line-height:1}
    .file:disabled{cursor:default}
    .file:enabled:hover .arrow{transform:translateY(.14em)}
    .file:enabled:hover span{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:.05em}
    .arrow{width:1.1em;transition:transform .28s}
    .score{display:block;width:100%;height:9cqh;grid-column:span 2;color:var(--accent)}
    .score path{stroke:currentColor;fill:none;stroke-width:2.7}
    .score .played{stroke:var(--paper)}
    .file:disabled .score{opacity:.55}
    @container(max-aspect-ratio:11/10){
      .instrument{bottom:42%}
      .sleeve{top:58%;grid-template-columns:1fr 46%;grid-template-rows:1fr 1fr;gap:0 6cqw;padding:2.35cqh 6cqw 3cqh}
      .caption{font-size:min(5.1cqw,4.9cqh);-webkit-line-clamp:3}
      .press{height:15.5cqh}
      .file{grid-column:1/-1;font-size:min(7cqw,5cqh);gap:1.8cqh 1cqw}
      .score{height:7.8cqh}
    }
    @container(min-aspect-ratio:12/5){
      .instrument{bottom:34%}.sleeve{top:66%}
    }
  `)
  const ms=Math.min(9000,Math.max(2400,Number(p.duration)||4150))
  const pitches=meta.defaults.pitches.map((m,i)=>{
    const value=p.pitches?.[i]
    return Number.isInteger(value)&&value>=43&&value<=81?value:m
  })
  const live=[true,false,true,true,false,true,false]
  const host=api.el('div',{class:'instrument'},root)
  const instrument=api.part('weather-chimes',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:ms,pitches})
  const base=api.el('div',{class:'sleeve'},root)
  const s=api.svg
  const mark=s('svg',{class:'press',viewBox:'0 0 393 161',role:'img','aria-label':brandName,fill:'currentColor'},base)
  if(brandName===meta.brand){
    // The strokes share a cut edge. The two dots of the umlaut hang free of the bowls.
    s('path',{d:'M3 154V7H112V37H40V69H83V99H40V154Z'},mark)
    s('path',{'fill-rule':'evenodd',d:'M140 47A55 55 0 1 0 140 157A55 55 0 1 0 140 47 M140 77A25 25 0 1 0 140 127A25 25 0 1 0 140 77'},mark)
    for(const x of [136,175])s('circle',{cx:x,cy:22,r:16},mark)
    s('path',{d:'M201 154V7H235V60C256 36 292 48 292 83V154H257V91C257 73 235 74 235 94V154ZM299 154V50H332V61C354 35 390 48 390 83V154H355V91C355 73 333 74 333 94V154Z'},mark)
  }else{
    // Use real type on the sleeve when the original cut lettering no longer applies.
    mark.style.minWidth='0'
    const lockup=s('g',{'font-size':100,'font-weight':900,'letter-spacing':'-.065em'},mark)
    const gaps=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
    const split=gaps.sort((a,b)=>Math.abs(a-brandName.length/2)-Math.abs(b-brandName.length/2))[0]
    const rows=split&&brandName.length>7?[brandName.slice(0,split),brandName.slice(split).trimStart()]:[brandName]
    rows.forEach((text,i)=>s('text',{x:0,y:102*i},lockup,text))
    mark.setAttribute('viewBox','-5 -90 '+(74*Math.max(...rows.map(text=>text.length))+12)+' '+(rows.length*105+12))
    function fit(){
      const box=lockup.getBBox?.()
      if(box?.width&&box.height)mark.setAttribute('viewBox',[box.x-2,box.y-3,box.width+4,box.height+6].join(' '))
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  api.el('p',{class:'caption'},base,p.line)
  const save=api.el('button',{class:'file',type:'button'},base)
  const score=s('svg',{class:'score',viewBox:'0 0 360 78',preserveAspectRatio:'none','aria-hidden':true},save)
  const bars=Array.from({length:72},(_,i)=>s('path',{d:'M'+(3+i*5)+' 37v4'},score))
  const label=api.el('span',{},save)
  const icon=s('svg',{class:'arrow',viewBox:'0 0 30 30','aria-hidden':true},save)
  s('path',{d:'M15 1V21M6 12L15 21L24 12M2 27H28',stroke:'currentColor','stroke-width':2.2,fill:'none'},icon)
  const win=root.ownerDocument.defaultView
  const fileStem=brandName===meta.brand?'foehn':brandName.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,48).replace(/^-|-$/g,'')||'chimes'
  let notes=[],url=''
  function refresh(){
    const keys=[0,2,1,3,5,4,6,5,4,3,2,1,0].filter(i=>live[i])
    notes=keys.map((i,k)=>({pitch:pitches[i],at:.02+.69*k/Math.max(1,keys.length-1)}))
    save.disabled=!keys.length
    label.textContent=keys.length?'Save WAV':'Select a chime'
    save.setAttribute('aria-label',keys.length?'Save '+keys.length+' strikes as a '+(ms/1000).toFixed(2)+' second WAV':'Choose at least one chime to save')
    icon.style.visibility=keys.length?'visible':'hidden'
    bars.forEach((bar,i)=>{
      const amplitude=notes.reduce((sum,n)=>{
        const t=(i+1)/72-n.at
        return sum+(t>=0?Math.exp(-t*32)*(26+(n.pitch-55)*.5):0)
      },0)
      const h=Math.min(37,2+1.25*amplitude)
      bar.setAttribute('d','M'+(3+i*5)+' '+(39-h)+'v'+2*h)
      bar.classList.remove('played')
    })
  }
  api.on(host,'select',event=>{
    const d=event.detail
    if(!d||!Number.isInteger(d.index)||typeof d.enabled!=='boolean')return
    live[d.index]=d.enabled;refresh()
  })
  for(const type of ['pointerdown','keydown'])api.on(host,type,()=>api.stop(),true)
  function release(){if(url)win.URL.revokeObjectURL(url);url=''}
  api.on(save,'click',()=>{
    if(!notes.length)return
    release()
    const file=new win.Blob([recording(notes,ms/1000)],{type:'audio/wav'})
    url=win.URL.createObjectURL(file)
    const link=api.el('a',{hidden:'',href:url,download:fileStem+'-'+notes.map(n=>n.pitch).join('-')+'.wav'},base)
    link.click();link.remove()
  })
  function seek(t){
    instrument.seek(t)
    bars.forEach((bar,i)=>bar.classList.toggle('played',i<bars.length*t&&notes.length>0))
  }
  refresh()
  return {seek,play:()=>api.tween(ms,seek),destroy:release}
}
