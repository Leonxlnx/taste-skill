import { mount as instrument } from '../interface-miniatures/index.mjs'

export function mount(root, options) {
  function block(parent, tag, content) {
    const node=root.ownerDocument.createElement(tag)
    if(content!=null)node.textContent=content
    parent.append(node)
    return node
  }
  const cap=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const stage=block(root,'section')
  stage.className='mix-overview'
  stage.style.fontFamily=options.font+', sans-serif'
  const variable=(key,value)=>stage.style.setProperty('--mix-'+key,value)
  for(const key of ['paper','surface','rim','ink','muted'])variable(key,options[key])
  const pad=cap(options.inset,0,24),r=cap(options.radius,0,34)
  variable('gap',cap(options.gap,0,42)+'px')
  variable('inset',pad+'px')
  variable('outer',(r+pad*.76)+'px')
  const wrap=block(stage,'div')
  const header=block(wrap,'header')
  block(header,'h2',options.heading)
  block(header,'p',options.intro)
  const grid=block(wrap,'div')
  grid.className='mix-set'
  grid.classList.toggle('mix-five',options.features.length===5)
  grid.style.setProperty('--mix-count',Math.min(3,Math.max(1,options.features.length)))
  const selected=cap(Math.round(options.featured),0,options.features.length-1)
  const cleanups=options.features.map((feature,index)=>{
    const tall=selected===index&&options.features.length===5
    const outer=block(grid,'div')
    if(tall)outer.className='mix-main'
    const tile=block(outer,'div')
    tile.className='mix-host'
    const miniature={
      ...options.drawings,
      label:feature.title, background:options.surface, panel:options.surface, font:options.font+', sans-serif',
      ink:options.ink, muted:options.muted, radius:r, gap:0, columns:1,
      interactive:true,captions:true,items:[feature],
      onChange:(item,unused,active)=>options.onChange?.(item,index,active)
    }
    return instrument(tile,miniature)
  })
  return ()=>{for(const cleanup of cleanups)cleanup();stage.remove()}
}
