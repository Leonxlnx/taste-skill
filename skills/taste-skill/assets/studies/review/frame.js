const root=document.querySelector('main')
const slug=new URLSearchParams(location.search).get('id')||location.pathname.split('/')[2]
if(!/^[a-z][a-z0-9-]+$/.test(slug))throw Error('Unknown template')
const base='/designs/'+slug+'/'
const link=document.createElement('link')
link.rel='stylesheet'
link.href=base+'style.css'
const style=new Promise((yes,no)=>{link.onload=yes;link.onerror=no})
document.head.append(link)
const local=data=>Array.isArray(data)?data.map(local):typeof data==='string'&&data.startsWith('media/')?'/'+data:data&&typeof data==='object'?Object.fromEntries(Object.entries(data).map(([k,v])=>[k,local(v)])):data
let release
const receive=async()=>{
  const token=location.hash.match(/^#preview=([0-9a-f-]{36})$/)?.[1]
  if(!token||!('BroadcastChannel' in window)||parent!==window)return null
  return new Promise(resolve=>{
    const channel=new BroadcastChannel('studies-view-'+token)
    const timeout=setTimeout(()=>finish(null),4000)
    function finish(value){
      clearTimeout(timeout)
      channel.close()
      history.replaceState(null,'',location.pathname+location.search)
      resolve(value)
    }
    channel.onmessage=e=>{
      if(e.data?.id===slug&&e.data.draft)finish(e.data.draft)
    }
    channel.postMessage(slug)
  })
}
const handoff=receive()
const [{mount},data]=await Promise.all([import(base+'index.mjs'),fetch(base+'example.json').then(r=>r.json()),style])
function render(p=data){
  release?.();root.replaceChildren()
  const cfg=local(p)
  let frame=-1
  const mark=i=>{
    if(frame===i)return
    frame=i
    if(parent!==window)parent.postMessage({type:'observed-state',slug,index:i},location.origin)
  }
  if(['gallery-index','studio-tour','event-program','collection-guide','solar-journal'].includes(slug))cfg.onChange=mark
  release=mount(root,cfg)
  if(slug==='gallery-index')mark(cfg.start||0)
  if(slug==='photo-essay'){
    const panel=root.querySelector('.photo-essay')
    const tick=()=>{
      const t=panel.scrollTop/Math.max(1,panel.scrollHeight-panel.clientHeight)
      mark(t<.28?0:t<.54?1:t<.81?2:3)
    }
    tick();panel.addEventListener('scroll',tick,{passive:true})
  }
  window.ready=true
}
window.review={render,original:data,cleanup:()=>{release?.();release=null;root.replaceChildren()}}
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='update')render(e.data.options)})
addEventListener('pagehide',e=>{if(!e.persisted)window.review.cleanup()})
render((await handoff)||data)
if(parent!==window)parent.postMessage({type:"study-ready",slug},location.origin)
