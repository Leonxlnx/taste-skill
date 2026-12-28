export const meta = {
  id:'sunflower-parallax',title:'Sunflower parallax',kind:'component',ratio:1.55,
  tags:['botanical engraving','glass','Sunflower Galaxy','layering'],
  use:'Superimpose a botanical etching on a photograph of the Sunflower Galaxy, or slide the two glass plates apart to read each image separately.',
  interaction:'Pull the plates together, tap to separate them, or use the arrows. Home aligns the plates and End separates them.',
  defaults:{paper:'#d7d2e0',ink:'#312636',accent:'#b37a33',font:'Newsreader, Georgia, serif',
    images:['@cosmos/7'],text:'Sunflower',duration:3400}
}

export function mount(root,p,api){
  api.css(`
    .gallery{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;overflow:hidden;
      background:linear-gradient(123deg,#fff7,transparent 58%,#65557720)}
    .gallery:active{cursor:grabbing}
    .gallery:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .negative,.etch,.rack,.surface,.catch,.bevel,.bloom,.name{position:absolute;pointer-events:none}
    .rack{left:50%;top:50%;transform-style:preserve-3d;aspect-ratio:1}
    .negative,.etch{inset:0;transform-style:preserve-3d}
    .bevel,.surface,.catch{inset:0}
    .bevel{transform:translateZ(-.62cqmin);outline:1px solid #7364766e;
      background:linear-gradient(142deg,#fff7 5%,#ae9fb730 22%,#8c7d901f);box-shadow:.8cqmin 1.2cqmin 1.3cqmin #25132624,2.4cqmin 3.6cqmin 5.2cqmin #3727332b}
    .surface{outline:1px solid #fffd;background:linear-gradient(126deg,#fff8,#ede5f025 49%,#fff5);
      box-shadow:inset .39cqmin .4cqmin .32cqmin #fffe,inset -.32cqmin -.23cqmin .15cqmin #54426088}
    .negative img{display:block;position:absolute;left:2.4%;top:2.4%;width:95.2%;height:95.2%;object-fit:cover}
    .negative .surface{background:var(--ink)}
    .catch{background:linear-gradient(117deg,transparent 32%,#fff3 43%,#fff8 47%,#fff2 52%,transparent 55%);
      background-size:300% 100%;mix-blend-mode:screen;opacity:.46}
    .bloom{left:4%;top:2.2%;width:92%;height:84%;filter:drop-shadow(.08cqmin .1cqmin .1cqmin #4f2c1740)}
    .name{width:100%;bottom:5%;left:0;text-align:center;line-height:1;font-family:var(--font);letter-spacing:-.043em;font-weight:450;
      text-shadow:.04em .04em .07em #fff8;white-space:nowrap}
    @container (aspect-ratio < 1){.gallery{cursor:ns-resize}}
  `)
  const gallery=api.el('div',{class:'gallery',tabindex:'0',role:'slider','aria-label':p.text+' photographic and botanical plate separation','aria-valuemin':'0','aria-valuemax':'100'},root)
  const rack=api.el('div',{class:'rack','aria-hidden':'true'},gallery)
  function pane(cls){
    const box=api.el('div',{class:cls},rack)
    api.el('div',{class:'bevel'},box)
    const surface=api.el('div',{class:'surface'},box)
    const catchlight=api.el('div',{class:'catch'},box)
    return {box,surface,catchlight}
  }
  const negative=pane('negative'),etching=pane('etch')
  api.el('img',{src:p.images[0],alt:'',draggable:false},negative.surface)
  const svg=api.svg('svg',{class:'bloom',viewBox:'-222 -222 444 444'},etching.surface)
  const defs=api.svg('defs',{},svg)
  const foil=api.svg('linearGradient',{id:'sunflower-foil',x1:'5%',y1:'3%',x2:'83%',y2:'100%',gradientUnits:'userSpaceOnUse',gradientTransform:'translate(-230 -230)'},defs)
  for(const [offset,c] of [[0,'var(--ink)'],[.21,'var(--accent)'],[.42,'#ede5b5'],[.58,'var(--accent)'],[1,'var(--ink)']])api.svg('stop',{offset,'stop-color':c},foil)
  api.svg('path',{id:'sunflower-ray',d:'M0 -72 C-13 -87 -24 -123 -17 -163 Q-12 -186 0 -208 C0 -195 15 -169 14 -148 Q23 -118 0 -72 Z M0 -74 Q-12 -131 0 -200 M2 -86 Q9 -128 0 -171 M-7 -105 Q-14 -141 -7 -170',fill:'none'},defs)
  const petals=api.svg('g',{stroke:'url(#sunflower-foil)','stroke-width':1.32},svg)
  for(let i=0;i<42;i++){
    const length=.83+.115*(i%2)+.052*Math.cos(i*13.8)
    api.svg('use',{href:'#sunflower-ray',transform:'rotate('+(i*360/42)+') scale('+(i%2?1:.8)+' '+length+')',opacity:i%2?1:.77},petals)
  }
  // Opposing spirals appear naturally when consecutive seeds advance by the golden angle.
  let stipple=''
  for(let i=1;i<=344;i++){
    const a=i*Math.PI*(3-Math.sqrt(5)),radius=3.89*Math.sqrt(i),r=(1.68+.98*i/344).toFixed(2)
    const x=(radius*Math.cos(a)-r).toFixed(2),y=(radius*Math.sin(a)).toFixed(2)
    stipple+='M'+x+' '+y+'a'+r+' '+r+' 0 1 0 '+(+r*2)+' 0a'+r+' '+r+' 0 1 0 '+(-r*2)+' 0Z'
  }
  api.svg('path',{d:stipple,fill:'url(#sunflower-foil)'},svg)
  const name=api.el('div',{class:'name'},etching.surface,p.text)
  let spread=.84,size=1,vertical=false,drag
  function pose(v){
    spread=Math.max(0,Math.min(1,v))
    const d=size*spread
    const a=vertical?9+13*spread:6+9*spread,b=vertical?-14:-5-15*spread
    // Offset the perspective enlargement of the nearer pane.
    rack.style.left=(50-(vertical?4.7:5.2)*spread)+'%'
    rack.style.top=(50-(vertical?3.5:-.6)*spread)+'%'
    rack.style.transform='translate(-50%,-50%) rotateX('+a+'deg) rotateY('+b+'deg) rotateZ('+(-2-3*spread)+'deg)'
    for(const [pane,direction] of [[negative,-1],[etching,1]]){
      const x=direction*d*(vertical?.108:.522),y=direction*d*(vertical?.49:.081)
      const z=direction*(size*.016+d*.114)
      pane.box.style.transform='translate3d('+x+'px,'+y+'px,'+z+'px) rotateZ('+(direction*spread*3)+'deg)'
      pane.catchlight.style.backgroundPosition=(50+direction*58*(spread-.46))+'% center'
    }
    const tone=Math.round(100*Math.max(0,Math.min(1,(spread-.32)*3.3)))
    name.style.color='color-mix(in srgb,var(--ink) '+tone+'%,var(--paper))'
    gallery.setAttribute('aria-valuenow',Math.round(100*spread))
  }
  api.resize((w,h)=>{
    vertical=w<h
    size=vertical?Math.min(w*.71,h*.46):Math.min(w*.482,h*.691)
    rack.style.width=size+'px';gallery.style.perspective=(size*4.4)+'px'
    name.style.fontSize=Math.min(size*.102,size*1.18/Math.max(1,p.text.length))+'px'
    pose(spread)
  })
  api.on(gallery,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();gallery.setPointerCapture(e.pointerId)
    const b=gallery.getBoundingClientRect()
    const pos=vertical?e.clientY-b.top-b.height/2:e.clientX-b.left-b.width/2
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:spread,sign:pos<0?-1:1}
  })
  api.on(gallery,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const x=e.clientX-drag.x,y=e.clientY-drag.y
    pose(drag.start+drag.sign*(vertical&&Math.abs(y)>Math.abs(x)?y:x)/(size*.54))
  })
  api.on(gallery,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4){
      const a=spread,b=spread>.5?0:1
      api.tween(1060,u=>pose(a+(b-a)*(.5-.5*Math.cos(u*Math.PI))))
    }
    drag=null
  })
  api.on(gallery,'lostpointercapture',()=>{drag=null})
  api.on(gallery,'keydown',e=>{
    const goal={ArrowLeft:spread-.07,ArrowRight:spread+.07,ArrowDown:spread-.07,ArrowUp:spread+.07,Home:0,End:1}[e.key]
    if(goal==null)return
    e.preventDefault();api.stop();pose(goal)
  })
  function seek(t){pose(.84*(.5+.5*Math.cos(Math.PI*t)))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
