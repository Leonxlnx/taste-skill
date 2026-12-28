export const meta = {
  id:'mercury-proof',title:'Mercury proof',kind:'component',ratio:1.28,
  tags:['photography','portrait','daguerreotype','negative','silver','tilt'],
  use:'View a portrait as a silver plate, switching from a positive to a negative by changing the angle of reflected light.',
  interaction:'Tilt the plate by dragging along it, or use the arrow keys. Press Home to return to the starting angle. Tap, Space or Enter advances to the next sitter.',
  defaults:{
    paper:'#dee3e4',ink:'#171818',accent:'#aea18b',
    font:'Archivo, sans-serif',images:['@fashion/4','@fashion/9','@fashion/1','@fashion/0'],
    label:'Silver portrait',angle:-13,depth:27,duration:2600
  }
}

export function mount(root,p,api) {
  api.css(`
    .still{position:absolute;inset:0;display:grid;place-items:center;isolation:isolate;
      perspective:min(155cqw,171cqh);touch-action:pan-y;
      background:linear-gradient(115deg,#ffffff61 0%,transparent 51%,#161d260d 78%,transparent)}
    .stand{position:relative;width:min(64cqh,77cqw);aspect-ratio:4/5;perspective:inherit}
    .shade{position:absolute;inset:1% 2%;background:var(--ink);filter:blur(min(2.4cqw,2.4cqh));
      opacity:.32;pointer-events:none;transform-origin:50% 87%}
    .plate{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;
      border:none;box-shadow:-1px 1px 1px #fff7,1px 3px 1px #09111e5e;
      transform-origin:center;cursor:grab;user-select:none;touch-action:pan-y;
      background:linear-gradient(115deg,#16191b,#dde3e4 13%,#909495 36%,#2c3032 50%,#d1d6d7 73%,#fdfdfa);
      color:var(--ink);-webkit-tap-highlight-color:transparent}
    .plate:active{cursor:grabbing}
    .plate:focus-visible{outline:2px solid currentColor;outline-offset:7px}
    .plate:before{content:'';position:absolute;inset:.48%;background:linear-gradient(105deg,#faf9f2,#666f7d 42%,#b0a7a5 60%,#efeee7);
      box-shadow:inset 0 0 2px #12151a99}
    .exposure,.surface,.etch,.varnish,.image{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block}
    .emulsion{position:absolute;inset:1.65% 2.1%;background:var(--ink);display:block;overflow:hidden;
      clip-path:polygon(0 1.8%,2.25% 0,97.75% 0,100% 1.8%,100% 98.2%,97.75% 100%,2.25% 100%,0 98.2%);isolation:isolate}
    .image{object-fit:cover;filter:grayscale(1) contrast(1.19) brightness(.93)}
    .reverse{filter:grayscale(1) contrast(1.09) invert(1);mask-image:linear-gradient(106deg,transparent 37%,black 58%);mask-size:350% 110%;mask-repeat:no-repeat}
    .etch,.varnish,.surface,.brushed{z-index:2}
    .etch{background:var(--accent);opacity:.28;mix-blend-mode:color}
    .varnish{background:radial-gradient(ellipse at 49% 49%,transparent 46%,#17171525 67%,#9f764458 77%,#5f759988 80%,#343134f5 89%);
      box-shadow:inset -1px 1px 4px #f4f4d8aa,inset 0 0 min(2.7cqw,2.8cqh) #1d27279c}
    .surface{inset:-1%;width:102%;height:102%;
      background:linear-gradient(106deg,transparent 26%,#fbfcff43 30%,#f2faff05 39%,#eff1ff90 44.5%,#f7f5eb8a 46%,#fcfcfc24 46.5%,#ddffff50 50.35%,transparent 57%);
      background-size:340% 114%;background-repeat:no-repeat;mix-blend-mode:screen}
    .brushed{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(3deg,#fff1,transparent 1px,#1515150a 2px,transparent 3px);opacity:.48;mix-blend-mode:overlay}
    .leaf{position:absolute;width:3.85%;height:4.7%;pointer-events:none;display:block;
      background:linear-gradient(112deg,#302b22,#9d8e6e,var(--accent) 41%,#fdf8ed 51%,#948366 66%,#4a4338);
      box-shadow:inset 1px 1px 1px #ffffff84,inset -1px 0 1px #0005,1px 2px 3px #0007;border-radius:0 0 100% 100%}
    .leaf:after{content:'';position:absolute;width:42%;height:26%;left:29%;top:20%;border-radius:100%;
      background:radial-gradient(ellipse at 28% 42%,#ded7be 15%,#867247 45%,#35312d 65%,#ded7be)}
    .top{top:-.5%}.base{bottom:-.5%;transform:rotate(180deg)}.left{left:10%}.right{right:10%}
    @container(aspect-ratio < .74){.stand{width:min(65cqh,82cqw)}}
  `)
  const wrap=api.el('div',{class:'still'},root)
  const stand=api.el('div',{class:'stand'},wrap)
  const shade=api.el('span',{class:'shade','aria-hidden':'true'},stand)
  const plate=api.el('button',{class:'plate',type:'button'},stand)
  const emulsion=api.el('span',{class:'emulsion','aria-hidden':'true'},plate)
  const urls=p.images.length?p.images:['']
  const plates=urls.map(src=>{
    const exposure=api.el('span',{class:'exposure'},emulsion)
    api.el('img',{src,class:'image',alt:'',draggable:false},exposure)
    const reverse=api.el('img',{src,class:'image reverse',alt:'',draggable:false},exposure)
    return {exposure,reverse}
  })
  for(const name of ['etch','varnish','brushed'])api.el('span',{class:name},emulsion)
  const light=api.el('span',{class:'surface'},emulsion)
  for(const end of ['top','base'])for(const side of ['left','right']){
    api.el('span',{class:'leaf '+end+' '+side,'aria-hidden':'true'},plate)
  }
  const clamp=(n,lo=-1,hi=1)=>Math.min(hi,Math.max(lo,n))
  const maxAngle=clamp(Number(p.depth)||27,10,46)
  const rest=clamp((Number(p.angle)||0)/maxAngle)
  let yaw=rest,roll=0,frame=0,last=-1,gesture=null,ignore=false
  function pose(a,b,pos){
    yaw=clamp(a)
    roll=clamp(b)
    const source=Math.floor(pos)%plates.length
    const target=(source+1)%plates.length
    const amount=pos-Math.floor(pos)
    frame=amount<.5?source:target
    if(last!==source){
      for(const [i,{exposure}] of plates.entries()){
        exposure.style.display=i===source||i===target?'block':'none'
        exposure.style.zIndex=i===target?'1':'0'
        exposure.style.opacity='1'
      }
      last=source
    }
    if(source!==target)plates[target].exposure.style.opacity=amount
    const label=p.label+' '+(frame+1)+' / '+plates.length+' · '+(yaw>.22?'Negative':'Positive')
    if(plate.getAttribute('aria-label')!==label)plate.setAttribute('aria-label',label)
    const angle=yaw*maxAngle
    plate.style.transform='rotateX('+(8-roll*9)+'deg) rotateY('+angle+'deg) rotateZ('+(-4+yaw*3)+'deg)'
    shade.style.transform='translate('+(-2+yaw*6)+'%,'+(6+roll*2)+'%) scale('+(1-.16*Math.abs(yaw))+',.97) rotate('+(-4+yaw*3)+'deg)'
    const at=clamp(.17+yaw*.90,0,1)*100
    plates[source].reverse.style.maskPosition=at+'% center'
    plates[target].reverse.style.maskPosition=at+'% center'
    light.style.backgroundPosition=(at-5)+'% center'
    light.style.opacity=.32+.68*(1-Math.abs(yaw))
  }
  const ease=t=>t*t*(3-2*t)
  function seek(t){
    const v=ease(t)
    pose(rest+(1-rest)*Math.sin(Math.PI*v),.55*Math.cos(Math.PI*2*v)-.55,ease(clamp((v-.43)/.14,0,1)))
  }
  function next(){
    const a=yaw,from=roll,prev=frame
    api.tween(680,t=>{
      const v=ease(t)
      pose((t<.5?a:rest)+(1-(t<.5?a:rest))*Math.sin(v*Math.PI),from*(1-v)+.4*Math.sin(v*Math.PI*2),prev+ease(clamp((v-.34)/.32,0,1)))
    })
  }
  api.on(plate,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    ignore=false
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,b:roll,scale:Math.max(1,stand.clientWidth)}
    plate.setPointerCapture(e.pointerId)
  })
  api.on(plate,'pointermove',e=>{
    const g=gesture
    if(!g||g.id!==e.pointerId)return
    const dx=e.clientX-g.x,dy=e.clientY-g.y
    if(Math.hypot(dx,dy)>4)ignore=true
    if(ignore)pose(g.a+2.55*dx/g.scale,g.b-1.6*dy/g.scale,frame)
  })
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(plate,type,e=>{
    if(gesture?.id===e.pointerId)gesture=null
  })
  api.on(plate,'click',e=>{if(!ignore||e.detail===0)next();ignore=false})
  api.on(plate,'keydown',e=>{
    if(e.key==='Home'||e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      api.stop()
      pose(e.key==='Home'?rest:yaw+(e.key==='ArrowRight'?.2:-.2),0,frame)
    }
  })
  pose(rest,0,0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
