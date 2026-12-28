export const meta={
  id:'counterweight-prints',title:'Counterweight prints',kind:'component',ratio:1.75,
  tags:['posters','print store','paper roll','mechanical'],
  use:'Hang a set of three exhibition posters on a common rail. Compare the complete compositions by lowering them separately.',
  interaction:'Pull a weighted edge down or up, or click a print to lower it and rewind its neighbours. Use Up and Down to set height and Left and Right to switch prints.',
  defaults:{paper:'#a3acaf',ink:'#1a2526',accent:'#b58556',font:'Barlow Condensed, Impact, sans-serif',
    images:['@prints/9','@prints/6','@prints/0'],titles:['Breaks','Refraction','Everyday Concrete'],duration:3750}
}

export function mount(root,p,api){
  const names=[0,1,2].map(i=>String(p.titles?.[i]??meta.defaults.titles[i]))
  api.css(`
    .gallery{position:absolute;inset:0;user-select:none;background:linear-gradient(154deg,#fff3,transparent 58%,#1122281a)}
    .hang{position:absolute;left:50%;top:50%;width:0;height:0}
    .rail,.mount,.roller,.button,.print,.wood,.rod,.eye,.ribbon,.knob,.shade,.surface,.radius,.batten,.hook,.string{position:absolute;display:block}
    .rail{width:1038px;height:20px;left:-519px;top:-231px;border-radius:4px;
      background:linear-gradient(#1b1b19,#949591 11%,#f0efed 21%,#6b6967 29%,#b5b4ac 41%,#3a3b37 70%,#1e221d 84%,#b3b0a7);
      box-shadow:0 2px 3px #0005,3px 14px 8px #17262744}
    .mount{top:-246px;width:50px;height:50px;border-radius:50%;background:radial-gradient(circle,#262929 0 42%,#464947 50%,#b0b0aa 53%,#484c4e 58%,var(--ink) 61%);
      box-shadow:inset 1px 2px #fff3,2px 4px 5px #1718154a}
    .button{width:304px;top:-246px;cursor:ns-resize;touch-action:manipulation;padding:0;border:0;appearance:none;background:none;transform-origin:50% 20px}
    .button:focus-visible{outline:3px solid var(--ink);outline-offset:9px}
    .button *{pointer-events:none}
    .print,.shade{left:6px;top:24px;width:292px}
    .print{background:#e8e4d7;overflow:hidden}
    .print img{position:absolute;top:0;left:0;width:292px;height:100%;object-fit:fill;max-width:none;transform-origin:0 0}
    .shade{background:#171f20;opacity:.29;box-shadow:6px 15px 19px #101e21;transform:translate(3px,8px);filter:blur(7px)}
    .surface{inset:0;
      background:linear-gradient(90deg,#18171d26,transparent 1.5%,transparent 93%,#fff2 99%,#15191c20),linear-gradient(180deg,#13101459,transparent 36px,transparent 87%,#f7f5ea2b 96%,#33170829);
      box-shadow:inset 0 0 0 .8px #0001}
    .roller{top:0;left:2px;right:2px;height:46px;z-index:2;border-radius:2px;
      background:repeating-linear-gradient(2deg,#4829100d 0 2px,transparent 2.5px 5px),linear-gradient(180deg,#4422093b,#fff3 26%,transparent 46%,#2d170b47 85%,#291a0ea1),var(--accent);
      box-shadow:inset 0 1px #fff8,0 2px 5px #130a034f}
    .roller b{position:absolute;display:block;left:25px;right:25px;top:8px;line-height:1;text-align:left;color:var(--ink);letter-spacing:-.025em;font-size:26px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .roller:before,.roller:after{content:'';position:absolute;left:-3px;top:-1px;height:48px;width:10px;border-radius:2px;
      background:linear-gradient(#191b19,#9a9996 18%,#333734 29%,#646861 49%,var(--ink) 82%,#101610);
      box-shadow:1px 0 3px #1c151363}
    .roller:after{left:auto;right:-3px}
    .button .batten{pointer-events:auto;touch-action:pan-x;left:0;top:auto;width:304px;height:23px;border-radius:2px;z-index:2;
      background:repeating-linear-gradient(1deg,transparent 0 3px,#431f100c 4px),linear-gradient(#fff5,#ffffff1a 33%,#36190017 57%,#200e024f 88%,#492714ae),var(--accent);
      box-shadow:inset 0 1px #fff8,1px 2px 3px #1117,3px 9px 13px #13171737}
    .batten:after{content:'';position:absolute;inset:3px 6px;background:radial-gradient(circle at 5px 50%,#fff8 0 1px,#402812 2px 3px,transparent 4px),radial-gradient(circle at calc(100% - 5px) 50%,#fff8 0 1px,#402812 2px 3px,transparent 4px)}
    .string{width:29px;height:60px;top:14px;left:137px;border:3px solid #393326;border-radius:0 0 50% 50%;border-top:none;
      transform-origin:50% 0;box-shadow:2px 2px 2px #18170730}
    .knob{left:133px;top:51px;height:26px;width:38px;z-index:3;transform-origin:50% -38px;
      background:linear-gradient(90deg,#111513,#62635e 22%,#252a27 57%,#141817 95%);clip-path:polygon(15% 0,85% 0,100% 100%,0 100%)}
    .knob:after{content:'';position:absolute;width:18px;height:5px;border-radius:4px;background:#a5a18e;top:12px;left:10px}
  `)
  const span=(parent,cl)=>api.el('span',{class:cl},parent)
  const area=api.el('div',{class:'gallery',role:'group','aria-label':'Hanging posters'},root),hang=span(area,'hang')
  for(const x of [-530,480])span(hang,'mount').style.left=x+'px'
  span(hang,'rail')
  const closed=[.58,.46,.39]
  let values=[.58,1,.39],scale=1,selected=1,grip
  const clamp=x=>Math.min(1,Math.max(.16,x)),ease=t=>.5-.5*Math.cos(Math.min(1,Math.max(0,t))*Math.PI)
  const pieces=names.map((name,i)=>{
    const node=api.el('button',{class:'button',type:'button','aria-label':name},hang)
    node.style.left=(-152+(i-1)*326)+'px'
    const shade=span(node,'shade'),print=span(node,'print')
    const img=p.images?.length?api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},print):null
    span(print,'surface')
    api.el('b',{},span(node,'roller'),name)
    const batten=span(node,'batten'),cord=span(batten,'string'),knob=span(batten,'knob')
    const row={node,shade,print,img,batten,cord,knob,full:365}
    if(img)api.on(img,'load',()=>{
      row.full=Math.min(466,Math.max(260,292*img.naturalHeight/(img.naturalWidth||1)))
      draw(values)
    })
    api.on(node,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      api.stop();node.setPointerCapture(e.pointerId)
      grip={id:e.pointerId,y:e.clientY,a:values[i],moved:false}
    })
    api.on(node,'pointermove',e=>{
      if(!grip||grip.id!==e.pointerId)return
      const d=e.clientY-grip.y
      if(Math.abs(d)>4)grip.moved=true
      if(grip.moved)draw(values.map((v,k)=>i===k?clamp(grip.a+d/(scale*row.full||1)):v))
    })
    const end=e=>{
      if(!grip||grip.id!==e.pointerId)return
      const tap=!grip.moved&&e.type==='pointerup';grip=null
      if(tap)choose(i)
      else commit(i)
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(node,name,end)
    api.on(node,'click',e=>{if(!e.detail)choose(i)})
    api.on(node,'keydown',e=>{
      if(!/^Arrow(Left|Right|Up|Down)$/.test(e.key))return
      e.preventDefault()
      if(/Up|Down/.test(e.key)){
        const target=values.map((v,j)=>j===i?clamp(v+(/Up/.test(e.key)?-.18:.18)):v)
        move(target,i)
      }else{
        const j=(i+(/Right/.test(e.key)?1:2))%3
        pieces[j].node.focus({preventScroll:true});choose(j)
      }
    })
    return row
  })
  function draw(a,swing=0){
    values=a
    pieces.forEach(({node,full,shade,print,img,batten,cord,knob},i)=>{
      const h=full*a[i],k=swing*(i===1?-1:1)
      node.style.height=(h+113)+'px'
      shade.style.height=print.style.height=(h+21)+'px'
      if(img){
        img.style.height=full+'px'
        img.style.transform='translateY('+(21+h-full)+'px)'
      }
      batten.style.top=(h+44)+'px'
      cord.style.transform=knob.style.transform='rotate('+k*16+'deg)'
      node.style.transform='rotate('+(k*.85)+'deg)'
      node.setAttribute('aria-expanded',String(a[i]>.95))
      node.setAttribute('aria-label',names[i]+', '+Math.round(a[i]*100)+' percent unrolled')
    })
  }
  function commit(i){
    if(i===selected)return
    selected=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function move(target,i){
    const from=values
    api.tween(p.duration*.3,t=>{
      draw(from.map((v,j)=>v+(target[j]-v)*ease(t)),Math.sin(4*Math.PI*t)*Math.sin(Math.PI*t)*.78)
      if(t===1)commit(i)
    })
  }
  function choose(i){move(closed.map((v,k)=>i===k?(values[i]>.98?.26:1):v),i)}
  api.resize((w,h)=>{scale=Math.min(w/1144,h/657);hang.style.transform='scale('+scale+') translateY(-10px)'})
  draw(values)
  function seek(t){
    const a=ease(t/.48),b=ease((t-.52)/.48)
    draw([1-.42*a,.46+.54*(a-b),.39+.61*b],Math.sin(7*Math.PI*t)*Math.sin(Math.PI*t)*.67)
  }
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit(2)})}
  return {seek,play}
}
