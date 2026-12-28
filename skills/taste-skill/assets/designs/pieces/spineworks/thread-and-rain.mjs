export const meta={
  id:'thread-and-rain',title:'Thread and rain',kind:'component',ratio:1.32,
  tags:['bookbinding','sewing','woodblock','craft'],
  use:'Compare three decorative sewing paths on a set of Japanese print books.',
  interaction:'Pull the spool to the left to sew the binding, or back to release the thread. Tap the cover to try the next path. Use the arrows on either control.',
  defaults:{paper:'#d1cbc3',ink:'#163b39',accent:'#df4127',font:'Newsreader, Georgia, serif',
    images:['@woodcut/1','@woodcut/5','@woodcut/9'],titles:['Sudden Shower','Drum Bridge','Fireworks'],artist:'Hiroshige',duration:3620}
}

export function mount(root,p,api){
  api.css(`
    .bench{position:absolute;inset:0;touch-action:pan-y;user-select:none;background:linear-gradient(142deg,#fff1,transparent 58%,#36261e11)}
    .sample{position:absolute;display:block;left:50%;top:50%;width:924px;height:720px;transform-origin:50% 50%}
    .book,.spool,.silk,.pocket,.pocket img,.trim,.caption,.stamp{position:absolute;display:block}
    .book,.spool{padding:0;appearance:none;background:none;border:0;cursor:pointer}
    .book:focus-visible,.spool:focus-visible{outline:4px solid var(--ink);outline-offset:8px}
    .book{left:351px;top:66px;width:442px;height:579px;background:var(--ink);
      box-shadow:1px 2px #dbcfb6,1px 4px #a09683,1px 6px #ebddbd,1px 8px #cdc4ae,2px 10px var(--ink),0 12px 9px #27160966,10px 24px 33px #3020194d}
    .pocket{inset:9px 10px 10px 86px;box-shadow:0 0 0 1px #1928219c,0 1px 0 #ffffff31;overflow:hidden;background:#d9d4c2}
    .pocket img{inset:0;width:100%;height:100%;object-fit:cover}
    .trim{inset:0;background:repeating-linear-gradient(5deg,transparent 0 2px,#ffffff0d 2px 3px),repeating-linear-gradient(92deg,#15100d08 0 1px,transparent 1px 3px);
      box-shadow:inset 1px 1px #fff3,inset 0 -2px 3px #0005}
    .trim:after{content:'';position:absolute;left:74px;top:0;width:7px;bottom:0;background:linear-gradient(90deg,transparent,#0814127a,#fff2,transparent)}
    .caption{right:25px;top:25px;width:72px;height:292px;background:#f6eed5;color:var(--ink);box-shadow:1px 1px 3px #17170e66}
    .caption b,.caption small{position:absolute;writing-mode:vertical-rl;top:13px;left:8px;height:265px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1;text-align:left;font-weight:400;letter-spacing:-.045em}
    .caption small{left:49px;top:15px;text-transform:uppercase;letter-spacing:.15em;font:500 11px/1 'Archivo',Arial,sans-serif}
    .stamp{right:9px;bottom:16px;width:14px;height:14px;box-shadow:0 0 0 1.8px var(--accent);
      background:repeating-linear-gradient(90deg,var(--accent) 0 1.5px,transparent 1.5px 3px)}
    .spool{width:127px;height:172px;cursor:grab;filter:drop-shadow(2px 6px 3px #2c110d52) drop-shadow(9px 15px 11px #2f1e0e30)}
    .spool:active{cursor:grabbing}
    .spool span{display:block;position:absolute}
    .wood{width:127px;height:45px;border-radius:50%;background:repeating-radial-gradient(ellipse,#bf966c 0 2px,#cda77b 2px 3px,#c1976d 3px 4px);
      box-shadow:inset 0 1px #fff7,0 2px #936a42,0 8px #ab7d4e,0 10px #845832}
    .wood.low{top:117px}
    .wood.high{top:0}
    .wood.high:before{content:'';position:absolute;left:48px;top:14px;width:32px;height:14px;border-radius:50%;background:#50321d;box-shadow:inset 0 3px 4px #231006,0 2px #efd1aa}
    .wind{left:6px;right:6px;top:19px;height:126px;border-radius:50% / 15%;
      background:linear-gradient(90deg,#2c130958,#fff2 23%,transparent 52%,#340e0878),
       repeating-radial-gradient(ellipse 122px 32px at 50% -11px,transparent 0 2px,#58180355 2.3px 3px,#fff3 3.3px 4.3px),var(--accent)}
    .wind:after{content:'';position:absolute;inset:7px 0;background:repeating-linear-gradient(16deg,transparent 0 22px,#4c160c30 22px 24px,#ffece52e 24px 26px);border-radius:50% / 15%}
    .silk{inset:0;pointer-events:none;overflow:visible}
  `)
  const span=(parent,cl)=>api.el('span',{class:cl},parent)
  const area=api.el('div',{class:'bench',role:'group','aria-label':'Sewn editions'},root),sample=span(area,'sample')
  const book=api.el('button',{class:'book',type:'button'},sample),photo=span(book,'pocket')
  const images=(p.images||[]).map(src=>api.el('img',{src,alt:'',draggable:false},photo))
  span(book,'trim')
  const label=span(book,'caption'),title=api.el('b',{},label)
  api.el('small',{},label,p.artist);span(label,'stamp')
  const spool=api.el('button',{class:'spool',type:'button','aria-label':'Draw out the thread'},sample)
  for(const cl of ['wood low','wind','wood high'])span(spool,cl)
  const svg=api.svg('svg',{class:'silk',width:924,height:720,viewBox:'0 0 924 720','aria-hidden':'true'},sample)
  const holes=api.svg('g',{},svg)
  const strand=()=>[['#160b054a',7,1.4,3],['#551708',5.9,0,1.1],['var(--accent)',5.3,0,0],['#ffd6a785',1.25,-.6,-1.1]].map(([stroke,width,x,y])=>
    api.svg('path',{stroke,fill:'none','stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',transform:'translate('+x+' '+y+')'},svg))
  const sewn=strand(),thread=strand()
  const needle=api.svg('g',{},svg)
  for(const [color,y] of [['#120f0c75',3],['#4e4941',0],['#fff9e6',-1]]){
    api.svg('path',{d:'M-75 0 L0 0',fill:'none',stroke:color,'stroke-width':y===-1?1.1:3.3,transform:'translate(0 '+y+')'},needle)
  }
  api.svg('ellipse',{cx:-74,cy:0,rx:5,ry:1.7,fill:'none',stroke:'#c4bcb0','stroke-width':1.4},needle)
  let value=.86,index=-1,scale=1,portrait=false,selected=0,grip,route,total
  const clamp=x=>Math.min(1,Math.max(0,x)),ease=t=>.5-.5*Math.cos(clamp(t)*Math.PI)
  function prepare(i){
    index=i
    const name=String(p.titles?.[i]??meta.defaults.titles[i]).slice(0,32)
    title.textContent=name;title.style.fontSize=Math.min(36,550/Math.max(1,name.length))+'px'
    book.setAttribute('aria-label',name+'. See the next sewn cover')
    images.forEach((img,j)=>{img.style.visibility=j===i%images.length?'visible':'hidden'})
    holes.replaceChildren()
    const points=[]
    function punch(x,y){
      if(points.some(q=>q.x===x&&q.y===y))return
      for(const [color,off] of [['#fff4',1.4],['#101513',0]])api.svg('circle',{cx:x,cy:y+off,r:5.7,fill:color},holes)
    }
    function add(x,y,hole=false){if(hole)punch(x,y);points.push({x,y})}
    add(401,65)
    const gap=i===1?101:82,number=i===1?6:7
    for(let k=0;k<number;k++){
      const y=108+gap*k
      add(401,y,true)
      if(i===0&&k<number-1){
        add(365,y+gap/2,true);add(349,y+gap/2);add(365,y+gap/2);add(401,y+gap)
      }else if(i===1){
        add(369,y-16,true);add(349,y-16);add(369,y-16)
        add(369,y+16,true);add(349,y+16);add(369,y+16);add(401,y)
      }else{
        add(349,y);add(401,y)
        if(i===2&&k<number-1){add(365,y+gap*.5,true);add(401,y+gap)}
      }
    }
    add(401,644)
    route=points;total=0
    points.forEach((pt,j)=>{
      if(j)total+=Math.hypot(pt.x-points[j-1].x,pt.y-points[j-1].y)
      pt.d=total
    })
    for(const node of sewn){
      node.setAttribute('d','M'+points.map(pt=>pt.x+' '+pt.y).join('L'))
      node.setAttribute('stroke-dasharray',total+' '+(total+1))
    }
  }
  function draw(v,i){
    if(index!==i)prepare(i)
    value=clamp(v)
    const length=value*total
    const j=Math.max(1,route.findIndex(k=>k.d>=length))
    const a=route[j-1],b=route[j],q=(length-a.d)/(b.d-a.d||1)
    const x=a.x+(b.x-a.x)*q,y=a.y+(b.y-a.y)*q
    const sx=portrait?355-54*value:237-108*value,sy=portrait?758+14*Math.sin(value*3.1):343+62*Math.sin(value*3.1)
    const angle=Math.atan2(y-sy,x-sx)*.58
    const xe=x-76*Math.cos(angle),ye=y-76*Math.sin(angle)
    needle.setAttribute('transform','translate('+x+' '+y+') rotate('+(angle*180/Math.PI)+')')
    needle.style.visibility=value===1?'hidden':'visible'
    spool.style.left=(sx-63)+'px';spool.style.top=(sy-87)+'px'
    spool.style.transform='rotate('+(-11-19*value)+'deg)'
    spool.setAttribute('aria-label','Thread tension, '+Math.round(value*100)+' percent')
    for(const node of sewn)node.setAttribute('stroke-dashoffset',total-length)
    const dx=value===1?x:xe,dy=value===1?y:ye
    for(const node of thread)node.setAttribute('d','M'+(sx+42)+' '+(sy+10)+' C'+(sx+157)+' '+(sy+119)+' '+(dx-169)+' '+(dy+82)+' '+dx+' '+dy)
  }
  function commit(){
    if(index===selected)return
    selected=index;root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  function change(direction){
    const from=value,old=index,next=(index+direction+3)%3
    api.tween(p.duration*.66,t=>{
      if(t<.42)draw(from*(1-ease(t/.42)),old)
      else draw(ease((t-.42)/.58),next)
      if(t===1)commit()
    })
  }
  function pull(v){
    const start=value
    api.tween(p.duration*.23,t=>draw(start+(v-start)*ease(t),index))
  }
  api.on(book,'click',()=>change(1))
  api.on(spool,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();spool.setPointerCapture(e.pointerId)
    grip={id:e.pointerId,x:e.clientX,from:value,moved:false}
  })
  api.on(spool,'pointermove',e=>{
    if(!grip||grip.id!==e.pointerId)return
    const delta=grip.x-e.clientX
    if(Math.abs(delta)>4)grip.moved=true
    if(grip.moved)draw(grip.from+delta/(138*scale||1),index)
  })
  function end(e){
    if(!grip||grip.id!==e.pointerId)return
    if(!grip.moved&&e.type==='pointerup')pull(value>.97?.05:1)
    grip=null
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(spool,name,end)
  api.on(spool,'click',e=>{if(!e.detail)pull(value>.97?.05:1)})
  api.on(area,'keydown',e=>{
    if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
    e.preventDefault()
    if(e.target===book)change(/Right|Down/.test(e.key)?1:-1)
    else pull(clamp(value+(/Left|Up/.test(e.key)?.2:-.2)))
  })
  api.resize((w,h)=>{
    portrait=h>w
    scale=portrait?Math.min(w/708,h/972):Math.min(w/924,h/760)
    sample.style.transform='translate(-50%,-50%) scale('+scale+') '+(portrait?'rotate(3deg) translate(-75px,-90px)':'rotate(6deg)')
    if(index>=0)draw(value,index)
  })
  draw(value,0)
  function seek(t){draw(t<.39?1-ease(t/.39):ease((t-.39)/.61),t<.39?0:1)}
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit()})}
  return {seek,play}
}
