export const meta = {
  id:'pleiades-at-fuji',title:'Pleiades at Fuji',kind:'component',ratio:1.55,
  tags:['woodcut','poetry','parallax','Pleiades','Hokusai'],
  use:'Set a short poem in a moving collage of Hokusai’s Rain Below the Mountain and the Pleiades in infrared.',
  interaction:'Pull the red disc along the ridgeline, or use the arrow keys to raise it over the print.',
  defaults:{paper:'#eddfbf',ink:'#ffeed4',accent:'#ba2723',font:'Newsreader, Georgia, serif',
    text:'The mountain gathers\nseven small fires.',images:['@woodcut/0','@cosmos/6'],duration:3800}
}

export function mount(root,p,api){
  api.css(`
    .print{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;overflow:hidden}
    .print:focus-visible{outline:2px solid var(--ink);outline-offset:-5px}
    .land,.disc,.ground,.sky,.fire{position:absolute;pointer-events:none}
    .land{isolation:isolate}
    .sky,.ground,.fire{inset:0;width:100%;height:100%;object-fit:cover}
    .disc{overflow:hidden;isolation:isolate;background:var(--accent);border-radius:50%;aspect-ratio:1;width:32.5%;mix-blend-mode:multiply}
    .disc:before{content:'';position:absolute;inset:1.65%;border-radius:50%;border:.11cqmin solid var(--paper);opacity:.64;z-index:1}
    .fire{filter:grayscale(.4) brightness(1.28) contrast(1.18);mix-blend-mode:screen;width:136%;height:136%;left:-18%;top:-18%}
    .ground{clip-path:polygon(0 70%,8% 65.5%,18% 60.2%,21% 58.8%,24% 56.9%,29.4% 53.1%,33% 50.7%,37% 47.4%,40% 44%,44% 41.3%,48% 38%,51% 35.6%,53% 32.5%,56.4% 28.8%,58.7% 26.4%,61% 22%,62.7% 19.8%,64% 16.7%,65.2% 14.1%,65.7% 12.6%,66.6% 12.3%,67% 13%,67.7% 12.6%,68.3% 12.6%,68.7% 11.6%,69.3% 12.5%,69.8% 15.9%,72% 20.5%,75.5% 25.8%,77.7% 29.5%,81.2% 34.6%,84% 37.7%,87% 40%,94% 45.5%,100% 48%,100% 100%,0 100%)}
    .verse{position:absolute;left:8.2%;right:8%;bottom:9.8%;white-space:pre-line;font-weight:400;line-height:1.04;letter-spacing:-.036em;text-wrap:pretty;overflow-wrap:anywhere;pointer-events:none;text-shadow:0 .06em .5em #13121b44}
    @container (aspect-ratio < 1){.verse{bottom:10%}}
  `)
  const stage=api.el('div',{class:'print',role:'slider',tabindex:'0','aria-label':'Position of the Pleiades above the mountain','aria-valuemin':0,'aria-valuemax':100},root)
  const land=api.el('div',{class:'land','aria-hidden':'true'},stage)
  function image(name,index,parent=land){
    return api.el('img',{class:name,src:p.images[index%p.images.length],alt:'',draggable:false},parent)
  }
  image('sky',0)
  const disc=api.el('div',{class:'disc'},land)
  const stars=image('fire',1,disc)
  image('ground',0)
  const verse=api.el('div',{class:'verse'},root,p.text)
  const lines=String(p.text).split('\n')
  const measure=Math.max(...lines.map(s=>s.length),1)
  let width=1,height=1,s=1,t=.18,drag
  const clamp=x=>Math.min(1,Math.max(0,x))
  function position(v){
    t=clamp(v)
    // Keep the summit and moving disc in the crop together, even on a narrow phone.
    const center=.512+.061*t
    const x=Math.max(width-s*.97,Math.min(-s*.026,width/2-center*s))
    const y=Math.min(-s*.022,Math.max(height-.64*s,height*.44-s*.30))
    land.style.transform='translate('+x+'px,'+y+'px)'
    const cx=.367+.285*t, cy=.334-.078*Math.sin(t*Math.PI*.92)-.049*t
    disc.style.transform='translate('+((cx/.325-.5)*100)+'%,'+((cy*.675/.325-.5)*100)+'%)'
    stars.style.transform='translate('+(7-15*t)+'%,'+(-6+11*t)+'%) rotate('+(12*t-6)+'deg)'
    stage.setAttribute('aria-valuenow',Math.round(t*100))
  }
  api.resize((w,h)=>{
    width=w;height=h;s=Math.max(w*1.065,h*1.625)
    land.style.width=s+'px';land.style.height=s*.675+'px'
    const size=Math.min(w*.053,h*.073,w*1.55/measure,h*.183/lines.length)
    verse.style.fontSize=Math.max(1,size)+'px'
    position(t)
  })
  api.on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();stage.setPointerCapture(e.pointerId)
    drag={x:e.clientX,t,id:e.pointerId}
  })
  api.on(stage,'pointermove',e=>{
    if(drag?.id===e.pointerId)position(drag.t+(e.clientX-drag.x)/Math.min(width*.71,s*.238))
  })
  api.on(stage,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    if(Math.abs(e.clientX-drag.x)<4){
      const b=land.getBoundingClientRect()
      const a=t,z=clamp(((e.clientX-b.left)/b.width-.367)/.285)
      api.tween(570,u=>position(a+(z-a)*(1-(1-u)**3)))
    }
    drag=null
  })
  api.on(stage,'lostpointercapture',()=>{drag=null})
  api.on(stage,'keydown',e=>{
    const v={ArrowRight:t+.055,ArrowLeft:t-.055,ArrowUp:t+.055,ArrowDown:t-.055,Home:0,End:1}[e.key]
    if(v==null)return
    e.preventDefault();api.stop();position(v)
  })
  function seek(v){position(.18+.82*(.5-.5*Math.cos(Math.PI*v)))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
