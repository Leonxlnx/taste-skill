export const meta={
  id:'fret-acoustic',title:'Perforated steel',kind:'layout',brand:'FRET',role:'chooser',
  tags:['acoustics','materials','manufacture','print'],parts:['chladni-cut','weight-piston'],ratio:1.55,
  use:'Select an acoustic mode for a screen-printed speaker grille, then inspect the pattern before or after punching.',
  interaction:'Scrub across the plate, pick two mode numbers, or switch between solid steel and perforated metal.',
  defaults:{brandName:'FRET',paper:'#e3e5e9',ink:'#111115',accent:'#fa321b',font:'Unbounded, Arial, sans-serif',
    brand:'FRET',product:'Chladni speaker grille',finish:'Screen print on steel',modes:[[1,2],[2,5],[3,7],[4,6],[5,9]],duration:4800}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const lettering=p.brand===meta.defaults.brand?brandName.toUpperCase():p.brand
  api.css(`
    .table{position:absolute;inset:0;isolation:isolate}
    .name{position:absolute;top:50%;left:13%;width:96cqh;height:min(46cqh,34cqw);transform:translate(-50%,-50%) rotate(-90deg);pointer-events:none}
    .blank{position:absolute;left:60%;top:46.5%;width:min(69cqw,102cqh);height:min(50.37cqw,74.46cqh);
      transform:translate(-50%,-50%) perspective(275cqh) rotateX(6deg) rotateZ(-6deg);transform-origin:56% 50%}
    .print{position:absolute;inset:0}
    .steel{position:absolute;right:0;top:0;width:73%;height:100%;isolation:isolate;pointer-events:none;
      box-shadow:inset 0 1px 0 #fff,inset 1px 0 1px #ffffff90,inset 0 -2px 2px #1213199a,
        .03cqmin .13cqmin #52545b,.03cqmin .3cqmin #74767e,.05cqmin .54cqmin #373941,
        .07cqmin .65cqmin #14171b,.1cqmin 1.1cqmin .81cqmin -.4cqmin #10121a91,
        .63cqmin 3.2cqmin 2.98cqmin -1.14cqmin #24272b66,1.3cqmin 4.8cqmin 6cqmin -2cqmin #10182447}
    .steel::after,.shine,.steel::before,.mesh{content:'';position:absolute;inset:0}
    .steel::before{background:repeating-linear-gradient(3deg,#fff1 0 1px,#1111 1px 2px,transparent 2px 4px);opacity:.69}
    .steel::after{border:1px solid #fff4;box-shadow:inset .09cqmin .1cqmin .05cqmin #fff8,inset -.04cqmin -.05cqmin #0006}
    .mesh{background:radial-gradient(circle,#111319 0 20%,#10101375 22%,#fff5 27%,transparent 34%) 0 0/1.125% 1.125%;mask-image:linear-gradient(to right,#000 0 50%,transparent 50%);mask-size:200% 100%}
    .shine{background:linear-gradient(119deg,#fff1 4%,#87879613 26%,#fff3 34%,#ffffff0d 48%,#1518230b 72%,#ffffff1d);
      transform:translateZ(0)}
    .socket{position:absolute;width:3.85%;aspect-ratio:1;border-radius:50%;background:conic-gradient(from 25deg,#26282d,#fbfcff,#acb1bc,#41434b,#f2f5fc,#a1a7b3,#26282d);
      box-shadow:inset .05cqmin .06cqmin .11cqmin #000,.08cqmin .09cqmin .09cqmin #fff9}
    .socket::before{content:'';position:absolute;inset:11%;border-radius:50%;background:linear-gradient(110deg,#5d6371,#f0f3f5 26%,#c6cad1 41%,#71757e 87%,#d1d6dd);box-shadow:.07cqmin .11cqmin .08cqmin #14141e91}
    .socket::after{content:'';position:absolute;inset:30%;clip-path:polygon(25% 7%,75% 7%,100% 50%,75% 93%,25% 93%,0 50%);
      background:linear-gradient(125deg,#04050a 10%,#383a40 54%,#15171a 55% 78%,#565c68 80%);transform:rotate(var(--turn))}
    .spec{position:absolute;left:27%;right:5.5%;bottom:3.3%;display:flex;align-items:center;justify-content:space-between;gap:2%;font-family:'Archivo',Arial,sans-serif}
    .material{min-width:0;max-width:62%}
    .material strong,.material span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .material strong{font-size:min(2.4cqw,3.8cqh);font-weight:770;letter-spacing:-.06em;line-height:1.1}
    .material span{font-size:min(1.34cqw,2.4cqh);letter-spacing:-.022em;line-height:1.4}
    .spec button{padding:.32em 0;display:flex;align-items:center;justify-content:center;gap:.56em;background:transparent;cursor:pointer;border:none;font-size:min(1.7cqw,2.8cqh);font-weight:670;letter-spacing:-.045em;line-height:1.15}
    .spec button svg{width:1.47em;height:1.47em;fill:currentColor;flex:none}
    .spec button:hover span{text-decoration:underline;text-underline-offset:.18em}
    @container(max-aspect-ratio:5/4){
      .name{top:11.5%;left:50%;width:min(99cqw,116cqh);height:27cqh;transform:translate(-50%,-50%)}
      .blank{left:50%;top:55%;width:min(86cqw,52cqh);height:min(111.6883cqw,67.5325cqh);transform-origin:center;transform:translate(-50%,-50%) perspective(190cqh) rotateX(4deg) rotateZ(-5deg)}
      .steel{width:100%;height:77%}
      .spec{left:6%;right:6%;bottom:4%;gap:3%}
      .material strong{font-size:min(5.2cqw,3.2cqh);letter-spacing:-.04em}
      .material span{font-size:min(4.04cqw,2.26cqh)}
      .spec button{font-size:min(4.28cqw,2.46cqh);min-height:min(44px,6.6cqh)}
    }
    @container(max-aspect-ratio: 1/2){
      .name{top:14%;height:25cqh}
      .blank{top:54%}
      .spec{bottom:7%}
    }
    @container(min-aspect-ratio:2/1){
      .name{left:17%;height:57cqh}
      .spec{left:35%;right:15%}
    }
  `)
  const table=api.el('div',{class:'table'},root)
  const name=api.el('div',{class:'name'},table)
  const stamp=api.part('weight-piston',name,{text:lettering,font:p.font,paper:'transparent',ink:p.ink,accent:p.accent})
  stamp.seek(1)
  const blank=api.el('div',{class:'blank'},table)
  const art=api.el('div',{class:'print'},blank)
  const pattern=api.part('chladni-cut',art,{paper:p.paper,ink:p.ink,accent:p.accent,modes:p.modes,duration:p.duration})
  const face=api.el('div',{class:'steel','aria-hidden':'true'},blank)
  const holes=api.el('div',{class:'mesh'},face)
  const sheen=api.el('div',{class:'shine'},face)
  for(const [x,y,a] of [[3,3,7],[93.15,3,25],[3,93.15,52],[93.15,93.15,15]]){
    const bolt=api.el('div',{class:'socket'},face)
    bolt.style.left=x+'%'
    bolt.style.top=y+'%'
    bolt.style.setProperty('--turn',a+'deg')
  }
  const spec=api.el('div',{class:'spec'},table)
  const title=api.el('div',{class:'material'},spec)
  api.el('strong',{},title,p.product)
  api.el('span',{},title,p.finish)
  const toggle=api.el('button',{type:'button'},spec)
  const icon=api.svg('svg',{viewBox:'0 0 30 30','aria-hidden':'true'},toggle)
  for(let i=0;i<16;i++)api.svg('circle',{cx:3+8*(i%4),cy:3+8*Math.floor(i/4),r:2.55},icon)
  const change=api.el('span',{},toggle)
  let amount=0,target=0
  function punch(v){
    amount=v
    holes.style.maskPosition=(1-v)*100+'% 0'
    sheen.style.backgroundPosition=v*100+'% 0'
    const next=v>.5?'Solid sheet':'Punch grille'
    if(change.textContent!==next)change.textContent=next
  }
  function light(u){
    sheen.style.backgroundSize='180% 100%'
    sheen.style.backgroundPosition=(100*u)+'% 0'
  }
  api.on(toggle,'click',()=>{
    const from=amount
    target=1-target
    const to=target
    api.tween(685,t=>{
      const v=from+(to-from)*t*t*(3-2*t)
      punch(v)
      light(v)
    })
  })
  function interrupt(){
    api.stop()
    target=Math.round(amount)
    punch(target)
    light(target)
    stamp.seek(1)
  }
  api.on(art,'pointerdown',interrupt,{capture:true})
  api.on(art,'keydown',interrupt,{capture:true})
  api.on(art,'select',()=>{
    interrupt()
    api.tween(1100,t=>{stamp.seek(t);light(.5-.5*Math.cos(t*2*Math.PI))})
  })
  function seek(t){
    pattern.seek(t)
    stamp.seek(t)
    const u=Math.max(0,Math.min(1,(t-.57)/.32))
    punch(u*u*(3-2*u))
    target=Math.round(amount)
    light(t)
  }
  punch(0)
  light(.16)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
