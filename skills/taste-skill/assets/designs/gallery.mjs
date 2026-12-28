import {list,load,localMedia,ready,appendPair,pairFor} from './play.mjs'
import {attachVisible as attach} from './play.mjs'
import {editPanel,codePanel} from './inspector.mjs'

const $=id=>document.getElementById(id)
const dom=(tag,cls,label,parent)=>{
  const e=document.createElement(tag)
  if(cls)e.className=cls
  if(label!=null)e.textContent=label
  if(parent)parent.append(e)
  return e
}
const icons={
  back:'M20 12H4m7-7-7 7 7 7',close:'M5 5l14 14M19 5 5 19',
  desktop:'M3 4h18v13H3zM8 21h8m-4-4v4',
  mobile:'M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1zM11 19h2',
  link:'M8 14l-2 2a4 4 0 0 0 6 6l4-4a4 4 0 0 0 0-6M16 10l2-2a4 4 0 0 0-6-6L8 6a4 4 0 0 0 0 6M9 15l6-6',
  left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
  settings:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  bookmark:'M6 3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v18l-6-4-6 4z',
  notes:'M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-7 5zM7 8h10M7 12h6',
  replay:'M4 10A8.3 8.3 0 1 1 6 18M4 4v6h6',
  pause:'M8 5v14m8-14v14',play:'M7 4l13 8L7 20z',
  home:'M6 5v14m12-13L9 12l9 6z',
  search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2.2 5.2L21 21',
  dense:'M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4z',
  wide:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  download:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
  fullscreen:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
  collapse:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
  go:'M5 19 19 5M6 5h13v13'
}
function icon(name){
  const n='http://www.w3.org/2000/svg',s=document.createElementNS(n,'svg'),p=document.createElementNS(n,'path')
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':name==='dense'?1.5:1.75,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v)
  p.setAttribute('d',icons[name]);s.append(p);return s
}
for(const btn of document.querySelectorAll('[data-icon]'))btn.prepend(icon(btn.dataset.icon))

const titles={layout:'Layouts',component:"Components",text:"Text effects",transition:"Transitions"}
const roles={opening:"Opening",feature:"Feature",story:"Story",gallery:"Gallery",chooser:"Chooser",guide:'Orientierung',ending:"Closing"}
const judgments={yes:"Keep",maybe:"Revise",no:"Drop"}
const addWords={
  component:'komponente component',layout:'layout seite',text:'texteffekt schrift typography type',transition:'übergang transition wechsel'
}
const groups=[
  ['fotografie',"Photography",'photo|image|portrait|camera|film|bild|shoot|lens|optic|crop|print'],
  ['galerie',"Galleries",'carousel|gallery|album|stack|archive|folio|print|grid|portfolio|wall|collection'],
  ['raum',"Spatial",'3d|spatial|perspective|volume|depth|rotat|radial|fold|helix|orbit|curv|sculpt|barrel|cylind|ring'],
  ['typografie',"Typography",'type|letter|glyph|word|text|headline|ink|font|quote'],
  ['produkt',"Products and tools",'product|software|tool|editing|editor |ux| ui |workflow|picker|compare|trim|proof'],
  ['daten',"Data and maps",'map|count|data|chart|number|proportion|statistic|diagram|indicat|sensor|graph|measure|route'],
  ['navigation','Navigation','wayfinding|menu|nav|select|picker|index|choose|browse'],
  ['natur',"Nature",'landscape|ocean|nature|alpin|plant|flower|botani|coast|solar|garden|ecolog|water|animal'],
  ['musik','Sound','sound|audio|music|record|vinyl|band|acoustic'],
  ['druck',"Paper and print",'print|book|paper|ink|fold|poster|sleeve|cloth|thread|binder|postcard|typography|press']
]
const readLocal=(k,fallback)=>{try{return JSON.parse(localStorage.getItem('taste.design.'+k))??fallback}catch{return fallback}}
const persist=(k,v)=>{try{localStorage.setItem('taste.design.'+k,JSON.stringify(v))}catch{notice("Could not save in this browser.")}}
const pins=new Set(readLocal('pins',[])), feedback=readLocal('notes',{}), drafts=new Map(), selections=new Set()
const pressed=(id,b)=>$(id).setAttribute('aria-pressed',String(!!b))
const define=(e,n)=>{e.setAttribute('aria-label',n);e.title=n}
const reader=$('reader'),shelf=$('shelf'),notes=$('notes'),well=$('well'),art=$('art')
let kind='', result=[], number=0, pinnedOnly=false, card=null, current=null, edition=null, instance=null, panel='edit', previous='', compact=false, token=0, miniToken=0, mini=null, focusReturn=null, autoFrame=0, cue=0, mobile=false, msgTimer=0, stepping=false, pending=null
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const status=$('message')
function notice(text){status.hidden=false;status.textContent=text;clearTimeout(msgTimer);msgTimer=setTimeout(()=>status.hidden=true,2300)}
const blank=()=>({props:{},overrides:{},pair:null,words:null,files:{}})
const draft=m=>{if(!drafts.has(m.id))drafts.set(m.id,blank());return drafts.get(m.id)}
const source=await list()
const study=await window.fetch(new URL('./curation.json',import.meta.url),{mode:'same-origin',credentials:'omit'}).then(r=>r.json()).catch(()=>({}))
const readyRows=source.items.filter(m=>m.still&&!m.missing.length&&!study.hide?.includes(m.id))
const lookup=new Map(readyRows.map(m=>[m.id,m]))
const order=new Map(Object.values(study.first||{}).flatMap(rows=>rows.map((id,i)=>[id,i])))
const key=val=>String(val??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const searchAliases={"3D gallery":"Räumliche Galerie","Space and depth":"Raum und Tiefe","Image and text":"Bild und Text","Navigation":"Navigation","Optics":"Optik","Product":"Produkt","Motion pictures":"Bewegtbild","Data and nature":"Daten und Natur","Graphic masks":"Grafische Masken","Paper and space":"Papier und Raum","Kinetic type":"Kinetische Schrift","Materials and print":"Material und Druck","Maps":"Karten","Fashion":"Mode","Organic type":"Organische Schrift","Sound":"Klang","Architecture":"Architektur","Fluid transitions":"Fließende Übergänge","Art":"Kunst","Light and film":"Licht und Film","Natural forms":"Naturformen","Type masks":"Typografische Masken","Hand lettering":"Gezeichnete Schrift","Reading":"Leseerlebnis","3D type":"Räumliche Schrift","Craft":"Handwerk","Kitchen":"Küche","Astronomy":"Astronomie","Nature and art":"Natur und Kunst","Photography":"Fotografie","Directories":"Verzeichnisse","Sports":"Sport","Opening":"Einstieg","Feature":"Funktion","Story":"Geschichte","Gallery":"Galerie","Chooser":"Auswahl","Closing":"Abschluss","Galleries":"Galerien","Spatial":"Räumlich","Typography":"Typografie","Products and tools":"Produkt und Tools","Data and maps":"Zahlen und Karten","Nature":"Natur","Paper and print":"Papier und Druck","Components":"Komponenten","Text effects":"Texteffekte","Transitions":"Übergänge"}
const searchLabels=(...labels)=>labels.flatMap(n=>[n,searchAliases[n]])
const searchData=new Map()
for(const m of readyRows){
  const raw=' '+[m.id,m.title,m.brand,m.role,m.family,m.use,m.kind,...m.tags,...(m.parts||[]),...(m.defaults.images||[]).filter(s=>typeof s==='string'&&s.startsWith('@')).map(s=>s.split('/')[0]),m.defaults.text].filter(Boolean).join(' ').toLowerCase()+' '
  const match=groups.filter(([,,re])=>new RegExp(re).test(raw))
  searchData.set(m.id,{query:key([raw,m.interaction,addWords[m.kind],...match.map(([k])=>k),...searchLabels(titles[m.kind],roles[m.role],study.families?.[m.family],...match.map(([,n])=>n))].join(' ')),groups:new Set(match.map(([k])=>k))})
}
const slug=m=>'#'+m.kind+'/'+m.id
function mix(all){
  const explicit=all.filter(m=>order.has(m.id)).sort((a,b)=>order.get(a.id)-order.get(b.id))
  const rest=all.filter(m=>!order.has(m.id))
  const bins=Object.values(Object.groupBy(rest,m=>m.family))
  const woven=[]
  for(let i=0;woven.length<rest.length;i++)for(const bin of bins)if(bin[i])woven.push(bin[i])
  return [...explicit,...woven]
}
function setMode(small){
  compact=small
  document.body.classList.toggle('compact',small)
  pressed('dense',small);pressed('wide',!small)
  persist('compact',small)
  alignRows()
}
function setPins(){
  $('saved-count').textContent=pins.size||''
  pressed('saved',pinnedOnly)
  if(current){
    const checked=pins.has(current.id)
    pressed('keep',checked)
    define($('keep'),checked?"Remove from saved designs":"Save")
  }
}
function togglePin(m){
  if(pins.has(m.id))pins.delete(m.id);else pins.add(m.id)
  persist('pins',[...pins]);setPins()
  const b=$('pin-'+m.id)
  if(b){b.setAttribute('aria-pressed',String(pins.has(m.id)));define(b,(pins.has(m.id)?"Unsave · ":"Save · ")+m.title)}
  if(pinnedOnly&&!reader.open)draw()
}
const numberOf=(k)=>readyRows.filter(m=>m.kind===k).length
const nav=Array.from($('routes').querySelectorAll('a'))
for(const a of nav)a.title=a.textContent+' ('+numberOf(a.hash.slice(1))+')'
function matchFilters(m){
  for(const group of ['g:','r:','f:','s:']){
    const opts=[...selections].filter(s=>s.startsWith(group)).map(s=>s.slice(2))
    if(!opts.length)continue
    if(!opts.some(k=>group==='g:'?searchData.get(m.id).groups.has(k):group==='r:'?m.role===k:group==='f:'?(feedback[m.id]?.verdict||'none')===k:group==='s:'?m.family===k:false))return false
  }
  return true
}
function filters(){
  const target=$('groups');target.replaceChildren()
  const rows=readyRows.filter(m=>m.kind===kind&&(!pinnedOnly||pins.has(m.id)))
  function facet(name,id,cols){
    const opts=cols.filter(([,,num])=>num>0)
    if(!opts.length)return
    const box=dom('fieldset','',null,target)
    dom('legend','',name,box)
    for(const [k,title,count] of opts){
      const label=dom('label','',null,box), cb=dom('input','',null,label)
      cb.type='checkbox';cb.value=id+k;cb.checked=selections.has(cb.value)
      label.append(document.createTextNode(title));dom('span','',count,label)
      cb.onchange=()=>{if(cb.checked)selections.add(cb.value);else selections.delete(cb.value); draw()}
    }
  }
  if(kind==='layout')facet("Layout role",'r:',Object.entries(roles).map(([k,title])=>[k,title,rows.filter(m=>m.role===k).length]))
  const families=Object.entries(Object.groupBy(rows,m=>m.family))
  if(kind==='text'||kind==='transition')facet("Motion",'s:',families.filter(([k])=>study.families?.[k]).map(([k,v])=>[k,study.families[k],v.length]))
  else facet("Subject",'g:',groups.map(([k,title])=>[k,title,rows.filter(m=>searchData.get(m.id).groups.has(k)).length]))
  if(Object.keys(feedback).length)facet("Your rating",'f:',Object.entries({...judgments,none:"Unrated"}).map(([k,t])=>[k,t,rows.filter(m=>(feedback[m.id]?.verdict||'none')===k).length]))
}
function pop(open){$('filters').setAttribute('aria-expanded',String(open));$('filters-body').hidden=!open;if(open)filters()}
function stopMini(){
  ++miniToken
  if(!mini)return
  clearTimeout(mini.timeout)
  mini.instance?.destroy();mini.box?.remove()
  mini=null
}
function teaser(m,tile){
  if(reduce()||!matchMedia('(hover:hover)').matches||reader.open)return
  stopMini()
  const tick=miniToken
  const visit={tile}
  mini=visit
  visit.timeout=setTimeout(async()=>{
    try{
      const data=await load(m)
      if(tick!==miniToken||reader.open||!tile.isConnected)return
      const box=visit.box=dom('div','live')
      box.inert=true
      box.setAttribute('aria-hidden','true')
      const [w,h]=monitorSize(m)
      const scale=Math.min(tile.clientWidth/w,tile.clientHeight/h)
      Object.assign(box.style,{width:w+'px',height:h+'px',transform:'scale('+scale+')',left:(tile.clientWidth-w*scale)/2+'px',top:(tile.clientHeight-h*scale)/2+'px'})
      tile.insertBefore(box,tile.querySelector('.launch'))
      if(m.kind==='transition')appendPair(box,m)
      const player=visit.instance=attach(box,data.entry,{}, {parts:data.parts,resolveImage:localMedia})
      await ready(box)
      if(tick!==miniToken)return
      box.classList.add('ready')
      player.play()
    }catch{if(tick===miniToken)stopMini()}
  },210)
}
function monitorSize(m) {
  if(m.kind==='layout')return [1320,826]
  const w=Math.min(1260,Math.max(790,Math.round(670*m.ratio)))
  return [w,Math.min(790,Math.max(530,Math.round(w/m.ratio)))]
}
// Match the stills' true aspect ratios without cropping or gaps below a short card.
// A partial final row keeps the same visual scale. DOM and tab order stay intact.
function alignRows() {
  if(!shelf.children.length||shelf.dataset.kind==='layout')return
  const computed=getComputedStyle(shelf)
  const n=Number(computed.getPropertyValue('--cols'))||3
  const cards=[...shelf.children]
  for(let i=0;i<cards.length;i+=n){
    const row=cards.slice(i,i+n)
    const sum=row.reduce((acc,card)=>acc+Number(card.dataset.ratio),1.6*(n-row.length))
    for(const card of row){
      card.style.flexBasis='calc((100% - var(--gap) * '+(n-1)+' - .35px) * '+Number(card.dataset.ratio)/sum+')'
    }
  }
}
let shelfWidth=0
new ResizeObserver(([entry])=>{
  const w=entry.contentRect.width
  if(w!==shelfWidth){shelfWidth=w;alignRows()}
}).observe(shelf)
function addCard(m){
  const tile=dom('article','',null,shelf)
  const frame=dom('a','thumb',null,tile)
  frame.href=slug(m);frame.setAttribute('aria-label','Open '+m.title)
  frame.onclick=()=>{focusReturn=frame}
  const image=dom('img','',null,frame)
  image.loading=number>5?'lazy':'eager'
  image.decoding='async'
  image.alt=''
  frame.style.backgroundColor=m.defaults.paper||'#eeeeeb'
  image.src=m.still+'?v='+encodeURIComponent(m.rev)
  const [w,h]=monitorSize(m)
  frame.style.aspectRatio=tile.dataset.ratio=String(w/h)
  dom('span','launch',null,frame).append(icon('go'))
  frame.onpointerenter=()=>teaser(m,frame)
  frame.onpointerleave=()=>{if(mini?.tile===frame)stopMini()}
  const line=dom('div','caption',null,tile)
  const name=dom('a','',m.title,line)
  name.href=slug(m);name.tabIndex=-1
  const meta=dom('span','meta-note',short(m),line)
  meta.id='label-'+m.id
  const pin=dom('button','icon pin',null,line)
  pin.id='pin-'+m.id;pin.append(icon('bookmark'));pin.setAttribute('aria-pressed',String(pins.has(m.id)))
  define(pin,(pins.has(m.id)?"Unsave · ":"Save · ")+m.title)
  pin.onclick=()=>togglePin(m)
}
function short(m){
  return judgments[feedback[m.id]?.verdict]||roles[m.role]||study.families?.[m.family]||''
}
function more(){
  const batch=result.slice(number,number+(kind==='layout'?24:36))
  for(const m of batch){addCard(m);number++}
  $('load-more').hidden=number>=result.length
  alignRows()
}
function draw(){
  stopMini()
  const terms=key($('query').value).split(/\s+/).filter(Boolean)
  const rows=readyRows.filter(m=>m.kind===kind&&(!pinnedOnly||pins.has(m.id))&&matchFilters(m)&&terms.every(t=>searchData.get(m.id).query.includes(t)))
  result=mix(rows)
  $('page-title').textContent=titles[kind]
  $('tally').textContent=result.length
  $('filter-count').textContent=selections.size||''
  $('filters').classList.toggle('active',!!selections.size)
  $('empty').hidden=!!result.length
  $('empty').firstElementChild.textContent=pinnedOnly?"No saved designs match this selection.":"No matching designs found."
  shelf.dataset.kind=kind
  shelf.replaceChildren()
  number=0
  setPins();more()
}
function resetFilter(){
  selections.clear();$('query').value='';pinnedOnly=false;pop(false);draw()
}
$('clear-all').onclick=resetFilter
$('clear-filter').onclick=()=>{selections.clear();draw();filters()}
$('query').oninput=draw
$('saved').onclick=()=>{pinnedOnly=!pinnedOnly;pop(false);draw()}
$('wide').onclick=()=>setMode(false)
$('dense').onclick=()=>setMode(true)
$('filters').onclick=()=>pop($('filters-body').hidden)
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pop'))pop(false)})
$('load-more').onclick=more
window.addEventListener('scroll',()=>{if(!reader.open&&mini)stopMini()},{passive:true})
setMode(readLocal('compact',false))
function progress(t) {
  cue=t
  $('scrub').value=String(Math.round(t*1000))
  $('scrub').style.setProperty('--progress', t*100+'%')
}
function replayIcon(name,label){
  $('replay').replaceChildren(icon(name))
  define($('replay'),label)
}
function stopTrack(){
  if(autoFrame)cancelAnimationFrame(autoFrame)
  autoFrame=0
  replayIcon(cue===1?'replay':'play',cue===1?"Replay":"Play")
}
function scrub(t){
  if(!instance)return
  progress(t)
  instance.seek(t)
}
function play(){
  if(!instance)return
  if(autoFrame){stopTrack();return}
  if(reduce()){scrub(cue===1?0:1);stopTrack();return}
  if(cue>=.999)progress(0)
  const duration=Math.max(200,Math.min(30000,Number(instance.props.duration)||1700))
  const start=performance.now()-duration*cue
  replayIcon('pause',"Pause")
  function tick(now){
    const t=Math.max(0,Math.min(1,(now-start)/duration))
    scrub(t)
    if(t<1)autoFrame=requestAnimationFrame(tick)
    else stopTrack()
  }
  autoFrame=requestAnimationFrame(tick)
}
function destroyArt(){
  stopTrack()
  instance?.destroy();instance=null
  art.replaceChildren()
}
function size(){
  if(!mobile||innerWidth<670){
    art.style.cssText=''
    return
  }
  const scale=Math.min(1,well.clientWidth/390,well.clientHeight/800)
  Object.assign(art.style,{width:'390px',height:'800px',transform:'scale('+scale+')',top:(well.clientHeight-800*scale)/2+'px',left:(well.clientWidth-390*scale)/2+'px'})
}
new ResizeObserver(size).observe(well)
function fitPhone(v) {
  mobile=v
  $('mat').classList.toggle('phone',v)
  pressed('desktop',!v)
  pressed('mobile',v)
  size()
}
function cinema(on) {
  reader.classList.toggle('cinema',on)
  $('shrink').hidden=!on
  if(on)$('shrink').focus()
}
function fail(err) {
  $('load-warning').textContent="Could not load the preview. "+err.message
  $('load-warning').hidden=false
  console.error(err)
}
let partProps = {}
function render(keep=false){
  partProps={}
  destroyArt()
  if(!current||!edition)return
  $('load-warning').hidden=true
  size()
  const d=draft(current)
  if(current.kind==='transition')appendPair(art,current,d)
  try {
    instance=attach(art,edition.entry,d.props,{parts:edition.parts,resolveImage:localMedia,overrides:d.overrides,inspectPart:(id,local)=>{partProps[id]=local}})
    if(keep&&cue>0)scrub(cue)
    else progress(0)
    stopTrack()
    return instance
  }catch(e){fail(e)}
}
function apply(){
  if(pending)cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{pending=null;render(true)})
}
function navState(){
  const i=result.indexOf(current)
  $('position').textContent=i<0?'':(i+1)+' / '+result.length
  $('prev').disabled=$('next').disabled=result.length<2
  setPins()
}
async function inspect(m){
  stopMini();pop(false)
  const id=++token
  current=m
  edition=null
  destroyArt()
  $('art').style.removeProperty('opacity')
  $('reader-title').textContent=m.title
  $('reader-title').title=m.interaction
  navState()
  document.title=m.title+' — Taste'
  if(!reader.open)reader.showModal()
  $('load-warning').hidden=true
  if(!lookup.has(m.id)&&m.missing.length){fail(new Error("Images are missing."));return}
  if(!$('inspector').hidden)showPanel(panel)
  try{
    const pendingModule=await load(m)
    if(token!==id||!reader.open)return
    edition=pendingModule
    const handle=render()
    if(handle&&m.kind==='transition'&&!reduce()){
      await ready(art)
      if(token===id&&handle===instance&&cue===0&&!autoFrame)play()
    }
  }catch(e){if(token===id)fail(e)}
}
function closeReader(){
  if(!reader.open)return
  ++token
  cinema(false)
  closePanel()
  destroyArt()
  reader.close()
  current=null;edition=null
  if(pinnedOnly)draw()
  if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true})
}
const lineage=[]
function openLinked(m){
  if(current)lineage.push(current.id)
  location.hash=slug(m)
}
function closeToShelf(){
  if(lineage.length){
    const m=lookup.get(lineage.pop())
    if(m){location.hash=slug(m);return}
  }
  location.hash=kind
}
function page(){
  const [k,id]=location.hash.slice(1).split('/')
  const active=Object.hasOwn(titles,k)?k:'layout'
  const m=lookup.get(id)
  if(active!==kind){
    kind=active
    nav.forEach(a=>{if(a.hash==='#'+kind)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
    $('query').value='';selections.clear()
    draw()
    if(!m)window.scrollTo(0,0)
  }
  if(m&&m.kind===kind){
    if(!result.includes(m))resetFilter()
    inspect(m)
  }else{
    lineage.length=0
    closeReader()
    document.title=titles[kind]+' — Taste'
  }
}
function step(n){
  if(!result.length)return
  const i=result.indexOf(current)
  const m=result[(i+n+result.length)%result.length]
  history.replaceState(null,'',slug(m));inspect(m)
}
function download(name,data,type='application/json'){
  const url=URL.createObjectURL(new Blob([data],{type}))
  const a=dom('a')
  a.href=url;a.download=name
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}
async function copy(text) {
  try{await navigator.clipboard.writeText(text);notice("Copied")}
  catch{notice("Copying is blocked. Select the text and copy it manually.")}
}
function reviewPanel(el,m){
  dom('h3','',m.title,el)
  const group=dom('div','choices',null,el)
  const mark=feedback[m.id]||{verdict:'',note:''}
  function sync(){
    if(mark.verdict||mark.note?.trim())feedback[m.id]={...mark,revision:m.rev}
    else delete feedback[m.id]
    persist('notes',feedback)
    for(const choice of group.children)choice.setAttribute('aria-pressed',String(choice.dataset.vote===mark.verdict))
    if($('label-'+m.id))$('label-'+m.id).textContent=short(m)
  }
  for(const [k,v] of Object.entries(judgments)){
    const choice=dom('button','',v,group)
    choice.dataset.vote=k
    choice.setAttribute('aria-pressed',String(k===mark.verdict))
    choice.onclick=()=>{mark.verdict=mark.verdict===k?'':k;sync()}
  }
  const label=dom('label','',"Note",el)
  const note=dom('textarea','',null,el)
  label.htmlFor=note.id='local-note'
  note.placeholder="What works? What would you change?"
  note.rows=6;note.value=mark.note||''
  note.oninput=()=>{mark.note=note.value;sync()}
  dom('p','description',"Saved automatically in this browser.",el)
  dom('button','strong',"Export",el).onclick=saveNotes
  const advance=dom('button','soft',"Next",el)
  advance.style.marginLeft='6px';advance.onclick=()=>step(1)
}
function saveNotes(){
  const rows=Object.entries(feedback).map(([id,f])=>({id,title:lookup.get(id)?.title,...f}))
  download('taste-feedback.json',JSON.stringify({entries:rows,saved:[...pins]},null,2))
}
function showNotes(){
  const entries=$('entries')
  entries.replaceChildren()
  for(const [id,v] of Object.entries(feedback)){
    const m=lookup.get(id)
    const a=dom(m?'a':'div','',null,entries)
    if(m){a.href=slug(m);a.onclick=()=>notes.close()}
    dom('span','',(m?.title||id)+(v.verdict?' · '+judgments[v.verdict]:''),a)
    if(v.note)dom('small','',v.note,a)
  }
  if(!entries.children.length)dom('p','',"Open a design and select Feedback to review it.",entries)
  $('export').disabled=!Object.keys(feedback).length&&!pins.size
  notes.showModal()
}
function showPanel(view){
  panel=view
  $('inspector').hidden=false
  $('inspector').scrollTop=0
  $('edit').setAttribute('aria-expanded','true')
  for(const el of $('switch').children)el.setAttribute('aria-pressed',String(el.dataset.panel===panel))
  const fields=$('fields')
  fields.replaceChildren()
  const m=current
  const options={dom,m,d:draft(m),source,lookup,effective:id=>({...source.byId.get(id).defaults,...partProps[id]}),openLinked,apply,showPanel,notice,copy,download,reset(){
    for(const url of Object.keys(draft(m).files))URL.revokeObjectURL(url)
    drafts.delete(m.id);render();showPanel(panel)
  }}
  if(panel==='review')reviewPanel(fields,m)
  else if(panel==='code')codePanel(fields,options)
  else editPanel(fields,options)
}
function closePanel(){
  $('inspector').hidden=true
  $('edit').setAttribute('aria-expanded','false')
  $('fields').replaceChildren()
}
for(const btn of $('switch').children)btn.onclick=()=>showPanel(btn.dataset.panel)
$('show-notes').onclick=showNotes
$('export').onclick=saveNotes
$('close-notes').onclick=()=>notes.close()
$('share').onclick=()=>copy(location.href)
$('keep').onclick=()=>togglePin(current)
$('mobile').onclick=()=>fitPhone(true)
$('desktop').onclick=()=>fitPhone(false)
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('edit').onclick=()=>{if(!$('inspector').hidden&&panel==='edit')closePanel();else showPanel('edit')}
$('comment').onclick=()=>{if(!$('inspector').hidden&&panel==='review')closePanel();else showPanel('review')}
$('collapse').onclick=closePanel
$('expand').onclick=()=>cinema(true)
$('shrink').onclick=()=>cinema(false)
$('scrub').oninput=e=>{stopTrack();scrub(+e.target.value/1000);stopTrack()}
$('replay').onclick=play
$('reset-view').onclick=()=>render(false)
$('art').addEventListener('pointerdown',stopTrack,true)
$('art').addEventListener('keydown',stopTrack,true)
$('close').onclick=closeToShelf
reader.addEventListener('cancel',e=>{
  e.preventDefault()
  if(reader.classList.contains('cinema'))cinema(false)
  else if(!$('inspector').hidden)closePanel()
  else closeToShelf()
})
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||notes.open)return
  if(e.key==='Escape'&&!$('filters-body').hidden){pop(false);$('filters').focus();return}
  if(e.target.matches('input,textarea,select,[contenteditable=true]')||e.composedPath().includes(art))return
  if(!reader.open){
    if(e.key==='/'){e.preventDefault();$('query').focus()}
    return
  }
  if(e.key==='ArrowRight')step(1)
  if(e.key==='ArrowLeft')step(-1)
  if(e.key.toLowerCase()==='f')cinema(!reader.classList.contains('cinema'))
  if(e.key.toLowerCase()==='r')play()
})
window.addEventListener('hashchange',page)
page()
