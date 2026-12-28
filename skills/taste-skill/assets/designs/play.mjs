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
  "lightwell-dive": [
    "@coast/4",
    "@coast/0"
  ],
  "mirror-horizon": [
    "@coast/7",
    "@coast/9"
  ],
  "monolith-pair": [
    "@fashion/1",
    "@fashion/4"
  ],
  "noon-corner": [
    "@city/2",
    "@city/8"
  ],
  "northlight-lapse": [
    "@fashion/4",
    "@fashion/8"
  ],
  "onyx-inlay": [
    "@city/8",
    "@city/6"
  ],
  "opal-transom": [
    "@coast/6",
    "@coast/3"
  ],
  "petal-block": [
    "@city/2",
    "@city/0"
  ],
  "solar-scrim": [
    "@city/0",
    "@city/8"
  ],
  "villa-plan": [
    "@city/7",
    "@city/5"
  ],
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
    "@fashion/7",
    "@fashion/4"
  ],
  "negative-carrier": [
    "@people/3",
    "@people/1"
  ],
  "risograph-drift": [
    "@motion/2",
    "@motion/5"
  ],
  "rubin-interval": [
    "@fashion/1",
    "@fashion/2"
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
    "@motion/0",
    "@motion/9"
  ],
  "gallery-elbow": [
    "@garden/7",
    "@garden/8"
  ],
  "index-lift": [
    "@garden/4",
    "@garden/9"
  ],
  "meridian-lock": [
    "@coast/8",
    "@coast/3"
  ],
  "mutual-orbit": [
    "@fashion/1",
    "@fashion/6"
  ],
  "quadrant-reflow": [
    "@city/0",
    "@city/1"
  ],
  "reading-measure": [
    "@art/5",
    "@art/7"
  ],
  "rising-link": [
    "@alpine/2",
    "@alpine/0"
  ],
  "saddle-crossing": [
    "@garden/7",
    "@garden/2"
  ],
  "shelf-capture": [
    "@fashion/0",
    "@fashion/8"
  ],
  "volley-line": [
    "@motion/9",
    "@motion/3"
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
    "@fashion/8",
    "@fashion/0"
  ],
  "pleated-crossing": [
    "@city/3",
    "@city/8"
  ],
  "sprocket-advance": [
    "@fashion/5",
    "@fashion/1"
  ],
  "sunbreak-louvres": [
    "@alpine/1",
    "@alpine/9"
  ],
  "vellum-dogear": [
    "@art/3",
    "@art/9"
  ],
  "anamorphic-chase": [
    "@alpine/7",
    "@alpine/6"
  ],
  "bellows-push": [
    "@alpine/7",
    "@alpine/4"
  ],
  "fresnel-zones": [
    "@art/0",
    "@art/9"
  ],
  "intensifier-tubes": [
    "@garden/8",
    "@garden/3"
  ],
  "iodine-tide": [
    "@alpine/2",
    "@alpine/8"
  ],
  "lantern-crossing": [
    "@fashion/8",
    "@fashion/3"
  ],
  "latent-silver": [
    "@people/2",
    "@people/8"
  ],
  "line-hold": [
    "@garden/7",
    "@garden/5"
  ],
  "prism-throw": [
    "@city/9",
    "@city/3"
  ],
  "split-diopter": [
    "@garden/9",
    "@garden/5"
  ],
  "atlas-molt": [
    "@people/4",
    "@people/7"
  ],
  "barley-weather": [
    "@people/3",
    "@people/2"
  ],
  "basalt-rift": [
    "@art/5",
    "@art/0"
  ],
  "carp-in-counterflow": [
    "@fashion/5",
    "@fashion/1"
  ],
  "curl-of-foam": [
    "@motion/2",
    "@motion/0"
  ],
  "hoarfrost-lattice": [
    "@art/4",
    "@art/6"
  ],
  "nautilus-cut": [
    "@city/1",
    "@city/7"
  ],
  "paddy-descent": [
    "@art/8",
    "@art/7"
  ],
  "swift-migration": [
    "@motion/1",
    "@motion/7"
  ],
  "wild-pea-seam": [
    "@city/2",
    "@city/7"
  ],
  "ascender-bank": [
    "@city/4",
    "@city/2"
  ],
  "asterisk-clutch": [
    "@garden/2",
    "@garden/4"
  ],
  "capital-keystone": [
    "@art/3",
    "@art/8"
  ],
  "double-storey": [
    "@motion/5",
    "@motion/1"
  ],
  "galley-strike": [
    "@alpine/3",
    "@alpine/9"
  ],
  "octothorpe-weave": [
    "@city/9",
    "@city/2"
  ],
  "parenthetical-pivot": [
    "@coast/9",
    "@coast/4"
  ],
  "racing-solidus": [
    "@motion/0",
    "@motion/6"
  ],
  "type-compressor": [
    "@garden/9",
    "@garden/2"
  ],
  "wound-caption": [
    "@motion/3",
    "@motion/7"
  ],
  "cobalt-cornet": [
    "@alpine/6",
    "@alpine/9"
  ],
  "comedy-tragedy": [
    "@motion/7",
    "@motion/6"
  ],
  "crocus-parcel": [
    "@art/0",
    "@art/3"
  ],
  "ebony-riff": [
    "@alpine/6",
    "@alpine/3"
  ],
  "night-mail-express": [
    "@alpine/0",
    "@alpine/1"
  ],
  "oyster-moon": [
    "@people/4",
    "@people/8"
  ],
  "pegasus-matinee": [
    "@city/6",
    "@city/1"
  ],
  "plaster-model": [
    "@coast/7",
    "@coast/4"
  ],
  "printers-fist": [
    "@garden/8",
    "@garden/5"
  ],
  "sabre-meet": [
    "@coast/7",
    "@coast/5"
  ],
  "copper-equinox": [
    "@art/2",
    "@art/1"
  ],
  "ferrous-field": [
    "@fashion/5",
    "@fashion/6"
  ],
  "knotted-skein": [
    "@garden/9",
    "@garden/6"
  ],
  "reeded-countermarch": [
    "@fashion/9",
    "@fashion/4"
  ],
  "silk-whorl": [
    "@city/9",
    "@city/7"
  ],
  "soft-bounce": [
    "@atelier/1",
    "@atelier/4"
  ],
  "streak-camera": [
    "@motion/2",
    "@motion/5"
  ],
  "tessera-tilt": [
    "@alpine/6",
    "@alpine/3"
  ],
  "upper-partials": [
    "@coast/8",
    "@coast/1"
  ],
  "venturi-throat": [
    "@motion/8",
    "@motion/0"
  ],
  "chainring-dive": [
    "@motion/7",
    "@motion/0"
  ],
  "crosscourt-change": [
    "@motion/4",
    "@motion/6"
  ],
  "fall-line-gates": [
    "@alpine/5",
    "@alpine/9"
  ],
  "finish-tape": [
    "@motion/2",
    "@motion/1"
  ],
  "full-court-spin": [
    "@motion/3",
    "@motion/6"
  ],
  "outside-stagger": [
    "@motion/8",
    "@motion/2"
  ],
  "split-keel": [
    "@coast/0",
    "@coast/4"
  ],
  "switch-stance": [
    "@motion/5",
    "@motion/9"
  ],
  "walkoff-diamond": [
    "@motion/3",
    "@motion/8"
  ],
  "wall-kick": [
    "@coast/4",
    "@coast/2"
  ],
  "bronze-pivot": [
    "@alpine/1",
    "@alpine/7"
  ],
  "capsule-address": [
    "@motion/9",
    "@motion/3"
  ],
  "counterweight-rise": [
    "@motion/2",
    "@motion/5"
  ],
  "gantry-flyunder": [
    "@fashion/6",
    "@fashion/9"
  ],
  "peristyle-track": [
    "@fashion/2",
    "@fashion/4"
  ],
  "rotunda-descent": [
    "@city/2",
    "@city/1"
  ],
  "suspended-salon": [
    "@fashion/5",
    "@fashion/9"
  ],
  "travertine-arcade": [
    "@alpine/8",
    "@alpine/9"
  ],
  "velodrome-bank": [
    "@motion/7",
    "@motion/3"
  ],
  "winged-concourse": [
    "@motion/0",
    "@motion/3"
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
  const records=renderedImages.get(node)
  const svgImages=new Set()
  const find=()=>{
    const all=roots(node)
    const images=new Set(records||[])
    for(const root of all){
      for(const img of root.querySelectorAll('img'))if(img.getAttribute('src'))images.add(img)
      // An SVG <image> can still be empty after the HTML photos have painted.
      // Let the browser decode the original resource, including masked fragments.
      for(const img of root.querySelectorAll('image[href]'))if(img.getAttribute('href'))svgImages.add(img)
    }
    return [...Array.from(images).filter(e=>e.getAttribute('src')),...svgImages]
  }
  let images=find()
  for(let n=0;n<3;n++){
    await Promise.all([document.fonts.ready,...images.map(e=>e.decode?.().catch(()=>{}))])
    await frame()
    await frame()
    const next=find()
    if(next.length===images.length)break
    images=next
  }
  return images.filter(e=>!e.naturalWidth&&e.getAttribute('src')).map(e=>e.getAttribute('src')).filter(x=>!x.startsWith('blob:'))
}
