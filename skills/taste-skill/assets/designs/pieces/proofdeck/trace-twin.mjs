export const meta={
  id:'trace-twin',title:'Trace twin',kind:'component',
  tags:['triage','duplicate review','issue matching'],
  use:'Review two reports against their shared trace fields before linking one as a duplicate.',
  interaction:'Browse candidates with the arrows. Mark duplicate links only the visible pair. Undo link reopens the comparison.',
  ratio:1.65,defaults:{paper:'#17181d',ink:'#f3f4fa',accent:'#afb4ff',font:'DM Sans, sans-serif',duration:3400,
    report:{id:'MIX-418',title:'Export cuts off the final note',trace:['tail.ts:81','EOS_TRUNCATED','48 kHz']},
    candidates:[
      {id:'MIX-205',title:'End marker shifts on bounce',trace:['tail.ts:81','TIMEBASE_DRIFT','48 kHz']},
      {id:'MIX-172',title:'Sustain pedal ends too soon',trace:['tail.ts:81','EOS_TRUNCATED','48 kHz']},
      {id:'MIX-251',title:'Waveform skips last sample',trace:['peaks.ts:21','EOS_TRUNCATED','44 kHz']}
    ]}
}
export function mount(root,p,api) {
  api.css(`
    .pair{position:absolute;inset:8.5% 8%;display:grid;grid-template-columns:9% minmax(0,1fr);grid-template-rows:35% 35% 19%;align-content:space-between;font-size:min(3.2cqw,5.27cqh);--dim:color-mix(in srgb,var(--ink) 57%,transparent);--wash:color-mix(in srgb,var(--accent) 10%,transparent)}
    .rail{position:relative;grid-row:1/3;grid-column:1}
    .rail>svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:visible}
    .issue{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:.45em;grid-column:2}
    .incoming{grid-row:1}.candidate{grid-row:2}
    .id{display:flex;align-items:center;gap:.58em;font-size:.88em;color:var(--dim);line-height:1;font-weight:550;letter-spacing:.02em;min-width:0}
    .id span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .id b{font-weight:550;color:var(--accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .subject{font-size:1.51em;font-weight:550;letter-spacing:-.043em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;line-height:1.12}
    .trace{display:flex;align-items:center;gap:.82em;min-width:0;margin-left:-.29em;font:400 .83em/1.45 'IBM Plex Mono',monospace;letter-spacing:-.035em;color:var(--dim)}
    .trace span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .29em;border-radius:.22em}
    .trace .same{color:var(--accent);background:var(--wash)}
    .actions{grid-area:3/1/4/3;display:flex;align-items:center;gap:.5em;justify-content:space-between}
    .choose{display:flex;align-items:center;gap:.25em;font-variant-numeric:tabular-nums}
    .position{display:inline-flex;justify-content:center;min-width:3.3em;font-size:.94em;letter-spacing:-.025em;color:var(--dim)}
    button{display:inline-flex;align-items:center;justify-content:center;font:inherit;color:inherit;letter-spacing:-.02em;cursor:pointer;background:none;padding:0;border:0;border-radius:.47em;font-weight:600;height:2.52em;gap:.54em}
    button svg{height:1.1em;width:1.1em}
    button:disabled{opacity:.34;cursor:default}
    .arrow{width:2.4em}
    .commit{padding:0 1.06em;background:var(--ink);color:var(--paper);margin-left:auto}
    .commit[aria-pressed=true]{color:var(--accent);background:var(--wash)}
    .pair[data-linked=true] .incoming .subject{color:var(--dim);text-decoration:line-through;text-decoration-thickness:.06em}
    button:focus-visible{outline:2px solid var(--accent);outline-offset:.25em}
    @media(hover:hover) and (pointer:fine){.arrow:enabled:hover{background:var(--wash)}.commit:hover{background:var(--accent);color:var(--paper)}}
    @media(prefers-reduced-motion:no-preference){button:enabled:active{transform:scale(.97)}}
    @container (aspect-ratio < 6/5){
      .pair{inset:11% 7%;grid-template-columns:10% minmax(0,1fr);font-size:min(3.78cqw,4.23cqh)}
      .subject{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
      .issue{gap:.65em}.trace{gap:.34em;font-size:.79em}
    }
    @container (aspect-ratio > 2/1){.pair{inset:7% 15%}}
  `)
  const normalize=x=>String(x).toLowerCase().trim().replace(/\s+/g,' ')
  const prepare=row=>({id:String(row.id),title:String(row.title),trace:row.trace.slice(0,4).map(String)})
  const valid=row=>row?.id&&row?.title&&Array.isArray(row.trace)&&row.trace.length
  const report=prepare(valid(p.report)?p.report:meta.defaults.report)
  const supplied=Array.isArray(p.candidates)?p.candidates.filter(valid):[]
  const matches=(a,b)=>a.trace.map((item,i)=>!!normalize(item)&&normalize(item)===normalize(b.trace[i]??''))
  const candidates=(supplied.length?supplied:meta.defaults.candidates).map(prepare).map(item=>({
    ...item,score:matches(item,report).filter(Boolean).length
  })).sort((a,b)=>b.score-a.score)
  const wrap=api.el('div',{class:'pair',role:'group','aria-label':'Duplicate issue review'},root)
  const rail=api.el('div',{class:'rail','aria-hidden':'true'},wrap)
  const lines=api.svg('svg',{fill:'none','stroke-width':'1.55','stroke-linecap':'round','stroke-linejoin':'round'},rail)
  const route=api.svg('path',{stroke:'var(--accent)'},lines)
  const start=api.svg('circle',{fill:'var(--paper)',stroke:'var(--accent)'},lines)
  const end=api.svg('circle',{fill:'var(--paper)',stroke:'var(--accent)'},lines)
  const outline=api.svg('path',{stroke:'var(--accent)'},lines)
  const check=api.svg('path',{stroke:'var(--paper)'},lines)
  function issue(kind){
    const row=api.el('div',{class:'issue '+kind},wrap)
    const head=api.el('div',{class:'id'},row)
    const id=api.el('span',{},head)
    const link=api.el('b',{},head)
    const title=api.el('div',{class:'subject'},row)
    const trace=api.el('div',{class:'trace'},row)
    return {row,id,link,title,trace}
  }
  const main=issue('incoming'),candidate=issue('candidate')
  const actions=api.el('div',{class:'actions'},wrap)
  const chooser=api.el('div',{class:'choose'},actions)
  const button=(host,label,cls)=>{
    const btn=api.el('button',{class:cls,type:'button','aria-label':label},host)
    const svg=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'},btn)
    const path=api.svg('path',{},svg)
    return {btn,path}
  }
  const prev=button(chooser,'Previous report','arrow')
  prev.path.setAttribute('d','M15 5 8 12l7 7')
  const position=api.el('div',{class:'position','aria-live':'polite'},chooser)
  const next=button(chooser,'Next report','arrow')
  next.path.setAttribute('d','m9 5 7 7-7 7')
  const commit=button(actions,'Mark duplicate','commit')
  const label=api.el('span',{},commit.btn)
  if(candidates.length===1)chooser.style.display='none'
  let selected=0, linked=false
  function stitch(){
    const area=rail.getBoundingClientRect()
    if(!area.width||!area.height)return
    const sx=rail.clientWidth/area.width,sy=rail.clientHeight/area.height
    const center=el=>{
      const r=el.getBoundingClientRect()
      return (r.top+r.height*.5-area.top)*sy
    }
    const a=center(main.id),b=center(candidate.id)
    const x=area.width*sx*.39
    const r=Math.min(x*.7,parseFloat(getComputedStyle(wrap).fontSize)*.51)
    const width=Math.max(1,r*.225)
    lines.setAttribute('stroke-width',width)
    for(const [circle,y] of [[start,a],[end,b]]){
      circle.setAttribute('cx',x)
      circle.setAttribute('cy',y)
      circle.setAttribute('r',r)
    }
    route.setAttribute('d','M'+x+' '+(a+r)+'V'+(b-r))
    route.setAttribute('stroke-dasharray',linked?'none':(width*1.7)+' '+(width*3.1))
    route.setAttribute('opacity',linked?'1':'.53')
    start.setAttribute('fill',linked?'var(--accent)':'var(--paper)')
    start.setAttribute('stroke-dasharray',linked?'none':(r*.59)+' '+(r*.46))
    check.setAttribute('d',linked?'M'+(x-.48*r)+' '+a+'l'+(.33*r)+' '+(.36*r)+' '+(.68*r)+' '+(-.75*r):'')
    outline.setAttribute('d','M'+(x-r*.5)+' '+b+'a'+(r*.5)+' '+(r*.5)+' 0 1 1 '+r+' 0Z')
    outline.setAttribute('fill','var(--accent)')
    outline.setAttribute('stroke-width','.5')
  }
  function display(el,row,other){
    el.id.textContent=row.id
    el.title.textContent=el.title.title=row.title
    el.trace.replaceChildren()
    const hit=matches(row,other)
    row.trace.forEach((value,i)=>{
      api.el('span',{class:hit[i]?'same':'',title:value,'aria-label':value+(hit[i]?' matches':' differs')},el.trace,value)
    })
  }
  function show(index,force=false){
    index=(index+candidates.length)%candidates.length
    if(!force&&index===selected)return
    selected=index
    const item=candidates[selected]
    display(main,report,item)
    display(candidate,item,report)
    main.link.textContent=linked?'Duplicate of '+item.id:''
    wrap.dataset.linked=String(linked)
    position.textContent=(selected+1)+' / '+candidates.length
    position.setAttribute('aria-label',item.id+', '+item.score+' matching trace fields')
    label.textContent=linked?'Undo link':'Mark duplicate'
    prev.btn.disabled=next.btn.disabled=linked
    commit.btn.setAttribute('aria-label',linked?'Undo duplicate link':'Mark '+report.id+' as a duplicate of '+item.id)
    commit.btn.setAttribute('aria-pressed',String(linked))
    commit.path.setAttribute('d',linked?'M9 5 3 11l6 6M4 11h10q7 0 7 7v1':'M10 13a5 5 0 0 0 7 .1l3-3A5 5 0 0 0 13 3l-2 2M14 11a5 5 0 0 0-7-.1l-3 3A5 5 0 0 0 11 21l2-2')
    candidate.row.style.opacity=''
    candidate.row.style.transform=''
    stitch()
  }
  function browse(step,keyboard) {
    if(linked)return
    api.stop()
    show(selected+step)
    if(!keyboard&&!api.reduced)api.tween(165,t=>{
      const k=(1-t)**3
      candidate.row.style.opacity=String(1-.48*k)
      candidate.row.style.transform='translateX('+(step*.48*k)+'em)'
    })
  }
  api.on(prev.btn,'click',e=>browse(-1,!e.detail))
  api.on(next.btn,'click',e=>browse(1,!e.detail))
  api.on(wrap,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();browse(e.key==='ArrowLeft'?-1:1)}
  })
  api.on(commit.btn,'click',()=>{
    api.stop()
    linked=!linked
    show(selected,true)
    root.dispatchEvent(new CustomEvent('tracetwinchange',{bubbles:true,composed:true,detail:{issue:report.id,duplicateOf:linked?candidates[selected].id:null}}))
  })
  function seek(t){
    // Scrubbing can compare evidence, but only the explicit action creates a link.
    if(linked)return
    const i=t<.18||t>.65?0:Math.min(t<.41?1:2,candidates.length-1)
    show(i)
    const d=Math.min(...[.18,.41,.65].map(x=>Math.abs(x-t)))
    const k=candidates.length<2?0:Math.max(0,1-d/.045)
    candidate.row.style.opacity=String(1-.55*k)
    candidate.row.style.transform='translateX('+(.47*k)+'em)'
  }
  show(0,true)
  api.resize(stitch)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)stitch()})
  return {seek(t){api.stop();seek(t)},play(){if(!linked)api.tween(p.duration,seek)}}
}
