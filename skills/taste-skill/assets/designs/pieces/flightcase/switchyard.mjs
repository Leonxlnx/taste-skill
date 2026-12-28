export const meta = {
  id:'switchyard', title:'Switchyard',kind:'component',
  tags:['architecture','maquette','photography','axonometric'],
  use:'Arrange architectural photographs as an adjustable group of solid elevations.',
  interaction:'Pull an elevation up from the ground or push it down. Tap to isolate one building. Use Tab to select a building and the arrows to adjust it.',
  ratio:1.55,
  defaults:{
    paper:'#bdc7cc',ink:'#152934',accent:'#eef1eb',font:'Archivo, Arial, sans-serif',
    images:['@city/1','@city/2','@city/8','@city/7','@city/6'],
    duration:2660, light:.58
  }
}

export function mount(root,p,api){
  api.css(`
    .ground{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--paper);user-select:none}
    .cast{position:absolute;inset:0;pointer-events:none;background:var(--ink);opacity:.21;mix-blend-mode:multiply}
    .elevation,.solid{position:absolute;left:0;top:0;width:0;height:0;outline:none}
    .surface{position:absolute;top:0;left:0;transform-origin:top left;cursor:ns-resize;touch-action:none;overflow:hidden;background:var(--accent)}
    .elevation:focus-visible .roof{outline:2px solid var(--ink);outline-offset:-3px}
    .surface img{position:absolute;display:block;top:0;object-fit:cover;pointer-events:none;max-width:none}
    .end:after,.front:after{content:'';position:absolute;inset:0;pointer-events:none}
    .end:after{background:var(--ink);opacity:.51;mix-blend-mode:multiply}
    .front:after{background:linear-gradient(to top,#060d1519,transparent 30%)}
    .roof{background:linear-gradient(130deg,#fff3,transparent 80%),var(--accent)}
  `)
  const stage=api.el('div',{class:'ground',role:'group','aria-label':'Adjustable architecture model'},root)
  const files=(p.images||[]).filter(Boolean)
  // Ground coordinates, face width, projected return, two roof elevations.
  const open=[
    [61,359,140,61,186,266],[224,431,154,69,298,140],
    [390,515,164,66,232,364],[559,433,158,67,322,186],[739,350,137,61,151,242]
  ]
  const upright=[
    [52,367,130,62,164,251],[240,413,155,64,298,177],
    [408,362,134,54,183,248],[117,725,164,65,338,235],[330,760,169,74,242,358]
  ]
  const cap=v=>Math.max(0,Math.min(1,v))
  const light=cap(Number(p.light)||0)
  const rise=.312, fall=.62
  let w=1,h=1,grab=null,reverse=false
  const buildings=open.map((_,i)=>{
    const shadow=api.el('div',{class:'cast'},stage)
    const base=api.el('div',{class:'elevation',role:'slider',tabindex:'0','aria-label':'Building '+(i+1),'aria-orientation':'vertical','aria-valuemin':'0','aria-valuemax':'100'},stage)
    const solid=api.el('div',{class:'solid','aria-hidden':'true'},base)
    const front=api.el('div',{class:'surface front'},solid)
    const end=api.el('div',{class:'surface end'},solid)
    const roof=api.el('div',{class:'surface roof'},solid)
    const image=node=>api.el('img',{src:files.length?files[i%files.length]:null,alt:'',draggable:'false'},node)
    return {i,shadow,base,solid,front,end,roof,main:image(front),side:image(end),level:null}
  })
  function lift(tower,level){
    const {x,y,width,depth,max,min,base,solid,shadow,front,end}=tower
    tower.level=cap(level)
    const height=min+tower.level*(max-min)
    solid.style.transform='translateY('+(-height)+'px)'
    front.style.height=end.style.height=(height+.45)+'px'
    base.setAttribute('aria-valuenow',String(Math.round(tower.level*100)))
    // All the buildings share a sun angle, so a taller wall casts a longer shadow.
    const len=light*height
    const a=[x,y],b=[x+width,y+width*rise],c=[b[0]+depth,b[1]-depth*fall],d=[x+depth,y-depth*fall]
    const offset=pt=>[pt[0]+len,pt[1]-.23*len]
    const silhouette=[a,b,offset(b),offset(c),offset(d),d]
    shadow.style.clipPath='polygon('+silhouette.map(v=>v[0]+'px '+v[1]+'px').join(',')+')'
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    const tall=w/h<1.01
    const layout=tall?upright:open
    const span=tall?640:1000,high=tall?900:640
    const sx=Math.min(w/span,h/high*1.35),sy=Math.min(h/high,w/span*1.45)
    const dx=(w-span*sx)/2,dy=(h-high*sy)/2
    for(const tower of buildings){
      const {i,base,front,end,roof,main,side}=tower
      const [x0,y0,fw,ret,a,b]=layout[i]
      const width=fw*sx,depth=ret*sx,x=x0*sx+dx,y=y0*sy+dy
      const min=sy*54,max=Math.max(min+1,y0*sy-depth*fall-34*sy)
      Object.assign(tower,{x,y,width,depth,min,max,start:cap((a*sy-min)/(max-min)),finish:cap((b*sy-min)/(max-min))})
      base.style.zIndex=String(1+Math.round(y))
      base.style.transform=`translate(${x}px,${y}px)`
      front.style.width=width+.4+'px'
      end.style.width=depth+.4+'px'
      front.style.transform=`matrix(1,${rise},0,1,0,0)`
      end.style.transform=`matrix(1,${-fall},0,1,${width},${width*rise})`
      roof.style.width=width+.32+'px'
      roof.style.height=depth+.28+'px'
      roof.style.transform=`matrix(1,${rise},1,${-fall},0,0)`
      for(const img of [main,side]){
        img.style.width=(width+depth+1)+'px'
        img.style.height=max+'px'
      }
      main.style.left='0'
      side.style.left=-width+'px'
      lift(tower,tower.level??tower.start)
    }
  })
  function move(t,start,end){
    for(const tower of buildings){
      const i=tower.i
      const q=cap((t-i*.062)/.752)
      const r=q*q*q*(10+q*(-15+6*q))
      lift(tower,start[i]+(end[i]-start[i])*r)
    }
  }
  function seek(t){move(t,buildings.map(t=>t.start),buildings.map(t=>t.finish))}
  function animate(end,ms){
    const start=buildings.map(t=>t.level)
    api.tween(ms,t=>move(t,start,end))
  }
  function emphasize(chosen){
    const reset=chosen.level>.94
    animate(buildings.map(t=>reset?t.start:t===chosen?1:t.start*.51),p.duration*.51)
  }
  for(const tower of buildings){
    const {base}=tower
    api.on(base,'pointerdown',e=>{
      if(e.button!==0||grab)return
      api.stop()
      grab={id:e.pointerId,y:e.clientY,origin:tower.level,moved:false}
      base.setPointerCapture(e.pointerId)
    })
    api.on(base,'pointermove',e=>{
      if(!grab||e.pointerId!==grab.id)return
      const dy=grab.y-e.clientY
      if(Math.abs(dy)>3)grab.moved=true
      if(grab.moved)lift(tower,grab.origin+dy/(tower.max-tower.min))
    })
    const drop=e=>{
      if(!grab||e.pointerId!==grab.id)return
      const tap=!grab.moved&&e.type==='pointerup'
      grab=null
      if(tap)emphasize(tower)
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(base,name,drop)
    api.on(base,'keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();emphasize(tower);return}
      const key={ArrowDown:-.1,ArrowUp:.1,ArrowLeft:-.1,ArrowRight:.1,Home:-1,End:1}[e.key]
      if(!key)return
      e.preventDefault();api.stop()
      lift(tower,tower.level+key)
    })
  }
  seek(0)
  return {seek,play(){
    animate(buildings.map(t=>reverse?t.start:t.finish),p.duration)
    reverse=!reverse
  }}
}
