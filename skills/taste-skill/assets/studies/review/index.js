import {makeEditor} from './options.mjs'

const $=id=>document.getElementById(id)
const catalog=await fetch('/review/index.json').then(r=>r.json())
const components=catalog.filter(t=>t.kind!=='layout'),layouts=catalog.filter(t=>t.kind==='layout')
const number=t=>t.kind==='layout'?'Layout '+(layouts.indexOf(t)+1):String(components.indexOf(t)+1).padStart(2,'0')
const short=t=>t.source.split(' · ')[0]
const make=(parent,tag,text)=>{
  const e=document.createElement(tag);parent.append(e)
  if(text!=null)e.textContent=text
  return e
}
const original=new Map(),edits=new Map()
let observed=0,selected,iframe,index=0,mod=0,shots=[],portrait=false,comparing=false,filter='',message=0
const edit=makeEditor($('form'),notify)
$('count').textContent=components.length
$('match').hidden=!catalog.some(t=>t.proof?.wide?.length)
function notify(msg){
  clearTimeout(message)
  $('status').textContent=msg;$('status').hidden=false
  message=setTimeout(()=>$('status').hidden=true,4100)
}
function change(step){
  const next=catalog[(index+step+catalog.length)%catalog.length]
  location.hash=next.id
}
function track(){
  const wanted=location.hash.slice(1)
  const entry=catalog.find(k=>k.id===wanted)||catalog[0]
  if(selected===entry)return
  selected=entry
  observed=0
  index=catalog.indexOf(selected)
  for(const key of ['library','notes'])$(key).close()
  document.title=entry.name+' · Studies'
  $('title').textContent=entry.name
  $('position').textContent=number(entry)
  $('hint').textContent=entry.interaction
  $('source').textContent=short(entry)+' ↗'
  $('source').href=entry.url
  $('award').hidden=!entry.credit
  if(entry.credit)$('award').href=entry.credit
  $('source-name').href=entry.id==='type-wheel'?entry.credit:entry.url
  $('source-name').textContent=short(entry)+' ↗'
  $('solo').href='/review/frame.html?id='+entry.id
  $('form').replaceChildren()
  iframe=document.createElement('iframe')
  iframe.src=$('solo').href;iframe.title=entry.name

  $('preview').replaceChildren(iframe)
  sync()
}
addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==iframe?.contentWindow||e.data?.slug!==selected.id)return
  if(e.data.type==='observed-state'&&Number.isInteger(e.data.index)){
    observed=e.data.index
    if(comparing)showShot(observed)
    return
  }
  if(e.data.type!=='study-ready')return
  original.set(selected.id,structuredClone(iframe.contentWindow.review.original))
  if(edits.has(selected.id))send(edits.get(selected.id))
  if(!$('editor').hidden)configure()
  fit()
})
function configure(){
  const t=selected
  if(!original.has(t.id))return
  const draft=structuredClone(edits.get(t.id)||original.get(t.id))
  edit(draft,v=>{
    if(selected!==t)return
    edits.set(t.id,v);send(v)
  })
}
function send(options){iframe.contentWindow.postMessage({type:'update',options},location.origin)}
function showEdit(on){
  $('edit').setAttribute('aria-expanded',String(on))
  $('editor').hidden=!on
  if(on)configure()
  fit()
}
function reset(){
  edits.delete(selected.id);configure();send(original.get(selected.id))
}
function data(){return edits.get(selected.id)||original.get(selected.id)}
function download(name,blob){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=name
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('save').onclick=()=>download(selected.id+'.json',new Blob([JSON.stringify(data(),null,2)+'\n'],{type:'application/json'}))
$('files').hidden=false
$('files').onclick=async()=>{
  const b=$('files'),entry=selected
  const config=structuredClone(data())
  b.disabled=true;b.textContent='Preparing…'
  try{
    const {collect}=await import('./download.js')
    const archive=await collect(entry.id,config)
    download(entry.id+'.zip',archive)
  }catch(e){notify(e.message||'Unable to prepare the files.')}
  finally{b.disabled=false;b.textContent='Get files ↓'}
}
$('reset').onclick=reset
$('edit').onclick=()=>showEdit($('editor').hidden)
$('close-edit').onclick=()=>showEdit(false)
$('live').onclick=()=>{comparing=false;sync()}
$('match').onclick=()=>{comparing=true;sync()}
$('phone').onclick=()=>{portrait=!portrait;sync()}
$('back').onclick=()=>change(-1)
$('next').onclick=()=>change(1)
$('prev-shot').onclick=()=>showShot(mod-1)
$('next-shot').onclick=()=>showShot(mod+1)

function sync(){
  const proof=selected.proof
  comparing=!!(comparing&&proof)
  $('stage').classList.toggle('comparing',comparing)
  $('stage').classList.toggle('portrait',portrait)
  for(const [id,value] of [['match',comparing],['live',!comparing],['phone',portrait]]){
    $(id).setAttribute('aria-pressed',String(value))
  }
  $('origin').hidden=$('caption').hidden=!comparing
  if(comparing){
    const files=portrait&&proof.phone.length?proof.phone:proof.wide
    shots=files.concat(proof.supplied)
    showShot(observed)
  }
  fit()
}
function showShot(i){
  if(!shots.length)return
  mod=(i+shots.length)%shots.length
  const file=shots[mod],supplied=file.startsWith('references/')
  const label=supplied?'Your reference':selected.id==='type-wheel'||file.includes('/award-')?'Awwwards':
    portrait&&selected.proof.phone.length?'Phone capture':'Site capture'
  $('ref').alt=label+' · '+selected.name+' · '+selected.source
  $('ref').src='/'+file
  $('label-shot').textContent=label+' '+(mod+1)+'/'+shots.length
  $('prev-shot').disabled=$('next-shot').disabled=shots.length===1
}
$('ref').onload=fit
function fit(){
  if(!iframe)return
  const w=$('preview').clientWidth,h=$('preview').clientHeight
  if(!w||!h)return
  const r=$('ref')
  let x=w,y=h
  if(portrait){x=390;y=844}
  if(comparing){
    const hasPhone=portrait&&selected.proof.phone.length
    if(!portrait||hasPhone){
      const same=r.complete&&r.naturalWidth&&!shots[mod]?.startsWith('references/')
      const a=same?r.naturalWidth/r.naturalHeight:portrait?390/844:1.6
      x=portrait?390:1440;y=Math.round(x/a)
    }
  }
  const scale=Math.min(w/x,h/y)
  Object.assign(iframe.style,{width:x+'px',height:y+'px',transform:'translate(-50%, -50%) scale('+scale+')',transformOrigin:'center'})
}
new ResizeObserver(fit).observe($('preview'))

function describe(t){
  $('note-title').textContent=t.name
  const root=$('details')
  root.replaceChildren()
  const src=make(make(root,'p'),'a',t.source+' ↗')
  src.href=t.url;src.target='_blank';src.rel='noopener'
  make(root,'p',t.section)
  make(root,'p',t.interaction)
  make(root,'p',t.adaptation)
  if(t.parts){
    const p=make(root,'p','Included components')
    for(const id of t.parts){
      const part=catalog.find(x=>x.id===id)
      if(!part)continue
      make(p,'br');make(p,'a',part.name).href='#'+id
    }
  }
  const p=make(root,'p')
  make(p,'a','Source module ↗').href='/designs/'+t.id+'/index.mjs'
  p.firstChild.target='_blank'
  p.append('   ·   ')
  make(p,'a','Options ↗').href='/designs/'+t.id+'/example.json'
  p.lastChild.target='_blank'
  make(root,'p','Observed '+t.observed+'. Preview images and copy are replaceable.')
  $('notes').showModal()
}
$('about').onclick=()=>describe(selected)
function matches(t,query){
  return (!filter||short(t)===filter)&&[t.source,t.id,t.name,t.kind,t.section,t.interaction].join(' ').toLowerCase().includes(query)
}
function fill(){
  const query=$('query').value.toLowerCase().trim()
  const root=$('results');root.replaceChildren()
  for(const [kind,items] of [['Layouts',layouts],['Components',components]]){
    const list=items.filter(t=>matches(t,query))
    if(!list.length)continue
    make(root,'h2',kind+' ('+list.length+')')
    for(const t of list){
      const a=make(root,'a');a.className='row'
      a.href='#'+t.id
      a.setAttribute('aria-current',String(t===selected))
      a.onclick=()=>$('library').close()
      make(a,'span',number(t).replace('Layout ','0'))
      make(a,'span',t.name);make(a,'span',short(t))
    }
  }
  if(!root.childElementCount)make(root,'h2','No matches')
  for(const b of $('types').children)b.setAttribute('aria-pressed',String(filter===b.dataset.value))
}
for(const brand of ['',...new Set(catalog.map(short))]){
  const b=make($('types'),'button',brand||'All');b.dataset.value=brand
  b.onclick=()=>{filter=brand===filter?'':brand;fill();$('results').scrollTop=0}
}
$('query').oninput=fill
$('query').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('.row')?.click()}
$('browse').onclick=()=>{
  $('query').value='';filter='';fill()
  $('library').showModal();$('browse').setAttribute('aria-expanded','true')
  $('query').focus();$('results').scrollTop=0
}
$('library').onclose=()=>$('browse').setAttribute('aria-expanded','false')
for(const d of document.querySelectorAll('dialog')){
  d.querySelector('[data-close]').onclick=()=>d.close()
  d.addEventListener('click',e=>{
    if(e.target!==d)return
    const box=d.getBoundingClientRect()
    if(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom)d.close()
  })
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select')||document.querySelector('dialog[open]'))return
  if(e.key==='ArrowRight')change(1)
  else if(e.key==='ArrowLeft')change(-1)
  else if(e.key==='Escape')showEdit(false)
  else if(e.key==='/')$('browse').click()
  else return
  e.preventDefault()
})
addEventListener('hashchange',track)
track()
