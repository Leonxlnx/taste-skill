export const meta={
  id:'roundhouse-loupe',title:'Roundhouse loupe',kind:'component',ratio:1.55,
  tags:['photographs','community archive','magnifier','memoir'],
  use:'Let guests inspect candid details across a group of labelled photographs.',
  interaction:'Drag the glass or tap a photograph. Arrows move by a small amount and Space jumps between prints.',
  defaults:{
    paper:'#415747',ink:'#282526',accent:'#ceb178',font:'IBM Plex Mono, monospace',
    print:'#f4f3e8',images:['@people/4','@people/0','@people/8','@people/9','@people/1'],
    captions:['At Proviso, 1942','James Lynch, 1942','Comparing watches, 1943','At the roundhouse, 1942','Lunch in Clinton, Iowa, 1943'],
    zoom:1.84,duration:2100
  }
}
export function mount(root,p,api){
  root.style.setProperty('--print',p.print)
  api.css(`
    .table,.scene,.glass,.stamp{position:absolute}
    .table{inset:0;background:radial-gradient(ellipse at 38% 25%,#ffffff15,#0002 70%),repeating-linear-gradient(123deg,transparent 0 2px,#1111 2px 3px);touch-action:pan-y;cursor:grab;user-select:none;isolation:isolate}
    .table:active{cursor:grabbing}.scene{inset:0;pointer-events:none;transform-origin:0 0}
    .stamp{padding:.033em .033em .091em;background:var(--print);box-shadow:.003em .006em .005em #190f1350,.006em .013em .044em -.008em #090b09a6}
    .stamp img{width:100%;height:100%;display:block;object-fit:cover}
    .stamp span{display:block;font-size:.03em;line-height:2.9;letter-spacing:-.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .glass{width:var(--d);height:var(--d);transform:translate(-50%,-50%);border-radius:50%;box-shadow:.9cqmin 1.8cqmin 1.4cqmin #12081070;pointer-events:none}
    .glass:before{content:'';position:absolute;inset:-1.6%;border-radius:50%;
      background:conic-gradient(from 25deg,var(--ink),var(--accent) 15%,#fff8dc 16%,var(--ink) 32%,var(--accent) 55%,#fff 61%,var(--ink) 76%,var(--accent) 81%,var(--ink))}
    .glass:after{content:'';position:absolute;inset:0;border-radius:50%;
      background:linear-gradient(125deg,#fcffdb1c 10%,#ffffff1a 26%,transparent 26.5%,transparent 70%,#e0e9fa19);
      box-shadow:inset 0 0 0 .58cqmin var(--ink),inset -.3cqmin 0 .85cqmin .62cqmin #e3dcba9c,inset .32cqmin .4cqmin 1.2cqmin 1cqmin #170e1070}
    .lens{position:absolute;inset:0;overflow:hidden;border-radius:50%;isolation:isolate}
    .handle{position:absolute;top:50%;left:98.5%;width:61%;height:12%;border-radius:13% 10% 12% 9%;transform-origin:-79% 50%;
      transform:translateY(-50%) rotate(42deg);background:linear-gradient(#0006,#fffff25c 18%,transparent 32%,#0007 81%,#0002 93%),
      linear-gradient(90deg,var(--accent) 0 9%,var(--ink) 9% 12%,var(--accent) 12% 14%,var(--ink) 14% 94%,var(--accent) 94% 95%,var(--ink) 95%);box-shadow:.9cqmin 1cqmin .7cqmin #150a155e}
    .table:focus-visible{outline:2px solid var(--accent);outline-offset:-6px}
  `)
  const table=api.el('div',{class:'table',tabindex:0,role:'application','aria-label':meta.interaction},root)
  const count=Math.max(1,p.images.length)
  function prints(container,underGlass){
    const scene=api.el('div',{class:'scene','aria-hidden':underGlass},container)
    const photos=Array.from({length:5},(_,i)=>{
      const print=api.el('div',{class:'stamp'},scene)
      const image=p.images[i%count]
      if(image)api.el('img',{src:image,draggable:false,alt:''},print)
      api.el('span',{},print,p.captions[i%count]||'')
      return print
    })
    return {scene,photos}
  }
  const main=prints(table,false)
  const glass=api.el('div',{class:'glass','aria-hidden':true},table)
  api.el('div',{class:'handle'},glass)
  const duplicate=prints(api.el('div',{class:'lens'},glass),true)
  const clamp=x=>Math.min(.97,Math.max(.03,x))
  let x=.638,y=.421,w=0,h=0,diameter=0,places=[],picked=4,drag=null
  function pose(a,b){
    x=clamp(a);y=clamp(b)
    const zoom=Math.max(1,Number(p.zoom)||1)
    glass.style.left=x*w+'px';glass.style.top=y*h+'px'
    duplicate.scene.style.transform=`translate(${diameter*.5-zoom*x*w}px,${diameter*.5-zoom*y*h}px) scale(${zoom})`
  }
  api.resize((width,height)=>{
    w=width;h=height
    diameter=Math.min(w*.5,h*.47)
    table.style.setProperty('--d',diameter+'px')
    const widthUnit=Math.min(.59*w,.913*h)
    const mobile=w/h<1.12
    places=(mobile?
      [[.19,.13,.86,-16],[.8,.2,.96,11],[.15,.88,1.08,-7],[.81,.85,.86,13],[.49,.49,1.37,-4]]:
      [[.14,.2,.82,-16],[.84,.22,.92,12],[.14,.88,.94,9],[.9,.86,.92,-11],[.485,.498,1.01,-5]])
      .map(([u,v,factor,angle])=>({u,v,angle,width:factor*widthUnit,height:factor*widthUnit*.81}))
    for(const {scene,photos} of [main,duplicate]){
      scene.style.width=w+'px';scene.style.height=h+'px'
      places.forEach(({u,v,width,height,angle},i)=>{
        Object.assign(photos[i].style,{left:u*w-width/2+'px',top:v*h-height/2+'px',width:width+'px',height:height+'px',fontSize:width+'px',transform:`rotate(${angle}deg)`})
      })
    }
    pose(x,y)
  })
  function select(index){
    picked=index
    root.dispatchEvent(new CustomEvent('select',{detail:{index:index%count},bubbles:true,composed:true}))
  }
  function locate(a,b){
    const index=places.findLastIndex(({u,v,width,height,angle})=>{
      const dx=(a-u)*w,dy=(b-v)*h,r=angle*Math.PI/180
      return Math.abs(dx*Math.cos(r)+dy*Math.sin(r))<width*.5&&Math.abs(dy*Math.cos(r)-dx*Math.sin(r))<height*.5
    })
    if(index>=0)select(index)
  }
  function travel(a,b,index){
    const sx=x,sy=y
    api.tween(.28*p.duration,t=>{
      const q=t*t*(3-2*t)
      pose(sx+(a-sx)*q,sy+(b-sy)*q)
    })
    if(index==null)locate(a,b)
    else select(index)
  }
  function at(e){
    const rect=table.getBoundingClientRect()
    return [(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
  }
  api.on(table,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const [a,b]=at(e)
    const inside=Math.hypot((a-x)*w,(b-y)*h)<diameter/2
    drag={id:e.pointerId,a,b,dx:inside?x-a:0,dy:inside?y-b:0,moved:false}
    table.setPointerCapture(e.pointerId)
  })
  api.on(table,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const [a,b]=at(e)
    if(Math.hypot((a-drag.a)*w,(b-drag.b)*h)>4)drag.moved=true
    if(drag.moved)pose(a+drag.dx,b+drag.dy)
  })
  api.on(table,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved)travel(...at(e))
    else locate(x,y)
    drag=null
  })
  api.on(table,'lostpointercapture',()=>{drag=null})
  api.on(table,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){
      const next=(picked+1)%places.length
      const {u,v}=places[next]
      travel(u,v,next)
    }else if(e.key.startsWith('Arrow')){
      api.stop()
      pose(x+((e.key==='ArrowRight')-(e.key==='ArrowLeft'))*.055,y+((e.key==='ArrowDown')-(e.key==='ArrowUp'))*.055)
      locate(x,y)
    }else return
    e.preventDefault()
  })
  function seek(t){
    const a=t*t*(3-2*t)
    pose(.638+.16*a-.33*Math.sin(a*Math.PI),.421-.216*a+.205*Math.sin(a*Math.PI))
  }
  function play(){api.tween(p.duration,seek)}
  seek(0)
  return {seek,play}
}
