export const meta = {
  id:'night-bloom-invitation',title:'Night bloom invitation',kind:'component',ratio:1.41,
  tags:['invitation','paper','flowers','gathering'],
  use:'Tuck the time and address of a garden supper into a lined envelope.',
  interaction:'Pull up the print, tap it or press Enter. Slide it down or use Escape to tuck it back.',
  defaults:{
    paper:'#957898',ink:'#260c22',accent:'#eadcf3',font:'Instrument Serif, Georgia, serif',
    stock:'#59254a',foil:'#edd2a5',images:['@garden/0'],subject:'Night bloom',
    invitation:'A garden supper for Mira',when:'Friday, June 21   ·   7 pm',
    place:'The Glasshouse',address:'18 Franklin Lane, West End',duration:1250
  }
}
export function mount(root,p,api) {
  root.style.setProperty('--stock',p.stock)
  root.style.setProperty('--foil',p.foil)
  api.css(`
    .desk{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;
      background:linear-gradient(126deg,#fff3,transparent 37%,#19001b35),repeating-linear-gradient(45deg,transparent 0 2px,#ffffff05 2px 3px)}
    .mailer{font-size:min(.87cqw,.946cqh);position:relative;width:100em;height:88em;padding:0;
      appearance:none;border:0;background:none;cursor:grab;user-select:none;touch-action:pan-x;isolation:isolate}
    .mailer:active{cursor:grabbing}.mailer:focus-visible{outline:2px solid var(--accent);outline-offset:1em}
    .back,.pocket{position:absolute;inset:35% 0 -3%;pointer-events:none}
    .back{background:linear-gradient(182deg,#0002,#0006),var(--stock);box-shadow:0 .2em .5em #240e223b,1em 2em 3em -1em #16051499}
    .print{position:absolute;left:8%;top:0;width:84%;height:100%;overflow:hidden;
      background:var(--accent);box-shadow:.25em .8em 1.4em -.4em #16081270;pointer-events:none}
    .bloom{position:relative;height:63.5%;overflow:hidden;background:var(--ink)}
    .bloom img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 49%}
    .bloom:after{content:'';position:absolute;inset:0;background:linear-gradient(0deg,#090307cc,#16051002 72%)}
    .heading{position:absolute;z-index:1;bottom:19.5%;left:3%;width:94%;color:var(--accent);letter-spacing:-.043em;
      white-space:nowrap;line-height:1.18;text-align:center;overflow:hidden;text-overflow:ellipsis}
    .invite,.where,.address,.when{position:absolute;left:4%;width:92%;text-align:center;white-space:pre;overflow:hidden;text-overflow:ellipsis}
    .invite{top:65%;font-size:4em}.where{top:76%;font-size:6.25em;letter-spacing:-.02em}
    .when,.address{font:500 2.37em/1.2 'DM Sans',sans-serif;letter-spacing:.07em}
    .when{top:71.5%}.address{top:86%}
    .pocket{filter:drop-shadow(0 -.26em .22em #16041522)}
    .pocket i{position:absolute;inset:0;background:linear-gradient(35deg,#0004,#fff1),var(--stock);clip-path:polygon(0 0,58% 53%,0 100%)}
    .pocket i:nth-child(2){transform:scaleX(-1);background:linear-gradient(30deg,#0006,#0001),var(--stock)}
    .pocket i:last-of-type{background:linear-gradient(120deg,#fff1,#0001),var(--stock);clip-path:polygon(0 99%,48% 27%,50% 26%,52% 27%,100% 99%,100% 100%,0 100%)}
    .pocket svg{position:absolute;width:20%;height:auto;left:40%;top:45%;color:var(--foil)}
    @container (max-aspect-ratio: 1/1){.mailer{font-size:.86cqw;height:100em}.invite{font-size:5em}.where{font-size:7.3em}.address,.when{font-size:3.05em}}
  `)
  const desk=api.el('div',{class:'desk'},root)
  const envelope=api.el('button',{class:'mailer',type:'button','aria-label':p.subject+', '+p.invitation},desk)
  const back=api.el('span',{class:'back'},envelope)
  const print=api.el('span',{class:'print'},envelope)
  const flower=api.el('div',{class:'bloom'},print)
  if(p.images[0])api.el('img',{src:p.images[0],alt:'',draggable:false},flower)
  const heading=api.el('div',{class:'heading'},flower,p.subject)
  heading.style.fontSize=Math.min(17.2,162/Math.max(1,String(p.subject).length))+'em'
  for(const [key,value] of [['invite',p.invitation],['when',p.when],['where',p.place],['address',p.address]]) {
    api.el('span',{class:key},print,value)
  }
  const front=api.el('span',{class:'pocket','aria-hidden':true},envelope)
  for(let i=0;i<3;i++) api.el('i',{},front)
  const seal=api.svg('svg',{viewBox:'-52 -48 104 96',stroke:'currentColor',fill:'none','stroke-width':1},front)
  for(let i=0;i<7;i++){
    const a=api.svg('g',{transform:`rotate(${(i-3)*20})`},seal)
    api.svg('path',{d:'M0 13 Q-15 -13 0 -41 Q14 -12 0 13 Z M0 12 L0 -31'},a)
    api.svg('circle',{cy:-45,r:1.6,fill:'currentColor'},a)
  }
  api.svg('path',{d:'M0 11 C-34 10 -37 32 -17 29 S1 -2 23 5 C44 12 23 43 -2 12 L-3 43 M0 12 L3 43'},seal)
  let amount=0,drag=null,expanded=false
  const clamp=x=>Math.max(0,Math.min(1,x))
  function position(v) {
    amount=clamp(v)
    const lift=Math.sin(Math.PI*amount)
    envelope.style.transform=`rotate(${-5.5+5.5*amount}deg)`
    print.style.transform=`translate(${2.8*lift}%,${-1-4*lift}%) rotate(${2.4*(1-amount)+4*lift}deg)`
    for(const part of [back,front])part.style.transform=`translateY(${amount*93-22*amount**3}%)`
    expanded=amount>.55
    envelope.setAttribute('aria-expanded',expanded)
    envelope.setAttribute('aria-label',[p.subject,p.invitation,...(expanded?[p.when,p.place,p.address]:[])].join(', '))
  }
  const smooth=t=>t*t*(3-2*t)
  function seek(t){position(smooth(t))}
  function play(){api.tween(p.duration,seek)}
  function set(open){
    const from=amount
    api.tween(p.duration*.66*Math.abs(+open-from),t=>{
      position(from+(+open-from)*smooth(t))
      if(t===1) root.dispatchEvent(new CustomEvent('select',{detail:{index:+open},bubbles:true,composed:true}))
    })
  }
  api.on(envelope,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,y:e.clientY,start:amount,h:Math.max(1,envelope.clientHeight*.46)}
    envelope.setPointerCapture(e.pointerId)
  })
  api.on(envelope,'pointermove',e=>{
    if(e.pointerId===drag?.id)position(drag.start+(drag.y-e.clientY)/drag.h)
  })
  api.on(envelope,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const dy=drag.y-e.clientY
    drag=null
    set(Math.abs(dy)<5?!expanded:Math.abs(dy)>18?dy>0:amount>.5)
  })
  api.on(envelope,'lostpointercapture',()=>{if(drag){set(drag.start>.5);drag=null}})
  api.on(envelope,'click',e=>{if(!e.detail)set(!expanded)})
  api.on(envelope,'keydown',e=>{
    if(['ArrowUp','ArrowDown','Escape'].includes(e.key)){e.preventDefault();set(e.key==='ArrowUp')}
  })
  seek(0)
  return {seek,play}
}
