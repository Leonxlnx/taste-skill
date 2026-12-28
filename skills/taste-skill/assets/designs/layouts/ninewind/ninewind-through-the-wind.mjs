export const meta={
  id:'ninewind-through-the-wind',title:'Through the wind',kind:'layout',brand:'Ninewind',role:'feature',
  tags:['sailing','wind','cloth','scrub'],parts:['batten-study'],ratio:1.6,
  use:'Pair a sailor’s memory of a tack with a moving sail and a little boat tracing the turn.',
  interaction:'Drag the sail or slide the boat along its wake. Tap for the next moment. Use the arrows to scrub, or Space to replay.',
  defaults:{
    brandName:'Ninewind',
    paper:'#103ba2',ink:'#fffdf0',accent:'#fa3829',sun:'#ffe672',font:'"Archivo",Arial,sans-serif',
    images:['@coast/0'],mark:'NW',duration:5950,
    titles:['The\nlean','The\nhush','The\nrush'],
    lines:[
      'I feel the pull of the sail in the tilt of the deck.',
      'As the bow turns through the wind, the sail flutters loose.',
      'The sail fills on the other side. Water sings along the hull.'
    ]
  }
}

export function mount(root,p,api){
  const {el,svg,on}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  // The sail carries a two-letter mark. A separately edited sail number wins.
  const words=brandName.normalize('NFC').toUpperCase().match(/[\p{L}\p{N}]+/gu)||[]
  const initials=words.length>1?Array.from(words[0])[0]+Array.from(words.at(-1))[0]:
    Array.from(words[0]||brandName).slice(0,2).join('')
  const mark=brandName!==meta.brand&&p.mark===meta.defaults.mark?initials:p.mark
  api.css(`
    .study{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y pinch-zoom;outline-offset:-6px}
    .study:focus-visible{outline:3px solid var(--ink);outline-offset:-7px}
    .rig{position:absolute;top:-8%;right:-6%;width:86%;height:116%;pointer-events:none;transform-origin:53% 55%}
    .patch{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .eye{position:absolute;width:3.8cqmin;aspect-ratio:1;top:3.9%;left:40%;pointer-events:none}
    .phrase{position:absolute;top:11.5%;left:4.7%;width:32%;height:31%;display:flex;align-items:flex-end}
    h2{margin:0;font:900 min(10.2cqw,16.9cqh)/.815 var(--font);font-stretch:76%;letter-spacing:-.036em;
      white-space:pre-line;text-transform:uppercase;transform:skewX(-11deg);text-align:left}
    .memory{margin:0;position:absolute;top:47%;left:4.2%;width:26.3%;font:460 min(2.52cqw,4.03cqh)/1.08 'Newsreader', Georgia, serif;
      text-wrap:pretty;letter-spacing:-.035em;overflow-wrap:anywhere}
    .course{position:absolute;left:3.3%;top:70%;width:25.7%;height:25%;display:flex;flex-direction:column;justify-content:center;align-items:center}
    .wake{display:block;width:100%;height:78%;overflow:visible}
    .hint{display:block;font:690 min(1.37cqw,2.38cqh)/1.2 var(--font);letter-spacing:-.023em;padding:.35em 0;white-space:nowrap}
    @container(max-aspect-ratio:1/1){
      .rig{width:115%;height:64%;top:-4.8%;right:-7.5%}
      .eye{top:54.3%;left:92%;width:4.2cqmin}
      .phrase{top:60%;left:5.7%;width:40%;height:16%;align-items:center}
      h2{font-size:min(12.6cqw,9.3cqh);line-height:.84}
      .memory{left:49%;width:45%;top:68%;transform:translateY(-50%);font-size:min(5.12cqw,3.42cqh);line-height:1.08}
      .course{top:78.5%;left:9%;height:19%;width:82%}
      .hint{font-size:min(4cqw,2.27cqh)}
    }
    @container(min-aspect-ratio:1/1) and (max-aspect-ratio:13/10){
      .memory{font-size:2.83cqw}
      .hint{font-size:1.68cqw}
    }
  `)
  const stage=el('div',{class:'study',tabindex:'0',role:'slider','aria-label':(brandName===meta.brand?'':brandName+' · ')+'A tack, from the lean to the rush',
    'aria-valuemin':'0','aria-valuemax':'100','aria-orientation':'horizontal'},root)
  const rig=el('div',{class:'rig',inert:'','aria-hidden':'true'},stage)
  const sail=api.part('batten-study',rig,{paper:p.ink,ink:'#072345',accent:p.accent,font:'"Anton",Impact,sans-serif',images:p.images,text:mark})
  const patch=svg('svg',{class:'patch',preserveAspectRatio:'none','aria-hidden':true},stage)
  const paper=svg('path',{fill:'var(--paper)'},patch)
  const seam=(color,width,opacity,dash)=>svg('path',{stroke:color,'stroke-width':width,'stroke-opacity':opacity,
    'stroke-dasharray':dash,fill:'none','vector-effect':'non-scaling-stroke'},patch)
  const hems=[seam('#031537',12,.24),seam('#fffdf0',1,.74,'4 3'),seam('#fffdf0',1,.6,'4 3'),seam('#fffdf0',1,.38,'3 3')]
  const rays=Array.from({length:6},()=>seam('#fffdf0',.85,.29,'2 3'))
  const eye=svg('svg',{class:'eye',viewBox:'-17 -17 34 34','aria-hidden':true},stage)
  for(const [r,fill] of [[16.1,'#0c2252'],[14.9,'#94abba'],[13.3,'#e1e4ce'],[10.5,'#485977'],[9,'#001840']])svg('circle',{r,fill},eye)
  svg('path',{d:'M-14 3A14 14 0 0 1 4 -14',stroke:'white','stroke-width':1.6,fill:'none'},eye)
  const phrase=el('div',{class:'phrase'},stage)
  const title=el('h2',{},phrase)
  title.style.color=p.sun
  const memory=el('p',{class:'memory'},stage)
  const track=el('div',{class:'course'},stage)
  const wake=svg('svg',{class:'wake',viewBox:'0 0 360 146','aria-hidden':true,preserveAspectRatio:'xMidYMid meet'},track)
  const trackLine='M31 118 Q180 -42 329 118'
  svg('path',{d:trackLine,fill:'none',stroke:'#fffdf0','stroke-width':2,'stroke-opacity':.61,'stroke-dasharray':'7 7'},wake)
  const trail=svg('path',{d:trackLine,fill:'none',stroke:p.sun,'stroke-width':3,pathLength:1,'stroke-linecap':'round'},wake)
  const yacht=svg('g',{},wake)
  const hull=(d,fill,stroke,w)=>svg('path',{d,fill,stroke,'stroke-width':w},yacht)
  hull('M-29 -10 Q4 -18 36 0 Q4 18 -29 10 Z','#08286d','var(--paper)',5)
  hull('M-30 -9 Q7 -19 37 0 Q7 19 -30 9 Z',p.ink,p.ink,1.5)
  hull('M-25 -6 Q5 -11 29 0 Q5 11 -25 6 Z',p.paper)
  hull('M-20 -4H-7V4H-20Z',p.sun)
  const main=hull('',p.accent,p.ink,1.4)
  const jib=hull('',p.sun,p.ink,1)
  svg('circle',{r:2.6,cx:5,cy:0,fill:'#fffdf0'},yacht)
  el('span',{class:'hint'},track,'Drag through the turn')
  let pos=0,scene=-1,drag=null,portrait=false
  api.resize((w,h)=>{
    w=Math.max(w,1);h=Math.max(h,1)
    portrait=w<=h
    patch.setAttribute('viewBox','0 0 '+w+' '+h)
    const edge=k=>portrait?
      'M-2 '+(h*.56+k)+'Q'+w*.49+' '+(h*.557+k)+' '+(w+2)+' '+(h*.497+k):
      'M'+(w*.461-k)+' -2 Q'+(w*.349-k)+' '+h*.46+' '+(w*.309-k)+' '+(h+2)
    paper.setAttribute('d',edge(0)+(portrait?'V'+(h+2)+'H-2Z':'H-2V-2Z'))
    hems.forEach((v,i)=>v.setAttribute('d',edge([5,2,8,14][i])))
    rays.forEach((v,i)=>{
      const x=portrait?w*.941:w*.4+.019*Math.min(w,h)
      const y=portrait?h*.543+.021*Math.min(w,h):h*.039+.019*Math.min(w,h)
      const X=portrait?(w+.22*w-(.12*i*w)):x+.13*w-i*.063*w
      const Y=portrait?y-.06*h-i*.01*h:y-.14*h
      v.setAttribute('d','M'+x+' '+y+' L'+X+' '+Y)
      v.setAttribute('opacity',portrait?'.48':'.85')
    })
  })
  function seek(t){
    pos=t
    const a=2*t-1,rise=Math.abs(a),q=rise*rise*(3-2*rise)
    // The full profile softens to a flutter at the head of the turn.
    const flutter=(1-rise)**2*.069*(1+Math.sin(58*t))
    const depth=Math.min(1,.02+.72*q+flutter)
    sail.seek((.75+Math.acos(1-2*depth)/(2*Math.PI))%1)
    rig.style.transform='rotate('+((portrait?3.2:4.5)*a)+'deg) translateX('+(1.6*a)+'%)'
    const x=31+298*t,y=118-320*t+320*t*t,angle=Math.atan2(640*t-320,298)*180/Math.PI
    yacht.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')')
    trail.setAttribute('stroke-dasharray',t+' 1')
    const side=Math.tanh(5.3*a)
    const wing=30*side
    main.setAttribute('d','M5 0Q-7 '+(wing*1.1)+' -33 '+wing+'L-24 '+(wing*.28)+'Q-9 '+(wing*.35)+' 5 0Z')
    jib.setAttribute('d','M32 0Q19 '+(wing*.76)+' -1 '+(wing*.64)+'L3 '+(wing*.31)+'Z')
    const index=t<.31?0:t<.665?1:2
    stage.setAttribute('aria-valuenow',String(Math.round(100*t)))
    if(index!==scene){
      scene=index
      const text=String(p.titles?.[index]||meta.defaults.titles[index])
      const line=String(p.lines?.[index]||meta.defaults.lines[index])
      title.textContent=text
      memory.textContent=line
      const k=Math.min(1,4.4/Math.max(...text.split('\n').map(s=>s.length)),2/text.split('\n').length)
      title.style.fontSize=k===1?'':'min('+10*k+'cqw,'+14*k+'cqh)'
      memory.style.fontSize=line.length<66?'':'min('+2.7*Math.sqrt(65/line.length)+'cqw,'+3.4*Math.sqrt(65/line.length)+'cqh)'
      stage.setAttribute('aria-valuetext',text.replace(/\s+/g,' ')+'. '+line)
    }
    const distance=Math.min(Math.abs(t-.31),Math.abs(t-.665))
    const smooth=Math.min(1,distance/.087)
    title.style.opacity=String(.53+.47*smooth)
    phrase.style.transform='translateY('+((1-smooth)*(t<.31||t>.5&&t<.665?-6:6))+'%)'
  }
  function travel(to){
    const from=pos
    api.tween(Math.min(p.duration*.32,p.duration*Math.abs(to-pos)*.48),u=>seek(from+(to-from)*(.5-.5*Math.cos(Math.PI*u))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(to*2)},bubbles:true,composed:true}))
  }
  function play(){api.tween(p.duration,seek)}
  function at(e){
    const box=wake.getBoundingClientRect()
    const size=Math.max(1,Math.min(box.width/360,box.height/146))
    return Math.max(0,Math.min(1,.5+(e.clientX-box.x-box.width*.5)/(size*298)))
  }
  on(stage,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,x:e.clientX,t:pos,onTrack:track.contains(e.target),moved:false,w:stage.clientWidth}
    stage.setPointerCapture(e.pointerId)
    if(drag.onTrack)seek(at(e))
  })
  on(stage,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(drag.onTrack)seek(at(e))
    else if(drag.moved)seek(Math.max(0,Math.min(1,drag.t+dx/Math.max(1,drag.w*(portrait?.72:.51)))))
  })
  on(stage,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const cycle=!drag.onTrack&&!drag.moved
    drag=null
    if(cycle)travel(((scene+1)%3)*.5)
    else root.dispatchEvent(new CustomEvent('select',{detail:{index:scene},bubbles:true,composed:true}))
  })
  on(stage,'pointercancel',()=>{drag=null})
  on(stage,'keydown',e=>{
    if(e.key===' '){e.preventDefault();play();return}
    const to={ArrowLeft:pos-.04,ArrowRight:pos+.04,ArrowUp:pos+.04,ArrowDown:pos-.04,Home:0,End:1,Enter:((scene+1)%3)*.5}[e.key]
    if(typeof to!=='number')return
    e.preventDefault();travel(Math.min(1,Math.max(0,to)))
  })
  seek(0)
  return {seek,play}
}
