export const meta={
  id:'phase-stud',title:'Phase stud',kind:'component',ratio:1.26,
  tags:['optical art','screenprint','acetate','kinetic typography'],
  use:'Superimpose two printed line screens on a record jacket to explore moiré interference.',
  interaction:'Turn the transparent disc around its metal fastener. Tap for another register or rotate in small steps with Left and Right.',
  defaults:{paper:'#b8b2bc',ink:'#17162a',accent:'#f8eb4f',font:'Archivo, Arial, sans-serif',
    title:'Phase',imprint:'Sound Forms',lines:61,duration:3500}
}
export function mount(root,p,api){
  const count=Math.floor(Math.max(19,Math.min(89,Number(p.lines)||61)))
  api.css(`
    .table{position:absolute;inset:0;background:linear-gradient(125deg,#fff2,transparent 58%,#231e4015);touch-action:pan-y;user-select:none}
    .album{position:absolute;left:50%;top:50%;height:0;width:0}
    .sleeve,.film,.rivet,.graphic,.spine,.rim,.record{display:block;position:absolute}
    .record{width:534px;height:534px;left:-147px;top:-265px;transform:rotate(13deg);border-radius:50%;
      background:repeating-radial-gradient(circle,#fff1 0 1px,transparent 1.2px 2px,#10081933 2px 3px),conic-gradient(from 13deg,#161620,#505056 21deg,#17171d 41deg,#24232a 68deg,#47474e 79deg,#212123 105deg,#0d0e18 135deg,#3a393e 160deg,#11111a 180deg,#14141c 277deg,#161620);
      box-shadow:inset 0 0 0 2px #121117,inset 0 0 0 4px #363538,inset 0 0 0 6px #101016,0 3px 4px #110c2277,7px 15px 25px #0e02195c}
    .sleeve{top:-282px;left:-337px;width:564px;height:564px;background:var(--accent);box-shadow:0 2px #827d54,0 4px #292527,3px 6px 6px #1a141c66,8px 22px 33px #30253452}
    .spine{left:-3px;top:2px;bottom:0;width:7px;background:linear-gradient(90deg,#211f1e88,#fff5 35%,transparent 87%)}
    .sleeve:before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(5deg,transparent 0 1.5px,#3c341807 1.5px 2px),linear-gradient(154deg,#fff2,transparent 48%,#10062308);
      box-shadow:inset 1px 1px #fff5,inset 0 -2px #16132429;pointer-events:none}
    .sleeve b,.sleeve span.copy{display:block;position:absolute;line-height:1;letter-spacing:-.085em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;bottom:9px;left:19px;width:353px;font-weight:800}
    .sleeve span.copy{font:600 19px/1 'Archivo',Arial,sans-serif;bottom:23px;left:auto;right:22px;width:153px;text-align:right;letter-spacing:-.045em}
    .graphic,.film,.rim{width:438px;height:438px;left:63px;top:15px}
    .film{padding:0;appearance:none;border:0;border-radius:50%;cursor:grab;color:var(--ink);
      background:linear-gradient(127deg,#fff2,transparent 37%,#fff3 37.5%,transparent 58%,transparent 75%,#1813310d 95%);
      box-shadow:0 0 0 .8px #0005,inset 1px 1px 1px 1px #fff9,inset -1px -2px 1px #10101e45,2px 4px 3px #211d302a}
    .film:active{cursor:grabbing}
    .film:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
    .film .graphic{inset:0;pointer-events:none}
    .film:after{content:'';position:absolute;width:18px;height:18px;right:2px;top:210px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 1px #fff3}
    .rim{border-radius:50%;pointer-events:none;
      background:linear-gradient(152deg,#fff2,transparent 24%,transparent 44%,#fff2 46%,transparent 52%,transparent 79%,#fff2);box-shadow:inset 0 0 0 2px #fff2}
    .rivet{width:30px;height:30px;left:267px;top:219px;border-radius:50%;pointer-events:none;
      background:radial-gradient(circle,#25222b 0 21%,#ededea 23%,#51525a 25%,transparent 28%),conic-gradient(#4a4442,#d5d6d4 60deg,#fff 93deg,#55545e 134deg,#aba4a5 168deg,#fffaf0 235deg,#77747b 272deg,#292933 315deg,#4a4442);
      box-shadow:inset 0 0 0 1px #211c24,0 1px 1px #fff7,1px 2px 3px #221f256b}
  `)
  const add=(parent,cl)=>api.el('span',{class:cl},parent)
  const table=add(root,'table'),album=add(table,'album')
  add(album,'record')
  const stock=add(album,'sleeve')
  add(stock,'spine')
  function screen(parent,top){
    const svg=api.svg('svg',{class:'graphic',viewBox:'-219 -219 438 438','aria-hidden':'true'},parent)
    const radius=202,pitch=2*radius/count
    const pieces=[]
    for(let i=0;i<count;i++){
      const x=-radius+pitch*(i+.5),h=Math.sqrt(radius*radius-x*x)
      const curve=(1-(x/radius)**2)*88
      const dx=curve*(top?.91:1)
      pieces.push('M'+x+' '+(-h)+' C'+(x+dx)+' '+(-.47*h)+' '+(x-dx)+' '+(.47*h)+' '+x+' '+h)
    }
    api.svg('path',{d:pieces.join(' '),fill:'none',stroke:'currentColor','stroke-width':pitch*.48},svg)
    if(!top){
      for(let j=0;j<90;j++){
        api.svg('path',{d:'M0 -209v'+(j%5===0?-8:-4),stroke:'currentColor','stroke-width':j%5===0?2:1,transform:'rotate('+(4*j)+')'},svg)
      }
    }
  }
  screen(stock,false)
  const name=String(p.title).slice(0,20)
  api.el('b',{},stock,name).style.fontSize=Math.min(111,659/Math.max(1,name.length))+'px'
  api.el('span',{class:'copy'},stock,p.imprint)
  const film=api.el('button',{class:'film',type:'button','aria-label':'Turn the printed screen'},stock)
  screen(film,true);add(stock,'rim')
  const rivet=add(stock,'rivet')
  let angle=6.9,grip,selection=0
  const stops=[6.9,21,3.8,56,11.8,88]
  function draw(a){
    angle=a
    film.style.transform='rotate('+a+'deg)'
    film.setAttribute('aria-label','Screen angle '+Math.round((a%180+180)%180)+' degrees. Change register')
  }
  function nearest(){
    const a=((angle%180)+180)%180
    let j=0
    stops.forEach((v,i)=>{if(Math.abs(a-v)<Math.abs(a-stops[j]))j=i})
    return j
  }
  function commit(i){
    if(i===selection)return
    selection=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function move(a){
    const from=angle
    api.tween(p.duration*.22,t=>{draw(from+(a-from)*(.5-.5*Math.cos(t*Math.PI)));if(t===1)commit(nearest())})
  }
  function next(){move(Math.floor(angle/180)*180+stops[(nearest()+1)%stops.length])}
  api.resize((w,h)=>{album.style.transform='scale('+Math.min(w/860,h/710)+') rotate(-7deg)'})
  api.on(film,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();film.setPointerCapture(e.pointerId)
    const r=rivet.getBoundingClientRect()
    const cx=r.x+r.width/2,cy=r.y+r.height/2
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,phase:Math.atan2(e.clientY-cy,e.clientX-cx),moved:false}
  })
  api.on(film,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    const a=Math.atan2(e.clientY-grip.cy,e.clientX-grip.cx)
    if(Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>4)grip.moved=true
    const d=a-grip.phase
    if(grip.moved)draw(angle+Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI)
    grip.phase=a
  })
  const end=e=>{
    if(!grip||grip.id!==e.pointerId)return
    if(!grip.moved&&e.type==='pointerup')next()
    else commit(nearest())
    grip=null
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(film,name,end)
  api.on(film,'click',e=>{if(!e.detail)next()})
  api.on(film,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault();move(angle+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?9:1))
  })
  draw(angle)
  function seek(t){draw(4+33*Math.sin(t*Math.PI)**2+7*t)}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit(nearest())})}
  return {seek,play}
}
