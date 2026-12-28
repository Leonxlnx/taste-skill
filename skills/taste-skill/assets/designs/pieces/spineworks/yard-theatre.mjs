export const meta={
  id:'yard-theatre',title:'Yard theatre',kind:'component',ratio:1.55,
  tags:['tunnel book','documentary','railway','paper theatre'],
  use:'View an archive of railway photographs through a collapsible set of paper trusses.',
  interaction:'Pull sideways to stretch the pleats. Tap to change the photograph, use Left and Right for subjects, or use Up and Down for depth.',
  defaults:{paper:'#9ba3a0',ink:'#182324',accent:'#bd402a',font:'Barlow Condensed, Impact, sans-serif',
    title:'Roundhouse',byline:'Jack Delano',images:['@people/4','@people/0','@people/6','@people/2'],
    scenes:['Proviso','James Lynch','40th Street','Chicago'],duration:3640}
}

export function mount(root,p,api){
  const count=Math.max(1,p.images?.length||0)
  const scene=i=>String(p.scenes?.[i%(p.scenes?.length||1)]||p.title)
  const mod=i=>((i%count)+count)%count
  api.css(`
    .stage{display:block;position:absolute;inset:0;width:100%;height:100%;border:0;appearance:none;background:linear-gradient(115deg,#fff1,transparent 71%,#0001);cursor:ew-resize;touch-action:pan-y;user-select:none;text-align:left;padding:0}
    .stage:focus-visible{outline:3px solid var(--ink);outline-offset:-7px}
    .object{display:block;position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
    .plate,.frame,.pleats,.ground{display:block;position:absolute;width:670px;height:458px;left:-335px;top:-229px}
    .ground{background:#121b17a6;transform-origin:0 100%;filter:blur(16px)}
    .plate{overflow:hidden;background:var(--ink);box-shadow:2px 3px 4px #191919a6}
    .plate img{position:absolute;inset:0;width:93%;height:100%;object-fit:cover;object-position:49% 48%;filter:saturate(.91) contrast(1.05)}
    .pleats,.frame{overflow:visible}
    .frame{filter:drop-shadow(3px 6px 5px #0e080760)}
    .frame.front{filter:drop-shadow(1px 2px 0 #411d16) drop-shadow(4px 8px 7px #130a0952)}
    .mast{font-family:var(--font);font-weight:800;letter-spacing:-.036em;font-size:92px;text-transform:uppercase}
    .base{font-family:'Archivo',Arial,sans-serif;font-weight:600;letter-spacing:-.024em;font-size:22px}
    .subject{font-family:'IBM Plex Mono',monospace;font-size:17px;text-transform:uppercase;letter-spacing:.08em}
  `)
  const stage=api.el('button',{class:'stage',type:'button'},root),object=api.el('span',{class:'object'},stage)
  const ground=api.el('span',{class:'ground'},object),plate=api.el('span',{class:'plate'},object)
  const negatives=(p.images||[]).map(src=>api.el('img',{src,alt:'',draggable:false},plate))
  const svg=(tag,attrs,parent,text)=>api.svg(tag,attrs,parent,text)
  const path=(parent,d,fill,extra)=>svg('path',{d,fill,...extra},parent)
  const stock='#f1e5c7',dark='var(--ink)',red='var(--accent)'
  const frameSet=[]
  let subject
  for(let i=3;i>=0;i--){
    const pleat=svg('svg',{class:'pleats',viewBox:'0 0 670 458','aria-hidden':'true'},object)
    const faces=['#e1d3b3','#ae9a76','#c8b99a','#877861'].map(fill=>path(pleat,'',fill,{stroke:'#34251d55','stroke-width':.85}))
    const frame=svg('svg',{class:'frame'+(i===0?' front':''),viewBox:'0 0 670 458','aria-hidden':'true'},object)
    const panel='M0 0H670V458H0Z'
    if(i===0){
      const holes='M38 104H632V368L596 407H74L38 368Z'
      path(frame,panel+holes,red,{'fill-rule':'evenodd'})
      path(frame,'M10 392V109 M660 392V109','none',{stroke:'#6f221b','stroke-width':2})
      path(frame,'M12 392V109 M662 392V109','none',{stroke:'#f48c67','stroke-width':.8})
      svg('text',{x:25,y:84,class:'mast',fill:stock,textLength:618,lengthAdjust:'spacingAndGlyphs'},frame,String(p.title).slice(0,20))
      svg('text',{x:27,y:440,class:'base',fill:stock},frame,String(p.byline).slice(0,25))
      subject=svg('text',{x:642,y:439,class:'subject',fill:stock,'text-anchor':'end'},frame)
      for(const x of [25,645])for(const y of [125,350]){
        svg('circle',{cx:x,cy:y,r:4,fill:'#751f16'},frame)
        svg('circle',{cx:x-1,cy:y-1,r:2.9,fill:'#cf6a42'},frame)
      }
    }else if(i===1){
      path(frame,panel+'M20 70H633V410H20Z',dark,{'fill-rule':'evenodd'})
      for(let j=0;j<9;j++){
        path(frame,'M'+(j*75-2)+' 61l37.5 46 37.5-46','none',{stroke:dark,'stroke-width':5.5})
      }
      path(frame,'M0 100H670V112H0ZM0 364H650V371H0Z',dark)
      path(frame,'M0 101H670 M0 363H650','none',{stroke:'#d6c6a9','stroke-width':1.4})
    }else if(i===2){
      path(frame,panel+'M15 410V175Q120 28 347 36T648 176V410Z',stock,{'fill-rule':'evenodd'})
      path(frame,'M24 395V176Q129 38 347 46T639 177V395','none',{stroke:'#988564','stroke-width':3})
    }else{
      path(frame,panel+'M9 49H642V401H9Z',dark,{'fill-rule':'evenodd'})
      path(frame,'M0 395H670V448H0Z M42 45H62V440H42Z',dark)
      path(frame,'M0 399H670 M0 412H670 M61 55V428','none',{stroke:'#baab90','stroke-width':3})
    }
    frameSet[i]={frame,pleat,faces}
  }
  let scale=1,depth=.68,photo=0,selected=0,grip
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*Math.cos(clamp(x)*Math.PI)
  function draw(d,index){
    depth=clamp(d);photo=mod(index)
    const dx=3+depth*47,dy=-dx*.48,skew=depth*.048
    const location=i=>'translate('+(dx*(i-2))+'px,'+(dy*(i-2))+'px) skewY('+(skew*57.2958)+'deg)'
    plate.style.transform=location(4)
    object.style.transform='scale('+scale+') rotate(-5deg)'
    ground.style.transform='translate('+(-2*dx+5)+'px,'+(2*dy+17)+'px) skewY('+(skew*57.2958)+'deg) scaleX('+(1+4*dx/670)+')'
    negatives.forEach((img,j)=>{img.style.visibility=j===photo?'visible':'hidden'})
    subject.textContent=scene(photo).slice(0,25)
    stage.setAttribute('aria-label',p.title+', '+scene(photo)+'. Next photograph')
    const y=dy-skew*dx
    const fold=13+10*(1-depth)
    for(let i=0;i<4;i++){
      const {frame,pleat,faces}=frameSet[i]
      frame.style.transform=pleat.style.transform=location(i)
      const midX=dx/2+fold,midY=y/2+fold*.38
      const top=[0,0,670,0,670+dx/2,midY-fold*.95,dx/2,midY-fold*.95]
      const inner=[dx/2,midY-fold*.95,670+dx/2,midY-fold*.95,670+dx,y,dx,y]
      const l=[670,0,670+midX,midY,670+midX,458+midY,670,458]
      const r=[670+midX,midY,670+dx,y,670+dx,458+y,670+midX,458+midY]
      ;[top,inner,l,r].forEach((a,k)=>faces[k].setAttribute('d','M'+a.join(' ')+'Z'))
    }
  }
  function commit(){
    if(selected===photo)return
    selected=photo;root.dispatchEvent(new CustomEvent('select',{detail:{index:selected},bubbles:true,composed:true}))
  }
  function change(index,goal){
    const from=depth,old=photo
    api.tween(p.duration*(index===old?.16:.33),t=>{
      if(index===old)draw(from+(goal-from)*ease(t),old)
      else draw(t<.5?from*(1-ease(t*2)):goal*ease(t*2-1),t<.5?old:index)
      if(t===1)commit()
    })
  }
  api.resize((w,h)=>{scale=Math.min(w/990,h/698);draw(depth,photo)})
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    grip={id:e.pointerId,x:e.clientX,d:depth,moved:false}
  })
  api.on(stage,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    const delta=grip.x-e.clientX
    if(Math.abs(delta)>4)grip.moved=true
    if(grip.moved)draw(grip.d+delta/(225*scale||1),photo)
  })
  function end(e){
    if(!grip||grip.id!==e.pointerId)return
    const tap=!grip.moved&&e.type==='pointerup';grip=null
    if(tap)change(photo+1,.78)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'click',e=>{if(!e.detail)change(photo+1,.78)})
  api.on(stage,'keydown',e=>{
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
    e.preventDefault()
    if(/Up|Down/.test(e.key))change(photo,clamp(depth+(/Up/.test(e.key)?.22:-.22)))
    else change(photo+(/Right/.test(e.key)?1:-1),.78)
  })
  function seek(t){draw(t<.42?ease(t/.42):t<.69?1-ease((t-.42)/.27):.8*ease((t-.69)/.31),t<.69?0:1)}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
