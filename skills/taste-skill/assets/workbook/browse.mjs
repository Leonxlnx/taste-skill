// Browser entry for the offline viewer. Grid and timeline modules are
// bundled by library.mjs as first-party code. Examples are plain JSON.
{
  const {records,faces,motion,roles}=JSON.parse(document.getElementById('datasets').textContent)
  const el=id=>document.getElementById(id)
  const text=(tag,container,value,cls)=>{
    const node=document.createElement(tag)
    if(cls)node.className=cls
    if(value!=null)node.textContent=value
    container.append(node)
    return node
  }
  const action=(parent,name,run)=>{
    const b=text('button',parent,name)
    b.type='button'
    b.addEventListener('click',run)
    return b
  }
  const input=(parent,name,kind,value,change)=>{
    const node=text('input',parent)
    node.type=kind
    node.setAttribute('aria-label',name)
    node.value=value
    node.oninput=()=>change(node.value)
    return node
  }
  const titleOf=s=>s[0].toUpperCase()+s.slice(1).replaceAll('-',' ')
  const heading=document.querySelector('h2'),nav=[...document.querySelectorAll('nav button')]
  const view=el('view'),count=el('matches'),list=el('list'),query=el('query'),group=el('group')
  const compactScreen=matchMedia('(max-width:850px)')
  const turnedDown=matchMedia('(prefers-reduced-motion: reduce)')
  let cleanup=()=>{},narrow=false,area='layouts',pool=[],cursor=0
  let specimen='',reading=''
  const names={
    layouts:'Layout', motion:'Motion', type:'Type',
    hero:'Hero',feature:'Feature',help:'FAQ',end:'Footer',people:'People',visit:'Plan a visit',
    response:'Actions',compare:'Compare',state:'States',disclose:'Disclosures',marks:'Marks',group:'Collections',scene:'Scenes',data:'Data'
  }
  const groupName=s=>(area==='layouts'&&roles[s]?.[0])||names[s]||titleOf(s)
  function scheme(node,row,isSmall=false,isMobile=false){
    const value=isMobile?row.phone:row.wide
    const base=text('div',node,null,'scheme'+(isSmall?' tiny':'')+(isMobile?' mobile':'')+(row.back?' cover anchor-'+row.anchor:''))
    base.style.gridTemplateColumns='repeat('+value.split('/')[0].length+',minmax(0,1fr))'
    base.style.gridTemplateAreas=value.split('/').map(s=>'"'+[...s].join(' ')+'"').join(' ')
    if(isSmall)base.setAttribute('aria-hidden','true')
    for(let k of order(row)){
      const tile=text('div',base,isSmall?'':slots[k],'tile slot-'+k)
      if(k!==row.back)tile.style.gridArea=k
    }
    return base
  }
  function preview(node,r){
    if(area==='layouts')return scheme(node,r,true)
    if(area==='live'){
      const preview=text('img',node)
      preview.alt=''
      preview.src=r.photo
      return
    }
    if(area==='motion'){
      const chart=text('div',node,'','chart')
      const {tracks,total}=compileMotion(r)
      for(const row of tracks){
        const bar=text('i',chart)
        bar.style.marginInlineStart=100*row.delay/total+'%'
        bar.style.width=100*row.duration/total+'%'
      }
      return
    }
    node.style.fontFamily='"'+faces[r.title[0]]+'", sans-serif'
    node.style.fontWeight=r.title[1]
    node.style.fontStretch=r.title[2]+'%'
    node.textContent='Aa'
  }

  function download(name,body){
    const ref=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
    const link=text('a',el('export'))
    link.href=ref
    link.download=name
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(ref),2000)
  }
  // A local comparison keeps the visitor's material fixed as they change
  // layouts. Nothing enters a record, a URL fragment or an exported file.
  const trial={title:'',photo:'',pending:0,horizontal:50,vertical:50,loading:false,error:'',redraw:null}
  function showLayout(r){
    const board=text('div',view,null,'board'),strip=text('div',view,null,'strip')
    const edits=text('div',view,null,'strip material')
    const status=text('small',view,null,'fit')
    status.setAttribute('role','status')
    let ink,picture,mount,axis='horizontal'
    // Use the responsive title size as the target, then shrink only when
    // the actual words need it. Never call a crop a successful type fit.
    function titleFit(){
      const label=ink.firstElementChild
      if(!label||!ink.clientWidth||!ink.clientHeight)return ''
      label.style.fontSize=''
      const fits=()=>label.offsetHeight<=ink.clientHeight&&label.scrollWidth<=ink.clientWidth
      if(fits())return ''
      let min=11,max=Math.floor(parseFloat(getComputedStyle(label).fontSize))
      while(max>min+1){
        const px=Math.floor((min+max)/2)
        label.style.fontSize=px+'px'
        if(fits())min=px
        else max=px
      }
      label.style.fontSize=Math.max(min,12)+'px'
      return fits()?'The preview reduced the title to fit.':'The title needs more room here.'
    }
    let fit=''
    function measure(layout=true){
      if(!board.isConnected || !board.clientWidth)return
      const info=[]
      if(trial.error)info.push(trial.error)
      if(trial.loading)info.push("Loading image…")
      if(trial.title){
        if(!ink)info.push('This layout has no title slot.')
        else {
          if(layout)fit=titleFit()
          if(fit)info.push(fit)
        }
      }
      if(trial.photo){
        if(!picture)info.push('This layout has no main image slot.')
        else if(picture.naturalWidth && mount.clientHeight && mount.clientWidth){
          const ratio=picture.naturalWidth/picture.naturalHeight
          const box=mount.clientWidth/mount.clientHeight
          const horizontal=ratio>box
          const percent=Math.max(1,Math.round(100*Math.min(box/ratio,ratio/box)))
          axis=horizontal?'horizontal':'vertical'
          crop.hidden=percent===100
          shift.value=trial[axis]
          const direction=horizontal?'Left to right':'Top to bottom'
          position.textContent=direction
          shift.setAttribute('aria-label','Image position, '+direction.toLowerCase())
          shift.setAttribute('aria-valuetext',shift.value+'% from the '+(horizontal?'left':'top'))
          picture.style.objectPosition=horizontal?trial.horizontal+'% 50%':'50% '+trial.vertical+'%'
          info.push(percent+'% of the image fits before overlays.')
        }
      }
      const note=info.join(' ')
      if(status.textContent!==note)status.textContent=note
    }
    function writeTitle(){
      if(ink){
        if(trial.title){
          ink.classList.add('sample-title')
          const line=ink.firstElementChild || document.createElement('span')
          line.textContent=trial.title
          if(!line.parentNode)ink.replaceChildren(line)
        }else{
          ink.classList.remove('sample-title')
          ink.textContent=slots[ink.classList.contains('slot-i')?'i':'h']
        }
      }
      clear.disabled=!trial.title&&!trial.photo&&!trial.loading&&!trial.error
      measure()
    }
    function draw(){
      load.textContent=trial.photo?'Replace image':'Try an image'
      board.replaceChildren()
      const cells=scheme(board,r,false,narrow)
      ink=cells.querySelector('.slot-i,.slot-h')
      mount=cells.querySelector('.slot-m')||cells.querySelector('.slot-d')
      picture=null
      crop.hidden=true
      if(mount && trial.photo){
        mount.replaceChildren()
        mount.classList.add('sample-photo')
        picture=text('img',mount)
        picture.alt='Selected image, cropped to this layout'
        picture.onload=measure
        picture.src=trial.photo
      }
      desk.setAttribute('aria-pressed',String(!narrow))
      mobile.setAttribute('aria-pressed',String(narrow))
      writeTitle()
    }
    const desk=action(strip,'Wide',()=>{narrow=false;draw()})
    const mobile=action(strip,'Phone',()=>{narrow=true;draw()})
    text('span',strip,r.media.join(' / '))
    const title=input(edits,'Try your title','text',trial.title,value=>{trial.title=value;writeTitle()})
    title.id='test-title'
    title.placeholder='Try your title'
    title.maxLength=200
    title.autocomplete='off'
    const file=text('input',edits)
    file.id='test-photo'
    file.type='file'
    file.accept='image/jpeg,image/png,image/webp'
    file.hidden=true
    const load=action(edits,trial.photo?'Replace image':'Try an image',()=>file.click())
    const clear=action(edits,'Clear',()=>{
      trial.pending++
      trial.loading=false
      trial.error=''
      title.value=trial.title=file.value=''
      if(trial.photo)URL.revokeObjectURL(trial.photo)
      trial.photo=''
      trial.horizontal=trial.vertical=50
      draw()
      title.focus()
    })
    clear.id='test-clear'
    const crop=text('label',edits,null,'crop')
    const position=text('span',crop,'Position')
    const shift=input(crop,'Image position','range',trial.horizontal,v=>{trial[axis]=Number(v);measure(false)})
    shift.min='0'
    shift.max='100'
    const observer=new ResizeObserver(measure)
    observer.observe(board)
    trial.redraw=draw
    document.fonts.ready.then(()=>{if(board.isConnected)measure()})
    cleanup=()=>{observer.disconnect();trial.redraw=null}
    file.onchange=async()=>{
      const f=file.files[0]
      if(!f)return
      const ticket=++trial.pending
      file.value=''
      trial.error=''
      const error=()=>{
        if(ticket!==trial.pending)return
        trial.loading=false
        trial.error='Choose a readable PNG, JPEG or WebP up to 20 MB.'
        trial.redraw?.()
      }
      if(!file.accept.split(',').includes(f.type)||f.size>20_000_000||!f.size)return error()
      trial.loading=true
      clear.disabled=false
      measure(false)
      const url=URL.createObjectURL(f)
      const img=new Image()
      img.src=url
      try{await img.decode()}catch{URL.revokeObjectURL(url);return error()}
      if(ticket!==trial.pending){URL.revokeObjectURL(url);return}
      if(trial.photo)URL.revokeObjectURL(trial.photo)
      trial.loading=false
      trial.photo=url
      trial.horizontal=trial.vertical=50
      trial.redraw?.()
    }
    draw()
    action(el('export'),'Save HTML',()=>download(r.id+'.html',template(r)))
    action(el('export'),'Save CSS',()=>download(r.id+'.css',layoutCSS([r])))
  }
  function showMotion(r){
    const board=text('div',view,null,'board'),lanes=text('div',board,null,'axis')
    const nodes={}
    for(const key of Object.keys(r.actors)){
      const line=text('div',lanes,null,'bar')
      text('span',line,key)
      const block=text('div',text('div',line,null,'track'),null,'move')
      const ns='http://www.w3.org/2000/svg'
      const icon=document.createElementNS(ns,'svg')
      icon.setAttribute('viewBox','0 0 64 32')
      icon.setAttribute('aria-hidden','true')
      const path=document.createElementNS(ns,'path')
      path.setAttribute('pathLength','1')
      path.setAttribute('d','M7 23 Q19 2 32 16 T57 9')
      icon.append(path)
      block.append(icon)
      const stroke=r.cues.find(c=>c[0]===key).slice(4).some(s=>s.split(' ').some(k=>k.startsWith('d')))
      nodes[key]=stroke?path:block
    }
    const strip=text('div',view,null,'strip')
    const player=timeline(r,nodes)
    const {total}=compileMotion(r)
    let id=0,progress=0
    const stop=()=>cancelAnimationFrame(id)
    const sweep=t=>{
      progress=Math.min(1,Math.max(0,t))
      player.seek(progress)
      slider.value=Math.round(progress*total)
    }
    const run=forward=>{
      stop()
      if(turnedDown.matches||!player.ready)return sweep(+forward)
      if(progress===(forward?1:0))sweep(+!forward)
      const start=performance.now(),from=progress
      const next=now=>{
        sweep(from+(forward?1:-1)*Math.max(0,now-start)/total)
        if(progress!==(forward?1:0))id=requestAnimationFrame(next)
      }
      id=requestAnimationFrame(next)
    }
    action(strip,'Play',()=>run(true)).className='solid'
    action(strip,'Reverse',()=>run(false))
    const slider=input(strip,'Motion time in milliseconds','range',0,v=>{stop();sweep(v/total)})
    slider.max=total
    text('span',strip,r.event+' · '+total+' ms')
    text('small',view,'Each strip isolates one moving part. Use the actual subject in your build.')
    cleanup=()=>{stop();player.destroy()}
    if(!turnedDown.matches)sweep(.52)
  }

  function showType(r){
    const board=text('div',view,null,'board typeboard')
    const strip=text('div',view,null,'strip')
    const [top,w,stretch,line,spacing,max]=r.title
    const [font,weight,size,leading,ch]=r.text
    const one=text('p',board,specimen||r.job)
    const two=text('p',board,reading||r.move)
    Object.assign(one.style,{fontFamily:faces[top],fontWeight:w,fontStretch:stretch+'%',lineHeight:line,
      fontSize:'clamp(28px,9cqi,'+max+'px)',letterSpacing:spacing+'em'})
    Object.assign(two.style,{fontFamily:faces[font],fontWeight:weight,fontSize:size+'px',lineHeight:leading,maxWidth:ch+'ch'})
    input(strip,'Try a heading','text',specimen,v=>{specimen=v;one.textContent=v||r.job}).placeholder='Try a heading'
    input(strip,'Try a sentence','text',reading,v=>{reading=v;two.textContent=v||r.move}).placeholder='Try a sentence'
    el('comment').textContent=faces[top]+' '+w+' / '+faces[font]+' '+weight
    return {'Title':max+'px maximum at '+line+' leading','Reading':size+'px at '+leading+' leading. Up to '+ch+' characters across.',
      'Section':r.sub[1]+'px at weight '+r.sub[0], 'Control':r.control[1]+'px at weight '+r.control[0]}
  }

  function showLive(r) {
    const frame=text('iframe',view,null,'example')
    frame.title=r.job
    frame.setAttribute('sandbox','allow-scripts allow-downloads')
    frame.referrerPolicy='no-referrer'
    frame.srcdoc=r.html
    const strip=text('div',view,null,'strip')
    action(strip,'Restart',()=>{frame.srcdoc=r.html})
    const link=text('a',strip,'Open full size')
    link.href='./examples/'+r.id+'.html'
    link.target='_blank'
    link.rel='noopener noreferrer'
    el('comment').textContent='Use the behavior with your own content. Export the example and its source files with the command below.'
    return {}
  }

  function show(i,explicit=false){
    cleanup()
    cleanup=()=>{}
    for(const id of ['view','notes','export'])el(id).replaceChildren()
    const old=list.querySelector('[aria-current=true]')
    if(old)old.removeAttribute('aria-current')
    cursor=Math.max(0,Math.min(pool.length-1,i))
    el('empty').hidden=pool.length>0
    el('detail').hidden=!pool.length
    if(!pool.length){count.textContent='No matches';return}
    const row=pool[cursor]
    el('back').disabled=cursor===0
    el('next').disabled=cursor===pool.length-1
    el('position').textContent=(cursor+1)+' / '+pool.length
    heading.textContent=row.job
    el('comment').textContent=row.detail||''
    const out=el('export')
    text('code',text('span',out),(area==='live'?'--component ':area==='motion'?'--track ':'--inspect ')+row.id)
    let data=row.actors??row.slots
    if(area==='layouts')showLayout(row)
    if(area==='motion'){
      showMotion(row)
      action(out,'Save JS',()=>download(row.id+'.mjs',trackSource(row,motion.runtime,motion.adapter)))
    }
    if(area==='type')data=showType(row)
    if(area==='live')data=showLive(row)
    const dl=text('dl',el('notes'))
    for(let [key,value] of Object.entries(data)){
      text('dt',dl,area==='layouts'?titleOf(slots[key]):titleOf(key))
      text('dd',dl,value)
    }
    if(area==='live')action(out,'Save HTML',()=>download(row.id+'.html',row.html))
    else action(out,'Save JSON',()=>download(row.id+'.json',JSON.stringify(row,null,2)))
    const button=list.children[cursor]
    button.setAttribute('aria-current','true')
    if(!compactScreen.matches)button.scrollIntoView({block:'nearest'})
    el('detail').scrollTop=0
    if(explicit){
      history.replaceState(null,'','#'+row.id)
      if(compactScreen.matches)document.body.classList.add('reading')
    }
  }

  function filter(target){
    const find=query.value.trim().toLowerCase().split(/\s+/)
    pool=records.filter(r=>{
      if(r.area!==area||(group.value&&r.category!==group.value))return false
      const chars=[r.id,r.name,...(area==='layouts'?roles[r.category]||[]:[]),...(motion.words[r.id]||[]),r.job,r.move,r.detail,...(r.fit||[]),...(r.media||[]),r.event,...Object.values(r.actors||r.slots||{}),
         ...(r.title?[faces[r.title[0]],faces[r.text[0]]]:[])].join(' ').toLowerCase()
      return find.every(v=>chars.includes(v))
    })
    count.textContent=pool.length+(pool.length===1?' example':' examples')
    list.replaceChildren()
    list.scrollTop=0
    const fragment=document.createDocumentFragment()
    for(const [i,r] of pool.entries()){
      const button=action(fragment,'',()=>{
        show(i,true)
        if(compactScreen.matches)heading.focus({preventScroll:true})
      })
      button.className='result'
      const thumb=text('span',button,null,'thumb '+area)
      thumb.setAttribute('aria-hidden','true')
      preview(thumb,r)
      text('span',button,r.name??(area==='type'?faces[r.title[0]]+' / '+faces[r.text[0]]:r.job))
      if(area==='type')button.title=r.job
    }
    list.append(fragment)
    show(target?pool.indexOf(target):0,!!target)
  }
  function openArea(key,target){
    area=key
    document.body.classList.remove('reading')
    for(const btn of nav)btn.setAttribute('aria-pressed',String(btn.value===area))
    group.replaceChildren()
    query.value=''
    const rows=records.filter(t=>t.area===area)
    el('range').textContent=rows.length+' '+({layouts:'layouts',motion:'timelines',type:'specimens',live:'interactions'})[area]
    group.add(new Option('All groups',''))
    for(const name of new Set(rows.map(r=>r.category)))group.add(new Option(groupName(name),name))
    if(target&&rows.some(r=>r.category!==target.category))group.value=target.category
    filter(target)
  }
  function leave(){
    document.body.classList.remove('reading')
    list.children[cursor]?.focus()
  }
  el('all').onclick=leave
  el('back').onclick=()=>show(cursor-1,true)
  el('next').onclick=()=>show(cursor+1,true)
  query.oninput=()=>filter()
  group.onchange=()=>filter()
  query.form.onsubmit=e=>{e.preventDefault();if(pool.length)show(0,true)}
  for(const btn of nav)btn.onclick=()=>openArea(btn.value)
  function start(){
    const target=records.find(t=>t.id===location.hash.slice(1))
    openArea(target?.area||'layouts',target)
  }
  addEventListener('hashchange',start)
  start()
}
