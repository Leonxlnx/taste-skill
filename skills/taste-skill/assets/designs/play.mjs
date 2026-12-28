import {attach} from './runtime.mjs'
let catalog = null
const renderedImages = new WeakMap()
export async function list(force=false) {
  if (force || !catalog) {
    const data=await window.fetch(new URL('./catalog.json',import.meta.url),{mode:'same-origin',credentials:'omit',cache:'no-store'}).then(r=>r.json())
    data.byId=new Map(data.items.map(m=>[m.id,m]))
    catalog=data
  }
  return catalog
}
export function localMedia(raw) { return catalog?.media?.[raw] || raw }
const mod=m=>import('./'+m.url+'?v='+encodeURIComponent(m.rev))
export async function load(row){
  const data=await list()
  const main=typeof row==='string'?data.byId.get(row):row
  if(!main) throw Error('This design cannot be found')
  const [entry,...deps]=await Promise.all([main,...(main.parts||[]).map(k=>data.byId.get(k))].map(mod))
  return {entry,parts:Object.fromEntries(deps.map(d=>[d.meta.id,d]))}
}
const pairs={
  "camellia-sails": [
    "@art/3",
    "@art/8"
  ],
  "foliage-register": [
    "@garden/3",
    "@garden/8"
  ],
  "jacquard-exchange": [
    "@city/1",
    "@city/4"
  ],
  "lacquer-bridge": [
    "@wild/2",
    "@wild/5"
  ],
  "negative-carrier": [
    "@people/3",
    "@people/1"
  ],
  "risograph-drift": [
    "@coast/1",
    "@coast/4"
  ],
  "rubin-interval": [
    "@alpine/5",
    "@alpine/8"
  ],
  "signpainters-pull": [
    "@art/1",
    "@art/2"
  ],
  "sprout-spectrum": [
    "@garden/2",
    "@garden/1"
  ],
  "twist-gusset": [
    "@studio/4",
    "@studio/7"
  ],
  "brass-rebate": [
    "@city/5",
    "@city/0"
  ],
  "canopy-occlusion": [
    "@garden/2",
    "@garden/5"
  ],
  "correspondence-fold": [
    "@people/1",
    "@people/8"
  ],
  "deckle-break": [
    "@art/5",
    "@art/0"
  ],
  "linen-takeup": [
    "@coast/0",
    "@coast/1"
  ],
  "loose-proof": [
    "@people/9",
    "@people/2"
  ],
  "pleated-crossing": [
    "@city/3",
    "@city/8"
  ],
  "sprocket-advance": [
    "@studio/8",
    "@studio/1"
  ],
  "sunbreak-louvres": [
    "@alpine/1",
    "@alpine/9"
  ],
  "vellum-dogear": [
    "@art/3",
    "@art/9"
  ]
}
export function pairFor(m){return [...pairs[m.id]]}
export function appendPair(host,m,opts={}){
  const {defaults:p}=m
  const pair=opts.pair||pairFor(m)
  const labels=opts.words||['','']
  const doc=host.ownerDocument
  for(const [i,name] of ['from','to'].entries()){
    const layer=doc.createElement('div')
    layer.slot=name
    const path=localMedia(pair[i])
    const hasPhoto=path&&!path.startsWith('@')
    const ink=i?'#fcfff8':'#f7f5eb'
    const bg=i?'#213c37':'#1c3690'
    layer.style.cssText='isolation:isolate;position:relative;overflow:hidden;container-type:size;display:grid;place-items:center;line-height:1;'
    layer.style.color=ink
    layer.style.backgroundColor=bg
    if(hasPhoto){
      const img=doc.createElement('img')
      img.alt=''
      img.src=path
      img.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1'
      layer.append(img)
    }else{
      const paper=doc.createElementNS('http://www.w3.org/2000/svg','svg')
      paper.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:-1'
      paper.setAttribute('viewBox','0 0 1200 800')
      paper.setAttribute('preserveAspectRatio','xMidYMid slice')
      for(let j=0;j<90;j++){
        const arc=doc.createElementNS('http://www.w3.org/2000/svg','path')
        const d=i?'M'+(-600+j*29)+' -40 q 630 300 150 460 T '+(1100+j*8)+' 940':'M-20 '+(700-j*12)+' C 308 '+(100-j*14)+' 765 '+(1120-j*9)+' 1230 '+(345-j*4)
        arc.setAttribute('d',d)
        arc.setAttribute('fill','none')
        arc.setAttribute('stroke',i?'#86ac88':'#8ba4fa')
        arc.setAttribute('stroke-width',1+Math.cos(j/5)*.8)
        paper.append(arc)
      }
      layer.append(paper)
    }
    const label=doc.createElement('div')
    label.style.cssText='font:400 min(25cqw,42cqh)/.93 "Instrument Serif",Georgia,serif;letter-spacing:-.055em;max-inline-size:96%;overflow-wrap:anywhere;'
    label.textContent=labels[i]
    if(labels[i]?.length>6)label.style.fontSize='min('+Math.max(3,152/labels[i].length)+'cqw,39cqh)'
    layer.append(label)
    host.append(layer)
  }
}
export async function show(host,id,props={},options={}){
  const {entry,parts}=await load(id)
  if (entry.meta.kind==='transition'&&!host.children.length) appendPair(host,entry.meta,options)
  return attachVisible(host,entry,props,{resolveImage:localMedia,parts,...options})
}
export function attachVisible(host,entry,props,options){
  const records = new Set()
  renderedImages.set(host, records)
  return attach(host,entry,props,{...options,inspectImage(img) {
    // Includes detached texture sources used by canvas and offscreen drawings.
    records.add(img)
    options.inspectImage?.(img)
  }})
}
export function roots(node){
  const result=node.shadowRoot?[node,node.shadowRoot]:[node]
  for(let i=0;i<result.length;i++)for(const child of result[i].querySelectorAll('*'))if(child.shadowRoot)result.push(child.shadowRoot)
  return result
}
export const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
export async function ready(node){
  await frame()
  const all=roots(node)
  const records=renderedImages.get(node)
  const find=()=>[...new Set([...(records||[]), ...all.flatMap(root=>Array.from(root.querySelectorAll('img')))])].filter(img=>img.getAttribute('src'))
  let images=find()
  for(let n=0;n<3;n++){
    await Promise.all([document.fonts.ready,...images.map(e=>e.decode().catch(()=>{}))])
    await frame()
    await frame()
    const next=find()
    if(next.length===images.length)break
    images=next
  }
  return images.filter(e=>!e.naturalWidth&&e.getAttribute('src')).map(e=>e.getAttribute('src')).filter(x=>!x.startsWith('blob:'))
}
