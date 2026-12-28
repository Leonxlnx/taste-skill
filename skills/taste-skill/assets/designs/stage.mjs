import {show,list,ready,roots,frame} from './play.mjs'
const tray=document.querySelector('#stage')
let handle=null
const catalog=await list()
let row
window.studio={
  catalog,
  stop(){handle?.stop()},
  destroy(){handle?.destroy();tray.replaceChildren()},
  seek(t){handle.seek(t)},
  play(){handle.play()},
  async render(id,options={},props={}){
    this.destroy()
    row=catalog.byId.get(id)
    handle=await show(tray,id,props,options)
    return await ready(tray)
  },
  async ready(){return await ready(tray)},
  measure(){
    const boxes=roots(tray)
    return {
      hosts:boxes.length-1,
      nodes:boxes.reduce((a,r)=>a+r.querySelectorAll('*').length,0),
      lost:boxes.flatMap(r=>Array.from(r.querySelectorAll('img[src]')).filter(n=>n.complete&&!n.naturalWidth).map(n=>n.src.slice(0,120))),
      blank:boxes.flatMap(r=>Array.from(r.querySelectorAll('button,input,textarea,select,[role=button],[role=slider]')).filter(n=>!n.getAttribute('title')&&!n.getAttribute('aria-label')&&!n.getAttribute('aria-labelledby')&&!n.labels?.length&&!n.textContent.trim()).map(n=>n.outerHTML.slice(0,110))),
      overflow:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight,
      slots:boxes.flatMap(r=>[...r.querySelectorAll('[data-taste-plane]')].map(n=>[n.dataset.tastePlane,n.inert,getComputedStyle(n).visibility]))
    }
  }
}
const params=new URLSearchParams(location.search)
if(params.get('id')){
  await window.studio.render(params.get('id'))
  if(params.has('t'))handle.seek(+params.get('t'))
  if(params.has('play'))handle.play()
}
