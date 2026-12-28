export const meta={
  id:'form-slipcase',title:'Form slipcase',kind:'component',ratio:1.55,
  tags:['architecture','anthology','books','packaging'],
  use:'House three related monographs in one cloth case. Each book pairs a photograph with a geometric study on its reverse.',
  interaction:'Choose a spine to withdraw the book. Tap its face to see the back. Use Left and Right to browse and Escape to return the volume.',
  defaults:{paper:'#d1d1ce',ink:'#171818',accent:'#193da6',font:'Anton, Impact, sans-serif',
    title:'FORM',series:'Concrete studies',names:['Rhythm','Radius','Descent'],
    cloth:['#f0ca2f','#e86242','#84cabb'],images:['@city/0','@city/1','@city/3'],duration:3750}
}

export function mount(root,p,api){
  const get=(values,i)=>values?.length?String(values[i%values.length]):''
  const names=[0,1,2].map(i=>get(p.names,i)||meta.defaults.names[i])
  api.css(`
    .shelf{position:absolute;inset:0;user-select:none;background:linear-gradient(145deg,#fff3,transparent 58%,#23222221)}
    .table{position:absolute;left:50%;top:50%;width:0;height:0}
    .case,.binding,.volume,.piece,.plane,.slot,.seam,.top,.backboard,.pageblock,.fall{display:block;position:absolute}
    button{border:0;appearance:none;background:none;padding:0;cursor:pointer}
    button:focus-visible{outline:4px solid #fff;outline-offset:3px}
    .case{left:-419px;top:-189px;width:328px;height:456px;color:#eff4ed;background-color:var(--accent);z-index:9;
      background-image:repeating-linear-gradient(90deg,transparent 0 1px,#fff1 1px 2px),repeating-linear-gradient(9deg,#10113014 0 1px,transparent 1px 3px);
      box-shadow:inset 1px 1px #fff5,inset -2px -2px #1217294d,2px 6px 6px #10101036}
    .case:before{content:'';position:absolute;inset:0;box-shadow:inset 0 3px 4px #fff2,inset 0 -3px 3px #0001}
    .case b{position:absolute;top:17px;left:19px;width:289px;line-height:1.1;text-align:left;overflow:hidden;font-weight:400;letter-spacing:-.043em;white-space:nowrap}
    .case svg{position:absolute;top:158px;left:20px;width:287px;height:224px}
    .case small,.plane small{position:absolute;left:22px;right:22px;bottom:20px;font:600 19px/1 'Archivo',Arial,sans-serif;letter-spacing:-.04em;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .top{top:-249px;left:-419px;width:328px;height:60px;transform-origin:0 100%;transform:skewX(-67.38deg);z-index:8;
      background:linear-gradient(80deg,#fff2,#fff4),var(--accent);border-top:1px solid #fff4}
    .backboard{left:-269px;top:-249px;width:328px;height:456px;background:var(--accent);box-shadow:6px 16px 21px #19172666}
    .seam{left:-419px;top:207px;width:328px;height:60px;transform-origin:0 100%;transform:skewX(-67.38deg);background:var(--accent);box-shadow:9px 22px 23px #29253566}
    .slot{width:50px;height:456px;transform:skewY(-21.8deg);transform-origin:0 0;background:linear-gradient(90deg,#030710,#111521 72%,#14213e);
      border-block:8px solid color-mix(in srgb,var(--accent),black 26%);box-shadow:inset 0 -5px 8px #000}
    .volume{width:320px;height:436px;perspective:1600px;pointer-events:none}
    .piece{inset:0;transform-style:preserve-3d}
    .plane{display:block;inset:0;background:var(--dye);overflow:hidden;backface-visibility:hidden;transform:translateZ(1px);
      box-shadow:inset 1px 1px #fffa,inset -1px -1px #0004}
    .plane:after,.binding:before{content:'';position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(90deg,#0002,transparent 3%,transparent 93%,#fff2 94.5%,#0002 96%,transparent 97%,#0002),repeating-linear-gradient(7deg,#fff1 0 1px,transparent 1px 4px)}
    .plane img{position:absolute;top:10px;left:10px;width:295px;height:314px;object-fit:cover;filter:grayscale(.95) contrast(1.05);pointer-events:none}
    .plane strong{font-weight:400;line-height:1;letter-spacing:-.03em;position:absolute;left:12px;top:338px;right:14px;text-align:left;white-space:nowrap;overflow:hidden}
    .reverse{transform:rotateY(180deg) translateZ(2px)}
    .reverse svg{position:absolute;top:53px;left:22px;width:276px;height:286px}
    .binding{left:318px;top:0;width:49px;height:436px;transform-origin:0 0;transform:skewY(-21.8deg);background:linear-gradient(90deg,#0001,#fff2 12%,#0001 44%,#0003),var(--dye);
      box-shadow:inset 0 2px 2px #fff6,inset -2px 0 #0005,1px 1px 2px #0005;pointer-events:auto}
    .binding span{position:absolute;left:4px;top:17px;line-height:1;writing-mode:vertical-rl;white-space:nowrap;font-size:39px;letter-spacing:-.02em;overflow:hidden;max-height:342px}
    .binding i{position:absolute;left:10px;bottom:15px;width:28px;height:33px;background:repeating-linear-gradient(90deg,currentColor 0 3px,transparent 3px 6px);transform:skewY(-25deg)}
    .pageblock{left:1px;top:-19px;width:318px;height:19px;transform-origin:0 100%;transform:skewX(-67.38deg);
      background:repeating-linear-gradient(#eee 0 1px,#d1d1cc 1px 2px,#e6e2d5 2px 3px);border-block:3px solid var(--dye)}
    .fall{inset:2px 0 0 2px;background:#1a1b24;box-shadow:3px 6px 10px #10162288,17px 26px 26px #1c182346}
    .piece:focus-visible{outline:4px solid var(--accent)}
    .case:hover:before{box-shadow:inset -4px 0 #fff6}
  `)
  const add=(parent,cl)=>api.el('span',{class:cl},parent)
  const bg=api.el('div',{class:'shelf',role:'group','aria-label':p.series},root),table=add(bg,'table')
  add(table,'backboard');add(table,'seam');add(table,'top')
  function drawing(parent,i){
    const svg=api.svg('svg',{viewBox:'0 0 280 220','aria-hidden':'true'},parent)
    const shape={fill:'none',stroke:'currentColor','stroke-width':2.8}
    for(let k=0;k<15;k++){
      const x=6+k*10,y=7+k*5
      const d=i===0?'M'+x+' 216 L'+(x+105)+' 5 H'+(x+128)+' L'+(x+23)+' 216 Z':
        i===1?'M'+x+' 212 V75 a63 63 0 0 1 126 0 V212':
        i===2?'M8 '+(y+76)+' H94 V'+(y+38)+' H182 V'+y+' H273':
        'M'+x+' 210 V'+(83-k*5)+' L'+(x+87)+' '+(10+k*4)+' V'+(138+k*4)+' Z'
      api.svg('path',{...shape,d},svg)
    }
  }
  const cover=api.el('button',{class:'case',type:'button','aria-label':'Withdraw or replace a book'},table)
  const title=String(p.title).slice(0,20)
  api.el('b',{},cover,title).style.fontSize=Math.min(131,509/Math.max(1,title.length))+'px'
  drawing(cover,-1);api.el('small',{},cover,p.series)
  const books=names.map((name,i)=>{
    const x=-91+i*50,y=-189-i*20
    const slot=add(table,'slot')
    Object.assign(slot.style,{left:x+'px',top:y+'px'})
    const vol=add(table,'volume')
    vol.style.setProperty('--dye',get(p.cloth,i)||meta.defaults.cloth[i])
    Object.assign(vol.style,{left:(x-318)+'px',top:y+10+'px',zIndex:String(6-i)})
    const fall=add(vol,'fall'),page=add(vol,'pageblock')
    const piece=api.el('button',{class:'piece',type:'button','aria-label':'Turn '+name+' over'},vol)
    const front=add(piece,'plane'),back=add(piece,'plane reverse')
    if(p.images?.length)api.el('img',{src:get(p.images,i),alt:'',draggable:false},front)
    api.el('strong',{},front,name).style.fontSize=Math.min(79,480/Math.max(1,name.length))+'px'
    drawing(back,i)
    api.el('small',{},back,p.title+'   /   '+name)
    const binding=api.el('button',{class:'binding',type:'button','aria-label':'Withdraw '+name},vol)
    api.el('span',{},binding,name)
    api.el('i',{},binding)
    api.on(binding,'click',()=>choose(i))
    api.on(piece,'click',()=>{if(current===i)reverse()})
    return {vol,fall,page,piece,binding,x,y}
  })
  let current=1,selected=1,exposure=[0,1,0],flip=0,scale=1,portrait=false
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)))
  function pose(a,f){
    exposure=a;flip=f
    const width=Math.max(...a)
    const shift=portrait?180-52*width:180*(1-width)
    table.style.transform='scale('+(scale*(1.12-.12*width))+') rotate(-7deg) translate('+shift+'px,'+(portrait?-196*width:0)+'px)'
    books.forEach(({vol,fall,page,piece,binding,x,y},i)=>{
      const r=a[i],lift=ease((r-.62)/.38),tilt=f*lift
      const dx=((portrait?96:397)-x)*r,dy=((portrait?192:-211)-y)*r+33*Math.sin(r*Math.PI)
      vol.style.transform='translate('+dx+'px,'+dy+'px) rotate('+lift*12+'deg)'
      vol.style.zIndex=portrait&&lift>.55?'10':r>.07?'8':String(6-i)
      piece.style.transform='rotateY('+tilt*180+'deg)'
      piece.style.pointerEvents=r>.78?'auto':'none';piece.inert=r<=.78
      piece.setAttribute('aria-pressed',String(tilt>.5))
      const edge=1-.78*lift
      binding.style.transform='skewY(-21.8deg) scaleX('+edge+')'
      page.style.transform='skewX(-67.38deg) scaleY('+edge+')'
      binding.style.opacity=page.style.opacity=String(Math.max(0,1-tilt*5))
      binding.inert=tilt>.05
      binding.setAttribute('aria-expanded',String(r>.5))
      fall.style.opacity=r>.01?String(.92*r):'0'
      fall.style.transform='scaleX('+(1-.73*Math.sin(tilt*Math.PI))+')'
    })
  }
  function commit(i){
    if(i===selected||i<0)return
    selected=i;root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
  }
  function choose(i){
    const next=i===current?-1:i
    const a=exposure,f=flip,busy=a.some(v=>v>.01)
    current=next
    api.tween(p.duration*(busy&&next!==-1?.51:.31),t=>{
      const close=ease((t-.18*f)/((next===-1?1:.5)-.18*f))
      const out=ease(busy?(t-.48)/.52:t)
      pose(a.map((x,k)=>k===next?x+(1-x)*out:x*(1-close)),f*(1-ease(t/.18)))
      if(t===1)commit(next)
    })
  }
  function reverse(){
    const a=exposure,f=flip
    api.tween(p.duration*.25,t=>pose(a,f+(Number(f<.5)-f)*ease(t)))
  }
  api.on(cover,'click',()=>choose(current===-1?selected:current))
  api.on(bg,'keydown',e=>{
    if(e.key==='Escape'){cover.focus({preventScroll:true});if(current!==-1)choose(current);return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault()
    const i=((current===-1?selected:current)+(e.key==='ArrowRight'?1:2))%3
    books[i].binding.focus({preventScroll:true});choose(i)
  })
  api.resize((w,h)=>{
    portrait=h>w
    scale=portrait?Math.min(w/746,h/1088):Math.min(w/1040,h/732)
    pose(exposure,flip)
  })
  function seek(t){
    current=t<.42?0:2
    pose([1-ease(t/.36),0,ease((t-.34)/.44)],ease((t-.75)/.25))
  }
  function play(){api.tween(p.duration,t=>{seek(t);if(t===1)commit(2)})}
  return {seek,play}
}
