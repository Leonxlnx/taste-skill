export const meta={
  id:'one-room-supper',title:'Three for supper',brand:'One Room',role:'opening',kind:'layout',ratio:1.55,
  tags:['furniture','small spaces','stacking','bentwood'],parts:['saddle-stack'],
  use:'Introduce a compact furniture collection by measuring three nesting stools at each stack height.',
  interaction:'Pull up on the seats or choose Stack the stools. The height marker follows the stack. Arrow keys move one stool at a time.',
  defaults:{
    brandName:'One Room',paper:'#edf19e',ink:'#153931',accent:'#d23b23',font:'Archivo, sans-serif',
    birch:'#ebb674',copy:'Three stools for supper. One stack by the door.',stackLabel:'Stack the stools',spreadLabel:'Set out all three',
    seatHeight:44,nestRise:10,duration:2380
  }
}

export function mount(root,p,api){
  const name=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .poster{position:absolute;inset:0;isolation:isolate;background:var(--paper)}
    .seats{position:absolute;inset:23% 0 8%;mask-image:linear-gradient(to bottom,transparent,#000 9%,#000 92%,transparent)}
    .mast{position:absolute;z-index:2;inset:1.7% 3.8% auto;height:27%;margin:0;pointer-events:none}
    .mast svg{position:absolute;inset:0;overflow:visible;width:100%;height:100%;font-family:var(--font);font-weight:780;letter-spacing:-.081em;fill:var(--ink)}
    .mast svg text{letter-spacing:-.08em}
    .edition{position:absolute;z-index:2;margin:0;font:500 min(2.04cqw,3.8cqh)/1.07 'Newsreader',Georgia,serif;text-align:center;letter-spacing:-.034em;text-wrap:balance;overflow-wrap:anywhere;transform:translateY(-42%);pointer-events:none}
    .height{position:absolute;top:0;left:0;display:block;width:100%;height:100%;pointer-events:none;overflow:visible;fill:var(--ink);font:560 min(1.46cqw,2.4cqh) var(--font);letter-spacing:-.04em}
    .height path{stroke:currentColor;fill:none;stroke-width:1.35}
    .action{position:absolute;bottom:5.2%;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:.45em;max-width:85%;padding:.32em .03em .38em;min-height:44px;background:transparent;border:0;cursor:pointer;font-size:min(2.55cqw,4.55cqh);font-weight:610;line-height:1.02;letter-spacing:-.055em;white-space:nowrap}
    .action span{overflow-wrap:anywhere;white-space:normal;text-wrap:balance}
    .action .rise{display:block;width:.96em;height:1.05em;flex:none;stroke:currentColor;fill:none;stroke-width:2}
    .action .rocker{position:absolute;inset:auto 0 -.16em;width:100%;height:.28em;overflow:visible;pointer-events:none}
    .action:hover .rise{transform:translateY(-.1em)}
    .action[data-full] .rise{rotate:180deg}
    .action:focus-visible{outline-offset:6px}
    @container (max-aspect-ratio: 1/1){
      .mast{inset:4% 5.2% auto;height:min(61cqw,34cqh)}
      .seats{inset:31.5% 0 15%}
      .edition{font-size:min(4.5cqw,2.34cqh);text-align:left;text-wrap:pretty;letter-spacing:-.035em;line-height:1.07}
      .height{font-size:min(3.35cqw,2.5cqh)}
      .action{bottom:9.6%;font-size:min(6.6cqw,4.25cqh);gap:.48em}
    }
    @container (min-aspect-ratio: 21/10){
      .mast{inset-inline:11%;height:26%}
      .seats{inset-block:21% 9%}
      .action{bottom:3.3%}
    }
  `)
  const stage=api.el('section',{class:'poster','aria-label':name},root)
  const mast=api.el('h1',{class:'mast','aria-label':name},stage)
  const sign=api.svg('svg',{'aria-hidden':'true',preserveAspectRatio:'none'},mast)
  const words=name.split(/\s+/)
  let split=1
  const imbalance=i=>Math.abs(words.slice(0,i).join(' ').length/name.length-.43)
  for(let i=2;i<words.length;i++)if(imbalance(i)<imbalance(split))split=i
  const single=words.length===1
  const left=words.slice(0,split).join(' '),right=words.slice(split).join(' ')
  const lettering=text=>api.svg('text',{lengthAdjust:'spacingAndGlyphs'},sign,text)
  const first=lettering(left),last=lettering(right)
  const caption=api.el('p',{class:'edition'},stage,p.copy)
  const host=api.el('div',{class:'seats'},stage)
  const seats=api.part('saddle-stack',host,{paper:p.paper,ink:p.ink,accent:p.accent,birch:p.birch,stack:1,duration:p.duration})
  const diagram=api.svg('svg',{class:'height','aria-hidden':'true'},stage)
  const ticks=api.svg('path',{},diagram)
  const label=api.svg('text',{'text-anchor':'middle','dominant-baseline':'central'},diagram)
  const action=api.el('button',{class:'action',type:'button'},stage)
  const arrow=api.svg('svg',{class:'rise',viewBox:'0 0 32 34','aria-hidden':'true'},action)
  api.svg('path',{d:'M3 22Q16 28 29 22M3 28Q16 34 29 28M16 20V3M8 11L16 3 24 11'},arrow)
  const verb=api.el('span',{},action)
  const curve=api.svg('svg',{class:'rocker',viewBox:'0 0 190 8',preserveAspectRatio:'none','aria-hidden':'true'},action)
  const edge=api.svg('path',{stroke:'currentColor','stroke-width':1.5,fill:'none','vector-effect':'non-scaling-stroke'},curve)
  const clamp=x=>Math.max(0,Math.min(1,x))
  const height=Math.max(1,Number(p.seatHeight)||44),rise=Math.max(0,Number(p.nestRise)||0)
  let width=0,depth=0,phase=0,count=1,selected=1
  function typeset(w,h){
    const tall=w<=h
    const box={left:mast.offsetLeft||0,top:mast.offsetTop,width:mast.clientWidth,height:mast.clientHeight}
    const attr=(el,vals)=>{for(const [key,value] of Object.entries(vals))el.setAttribute(key,value)}
    function setWord(el,x,y,length,size){
      attr(el,{x,y,'textLength':length,'font-size':size})
    }
    function note(mid,top,span){
      caption.style.left=(box.left+box.width*(mid-span/2))+'px'
      caption.style.top=(box.top+box.height*top)+'px'
      caption.style.width=(box.width*span)+'px'
    }
    const fitted=Math.min(1,Math.sqrt(10/Math.max(1,name.length)))
    if(single){
      const extent=tall?1000:1200
      attr(sign,{viewBox:tall?'0 0 1000 500':'0 0 1200 256'})
      const len=Math.min(extent-34,Math.max(264,name.length*(tall?219:149)))
      setWord(first,(extent-len)/2,tall?288:164,len,(tall?319:184)*fitted)
      last.textContent=''
      note(.5,tall?.815:.92,tall?.88:.68)
      caption.style.textAlign='center'
    }else if(tall){
      attr(sign,{viewBox:'0 0 1000 500'})
      setWord(first,-10,220,585,299*fitted)
      setWord(last,-7,479,1007,307*fitted)
      note(.826,.207,.335)
    }else{
      attr(sign,{viewBox:'0 0 1200 220'})
      const l=Math.max(319,Math.min(575,971*left.length/(left.length+right.length)))
      const size=244*fitted
      setWord(first,-7,114+size*.338,l,size)
      setWord(last,l+216,114+size*.338,980-l,size)
      note((l+101)/1200,.5,.154)
    }
    const compact=String(p.copy).length>54
    caption.style.fontSize=compact?(tall?'min(3.4cqw,1.94cqh)':'min(1.61cqw,3cqh)'):''
  }
  function mark(n){
    count=n
    const full=n===3
    const text=full?p.spreadLabel:p.stackLabel
    if(verb.textContent!==String(text))verb.textContent=String(text)
    action.style.fontSize=String(text).length>24?'min(4.5cqw,2.95cqh)':''
    action.toggleAttribute('data-full',full)
    const cm=Math.round((height+(n-1)*rise)*10)/10
    label.textContent=cm+' cm'
    action.setAttribute('aria-label',text+'. Current height '+cm+' centimetres.')
    if(!width||!depth)return
    const unit=Math.min(host.clientWidth/866,host.clientHeight/496)
    const x=width/2+[-407,-381,-248][n-1]*unit
    const cy=host.offsetTop+host.clientHeight/2
    const high=cy+[-128,-150,-214][n-1]*unit
    const low=cy+[86,167,220][n-1]*unit
    const mid=(high+low)*.5,gap=Math.min((low-high)*.35,Math.min(width*.043,depth*.074)+5)
    ticks.setAttribute('d','M'+(x+6)+' '+high+'h-12h6V'+(mid-gap)+' M'+x+' '+(mid+gap)+'V'+low+'h-6h12')
    label.setAttribute('transform','translate('+x+' '+mid+')rotate(-90)')
  }
  function display(t){
    phase=clamp(t)
    // The part reserves its opening interval for unstacking an existing pile.
    seats.seek(.36+.64*phase)
    const n=1+2*phase*phase*(3-2*phase)
    mark(Math.round(n))
    diagram.style.opacity=String(1-clamp(Math.abs(n-count)*7))
    edge.setAttribute('d','M0 0 Q95 '+(13-8*phase)+' 190 0')
  }
  function settle(n){
    const a=phase,b=(n-1)/2
    api.tween(+p.duration*(.24+.54*Math.abs(a-b)),t=>{
      display(a+(b-a)*t)
      if(t===1&&selected!==n){
        selected=n
        root.dispatchEvent(new CustomEvent('select',{detail:{index:n-1},bubbles:true,composed:true}))
      }
    })
  }
  api.on(action,'click',()=>settle(count===3?1:3))
  api.on(host,'pointerdown',()=>{api.stop();diagram.style.opacity='0'},true)
  api.on(host,'keydown',()=>api.stop(),true)
  api.on(host,'select',e=>{
    selected=1+Math.max(0,Math.min(2,Number(e.detail?.index)||0))
    phase=(selected-1)/2;mark(selected)
    api.tween(+p.duration*.59,t=>{diagram.style.opacity=String(clamp((t-.75)*4))})
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    api.on(host,event,()=>{if(!api.signal.aborted)diagram.style.opacity='1'})
  }
  api.resize((w,h)=>{width=w;depth=h;typeset(w,h);mark(count)})
  function seek(t){display(t);selected=count}
  seek(0)
  return {seek,play(){api.tween(+p.duration,seek)},destroy(){api.stop()}}
}
