export const meta={
  id:'poise-mobile',title:'Poise mobile',kind:'component',ratio:1.55,
  tags:['product','kinetic sculpture','still life','pendulum'],
  use:'Suspend a lead object between two related studies on a balanced brass mobile.',
  interaction:'Pull and release the photographs to turn them over. Tap either study or use the arrow keys to advance.',
  defaults:{paper:'#a8b9c9',ink:'#31291f',accent:'#ead9ac',images:['@atelier/7','@atelier/4','@atelier/1','@atelier/8','@atelier/5','@atelier/9','@atelier/0'],duration:1590}
}

export function mount(root,p,api){
  const src=p.images.filter(Boolean),n=src.length
  api.css(`
    .mobile{position:absolute;inset:0;touch-action:pan-y pinch-zoom;user-select:none;cursor:grab;
      background:radial-gradient(ellipse at 29% 27%,#fff5,transparent 65%),linear-gradient(137deg,#fff1,transparent 64%,#18271f12)}
    .mobile:active{cursor:grabbing}.mobile:focus-visible{outline-offset:-5px}
    .mobile svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .mobile line{stroke:var(--ink);stroke-linecap:round}
    .mobile .foil{stroke:var(--accent)}
    .leaf{position:absolute;left:0;top:0;transform-origin:50% 0}
    .leaf img{width:100%;height:100%;object-fit:cover;pointer-events:none;display:block}
    .leaf:after{content:'';position:absolute;inset:0;background:linear-gradient(132deg,#fff2,transparent 35%,#0001)}
    .brad{position:absolute;top:-3%;width:4.7%;height:6%;left:47.65%;background:linear-gradient(87deg,var(--ink),var(--accent) 23%,#fff6 35%,var(--ink) 88%);border-radius:8% 8% 27% 27%;box-shadow:0 .2cqmin .4cqmin #0003;pointer-events:none;z-index:1}
    .brad:after{content:'';position:absolute;left:36%;top:20%;width:32%;aspect-ratio:1;border-radius:50%;background:var(--ink)}
    .penumbra{position:absolute;left:0;top:0;transform-origin:50% 0;filter:blur(2.6cqmin);background:var(--ink);opacity:.2;pointer-events:none}
  `)
  const stage=api.el('div',{class:'mobile',role:'slider',tabindex:'0','aria-label':'Suspended object studies','aria-valuemin':1,
    'aria-valuemax':Math.max(n,1),'aria-valuenow':1},root)
  const wire=api.svg('svg',{'aria-hidden':'true'},stage)
  const thread=()=>api.svg('line',{},wire)
  const trunk=thread(),bar=thread(),shine=thread()
  shine.setAttribute('class','foil')
  const balls=[-1,0,1].map(()=>api.svg('circle',{fill:'var(--ink)'},wire))
  const ring=api.svg('circle',{fill:'var(--accent)',stroke:'var(--ink)'},wire)
  const leaves=(n>1?[-1,1,0]:[0]).map(side=>{
    const cord=thread(),shadow=api.el('div',{class:'penumbra'},stage)
    const plate=api.el('div',{class:'leaf','data-side':side},stage)
    const pic=api.el('img',{alt:'',draggable:false},plate)
    api.el('div',{class:'brad'},plate)
    return {side,cord,plate,pic,shadow}
  })
  let w=1,h=1,pos=0,excursion=0,selected=0,hold=null
  const wrap=i=>(i%n+n)%n
  function line(l,x,y,X,Y,r){
    for(const [k,v] of Object.entries({x1:x,y1:y,x2:X,y2:Y,'stroke-width':r}))l.setAttribute(k,v)
  }
  function dot(el,x,y,r){
    el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('r',r)
  }
  function render(value,swing=0){
    pos=value;excursion=swing
    if(!n)return
    const unit=Math.min(w/1.44,h),small=w<h*1.1
    const level=h*.5-unit*(small?.465:.362)
    const mid=w*.5,reach=n===1?.108*unit:Math.min(w*.342,unit*.59)
    const tilt=(.05-.155*swing)*reach,thick=Math.max(.65,unit*.00115)
    line(trunk,mid,0,mid,level,thick)
    line(bar,mid-reach,level-tilt,mid+reach,level+tilt,thick*5)
    line(shine,mid-reach,level-tilt-thick,mid+reach,level+tilt-thick,thick*1.35)
    balls.forEach((v,i)=>dot(v,mid+reach*(i-1),level+tilt*(i-1),thick*4.4))
    dot(ring,mid,level,thick*7.5)
    for(const item of leaves){
      const {side,plate,pic,shadow,cord}=item
      const x=mid+side*reach*.95,y=level+tilt*side*.95
      const len=(side<0?.29:side>0?.094:.155)*unit
      const theta=.038*side+(.41-.09*side)*swing
      const l=x+len*Math.sin(theta),top=y+len*Math.cos(theta)
      const width=(side?.298:.471)*unit*(small?1.06:1)
      const height=(side?.41:.62)*unit*(small?1.22:1)
      const turn=value-(side*.088)*Math.sin(value*Math.PI)**2
      const face=Math.round(turn)
      const ix=wrap(face+side)
      if(item.index!==ix){pic.src=src[ix];item.index=ix}
      line(cord,x,y,l,top,thick*.88)
      const twist=(turn-face)*180+Math.cos(Math.PI*2*turn)*(side*8-3)
      const azimuth=-theta*180/Math.PI-side*2.7
      const shape=`rotate(${azimuth}deg) perspective(${Math.max(unit*1.55,1)}px) rotateY(${twist}deg)`
      Object.assign(plate.style,{width:width+'px',height:height+'px',
        transform:`translate(${l-width/2}px,${top}px) ${shape}`,
        boxShadow:`${Math.sign(twist)*thick}px 0 var(--accent),0 1px 2px #0002`})
      Object.assign(shadow.style,{width:width+'px',height:height+'px',
        transform:`translate(${l-width/2+.065*unit}px,${top+.07*unit}px) ${shape}`})
    }
  }
  function settle(q){
    const index=wrap(q)
    if(index===selected)return
    selected=index
    stage.setAttribute('aria-valuenow',index+1)
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function tip(target,duration){
    if(n<2)return
    const a=pos,initial=excursion
    const kick=Math.min(1,Math.max(-1,target-a))
    api.tween(duration,t=>{
      const u=Math.min(1,t*1.48)
      const arc=Math.sin(3.55*Math.PI*t)*(1-t)**2
      render(a+(target-a)*u*u*(3-2*u),initial*Math.cos(4*Math.PI*t)*(1-t)**2-.81*kick*arc)
      if(t===1)settle(target)
    })
  }
  api.resize((a,b)=>{w=a;h=b;render(pos,excursion)})
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||n<2)return
    api.stop()
    hold={id:e.pointerId,x:e.clientX,at:pos,start:excursion,side:Number(e.target.dataset.side)||1}
    stage.setPointerCapture(hold.id)
  })
  api.on(stage,'pointermove',e=>{
    if(hold?.id!==e.pointerId||api.reduced)return
    const x=(e.clientX-hold.x)/Math.max(w*.36,1)
    render(hold.at-x,Math.tanh(x+hold.start))
  })
  function end(e){
    if(hold?.id!==e.pointerId)return
    const a=hold;hold=null
    const dx=a.x-e.clientX
    const goal=e.type!=='pointerup'?Math.round(pos):Math.abs(dx)<5?Math.round(a.at)+a.side:
      Math.round(a.at+dx/Math.max(w*.36,1)+.21*Math.sign(dx))
    tip(goal,p.duration*.8)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(stage,name,end)
  api.on(stage,'keydown',e=>{
    let dir
    if(['ArrowRight','ArrowUp','Enter',' '].includes(e.key))dir=1
    else if(['ArrowLeft','ArrowDown'].includes(e.key))dir=-1
    else if(e.key==='Home')dir=-wrap(Math.round(pos))
    else if(e.key==='End')dir=n-1-wrap(Math.round(pos))
    else return
    e.preventDefault();hold=null;tip(Math.round(pos)+dir,p.duration*.72)
  })
  function seek(t){
    if(n<2)return
    hold=null
    const u=Math.min(1,t*1.36)
    render(u*u*(3-2*u),-.85*Math.sin(3.55*Math.PI*t)*(1-t)**2)
    if(t===0||t===1)settle(t)
  }
  return {seek,play(){hold=null;tip(Math.round(pos)+1,p.duration)}}
}
