export const meta={
  id:'guarded-take',title:'Guarded take',kind:'component',ratio:1.21,
  tags:['switch','broadcast','latch','recording'],
  use:'Arm or disarm a recording mode with a hinged switch guard.',
  interaction:'Click the guard or press Enter or Space. The lid lifts before the lever snaps into place.',
  defaults:{paper:'#202222',ink:'#f3ede2',accent:'#ff571d',font:'Barlow Condensed, sans-serif',label:'ARM',armed:false,duration:1080}
}

export function mount(root,p,api){
  api.css(`
  .take{position:absolute;left:50%;top:50%;width:430px;height:510px;transform-origin:center;border:0;padding:0;background:none;cursor:pointer;perspective:1040px;perspective-origin:50% 30%;touch-action:manipulation;user-select:none;outline:none}
  .body{position:absolute;inset:113px 79px 46px;border-radius:28px;background:linear-gradient(125deg,#535457,#303133 28%,#252628);box-shadow:inset 1px 2px 2px #ffffff57,inset -2px -3px 4px #0f0f0f,0 4px 1px #111,3px 13px 15px #0009,8px 26px 52px #0006}
  .take:focus-visible .body{outline:3px solid var(--ink);outline-offset:9px}
  .screw{position:absolute;width:18px;height:18px;border-radius:50%;background:linear-gradient(132deg,#939493,#373939,#161717,#5d6060);box-shadow:0 1px 1px #fff3,0 -1px 2px #111,inset 0 0 0 2px #1115}
  .screw:after{content:'';position:absolute;inset:6px 5px;background:#0e1011;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)}
  .toggle{position:absolute;left:63px;top:50px;width:146px;height:237px;border-radius:60px;background:linear-gradient(180deg,#0d0e0e,#171819);box-shadow:inset 0 5px 8px #000,0 2px 1px #fff3,0 -2px 3px #111}
  .toggle svg{width:100%;height:100%}
  .lamp{position:absolute;bottom:15px;left:108px;width:56px;height:12px;border-radius:9px;background:var(--accent);box-shadow:inset 1px 2px 2px #06060978,inset 0 -2px 1px #fff4,0 0 0 4px #131414,0 2px 1px 4px #5b5e5e}
  .lid{position:absolute;left:124px;top:166px;width:182px;height:240px;transform-origin:50% 0;transform-style:preserve-3d}
  .guard,.inside{position:absolute;inset:0;background:var(--accent);border-radius:8px 8px 20px 20px;backface-visibility:hidden}
  .guard{display:flex;align-items:center;justify-content:center;box-shadow:inset 3px 2px 3px #ffffff69,inset -3px -4px 3px #0004,0 6px 0 color-mix(in srgb,var(--accent),#000 34%),0 14px 14px #0009}
  .guard b{font:800 56px/.9 var(--font);color:#1b1918;max-width:145px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:1px}
  .guard:before,.guard:after{content:'';position:absolute;left:26px;right:26px;height:26px;background:repeating-linear-gradient(0deg,#0004 0 2px,transparent 2px 6px,#fff6 6px 8px,transparent 8px 9px);border-radius:6px}
  .guard:before{top:31px}.guard:after{bottom:24px}
  .inside{transform:rotateX(180deg);background:color-mix(in srgb,var(--accent),#1b120c 45%);box-shadow:inset 0 0 0 9px var(--accent),inset 3px 14px 12px #1009}
  .inside:before{position:absolute;content:'';inset:32px 35px;border:6px solid #0002;border-radius:40px;box-shadow:inset 0 4px 5px #0004,0 5px 4px #fffa}
  .axle{position:absolute;left:106px;top:151px;width:218px;height:30px;border-radius:6px;background:linear-gradient(#252728,#9c9b9b 13%,#fdfaf2 23%,#888883 37%,#353639 74%,#0b0c0c 83%,#7e7e7b);box-shadow:0 5px 7px #0007;pointer-events:none}
  .axle:after{content:'';position:absolute;inset:-1px 44px;border-radius:3px;background:var(--accent);box-shadow:inset 0 4px 4px #fff6,inset 0 -9px 10px #0006,-2px 1px 0 #0009,2px 1px 0 #0009}
  `)
  const hit=api.el('button',{class:'take',type:'button',role:'switch','aria-label':p.label||'Arm recording'},root)
  const body=api.el('div',{class:'body','aria-hidden':'true'},hit)
  for(const [x,y,a] of [[15,14,14],[239,14,55],[15,319,37],[239,319,8]]){
    const bolt=api.el('i',{class:'screw'},body)
    Object.assign(bolt.style,{left:x+'px',top:y+'px',transform:'rotate('+a+'deg)'})
  }
  const socket=api.el('div',{class:'toggle'},body)
  const lamp=api.el('div',{class:'lamp'},body)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 146 237'},socket)
  const chrome=s('linearGradient',{id:'take-chrome'},svg)
  ;['#343532','#c2c2bd','#fffffa','#6e7174','#343737','#b1b2af'].forEach((v,i)=>s('stop',{offset:[0,.13,.28,.59,.79,1][i],'stop-color':v},chrome))
  s('path',{d:'M73 15V31 M64 214a9 9 0 1 1 18 0a9 9 0 1 1 -18 0',fill:'none',stroke:'var(--ink)','stroke-width':3.3},svg)
  s('path',{d:'M21 88L73 58L125 88V148L73 178L21 148Z',fill:'url(#take-chrome)',stroke:'#111','stroke-width':2},svg)
  for(const [r,fill] of [[47,'#18191a'],[44,'url(#take-chrome)'],[34,'#0b0d0f'],[27,'url(#take-chrome)']])s('circle',{cx:73,cy:118,r,fill},svg)
  const arm=s('path',{fill:'url(#take-chrome)',stroke:'#171717','stroke-width':1},svg)
  const grip=s('ellipse',{cx:73,rx:22,ry:12,fill:'#bcbfba',stroke:'#eeebe2','stroke-width':2},svg)
  const lid=api.el('div',{class:'lid','aria-hidden':'true'},hit)
  api.el('b',{},api.el('div',{class:'guard'},lid),p.label)
  api.el('div',{class:'inside'},lid)
  api.el('div',{class:'axle','aria-hidden':'true'},hit)
  const ease=t=>.5-.5*Math.cos(Math.max(0,Math.min(1,t))*Math.PI)
  let pos=p.armed?1:0, goal=pos
  function pose(t){
    pos=t
    const a=112*ease(t/.68)+2.5*Math.sin(Math.PI*Math.min(1,Math.max(0,(t-.67)/.33)))
    lid.style.transform='rotateX('+a+'deg)'
    const v=ease((t-.72)/.18),y=183-130*v
    arm.setAttribute('d','M59 118L51 '+y+'H95L87 118Z')
    grip.setAttribute('cy',y)
    grip.setAttribute('ry',11+10*Math.sin(v*Math.PI))
    lamp.style.filter='brightness('+(.26+.74*v)+')'
    hit.setAttribute('aria-checked',String(v>.5))
  }
  function seek(t){goal=+(p.armed?t<.5:t>=.5);pose(p.armed?1-t:t)}
  function play(){api.tween(p.duration,seek)}
  api.on(hit,'click',()=>{
    const a=pos,b=goal=1-goal
    api.tween(Math.max(120,Math.abs(b-a)*p.duration),t=>pose(a+(b-a)*t))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:b},bubbles:true,composed:true}))
  })
  api.resize((w,h)=>hit.style.transform='translate(-50%,-50%) scale('+Math.min(w/430,h/510)+')')
  pose(pos)
  return {seek,play}
}
