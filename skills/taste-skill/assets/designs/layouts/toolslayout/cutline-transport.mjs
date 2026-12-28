export const meta = {
  id:'cutline-transport', title:'Cutline • First take', kind:'layout', brand:'Cutline',
  role:'feature', parts:['phrase-splice'], ratio:1.58,
  tags:['audio','typography','tape','transcript','editor'],
  use:'Cut an interval from a spoken take by editing its transcript. The reels and seconds counter follow the length of the tape.',
  interaction:'Select a word and cut it, then undo the edit. Watch the seconds removed on the mechanical counter. Play advances the reels and removes the hesitation.',
  defaults:{brandName:'Cutline',paper:'#e9e9e5',ink:'#202122',accent:'#df4125',font:'"DM Sans",sans-serif',brand:'Cutline',duration:2600}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .deck{position:absolute;inset:0;--d:min(45cqw,80cqh);--cy:47%;--roll-x:calc(var(--d) * -.075);
      background:var(--paper);color:var(--ink);font-family:var(--font);overflow:hidden}
    .tape{position:absolute;z-index:1;left:var(--roll-x);right:var(--roll-x);top:calc(var(--cy) + var(--d) * .389);
      height:max(2px,min(.36cqw,.55cqh));background:linear-gradient(#0f0f0f,#4a413b 80%,#140f0c);
      box-shadow:0 3px 4px #150f001e;pointer-events:none}
    .reel{position:absolute;z-index:2;top:var(--cy);width:var(--d);height:var(--d);pointer-events:none;overflow:visible;
      filter:drop-shadow(0 1.35cqh 1.18cqh #1a170e26) drop-shadow(0 .31cqh .25cqh #16150c44)}
    .left{left:var(--roll-x);transform:translate(-50%,-50%)}
    .right{right:var(--roll-x);transform:translate(50%,-50%)}
    .logo,.clock,.track{position:absolute;left:50%;transform:translate(-50%,-50%)}
    .logo{top:10%;max-width:60%;white-space:nowrap;display:flex;align-items:center;gap:.22em;
      font:800 clamp(18px,min(3.55cqw,5.25cqh),80px)/1 var(--font);letter-spacing:-.072em}
    .logo span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-inline-end:.08em}
    .logo svg{display:block;width:1em;height:1em;flex:none;color:var(--accent)}
    .track{width:min(68cqw,134cqh);height:min(41cqw,62cqh);top:var(--cy)}
    .clock{top:89%;display:flex;align-items:center;justify-content:center;gap:.35em;color:var(--ink);
      font:600 clamp(14px,min(2.46cqw,3.8cqh),58px)/1 "DM Sans",sans-serif;font-variant-numeric:tabular-nums}
    .digits{display:flex;align-items:center;gap:1px;background:#141516;border-radius:.16em;
      box-shadow:0 1px 0 #fff8,0 -1px 0 #0c0c0c44;overflow:hidden;padding:.115em}
    .digit{width:.74em;height:1.1em;background:linear-gradient(#222425,#323335 30%,#272829 77%,#222325);
      color:#fffcf4;display:grid;place-items:center;letter-spacing:-.04em}
    .period{color:#fffdf6;margin-top:.38em}
    .clock small{font-size:.54em;letter-spacing:-.02em}
    @container(max-aspect-ratio:11/10){
      .deck{--cy:32.7%;--d:min(59cqw,40cqh);--roll-x:calc(50% - var(--d)*.526)}
      .logo{left:6.25%;top:7.6%;transform:translateY(-50%);font-size:clamp(19px,min(7.7cqw,5cqh),62px)}
      .clock{top:7.6%;right:6.25%;left:auto;transform:translateY(-50%);font-size:min(5.3cqw,3.7cqh)}
      .logo{max-width:49%}
      .track{width:min(100cqw,96cqh);height:min(85cqw,45.5cqh);top:75%}
      .reel{filter:drop-shadow(0 .65cqh .7cqh #1a170e2f) drop-shadow(0 .2cqh .15cqh #16150c44)}
    }
    @container(max-aspect-ratio:3/5){
      .deck{--d:min(70cqw,38cqh);--cy:32%;--roll-x:calc(50% - var(--d)*.524)}
      .track{top:73.3%}
    }
  `)
  const editorName=brandName===meta.brand?(String(p.brand??'').trim()||brandName):brandName
  const stage=api.el('section',{class:'deck','aria-label':editorName+' transcript editor'},root)
  const svg=api.svg
  api.el('div',{class:'tape','aria-hidden':'true'},stage)
  function makeReel(side){
    const disc=svg('svg',{class:'reel '+side,viewBox:'-250 -250 500 500','aria-hidden':'true'},stage)
    const defs=svg('defs',{},disc)
    const url=name=>'url(#cut-'+side+'-'+name+')'
    function paint(name,kind,coords,steps){
      const gradient=svg(kind,{id:'cut-'+side+'-'+name,...coords},defs)
      for(const [offset,color] of steps) svg('stop',{offset,'stop-color':color},gradient)
    }
    paint('metal','linearGradient',{x1:'.1',y1:'0',x2:'.86',y2:'1'},[
      [0,'#fffffd'],[.11,'#e1e1dc'],[.26,'#d0d0cb'],[.38,'#f1f0eb'],[.57,'#d8d8d4'],
      [.81,'#b4b4af'],[1,'#e4e3de']
    ])
    paint('bevel','linearGradient',{x1:'.32',y1:'0',x2:'.55',y2:'1'},[
      [0,'#fffffc'],[.45,'#aaa9a1'],[.75,'#e8e7e2'],[1,'#797974']
    ])
    paint('wound','radialGradient',{gradientUnits:'userSpaceOnUse',cx:0,cy:0,r:3.9,spreadMethod:'repeat'},[
      [0,'#211d1a'],[.35,'#413b34'],[.61,'#2e2925'],[1,'#201e1c']
    ])
    paint('hub','radialGradient',{cx:'.38',cy:'.27',r:'.8'},[
      [0,'#444443'],[.7,'#242525'],[1,'#0c0b09']
    ])
    const round=(parent,r,fill,attrs={})=>svg('circle',{r,fill,...attrs},parent)
    round(disc,196,url('wound'),{stroke:'#191613','stroke-width':1.4})
    for (const r of [94,133,156,172,184,190]){
      round(disc,r,'none',{stroke:'#0b090788','stroke-width':1.15})
    }
    const mask=svg('mask',{id:'cut-'+side+'-mask',maskUnits:'userSpaceOnUse',x:-250,y:-250,width:500,height:500},defs)
    round(mask,242,'white')
    const apertures=svg('g',{},mask)
    const cut='M65 -49 Q57 -60 67 -76 L114 -159 Q125 -177 145 -161 A216.68 216.68 0 0 1 145 161 Q125 177 114 159 L67 76 Q57 60 65 49 A81.4 81.4 0 0 0 65 -49Z'
    const plate=svg('g',{mask:url('mask')},disc)
    round(plate,241,url('bevel'),{stroke:'#484845','stroke-width':.85})
    round(plate,238.4,url('metal'),{stroke:'#fefefc','stroke-width':1.25})
    round(plate,230,'none',{stroke:'#73736d','stroke-opacity':.38,'stroke-width':1})
    round(plate,228.8,'none',{stroke:'#fff','stroke-opacity':.5,'stroke-width':1})
    const edge=svg('g',{},disc)
    round(disc,71,url('bevel'),{stroke:'#aaa9a3'})
    round(disc,67,url('metal'),{stroke:'#fff9'})
    round(disc,49,url('hub'),{stroke:'#30302d','stroke-width':1.5})
    const nuts=svg('g',{},disc)
    for(const angle of [0,120,240]){
      const transform='rotate('+angle+')'
      svg('path',{d:cut,transform,fill:'#000'},apertures)
      svg('path',{d:cut,transform,fill:'none',stroke:'#22211d70','stroke-width':3.3},edge)
      svg('path',{d:cut,transform,fill:'none',stroke:'#fff9','stroke-width':1},edge)
      const bolt=svg('g',{transform:transform+' translate(-58 0)'},nuts)
      round(bolt,5,'#74736f')
      round(bolt,4.1,url('bevel'))
      svg('path',{d:'M-2.6 -1.5L2.6 1.5',stroke:'#21221f','stroke-width':1.25},bolt)
      svg('path',{d:'M-189 -4H-211V4H-189Z',fill:'var(--accent)',transform},edge)
    }
    round(disc,21,'#111212',{stroke:'#060606','stroke-width':3})
    round(disc,14,url('bevel'))
    round(disc,9,url('metal'))
    return angle=>{
      const turn='rotate('+angle+')'
      for(const element of [apertures,edge,nuts])element.setAttribute('transform',turn)
    }
  }
  const left=makeReel('left'),right=makeReel('right')
  const logo=api.el('div',{class:'logo'},stage)
  const mark=svg('svg',{viewBox:'0 0 48 48','aria-hidden':'true'},logo)
  svg('path',{fill:'currentColor',d:'M1 22C1 11 8 4 19 4H31L22 19H17Q11 19 10 24L1 39ZM47 26C47 37 40 44 29 44H17L26 29H31Q37 29 38 24L47 9ZM9 44L33 4H40L16 44Z'},mark)
  api.el('span',{},logo,editorName)
  if(editorName!==meta.brand){
    logo.style.width='max-content'
    logo.style.maxWidth='none'
    function fitName(){
      logo.style.fontSize=''
      const w=root.clientWidth,h=root.clientHeight
      if(!w||!h)return
      const room=w*(w<=h*1.1 ? .48 : .58)
      const ratio=room/Math.max(1,logo.offsetWidth)
      if(ratio<1)logo.style.fontSize=parseFloat(getComputedStyle(logo).fontSize)*ratio*.985+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const clock=api.el('output',{class:'clock'},stage)
  const face=api.el('span',{class:'digits','aria-hidden':'true'},clock)
  const digits=Array.from('00.00',c=>api.el('span',{class:c==='.'?'period':'digit'},face,c))
  api.el('small',{'aria-hidden':'true'},clock,'sec cut')
  const host=api.el('div',{class:'track'},stage)
  let length=2,advance=0,display=''
  function refresh(){
    const trimmed=Math.max(0,2-length)
    const value=trimmed.toFixed(2).padStart(5,'0')
    if(display!==value){
      for(let i=0;i<digits.length;i++)digits[i].textContent=value[i]
      clock.setAttribute('aria-label',trimmed.toFixed(2)+' seconds cut')
      display=value
    }
    const angle=api.reduced?0:260*advance+trimmed*280
    left(-4+angle)
    right(30+angle)
  }
  api.on(host,'phrasesplicechange',event=>{
    const seconds=Number(event.detail.duration)
    if(Number.isFinite(seconds))length=seconds
    refresh()
  })
  for(const name of ['pointerdown','keydown'])api.on(host,name,()=>api.stop(),true)
  const editor=api.part('phrase-splice',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration})
  function seek(t){
    advance=api.reduced?0:t*t*(3-2*t)
    editor.seek(t)
    refresh()
  }
  refresh()
  return {seek,play:()=>api.tween(p.duration,seek)}
}
