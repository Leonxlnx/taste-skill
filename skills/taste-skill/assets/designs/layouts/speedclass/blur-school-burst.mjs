export const meta={
  id:'blur-school-burst',title:'Blur School • Zoom burst',brand:'Blur School',kind:'layout',role:'feature',
  parts:['dolly-burn'],tags:['photography','zoom','exposure','teaching'],ratio:1.6,
  use:'Try an in-camera zoom burst on a passing rider, then set the shutter dial for a field exercise.',
  interaction:'Turn the engraved dial or use its arrows to pick a shutter time. Drag outwards from a point on the photograph to improvise a burst. On the picture, arrows move the centre and plus or minus changes the trails.',
  defaults:{brandName:'Blur School',paper:'#17161b',ink:'#fcf8f2',accent:'#ffafd0',font:'Archivo, Arial, sans-serif',
    images:['@motion/7'],duration:2650,heading:'Zoom burst',tip:'Pull out from any point on the photograph.',
    speeds:[30,15,8,4,2],focalLengths:[40,50,62,75,90],start:35}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .exposure{position:absolute;inset:0;isolation:isolate;overflow:hidden}
    .photograph{position:absolute;inset:0 12% 0 0}
    .edge{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 58%,#120c1eaa 83%,#120c1e 88%)}
    .wheel{position:absolute;left:100%;top:50%;width:clamp(87cqw,139cqh,104cqw);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
      background:repeating-conic-gradient(from 2deg,#09090b 0deg .45deg,#515156 .52deg,#28252d .84deg,#110e14 1.2deg),
        var(--paper);box-shadow:-1.6cqmin 1.2cqmin 4cqmin #07041080,-.5cqmin .4cqmin 1.3cqmin #0403099c,inset .25cqmin 0 .4cqmin #fcf8ff66;
      cursor:grab;user-select:none;touch-action:pan-x pinch-zoom}
    .wheel:active{cursor:grabbing}
    .wheel::before,.wheel::after{content:'';position:absolute;border-radius:50%;pointer-events:none}
    .wheel::before{inset:1.05%;background:linear-gradient(113deg,#78777e66,transparent 26%,#0007 60%),var(--paper);
      box-shadow:inset .02cqmin .16cqmin .3cqmin #fffe,0 0 0 .15cqmin #070607}
    .wheel::after{inset:14.5%;background:linear-gradient(159deg,#07070b38,transparent 48%,#17121f33),var(--paper);
      box-shadow:inset .25cqmin .3cqmin .6cqmin #0605099e,-.05cqmin -.1cqmin .18cqmin #000,.12cqmin .14cqmin .15cqmin #fff2}
    .wheel:focus-visible{outline:3px solid var(--accent);outline-offset:-1cqmin}
    .wheel svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .setting{position:absolute;top:50%;transform:translateY(-50%);right:3.1%;width:23%;pointer-events:none;display:grid;align-content:center;gap:3.4cqh}
    h2,p{margin:0}
    h2{color:var(--accent);font-size:min(7.5cqw,11.7cqh);font-weight:770;line-height:.81;letter-spacing:-.088em;overflow-wrap:anywhere;max-width:3.6em}
    .lesson{max-width:16em;font-size:min(1.72cqw,2.95cqh);font-weight:490;line-height:1.12;letter-spacing:-.027em;text-wrap:pretty}
    .lesson em{color:var(--accent);font-style:normal;font-weight:720;white-space:nowrap}
    .turn{display:flex;align-items:center;gap:.56em;color:var(--ink);font-size:min(1.35cqw,2.17cqh);font-weight:600;letter-spacing:-.03em}
    .turn svg{width:1.2em;stroke-width:1.8;stroke:currentColor;fill:none;overflow:visible}
    .wheel svg{pointer-events:none}
    .hint{display:flex;align-items:center;gap:1em;position:absolute;bottom:0;left:0;padding:8cqh 4cqw 4cqh;width:58%;
       font-weight:550;letter-spacing:-.035em;font-size:min(1.67cqw,3cqh);color:#fff;
       background:linear-gradient(transparent,#0b0714bd);pointer-events:none;text-shadow:0 1px 5px #0f001b88;
       mask-image:linear-gradient(to right,#000 86%,transparent)}
    .hint span{max-width:18em;line-height:1.12;text-wrap:balance}
    .hint svg{width:2.6em;stroke:var(--accent);fill:none;stroke-width:2.35;flex:none}
    @container (max-aspect-ratio: 1/1){
      .photograph{inset:0 0 24%}
      .edge{background:linear-gradient(transparent 46%,#120c1e 76%)}
      .wheel{left:50%;top:100%;width:clamp(87cqh,129cqw,104cqh);touch-action:pan-y pinch-zoom}
      .setting{inset:auto 8% 0;transform:none;height:28%;width:auto;grid-template-columns:42% 1fr;gap:2cqh 5cqw;align-items:center}
      h2{font-size:min(11.7cqw,9.7cqh)}
      .lesson{font-size:min(3.76cqw,2.85cqh)}
      .turn{font-size:min(3.3cqw,2.44cqh);grid-column:1/-1;grid-row:1;justify-self:center;gap:.74em}
      .turn svg{transform:rotate(90deg)}
      .hint{top:0;bottom:auto;width:100%;align-items:center;padding:3.3cqh 5cqw 7cqh;mask-image:none;
        background:linear-gradient(#0b0714aa,transparent);font-size:min(3.96cqw,3.05cqh)}
    }
    @container (min-aspect-ratio: 1.001/1) and (max-aspect-ratio: 1.45/1){
      .setting{width:27%;gap:3cqh}.lesson{font-size:2cqw}.turn{font-size:1.73cqw}
    }
    @container (max-aspect-ratio: .59/1){
      .setting{inset:auto 5% 0;height:29%;grid-template-columns:39% 1fr;gap:2.35cqh 5cqw}
      h2{font-size:12cqw}.lesson{font-size:4.34cqw}.turn{font-size:3.78cqw}
    }
  `)
  const section=api.el('section',{class:'exposure','aria-label':brandName+' zoom exercise'},root)
  const photo=api.el('div',{class:'photograph'},section)
  const image=api.part('dolly-burn',photo,{images:p.images,paper:p.paper,accent:p.accent,
    zoom:.76,sharpRadius:.195,focusX:.464,focusY:.409,duration:p.duration})
  api.el('div',{class:'edge'},section)
  const times=p.speeds.filter(v=>Number(v)>0).slice(0,12)
  if(!times.length)times.push(30,15,8,4,2)
  let index=Math.min(2,times.length-1),angle=index,portrait=false,grip
  const stop=idx=>Math.max(0,Math.min(times.length-1,idx))
  const wheel=api.el('div',{class:'wheel',role:'slider',tabindex:'0','aria-label':'Shutter time for the exercise',
     'aria-valuemin':'0','aria-valuemax':times.length-1},section)
  const dial=api.svg('svg',{viewBox:'0 0 1000 1000','aria-hidden':'true'},wheel)
  const rotor=api.svg('g',{},dial)
  const dialText=times.map((time,i)=>api.svg('text',{
    'font-size':26,'font-weight':690,'text-anchor':'middle','dominant-baseline':'central','letter-spacing':-1
  },rotor,'1/'+time))
  const scale=api.svg('g',{},rotor)
  const spacing=15
  for(let i=-5;i<=(times.length-1)*5+5;i++){
    api.svg('path',{d:'M23 500H'+(i%5===0?48:32),fill:'none',stroke:'currentColor',
      transform:'rotate('+(-i*spacing/5)+' 500 500)','stroke-width':i%5===0?2.5:1.2,opacity:i%5===0?.97:.52},scale)
  }
  const pointer=api.svg('path',{d:'M-16 487L9 500L-16 513Z',fill:p.accent},dial)
  const setting=api.el('div',{class:'setting'},section)
  api.el('h2',{},setting,p.heading)
  const brief=api.el('p',{class:'lesson'},setting)
  const turn=api.el('div',{class:'turn'},setting)
  const rotate=api.svg('svg',{viewBox:'0 0 22 22','aria-hidden':'true'},turn)
  api.svg('path',{d:'M16 1L8 3L12 10M8 3Q4 11 8 19M16 21L8 19L12 12'},rotate)
  api.el('span',{},turn,'Turn the shutter dial')
  const hint=api.el('div',{class:'hint'},section)
  const drag=api.svg('svg',{viewBox:'0 0 56 56','aria-hidden':'true'},hint)
  api.svg('circle',{cx:16,cy:40,r:13},drag)
  api.svg('circle',{cx:16,cy:40,r:3,fill:p.accent},drag)
  api.svg('path',{d:'M23 33L52 4M34 4H52V22'},drag)
  api.el('span',{},hint,p.tip)
  const start=Math.max(1,Number(p.start)||35)
  const end=i=>Math.max(start+1,Number(p.focalLengths[i])||Math.round(start*(1+Math.min(1.62,6/times[i]))))
  function text(i){
    const time='1/'+times[i]+' s'
    wheel.setAttribute('aria-valuenow',i)
    wheel.setAttribute('aria-valuetext',time+'. Zoom from '+start+' to '+end(i)+' mm.')
    brief.replaceChildren()
    api.el('span',{},brief,'Start at '+start+' mm. While the shutter is open for ')
    api.el('em',{},brief,time)
    api.el('span',{},brief,', twist the zoom to ')
    api.el('em',{},brief,end(i)+' mm.')
  }
  function draw(q){
    angle=q
    const base=portrait?90:0
    pointer.setAttribute('transform','rotate('+base+' 500 500)')
    rotor.setAttribute('transform','rotate('+(base+q*spacing)+' 500 500)')
    dialText.forEach((v,i)=>{
      const a=i*-spacing
      v.setAttribute('transform','rotate('+a+' 500 500) translate(93 500) rotate('+(-a-base-q*spacing)+')')
      v.setAttribute('fill',Math.abs(q-i)<.51?p.accent:p.ink)
    })
  }
  function select(next){
    const target=stop(Math.round(next)),from=angle
    if(index!==target){
      index=target;text(index)
      image.update({zoom:end(index)/start-1})
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
    api.tween(Math.min(390,p.duration*.19),t=>draw(from+(index-from)*(1-(1-t)**3)))
  }
  api.resize((w,h)=>{
    portrait=w<=h
    wheel.setAttribute('aria-orientation',portrait?'horizontal':'vertical')
    draw(angle)
  })
  api.on(wheel,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const r=wheel.getBoundingClientRect()
    grip={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,r,small:portrait}
    wheel.setPointerCapture(e.pointerId)
  })
  api.on(wheel,'pointermove',e=>{
    if(grip?.id!==e.pointerId)return
    const delta=grip.small?e.clientX-grip.x:grip.y-e.clientY
    draw(stop(grip.a+delta/Math.max(1,.107*grip.r.width)))
  })
  function release(e){
    if(grip?.id!==e.pointerId)return
    const g=grip;grip=null
    if(e.type!=='pointerup')return select(index)
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>5)return select(angle)
    const v=g.small?g.r.left+g.r.width/2-e.clientX:e.clientY-g.r.top-g.r.height/2
    const distance=Math.round(v/(g.r.width*.107))
    select(distance?index+distance:(index+1)%times.length)
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(wheel,name,release)
  api.on(wheel,'keydown',e=>{
    const v={ArrowRight:index+1,ArrowUp:index+1,ArrowLeft:index-1,ArrowDown:index-1,Home:0,End:times.length-1,Enter:(index+1)%times.length,' ':(index+1)%times.length}[e.key]
    if(typeof v!=='number')return
    e.preventDefault();select(v)
  })
  text(index)
  return {seek(t){draw(index);image.seek(t)},play(){draw(index);image.play()}}
}
