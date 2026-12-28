export function mount(root, options = {}) {
  const {passages: works = []} = options
  const doc = root.ownerDocument
  const reduced = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)')
  const el = (parent, name, text) => {
    const node = doc.createElement(name)
    if (text != null) node.textContent = text
    parent.append(node)
    return node
  }
  const stage = el(root,'section')
  stage.className = 'linked-passage'
  stage.setAttribute('aria-label',options.label || 'Reading')
  for (const name of ['background','ink','font','accent','captionFont','size']) {
    if (options[name] != null) stage.style.setProperty('--lp-'+name,options[name])
  }
  const body = el(stage,'div')
  const paragraph = el(body,'p')
  const figure = el(body,'figure')
  const frame = el(figure,'div')
  const details = el(figure,'figcaption')
  details.setAttribute('aria-live','polite')
  details.setAttribute('aria-atomic','true')
  const title = el(details,'strong'), line = el(details,'span')
  let selected = -1
  const links=[], images=[]
  function select(index, quiet=false){
    if (!works.length || selected===index) return
    const n = (index+works.length)%works.length
    const work=works[n]
    if(!work)return
    selected=n
    links.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===n)))
    images.forEach((img,i)=>{
      img.getAnimations().forEach(a=>a.cancel())
      img.hidden=i!==n
    })
    title.textContent=work.title
    line.textContent=[work.artist,work.year].filter(Boolean).join(', ')
    if(!quiet&&!reduced.matches&&options.duration!==0){
      images[n].animate([{opacity:0},{opacity:1}],{duration:Math.max(0,options.duration??260),easing:'ease-out'})
    }
    if(!quiet)options.onChange?.(n,work)
  }
  works.forEach((work,i)=>{
    const image=el(frame,'img')
    image.alt=work.alt||work.title
    image.hidden=true
    image.src=work.src
    images.push(image)
    paragraph.append(doc.createTextNode(work.before||''))
    const link=el(paragraph,'span',work.phrase)
    link.setAttribute('role','button')
    link.tabIndex=0
    link.onclick=()=>select(i)
    link.onkeydown=e=>{
      let j=i
      if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%works.length
      else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i+works.length-1)%works.length
      else if(e.key!=='Enter'&&e.key!==' ')return
      e.preventDefault();e.stopPropagation()
      links[j].focus({preventScroll:true});select(j)
    }
    links.push(link)
  })
  paragraph.append(doc.createTextNode(options.after||''))
  select(Math.max(0,Math.min(works.length-1,Math.round(options.initial||0))),true)
  return ()=>{
    for(const a of stage.getAnimations({subtree:true}))a.cancel()
    stage.remove()
  }
}
