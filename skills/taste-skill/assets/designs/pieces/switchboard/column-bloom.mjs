export const meta={
  id:'column-bloom', title:'Column bloom', kind:'component',
  tags:['editorial','responsive type','composition','layout tool'],
  use:'Fit the largest balanced headline beside a photograph. Moving the division recalculates both the line breaks and the type size.',
  interaction:'Drag the divider or tap the dimension line. Arrow keys move the column by a pixel and Shift moves ten. Double-click or press Escape to reset.',
  ratio:1.55,
  defaults:{paper:'#f9e3eb',ink:'#371b32',accent:'#a60b4a',font:'Instrument Serif, Georgia, serif',
    images:['@garden/0'],text:'How a flower holds the light',imprint:'Field Studies',byline:'Words by Iris Bell',column:55,duration:3200}
}
export function mount(root,p,api){
  api.css(`
    .spread{position:absolute;inset:0;user-select:none;--edge:4.7cqw;--size:min(1.7cqw,3.3cqh);--sans:DM Sans,system-ui,sans-serif}
    .page{position:absolute;inset:0 auto 0 0;width:var(--width);overflow:hidden}
    .photo{position:absolute;inset:0 0 0 var(--width);height:100%;margin:0;overflow:hidden}
    .photo img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    header{position:absolute;left:var(--edge);top:7%;right:3cqw;font-size:calc(var(--size) * 1.59);display:flex;align-items:center;gap:.37em;letter-spacing:-.04em}
    .logo{width:1.16em;height:1.25em;flex:none;color:var(--accent)}
    header span,.byline{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .title{position:absolute;inset:19% var(--edge) 24%;display:flex;flex-direction:column;justify-content:center}
    .title span,.probe{display:block;flex:none;white-space:pre;letter-spacing:-.043em;font-weight:400;font-kerning:normal;font-optical-sizing:none;line-height:.945;margin:0}
    .probe{position:absolute;font-size:100px;visibility:hidden;width:max-content;top:0;left:0;pointer-events:none}
    .byline{position:absolute;left:var(--edge);right:var(--edge);bottom:15.5%;font:500 var(--size)/1.2 var(--sans);letter-spacing:-.018em}
    .divider{position:absolute;left:var(--width);top:0;height:100%;width:min(9cqw,14cqh);transform:translateX(-50%);cursor:ew-resize;touch-action:pan-y;color:var(--accent);outline-offset:-1px}
    .divider:before{content:'';position:absolute;left:50%;border-left:max(1px,.16cqw) solid;top:0;bottom:0}
    .handle{position:absolute;left:50%;top:48%;width:min(4.5cqw,8cqh);height:min(6.7cqw,12cqh);transform:translate(-50%,-50%);display:grid;place-items:center;background:var(--accent);color:var(--paper);border-radius:.32em;box-shadow:0 .2em .5em #2e122e26}
    .handle svg{width:77%}
    .divider:is(:hover,:focus-visible) .handle{background:var(--ink)}
    .dimension{position:absolute;bottom:2.5%;height:10%;left:0;right:0;cursor:ew-resize;display:flex;gap:.63em;align-items:center;padding:0 3cqw;color:var(--accent);font:500 calc(var(--size) * .87)/1 'IBM Plex Mono',monospace}
    .line{height:1px;background:currentColor;flex:auto;position:relative}
    .line:before{content:'';height:1em;position:absolute;left:0;top:50%;transform:translateY(-50%);border-left:1px solid}
    .line:last-child:before{left:auto;right:0}
    .dim{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:none}
    @container(max-aspect-ratio:1.18){
      .spread{--size:min(2.75cqw,3.1cqh);--edge:4cqw}
      .handle{width:6.5cqw;height:11cqw}
      .divider{width:11cqw}
      .title{top:17%;bottom:23%}
      .dimension{font-size:var(--size)}
    }
  `)
  const spread=api.el('div',{class:'spread'},root)
  const photo=api.el('figure',{class:'photo'},spread)
  const img=api.el('img',{src:p.images?.[0]||meta.defaults.images[0],alt:'',draggable:'false'},photo)
  const page=api.el('div',{class:'page'},spread),head=api.el('header',{},page)
  const logo=api.svg('svg',{class:'logo',viewBox:'0 0 44 44',fill:'currentColor','aria-hidden':true},head)
  for(let i=0;i<9;i++)api.svg('path',{d:'M22 22 Q12 11 22 1 Q32 11 22 22',transform:'rotate('+(i*40)+' 22 22)'},logo)
  api.svg('circle',{cx:22,cy:22,r:4,fill:'var(--paper)'},logo)
  api.el('span',{},head,p.imprint)
  const title=api.el('div',{class:'title',role:'heading','aria-level':2,'aria-label':p.text},page)
  api.el('div',{class:'byline'},page,p.byline)
  const dim=api.el('div',{class:'dimension','aria-hidden':true},page)
  api.el('i',{class:'line'},dim)
  const info=api.el('span',{class:'dim'},dim)
  api.el('i',{class:'line'},dim)
  const handle=api.el('div',{class:'divider',tabindex:'0',role:'slider','aria-label':'Headline column width'},spread)
  const thumb=api.el('div',{class:'handle'},handle)
  const glyph=api.svg('svg',{viewBox:'0 0 32 18','aria-hidden':true},thumb)
  api.svg('path',{d:'M9 4 4 9l5 5M23 4l5 5-5 5M16 2v14',stroke:'currentColor','stroke-width':1.8,fill:'none','stroke-linecap':'round'},glyph)

  // Measure whole lines so kerning and tracking contribute to the fit.
  const text=String(p.text||meta.defaults.text).trim()||meta.defaults.text
  const tokens=text.split(/\s+/)
  const words=tokens.length<=30?tokens:Array.from({length:30},(_,i)=>tokens.slice(Math.floor(i*tokens.length/30),Math.floor((i+1)*tokens.length/30)).join(' '))
  const num=words.length
  const probe=api.el('div',{class:'probe','aria-hidden':true},spread)
  const lines=Array.from({length:Math.min(8,num)},()=>api.el('span',{'aria-hidden':true},title))
  const candidates=[]
  function measure(){
    candidates.length=0
    const widths=words.map((_,i)=>words.map((_,j)=>i>j?null:api.el('span',{style:'display:block;width:max-content'},probe,words.slice(i,j+1).join(' '))))
    const em=widths.map(row=>row.map(el=>el?el.offsetWidth/100:0))
    probe.replaceChildren()
    // Minimise the widest line for each line count. Variance breaks ties.
    let prev=[{width:0,squares:0,rows:[]}]
    for(let n=1;n<=lines.length;n++){
      const next=[]
      for(let end=n;end<=num;end++){
        for(let i=n-1;i<end;i++){
          if(!prev[i])continue
          const width=Math.max(prev[i].width,em[i][end-1])
          const squares=prev[i].squares+em[i][end-1]**2
          if(!next[end]||width<next[end].width||(width===next[end].width&&squares<next[end].squares))
            next[end]={width,squares,rows:[...prev[i].rows,words.slice(i,end).join(' ')]}
        }
      }
      prev=next
      candidates.push(next[num])
    }
  }
  let w=0,h=0,ratio=Math.min(.76,Math.max(.34,Number(p.column)/100||.55)),drag=null
  const initial=ratio
  let size=0,count=0
  function render(value){
    const min=Math.round(w*.34),max=Math.round(w*.76)
    const col=Math.max(min,Math.min(max,Math.round(value*w)))
    ratio=col/(w||1)
    spread.style.setProperty('--width',col+'px')
    img.style.objectPosition=(47+12*(ratio-.5))+'% 50%'
    const narrow=w/h<=1.18
    const room=col-w*(narrow?.08:.094), high=h*(narrow?.6:.57)
    let choice=candidates[0], best=0
    for(const c of candidates){
      const size=Math.min(room/Math.max(.1,c.width),high/(.945*c.rows.length))
      if(size>best){best=size;choice=c}
    }
    size=Math.max(1,Math.floor(best*9.85)/10)
    count=choice.rows.length
    title.style.fontSize=size+'px'
    lines.forEach((line,i)=>{
      if(line.textContent!==(choice.rows[i]||''))line.textContent=choice.rows[i]||''
      line.style.display=i<count?'block':'none'
    })
    info.textContent=col+' px'
    handle.setAttribute('aria-valuemin',min)
    handle.setAttribute('aria-valuemax',max)
    handle.setAttribute('aria-valuenow',col)
    handle.setAttribute('aria-valuetext',col+' pixels, '+count+' lines at '+size+' pixels')
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:Math.round(w*ratio),lines:count,fontSize:size},bubbles:true,composed:true}))}
  const move=value=>{
    const from=ratio
    api.tween(385,t=>{render(from+(value-from)*(1-(1-t)**3));if(t===1)notify()})
  }
  measure()
  api.resize((width,height)=>{w=width||1;h=height||1;render(ratio)})
  const fonts=root.ownerDocument.fonts
  if(fonts)fonts.ready.then(()=>{if(!api.signal.aborted){measure();render(ratio)}})
  api.on(handle,'keydown',e=>{
    const step=(e.shiftKey?10:1)/w
    const target={ArrowLeft:ratio-step,ArrowRight:ratio+step,ArrowDown:ratio-step,ArrowUp:ratio+step,Home:.34,End:.76,Escape:initial}[e.key]
    if(target==null)return
    e.preventDefault();api.stop();render(target);notify()
  })
  api.on(dim,'click',e=>{const box=spread.getBoundingClientRect();move((e.clientX-box.left)/box.width)})
  api.on(handle,'dblclick',()=>move(initial))
  api.on(handle,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:ratio};handle.setPointerCapture(e.pointerId)
  })
  api.on(handle,'pointermove',e=>{
    if(e.pointerId===drag?.id)render(drag.from+(e.clientX-drag.x)/spread.getBoundingClientRect().width)
  })
  const end=e=>{
    if(e.pointerId!==drag?.id)return
    if(e.type==='pointercancel')render(drag.from)
    drag=null;notify()
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(handle,name,end)
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  function seek(t){render(initial+(.352-initial)*ease(t/.45)+.348*ease((t-.48)/.51))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
