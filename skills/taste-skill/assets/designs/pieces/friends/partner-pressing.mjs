export const meta={
  id:'partner-pressing',title:'Partner pressing',kind:'component',ratio:1.75,
  tags:['dance','partner rotation','turntable','social'],
  use:'Rotate one side of a dance class through each partner in a round robin.',
  interaction:'Spin the record by hand, tap to go to the next pairing or use the arrow keys to step in either direction.',
  defaults:{
    paper:'#ffc9df',ink:'#211625',accent:'#e43740',font:'Barlow Condensed, Impact, sans-serif',
    lead:['Gia','Adel','Kim','Hope','Fran'],follow:['Suki','Luis','Mo','Jazz','Ren'],
    dance:'LINDY HOP',label:'Saturday swing',side:'Side',rest:'Break',duration:1120
  }
}
export function mount(root,p,api){
  const n=Math.max(1,p.lead.length,p.follow.length)
  api.css(`
    .pairs{position:absolute;left:5%;top:9%;height:82%;width:42%;display:flex;flex-direction:column;justify-content:center}
    .dance{white-space:nowrap;line-height:.98;font-weight:780;letter-spacing:-.015em;color:var(--accent);overflow:hidden;text-overflow:ellipsis;margin-bottom:.24em}
    .tickets{height:65%;display:flex;flex-direction:column;overflow:hidden}
    .pair{display:grid;grid-template-columns:42% 16% 42%;align-items:center;font-weight:600;letter-spacing:-.03em;line-height:1.08;flex:1;min-height:0}
    .lead,.partner span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .partner{position:relative;min-width:0;text-align:right}
    .partner span:first-child,.partner span:last-child{display:none;position:absolute;width:100%}
    .pair:first-child .partner span:first-child{display:block;top:calc(-1 * var(--pitch))}
    .pair:last-child .partner span:last-child{display:block;top:var(--pitch)}
    .pair svg{width:80%;justify-self:center;fill:none;stroke:var(--ink);stroke-width:2}

    .record{position:absolute;width:72cqw;aspect-ratio:1;left:51%;top:50%;transform:translateY(-50%);border:0;
      background:var(--ink);border-radius:50%;padding:0;cursor:grab;touch-action:pan-y;
      box-shadow:inset 0 0 0 .11cqmin #fff7,inset 0 0 0 .54cqmin #0003,.25cqmin 1.6cqmin 1.5cqmin #370a2b36;
      user-select:none;-webkit-tap-highlight-color:transparent}
    .record:active{cursor:grabbing}.record:focus-visible{outline:.5cqmin solid var(--accent)}
    .vinyl,.light,.press{position:absolute;border-radius:50%;pointer-events:none}
    .vinyl{inset:1.9%;background:repeating-radial-gradient(circle closest-side,#fff2 0 .13%,#0001 .24% .56%,#fff1 .57% .85%,#0002 .9% 1.1%)}
    .vinyl:after{content:'';position:absolute;inset:0;border-radius:inherit;background:repeating-radial-gradient(circle closest-side,transparent 0 12%,#0005 12.1% 12.5%,#fff4 12.55% 12.6%,transparent 12.7% 13%)}
    .light{inset:0;opacity:.85;background:repeating-conic-gradient(from 25deg,#fbd9ff05 0deg 32deg,#f7d8ff3b 52deg,#fff1 58deg,#fff0 83deg,#05011360 138deg,#fff0 180deg)}
    .press{inset:30.3%;background:var(--accent);box-shadow:0 0 0 1.2cqmin var(--ink),0 0 0 1.42cqmin #ffffff37}
    .press svg{width:100%;height:100%;fill:var(--paper);overflow:visible}
    .press:before{content:'';position:absolute;inset:47.4%;border-radius:50%;background:var(--ink);box-shadow:0 1px 1px #fff8}
    .stylus{position:absolute;pointer-events:none;right:2%;top:-4%;width:24%;height:auto;transform-origin:74% 14%;filter:drop-shadow(.6cqmin 1cqmin .4cqmin #11021470)}
    @container(max-aspect-ratio:1/1){
      .pairs{left:10%;width:80%;top:4%;height:46%}.dance{text-align:center;margin-bottom:.11em}
      .record{top:52%;left:50%;transform:translateX(-50%);width:min(104cqw,76cqh)}
      .stylus{width:27%;top:51%;right:3%}
      .pair svg{height:.42em}
    }
  `)
  const list=api.el('div',{class:'pairs'},root)
  const heading=api.el('div',{class:'dance'},list,p.dance)
  const tickets=api.el('div',{class:'tickets'},list)
  const partners=Array.from({length:n},(_,i)=>{
    const row=api.el('div',{class:'pair'},tickets)
    api.el('div',{class:'lead'},row,p.lead[i]||p.rest)
    const s=api.svg('svg',{viewBox:'0 0 56 18','aria-hidden':true},row)
    api.svg('path',{d:'M1 9C10 -9 46 27 55 9 M1 9C9 27 46 -9 55 9'},s)
    const wheel=api.el('div',{class:'partner'},row)
    const cells=[-1,0,1].map(offset=>api.el('span',{'aria-hidden':offset!==0},wheel))
    return {wheel,cells}
  })
  const record=api.el('button',{class:'record',type:'button','aria-label':p.dance},root)
  const grooves=api.el('span',{class:'vinyl'},record)
  const light=api.el('span',{class:'light'},record)
  const disc=api.el('span',{class:'press'},record)
  const label=api.svg('svg',{viewBox:'-100 -100 200 200','aria-hidden':true},disc)
  api.svg('circle',{r:92,stroke:'var(--paper)',fill:'none','stroke-width':.9},label)
  for(const d of [-1,1]){
    for(let i=0;i<8;i++){
      api.svg('path',{d:`M${46+i*3} -21 L${56+i*3} 0 L${46+i*3} 21 L${52+i*3} 0 Z`,transform:`scale(${d} 1)`},label)
    }
  }
  const lines=api.svg('g',{'text-anchor':'middle','font-weight':800,'letter-spacing':.1},label)
  api.svg('text',{y:-38,'font-size':Math.min(27,235/Math.max(1,String(p.label).length))},lines,p.label)
  const number=api.svg('text',{y:54,'font-size':31},lines)
  const arm=api.svg('svg',{class:'stylus',viewBox:'0 0 200 282','aria-hidden':true},root)
  api.svg('circle',{cx:150,cy:40,r:37,fill:'var(--ink)'},arm)
  api.svg('circle',{cx:150,cy:40,r:30,fill:'var(--paper)',stroke:'#ffffffcc'},arm)
  for(const [color,w,dx] of [['#120f1480',17,1],['#bcb9c1',13,0],['#ffffff',4,-2]]){
    api.svg('path',{d:'M150 0V123Q150 139 138 149L43 232',fill:'none',stroke:color,'stroke-width':w,transform:`translate(${dx} 0)`},arm)
  }
  api.svg('circle',{cx:150,cy:40,r:16,fill:'var(--ink)',stroke:'#c2bbc2','stroke-width':5},arm)
  const tip=api.svg('g',{transform:'translate(40 235) rotate(49)'},arm)
  api.svg('rect',{x:-14,y:-29,width:28,height:53,fill:'var(--accent)',rx:3},tip)
  api.svg('rect',{x:-11,y:-24,width:22,height:32,fill:'var(--ink)'},tip)
  api.svg('rect',{x:3,y:-14,width:47,height:4,fill:'#ece5df'},tip)
  api.resize(()=>{
    const w=heading.clientWidth
    tickets.style.setProperty('--pitch',tickets.clientHeight/n+'px')
    heading.style.fontSize=Math.min(list.clientHeight*.25,w*2.08/Math.max(1,String(p.dance).length))+'px'
    const longest=Math.max(3,...[...p.lead,...p.follow].map(name=>String(name).length))
    tickets.style.fontSize=Math.min(tickets.clientHeight*.82/n,w*.9/longest)+'px'
  })
  let angle=0,display=-1,drag
  const mod=v=>(v%n+n)%n
  function pose(a){
    angle=a
    const index=mod(Math.round(a)),slip=a-Math.round(a)
    disc.style.transform=`rotate(${a*360/n}deg)`
    lines.setAttribute('transform',`rotate(${-a*360/n})`)
    light.style.transform=`rotate(${9*Math.sin(a*Math.PI)}deg)`
    arm.style.transform=`rotate(${28+slip*slip*30}deg)`
    if(index!==display){
      display=index
      number.textContent=p.side+' '+(index+1)
      partners.forEach(({cells},i)=>cells.forEach((v,j)=>{v.textContent=p.follow[mod(i+index+j-1)]||p.rest}))
      record.setAttribute('aria-label',p.label+', '+number.textContent+'. '+partners.map(({cells},i)=>(p.lead[i]||p.rest)+' & '+cells[1].textContent).join(', '))
    }
    partners.forEach(({wheel})=>{wheel.style.transform=`translateY(calc(${-slip} * var(--pitch)))`})
  }
  function spin(to){
    const from=angle
    api.tween(p.duration*.6,t=>pose(from+(to-from)*(1-(1-t)**3)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:mod(to)},bubbles:true,composed:true}))
  }
  function turn(e){
    const b=record.getBoundingClientRect()
    return Math.atan2(e.clientY-b.top-b.height*.5,e.clientX-b.left-b.width*.5)
  }
  api.on(record,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    drag={id:e.pointerId,last:turn(e),start:angle}
    record.setPointerCapture(e.pointerId)
  })
  api.on(record,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const next=turn(e),d=next-drag.last
    pose(angle+Math.atan2(Math.sin(d),Math.cos(d))*n/(Math.PI*2))
    drag.last=next
  })
  api.on(record,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const d=angle-drag.start
    spin(Math.round(drag.start)+(Math.abs(d)<.055?1:Math.sign(d)*Math.max(1,Math.round(Math.abs(d)))))
    drag=null
  })
  api.on(record,'lostpointercapture',()=>{if(drag){spin(Math.round(drag.start));drag=null}})
  api.on(record,'click',e=>{if(!e.detail)spin(Math.round(angle)+1)})
  api.on(record,'keydown',e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    spin(Math.round(angle)+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
  })
  function seek(t){pose(t*t*(3-2*t))}
  function play(){api.tween(p.duration,seek)}
  seek(0)
  return {seek,play}
}
