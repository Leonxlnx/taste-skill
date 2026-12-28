// The camera looks out from the center of a square room. Units are CSS pixels
// in the room coordinate system. Put the eye at perspective distance so its
// view remains continuous when rotating between two adjoining walls.
export function mount(root, options = {}) {
  const d=root.ownerDocument, w=d.defaultView
  const reduce=w.matchMedia('(prefers-reduced-motion: reduce)')
  const el=(parent,tag,cls,text)=>{
    const node=d.createElement(tag)
    node.className='exr-'+cls
    if(tag==='button')node.type='button'
    if(text!=null)node.textContent=text
    parent.append(node)
    return node
  }
  const main=el(root,'section','main')
  main.classList.add('exhibition-room')
  main.tabIndex=0
  main.setAttribute('aria-label',options.title||'Exhibition')
  for(const name of ['floor','plaster','ink','font','frame','paper','bench']){
    if(options[name])main.style.setProperty('--er-'+name,options[name])
  }
  const port=el(main,'div','port')
  const camera=el(port,'div','axis')
  const box=(parent,cls,x,y,z,width,height,turn='')=>{
    const obj=el(parent,'div',cls)
    Object.assign(obj.style,{width:width+'px',height:height+'px',left:(x-width/2)+'px',top:(y-height/2)+'px',transform:'translateZ('+z+'px) '+turn})
    return obj
  }
  const R=920,ground=370,top=-610
  box(camera,'floor',0,ground,0,2*R+2,2*R+2,'rotateX(90deg)')
  box(camera,'ceiling',0,top,0,2*R+2,2*R+2,'rotateX(-90deg)')
  const rooms=options.walls?.slice(0,4)||[]
  const frames=[]
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
  const wrap=(i,n)=>((i%n)+n)%n
  function furniture(axis){
    const cuboid=(x,y,z,a,b,c)=>{
      for(const side of [-1,1]){
        box(axis,side>0?'wood':'wood-side',x,y,z+side*c/2,a,b)
        box(axis,'wood-side',x+side*a/2,y,z,c,b,'rotateY(90deg)')
      }
      box(axis,'wood-top',x,y-b/2,z,a,c,'rotateX(90deg)')
    }
    const base=323
    box(axis,'cast',12,ground-1,base,663,221,'rotateX(90deg)')
    cuboid(0,286,base,494,16,96)
    for(const x of [-224,224])cuboid(x,332,base,16,76,88)
  }
  for(let i=0;i<4;i++){
    const wall=rooms[i]
    const axis=el(camera,'div','axis')
    axis.style.transform='rotateY('+(-90*i)+'deg) translateZ('+(-R)+'px)'
    box(axis,'plaster',0,(ground+top)/2,0,2*R+2,ground-top+4)
    if(i===1||i===3){
      box(axis,'lights',0,-470,2,1750,201)
    }
    if(!wall)continue
    const panel=box(axis,'panel',0,17,46,1410,706)
    panel.style.backgroundColor=wall.color
    box(axis,'cast',0,ground-1,28,1506,114,'rotateX(90deg)')
    if(i%2===0&&options.benches!==false)furniture(axis)
    const positions=[0,-470,470]
    wall.works.slice(0,3).forEach((piece,j)=>{
      const x=positions[j],y=-8
      const index=frames.length
      const obj=el(axis,'button','picture')
      obj.setAttribute('aria-label',piece.title+', '+piece.artist)
      obj.tabIndex=-1
      const img=el(obj,'img','canvas')
      img.alt=piece.alt;img.draggable=false
      const info=el(axis,'div','label')
      el(info,'b','plate-title',piece.title)
      el(info,'span','plate-info',piece.artist+' · '+piece.year)
      const frame={x,y,wall:i,work:piece,obj,w:420,h:360,index}
      const fit=()=>{
        const ratio=(img.naturalWidth||4)/(img.naturalHeight||3)
        const height=Math.min(j===0?452:265,(j===0?567:269)/ratio)
        frame.w=height*ratio;frame.h=height
        Object.assign(obj.style,{width:frame.w+'px',height:frame.h+'px',left:(x-frame.w/2)+'px',top:(y-height/2)+'px'})
        info.style.width=Math.max(140,Math.min(frame.w+20,293))+'px'
        info.style.left=(x-frame.w/2+2)+'px'
        info.style.top=(y+height/2+16)+'px'
        if(zoomed===frame)aim(frame)
      }
      img.onload=fit
      img.src=piece.src
      obj.onclick=e=>{
        if(e.detail&&cancelClick)return
        if(zoomed===frame)unzoom()
        else reveal(frame)
      }
      frames.push(frame)
    })
  }
  const header=el(main,'header','head')
  const title=el(header,'button','title',options.title)
  const wallName=el(title,'span','wall')
  const search=el(header,'button','search',options.search)
  const directory=el(main,'aside','directory')
  directory.hidden=true
  const field=el(directory,'input','field')
  field.type='search';field.placeholder=options.search
  field.setAttribute('aria-label',options.search||'Search')
  const list=el(directory,'div','list')
  const empty=el(directory,'p','empty',options.noResults)
  const finders=frames.map(item=>{
    const jump=el(list,'button','jump',item.work.title)
    el(jump,'span','author',item.work.artist)
    jump.onclick=()=>{toggleSearch(false);reveal(item)}
    return jump
  })
  field.oninput=()=>{
    let n=0
    finders.forEach(a=>{
      a.hidden=!a.textContent.toLowerCase().includes(field.value.trim().toLowerCase())
      if(!a.hidden)n++
    })
    empty.hidden=n>0
  }
  empty.hidden=true
  function toggleSearch(on){
    directory.hidden=!on
    search.setAttribute('aria-expanded',String(on))
    search.textContent=on?options.back:options.search
    port.inert=footer.inert=on
    if(on){field.focus({preventScroll:true});field.select()}
    else search.focus({preventScroll:true})
  }
  search.setAttribute('aria-expanded','false')
  search.onclick=()=>toggleSearch(directory.hidden)
  const footer=el(main,'div','footer')
  const caption=el(footer,'div','caption')
  caption.setAttribute('aria-live','polite')
  const escape=el(footer,'button','back',options.back)
  escape.hidden=true
  const arrows=el(footer,'div','arrows')
  const prev=el(arrows,'button','before','←')
  const next=el(arrows,'button','after','→')
  prev.setAttribute('aria-label',options.previous||'Previous')
  next.setAttribute('aria-label',options.next||'Next')
  const initialYaw=()=>port.clientWidth<port.clientHeight*.8 ? (options.compactAngle??(options.angle??-21)*.15):(options.angle??-21)
  let angle=initialYaw(),offset=0,advance=0
  let yaw=angle,pan=0,push=0,zoomed=null
  let width=0,height=0,f=0,raf=0,then=0,last=-1,drag=null,cancelClick=false,dead=false
  const closest=(target,cur)=>cur+wrap(target-cur+180,360)-180
  function aim(frame){
    yaw=closest(90*frame.wall,angle)
    pan=frame.x
    const needed=f*Math.max((frame.w+17)/Math.max(1,width*.91),(frame.h+17)/Math.max(1,height*.71))
    push=clamp(R-64-needed,0,R-176)
    draw()
  }
  function reveal(frame){
    zoomed=frame
    aim(frame)
    escape.hidden=false
    main.classList.add('exr-focus')
    caption.replaceChildren()
    el(caption,'strong','art',frame.work.title)
    el(caption,'span','artist',frame.work.artist+' · '+frame.work.year)
    options.onInspect?.(frame.work,frame.index)
  }
  function unzoom(){
    zoomed=null
    pan=push=0
    caption.replaceChildren()
    main.classList.remove('exr-focus')
    escape.hidden=true
    draw()
  }
  function move(step){
    if(zoomed){
      const inOrder=frames.slice().sort((a,b)=>a.wall-b.wall||a.x-b.x)
      const frame=inOrder[wrap(inOrder.indexOf(zoomed)+step,inOrder.length)]
      reveal(frame)
    }else{
      yaw=(Math.round(yaw/90)+step)*90
      draw()
    }
  }
  function draw(){
    if(!raf&&!dead)raf=w.requestAnimationFrame(render)
  }
  function render(now){
    raf=0
    let dt=Math.min(.09,(now-then)/1000);then=now
    const amount=reduce.matches||drag||options.duration===0?1:1-Math.exp(-dt*5100/Math.max(60,options.duration||690))
    const smooth=(a,b)=>Math.abs(a-b)<.014?b:a+(b-a)*amount
    angle=smooth(angle,yaw);offset=smooth(offset,pan);advance=smooth(advance,push)
    camera.style.transform='translateZ('+f+'px) translate3d('+(-offset)+'px,0,'+advance+'px) rotateY('+angle+'deg)'
    const active=wrap(Math.round(angle/90),4)
    if(last!==active){
      last=active;wallName.textContent=rooms[active]?.title||''
      options.onChange?.(active)
    }
    for(const frame of frames){
      const on=zoomed?frame===zoomed:active===frame.wall
      frame.obj.tabIndex=on?0:-1
      frame.obj.setAttribute('aria-hidden',String(!on))
    }
    if(angle!==yaw||offset!==pan||advance!==push)draw()
  }
  function size(){
    width=port.clientWidth;height=port.clientHeight
    f=Math.min(Math.max(height*.53,width*.54),height*.82,width*1.14)
    port.style.perspective=f+'px'
    if(zoomed)aim(zoomed)
    draw()
  }
  title.onclick=()=>{unzoom();yaw=closest(initialYaw(),angle)}
  escape.onclick=()=>{unzoom();main.focus({preventScroll:true})}
  prev.onclick=()=>move(-1);next.onclick=()=>move(1)
  port.onpointerdown=e=>{
    if(!directory.hidden){toggleSearch(false);return}
    if(e.button!==0)return
    cancelClick=false
    drag={from:angle,x:e.clientX,id:e.pointerId}
  }
  port.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const diff=e.clientX-drag.x
    if(!cancelClick&&Math.abs(diff)>5){
      cancelClick=true;port.setPointerCapture(e.pointerId)
      if(zoomed)unzoom()
    }
    if(cancelClick){yaw=drag.from-diff/Math.max(width,320)*100;draw()}
  }
  port.onpointerup=port.onpointercancel=port.onlostpointercapture=()=>{
    if(drag&&cancelClick)yaw=Math.round(yaw/90)*90
    drag=null;draw()
  }
  port.onpointerleave=()=>{if(!cancelClick)drag=null}
  let lock=0
  port.addEventListener('wheel',e=>{
    if(e.ctrlKey||!directory.hidden)return
    e.preventDefault()
    const time=w.performance.now()
    const dy=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
    if(time>lock&&Math.abs(dy)>4){move(Math.sign(dy));lock=time+500}
  },{passive:false})
  main.onkeydown=e=>{
    if(e.key==='Escape'){
      if(!directory.hidden)toggleSearch(false)
      else if(zoomed)escape.click()
      return
    }
    if(!directory.hidden)return
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();e.stopPropagation();move(e.key==='ArrowRight'?1:-1)
    }else if(e.key==='Enter'&&e.target===main){
      const center=frames.find(f=>f.wall===last)
      if(center)reveal(center)
    }
  }
  const observer=new w.ResizeObserver(size);observer.observe(port);size()
  return ()=>{
    dead=true;w.cancelAnimationFrame(raf);observer.disconnect()
    for(const item of frames)item.obj.firstElementChild.onload=null
    main.remove()
  }
}
