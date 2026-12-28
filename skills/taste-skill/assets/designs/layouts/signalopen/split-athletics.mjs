export const meta={
  id:'split-athletics',title:'Split',brand:'Split',kind:'layout',role:'opening',
  parts:['race-finish','relay-bend','racing-solidus'],ratio:1.75,tags:['sports editorial','stop motion','photography','lettering'],
  use:'Explore ten sports photographs with a simulated photo-finish camera. Pick a new cover from the twisting filmstrip.',
  interaction:'Pull sideways to aim the finish camera and up to lengthen its trail. Tap or use arrows for another exposure. Open Filmstrip to pull a new frame into the cover. Escape returns without changing it.',
  defaults:{
    brandName:'Split',
    paper:'#0D0B19',ink:'#FAFAFC',accent:'#DEFF2D',font:'Archivo, Arial, sans-serif',duration:2110,
    images:[0,7,2,1,8,5,3,4,9,6].map(i=>'@motion/'+i),
    phoneStart:1,
    names:['Two riders','Cambridge cyclist','Kicking up spray','Snow in Ottawa','Relay start','Berlin skate trick','Venice Beach','The serve','Above the steps','Chicago tennis'],
    alts:[
      'Two racing cyclists in white helmets blur into long streaks of green and grey on a road.',
      'A cyclist leans over the handlebars beside a stone wall on a street in Cambridge.',
      'Water sprays up around a runner’s legs.',
      'A runner crosses a snowy Ottawa street in a black-and-white photograph.',
      'A runner grips a relay baton with fingertips resting on the red track at the starting line.',
      'A skateboarder jumps above a flight of steps in Berlin, with another skater behind.',
      'Palm trees and a basketball hoop stand against the sunset on the Venice Beach courts.',
      'A tennis player reaches up to serve on an ochre court, seen through a wire fence.',
      'A skateboarder sails over concrete steps with palm trees in the background.',
      'Tennis players on fenced courts in a tree-lined Chicago park, seen from above.'
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const files=(p.images||[]).filter(Boolean),n=files.length
  const rotate=i=>[...files.slice(i),...files.slice(0,i)]
  api.css(`
    .race,.sequence,.splice,.finish,.curl,.badge{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}
    .race,.sequence{user-select:none;isolation:isolate;background:var(--paper)}
    .race:before{content:'';position:absolute;z-index:1;inset:0;pointer-events:none;background:
      linear-gradient(transparent 46%,#08061125 65%,#08061185),radial-gradient(ellipse 20% 14% at 11% 55%,#09071385,transparent)}
    .finish,.curl{z-index:0}
    .badge{pointer-events:none;z-index:2;fill:var(--accent)}
    .badge svg{position:absolute;left:2.6%;bottom:4.7%;width:94.8%;height:min(24.3cqw,33.6cqh);overflow:visible}
    .lead{filter:drop-shadow(.15cqmin .4cqmin .7cqmin #13220028)}
    .voice{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
    .action{position:absolute;z-index:3;display:flex;align-items:center;gap:.6em;
      min-height:44px;background:none;border:0;padding:0;cursor:pointer;line-height:1;font-size:clamp(14px,min(2cqw,3.3cqh),40px);
      letter-spacing:-.05em;font-weight:650;touch-action:manipulation}
    .open{left:5.7%;bottom:calc(10cqh + min(24.3cqw,33.6cqh));text-shadow:0 1px 5px #09071394}
    .action svg{height:.98em;width:1.6em;overflow:visible;fill:currentColor;transition:transform .28s cubic-bezier(.15,.83,.3,1)}
    .open svg{color:var(--accent)}
    .action:is(:hover,:focus-visible) svg{transform:skewX(-11deg) translateX(.2em)}
    .action:focus-visible{outline:2px solid currentColor;outline-offset:7px}
    .mini{position:absolute;pointer-events:none;top:6%;left:4%;width:33%;height:min(10cqw,11cqh);fill:var(--paper);overflow:visible}
    .expose{right:5.7%;bottom:6%;color:var(--paper)}
    .subject{position:absolute;bottom:15%;right:5.7%;max-width:39%;overflow-wrap:anywhere;line-height:1;
      font-size:min(4cqw,7cqh);font-weight:770;text-align:right;letter-spacing:-.07em;color:var(--paper);
      display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-bottom:.12em;pointer-events:none}
    @container(aspect-ratio < 1 / 1){
      .badge svg{left:2.5%;width:95%;bottom:5%;height:min(42cqw,24cqh)}
      .open{left:auto;right:7%;bottom:calc(9cqh + min(42cqw,24cqh))}
      .action{font-size:min(5.1cqw,3.3cqh)}
      .race:before{background:linear-gradient(transparent 41%,#08061188 70%,#080611a8)}
      .subject{bottom:15%;max-width:52%;font-size:min(7.5cqw,5.4cqh)}
      .mini{left:6%;width:43%;top:6%;height:14cqw}
    }
  `)
  const mount=api.el('div',{class:'splice'},root)
  const race=api.el('div',{class:'race',role:'region','aria-label':brandName+' — sports photography'})
  const film=api.el('div',{class:'sequence',role:'region','aria-label':'Choose the next cover'})
  const cut=api.transition('racing-solidus',mount,race,film,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,text:brandName.toUpperCase()})
  const track=api.el('div',{class:'finish'},race)
  const strip=api.el('div',{class:'curl'},film)
  const camera=api.part('race-finish',track,{paper:p.paper,ink:p.paper,accent:p.accent,angle:17,stretch:.43,images:files,duration:p.duration})
  const ribbon=api.part('relay-bend',strip,{paper:p.accent,ink:p.paper,accent:p.ink,images:files,duration:1160})
  // The cut between the first two letters echoes the slit of the camera.
  function lettering(parent,cls){
    const svg=api.svg('svg',{class:cls,viewBox:'0 0 553 104','aria-hidden':true,preserveAspectRatio:'none'},parent)
    const word=api.svg('g',{transform:'translate(32 1) skewX(-17)'},svg)
    if(brandName!==meta.brand){
      const caps=brandName.toUpperCase()
      const type=api.svg('text',{'font-family':p.font,'font-size':147,'font-weight':900,'letter-spacing':-5},word,caps)
      const ruler=api.el('canvas').getContext('2d')
      function fit(){
        ruler.font='900 147px '+p.font
        const m=ruler.measureText(caps)
        const width=type.getComputedTextLength()||m.width||1
        const height=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
        const sy=Math.min(98/height,1030/width),sx=Math.min(511/width,sy*1.44)
        const x=260-width*sx*.5,y=51+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*sy*.5
        type.setAttribute('transform','translate('+x+' '+y+') scale('+sx+' '+sy+')')
      }
      fit()
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
      return svg
    }
    const mark=d=>api.svg('path',{d,'fill-rule':'evenodd'},word)
    mark('M129 33H85Q84 22 65 22Q49 22 49 28Q49 33 65 35L94 38C120 41 131 50 131 67C131 91 110 102 66 102C21 102 0 90 0 66H45Q46 79 66 79Q84 79 84 73Q84 67 69 65L40 62C14 59 3 49 3 33C3 10 24 0 67 0Q126 0 129 33Z')
    mark('M135 2H208Q259 2 259 40Q259 78 209 78H179V100H135ZM179 28V52H202Q214 52 214 40Q214 28 202 28Z')
    mark('M263 2H307V69H359V100H263Z')
    mark('M364 2H408V100H364Z')
    mark('M413 2H521V33H489V100H445V33H413Z')
    return svg
  }
  const tails=api.el('div',{class:'badge','aria-hidden':true},race)
  const front=api.el('div',{class:'badge lead','aria-hidden':true},race)
  const speed=lettering(tails,''),still=lettering(front,'')
  lettering(film,'mini')
  const action=(cls,parent,label,d)=>{
    const b=api.el('button',{class:'action '+cls,type:'button'},parent)
    const badge=api.svg('svg',{'aria-hidden':true,viewBox:'0 0 39 22'},b)
    api.svg('path',{d},badge)
    api.el('span',{},b,label)
    return b
  }
  const open=action('open',race,'Filmstrip','M7 0H15L8 22H0ZM18 0H26L19 22H11ZM29 0H37L30 22H22Z')
  const subject=api.el('div',{class:'subject','aria-live':'polite'},film)
  const expose=action('expose',film,'Use frame','M7 0H37L30 22H0Z')
  const voice=api.el('span',{class:'voice','aria-live':'polite'},race)
  const alt=i=>String(p.alts?.[i]||p.names?.[i]||'Sports photograph '+(i+1))
  let width=1,height=1,aim=.355,push=0,streak=.43,hand=null,level=0,inside=false,selected=0,startIndex=0,shown=0,base=0,first=0
  function describe(i){
    shown=i
    const text=alt(i)
    if(voice.textContent===text)return
    voice.textContent=text
    open.setAttribute('aria-description',text)
  }
  function shear(x,force){
    aim=x;push=force
    const adj=Math.min(.17,.5*height/width*Math.tan(17*Math.PI/180))
    const a=100*(x+adj)+'% 0',b=100*(x-adj)+'% 100%'
    tails.style.clipPath='polygon(0 0,'+a+','+b+',0 100%)'
    front.style.clipPath='polygon('+a+',100% 0,100% 100%,'+b+')'
    const v=api.reduced?0:Math.min(1,Math.abs(force))
    speed.style.transform='translate('+(-1.3-v*3.1)+'%,'+(-2.2-v*6)+'%) skewX('+(-v*5)+'deg)'
    speed.style.filter='drop-shadow('+(-.3-v*.6)+'cqmin 0 '+(.17+v*.63)+'cqmin #57b8feaa) drop-shadow('+
      (.28+v*.55)+'cqmin 0 '+(.13+v*.4)+'cqmin #ec2057aa)'
    still.style.transform='translateX('+(v*.84)+'%)'
  }
  // A portrait crop isolates the Cambridge cyclist. The racing pair needs the wider frame.
  api.resize((w,h)=>{
    width=Math.max(1,w);height=Math.max(1,h)
    const start=w<h*.84&&n?Math.min(n-1,Math.max(0,Math.trunc(+p.phoneStart)||0)):0
    if(start!==first&&shown===first&&base===first&&!inside){
      base=start
      camera.update({images:rotate(base)})
      describe(base)
    }
    first=start
    shear(aim,push)
  })
  function scan(t,from=.355){
    const ease=x=>x*x*(3-2*x)
    const x=t<.18?from+(-.21-from)*ease(t/.18):t<.79?-.21+2.0405*ease((t-.18)/.61):-.21+.565*ease((t-.79)/.21)
    shear(x,Math.sin(t*Math.PI)**2)
  }
  function advance(direction){
    if(!n)return
    const index=shown,origin=aim
    api.tween(p.duration,t=>{
      scan(t,origin)
      describe(t<.423?index:(index+direction+n)%n)
      if(t===1)streak=.43
    })
  }
  api.on(track,'pointerdown',e=>{
    if(e.button||!e.isPrimary||level!==0)return
    api.stop()
    hand={id:e.pointerId,x:e.clientX,y:e.clientY,a:aim,b:streak,moved:false}
  })
  api.on(track,'pointermove',e=>{
    if(e.pointerId!==hand?.id)return
    const dx=e.clientX-hand.x,dy=e.clientY-hand.y
    hand.moved||=Math.hypot(dx,dy)>3
    if(!hand.moved)return
    streak=Math.min(.74,Math.max(.035,hand.b-dy/height))
    shear(Math.min(.98,Math.max(.04,hand.a+dx/width)),Math.abs(streak-.43)*2)
  })
  function end(e){
    if(e.pointerId!==hand?.id)return
    const tap=!hand.moved&&e.type==='pointerup'
    hand=null
    if(tap)advance(1)
  }
  for(const key of ['pointerup','pointercancel','lostpointercapture'])api.on(track,key,end)
  api.on(track,'keydown',e=>{if(['ArrowLeft','ArrowRight','Enter',' '].includes(e.key))advance(e.key==='ArrowLeft'?-1:1)})
  function label(i){
    selected=i
    subject.textContent=p.names?.[i]||'Photograph '+(i+1)
    film.setAttribute('aria-description',alt(i))
    expose.setAttribute('aria-description',alt(i))
  }
  api.on(strip,'select',e=>{
    e.stopPropagation()
    if(n)label((startIndex+e.detail.index)%n)
  })
  function choose(show,apply=false){
    camera.stop();ribbon.stop()
    if(show){
      startIndex=shown
      ribbon.update({images:rotate(startIndex)})
      label(startIndex)
    }else if(apply){
      base=selected
      describe(base)
      camera.update({images:rotate(base)})
      streak=.43;shear(.355,0)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:shown},bubbles:true,composed:true}))
    }
    inside=show
    const start=level
    api.tween(825,t=>{
      level=start+(Number(show)-start)*t
      cut.seek(level)
      if(t===1)(show?expose:open).focus({preventScroll:true})
    })
  }
  api.on(open,'click',()=>choose(true))
  api.on(expose,'click',()=>choose(false,true))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&inside){e.preventDefault();choose(false)}})
  function seek(t){
    if(level||inside){level=0;inside=false;cut.seek(0)}
    if(base!==first){base=first;camera.update({images:rotate(base)})}
    describe(t<.423||n<2?base:(base+1)%n)
    camera.seek(t);scan(t)
  }
  label(0)
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
