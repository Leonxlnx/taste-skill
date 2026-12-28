export const meta={
  id:'hinge-output-kit',title:'Fold 9 cable guide',kind:'layout',brand:'Hinge Audio',role:'ending',
  parts:['patch-cord'],ratio:1.55,tags:['audio','routing','cables','parts'],
  use:'Match each Fold 9 output to the right lead and inspect the contacts before connecting a rig.',
  interaction:'Move the braided plug, tap a socket or use the arrow keys to select an output. Show wiring identifies the contacts on the matching plug.',
  defaults:{brandName:'Hinge Audio',paper:'#e6eaed',ink:'#1a1b1e',accent:'#4d33ef',font:'Archivo, Arial, sans-serif',
    title:'Fold 9 outputs',guide:'Move the plug to find the right cable.',output:1,duration:2650}
}

function signature(api,host,brandName){
  const logo=api.svg('svg',{class:'hinge',viewBox:'0 0 794 96',role:'img','aria-label':brandName,fill:'currentColor'},host)
  if(brandName!==meta.brand){
    const type=api.svg('text',{x:397,'text-anchor':'middle',y:81,'font-size':/[^\x20-\x7e]/.test(brandName)?84:100,'font-weight':900,'letter-spacing':'-.045em',lengthAdjust:'spacingAndGlyphs'},logo,brandName)
    type.style.textTransform='uppercase'
    const measured=type.getComputedTextLength?.()
    const width=measured||Array.from(brandName.toUpperCase()).reduce((w,c)=>w+(/[I!.:,' ]/.test(c) ? 25 : /[MW@]|[^\x00-\xff]/.test(c) ? 90 : 64),0)
    type.setAttribute('textLength',Math.min(780,width))
    return logo
  }
  const strokes=[
    'M0 2H23V43L58 29V2H81V94H58V51L23 65V94H0Z',
    'M89 2H112V94H89Z',
    'M120 2H145L181 56V2H203V94H180L142 38V94H120Z',
    'M299 43V94H282L280 85Q271 96 253 96C226 96 209 76 209 48C209 18 229 0 256 0Q291 0 298 31L274 35Q270 20 256 20C241 20 233 31 233 48C233 66 242 76 257 76Q274 76 277 61H254V43Z',
    'M307 2H377V21H330V38H371V56H330V75H378V94H307Z',
    'M398 94L431 2H460L493 94H468L462 76H428L422 94ZM434 57H456L445 23Z',
    'M495 2H518V57Q518 76 535 76T552 57V2H575V57C575 84 560 96 535 96S495 84 495 57Z',
    'M583 2H619Q666 2 666 48T619 94H583ZM606 22V74H618Q642 74 642 48T618 22Z',
    'M673 2H696V94H673Z',
    'M702 48Q702 0 748 0Q794 0 794 48Q794 96 748 96Q702 96 702 48ZM726 48Q726 76 748 76Q770 76 770 48Q770 20 748 20Q726 20 726 48Z'
  ]
  api.svg('path',{d:strokes.join(' '),'fill-rule':'evenodd'},logo)
  return logo
}

// A catalog drawing of the device end of the lead. The mono plug has no ring.
function connector(api,host){
  const s=api.svg
  const svg=s('svg',{class:'lead',viewBox:'0 0 640 218',preserveAspectRatio:'xMinYMid meet','aria-hidden':'true'},host)
  const defs=s('defs',{},svg)
  function metal(id,list,horizontal=false){
    const g=s('linearGradient',{id,x2:horizontal?'100%':'0%',y2:horizontal?'0%':'100%'},defs)
    list.forEach(([pos,color,a])=>s('stop',{offset:pos+'%','stop-color':color,'stop-opacity':a??1},g))
    return 'url(#'+id+')'
  }
  const polished=metal('hinge-tip',[[0,'#2b2e31'],[7,'#767a7d'],[19,'#ebeced'],[29,'#fff'],[38,'#dfe0df'],[57,'#999a99'],[60,'#4e4e50'],[69,'#272728'],[84,'#76797f'],[95,'#cecfd0'],[100,'#555557']])
  const cast=metal('hinge-cast',[[0,'#393e40'],[4,'#95999d'],[10,'#dedede'],[22,'#f8f8f7'],[29,'#c7c9c8'],[46,'#888c92'],[78,'#343638'],[83,'#4a4b4d'],[93,'#8e9293'],[100,'#26282c']])
  const tint=metal('hinge-insulation',[[0,'#101020',.65],[8,'#020617',.16],[21,'#fff',.30],[34,'#fff',.14],[50,'#fff',.04],[69,'#000',.26],[80,'#000',.5],[95,'#000',.28],[100,'#02020a',.67]])
  const seam=metal('hinge-seam',[[0,'#fff',.42],[22,'#fff',.15],[49,'#000',.04],[78,'#000',.43],[100,'#000',.74]],true)
  const texture=s('pattern',{id:'hinge-knurl',width:8,height:8,patternUnits:'userSpaceOnUse'},defs)
  s('path',{d:'M-1 1L1 -1M-1 9L9 -1M7 9L9 7M-1 7L1 9M-1 -1L9 9M7 -1L9 1',stroke:'#090b14','stroke-opacity':.50,'stroke-width':1.39},texture)
  s('path',{d:'M0 10L10 0M-2 0L6 8',stroke:'white','stroke-opacity':.52,'stroke-width':.85},texture)
  const whole=s('g',{class:'plug-art'},svg)
  const rect=(g,x,w,h,fill,rx=0)=>s('rect',{x,y:109-h/2,width:w,height:h,fill,rx},g)
  rect(whole,390,1800,34,'var(--accent)')
  rect(whole,390,1800,34,tint)
  for(let i=0;i<7;i++){
    const x=422+12*i,h=71-4.9*i
    rect(whole,x,14,h,'var(--accent)',3)
    rect(whole,x,14,h,tint,3)
    rect(whole,x+10,4,h,seam,1)
  }
  const body=s('g',{},whole)
  rect(body,200,270,94,cast,6)
  rect(body,218,237,109,'currentColor',5)
  rect(body,218,237,109,tint,5)
  rect(body,312,117,109,'url(#hinge-knurl)')
  for(const x of [221,226,307,431,436,448])rect(body,x,3,109,seam)
  rect(body,194,12,95,polished,1)
  rect(body,182,12,79,cast,1)
  rect(body,188,2,79,'#15141c')
  rect(body,177,7,70,'#151525',2)
  const pin=s('g',{},whole)
  rect(pin,67,113,51,polished)
  const ring=s('g',{},pin)
  rect(ring,113,8,51,'#17171b')
  rect(ring,114,1.1,51,'#ffffff50')
  rect(pin,65,8,51,'#14151b')
  s('path',{d:'M66 83.5V134.5L44 124Q40 122 34 125L23 131Q20 133 16 131L3 118Q0 115 0 109T3 100L16 87Q20 85 23 87L34 93Q39 96 44 94Z',fill:polished},pin)
  s('path',{d:'M22 86L38 94V124L22 132Z',fill:seam},pin)
  s('path',{d:'M39 94L66 83.5V134.5L39 124Z',fill:seam,opacity:.5},pin)
  const labels=s('g',{class:'leaders',fill:'var(--ink)','font-size':20,'font-weight':640},svg)
  function flag(x,top,align){
    const g=s('g',{},labels)
    const y=top?39:177
    s('path',{d:'M'+x+' '+(top?96:122)+'V'+y,stroke:'currentColor','stroke-width':1.4,fill:'none'},g)
    s('circle',{cx:x,cy:top?96:122,r:4.7,fill:'var(--accent)',stroke:'var(--paper)','stroke-width':1.4},g)
    const name=s('text',{x,y:top?28:202,'text-anchor':align},g)
    return {g,name}
  }
  const tipLabel=flag(23,true,'start')
  const ringLabel=flag(93,false,'middle')
  const sleeveLabel=flag(149,true,'start')
  return i=>{
    const mono=i===2
    ring.setAttribute('display',mono?'none':'inline')
    tipLabel.name.textContent=mono?'Clock':'Left'
    ringLabel.g.setAttribute('display',mono?'none':'inline')
    ringLabel.name.textContent='Right'
    sleeveLabel.name.textContent='Ground'
    body.style.color=i===0?'#20232b':i===1?'var(--accent)':'#60656b'
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
  .intro{position:absolute;top:11.2%;left:7.45%;width:46%;--u:min(1cqw,1.71cqh)}
  h2,h3,p{margin:0}
  h2,h3{font-weight:680;letter-spacing:-.06em;word-spacing:.05em;line-height:1.03;font-size:calc(5.43 * var(--u));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .09em .09em 0}
  p{font-size:calc(1.76 * var(--u));font-weight:460;letter-spacing:-.025em;line-height:1.22;
    display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere;text-wrap:pretty}
  .intro p{margin-top:calc(.52 * var(--u));-webkit-line-clamp:2}
  .patch{position:absolute;left:0;top:50.6%;transform:translateY(-50%);width:55%;height:min(32cqw,46cqh)}
  .right{position:absolute;left:59%;width:41%;top:9.9%;height:62%;--u:min(1cqw,1.71cqh)}
  .lead{display:block;width:100%;height:48.6%;overflow:visible}
  .plug-art{filter:drop-shadow(.18cqw .57cqh .38cqh #11182a42) drop-shadow(.75cqw 1.5cqh 1.22cqh #14162628)}
  .leaders{opacity:0}
  .right.open .leaders{opacity:1}
  .details{position:absolute;top:53%;width:86%}
  h3{font-size:calc(4.62 * var(--u));margin-bottom:calc(.8 * var(--u))}
  .details p{max-width:19em;min-height:3.64em}
  .details button{display:inline-flex;align-items:center;gap:.45em;font-size:calc(1.52 * var(--u));background:none;border:0;padding:.48em 0;
    color:var(--accent);cursor:pointer;font-weight:625;letter-spacing:-.02em;margin-top:calc(.55 * var(--u));line-height:1.1}
  .details button:hover span{text-decoration:underline;text-underline-offset:.2em}
  .details button svg{width:1em;height:1em;stroke:currentColor;stroke-width:2}
  .hinge{position:absolute;bottom:5.7%;width:92%;height:auto;max-height:18.8%;left:4%;display:block;color:var(--accent)}
  @container(max-aspect-ratio:11/10){
    .intro{left:6.5%;top:4.4%;width:88%;--u:min(2.06cqw,1.06cqh)}
    h2{font-size:calc(5.15 * var(--u))}
    p{font-size:calc(2.13 * var(--u))}
    .intro p{margin-top:calc(.57 * var(--u));-webkit-line-clamp:1}
    .patch{width:100%;height:min(57.15cqw,28.5cqh);top:29.3%}
    .right{left:6.5%;width:93.5%;top:44.2%;height:41.5%;--u:min(2.06cqw,1.1cqh)}
    .lead{height:39.5%;width:min(94cqw,59cqh)}
    .details{top:43%;width:94%}
    .details p{max-width:24em;min-height:2.44em}
    .details button{font-size:calc(2.08 * var(--u));margin-top:.7cqh;min-height:min(44px,5.6cqh)}
    .hinge{bottom:4.5%;left:6.5%;width:87%;max-height:9.7%}
  }
  `)
  const intro=api.el('div',{class:'intro'},root)
  api.el('h2',{},intro,p.title)
  api.el('p',{},intro,p.guide)
  const host=api.el('div',{class:'patch'},root)
  const start=[0,1,2].includes(+p.output)?+p.output:1
  const patch=api.part('patch-cord',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,output:start,outputs:['MIX','CUE','SYNC']})
  const right=api.el('div',{class:'right'},root)
  const diagram=connector(api,right)
  const details=api.el('div',{class:'details'},right)
  const name=api.el('h3',{},details)
  const copy=api.el('p',{},details)
  const button=api.el('button',{type:'button'},details)
  const label=api.el('span',{},button)
  const icon=api.svg('svg',{viewBox:'0 0 20 20','aria-hidden':'true'},button)
  const mark=api.svg('path',{},icon)
  signature(api,root,brandName)
  const leads=[
    ['Mixer','A 3.5 mm stereo breakout cable splits the mix across two ¼-inch line inputs.','Tip feeds the left plug. Ring feeds the right. Both share the sleeve.'],
    ['Headphones','Plug 3.5 mm stereo headphones straight into the cue output.','Tip carries left and ring carries right. The sleeve is the shared ground.'],
    ['Clock sync','A 3.5 mm mono patch cable sends clock pulses to a sequencer.','Tip carries the clock pulse. Sleeve is ground. This plug has no ring.']
  ]
  let active=-1,open=false
  function select(index,force=false){
    if(index===active&&!force)return
    active=index
    diagram(active)
    name.textContent=leads[active][0]
    copy.textContent=leads[active][open?2:1]
    right.classList.toggle('open',open)
    button.setAttribute('aria-expanded',String(open))
    label.textContent=open?'Hide wiring':'Show wiring'
    mark.setAttribute('d',open?'M2 10H18':'M2 10H18M10 2V18')
  }
  api.on(button,'click',()=>{open=!open;select(active,true)})
  api.on(host,'pointerdown',()=>api.stop(),true)
  api.on(host,'keydown',()=>api.stop(),true)
  api.on(host,'select',e=>{
    if([0,1,2].includes(e.detail?.index))select(e.detail.index)
  })
  function render(t){
    patch.seek(t)
    const u=t<.51?Math.min(1,t/.42):(t-.51)/.49
    const eased=u*u*(3-2*u)
    select(Math.round(t<.51?start*(1-eased):2*eased))
  }
  select(start)
  return {seek:render,play:()=>api.tween(p.duration,render)}
}
