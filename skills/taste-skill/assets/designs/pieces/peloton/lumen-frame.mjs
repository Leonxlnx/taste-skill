export const meta = {
  "id": "lumen-frame",
  "title": "Lumen frame",
  "kind": "component",
  "tags": [
    "bicycle",
    "cutaway",
    "electric",
    "engineering"
  ],
  "use": "Reveal the battery, wiring and drive unit inside a drop-bar electric bicycle.",
  "interaction": "Drag across the bicycle or use the arrow keys to move the cutaway.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#151720",
    "ink": "#f3f3ff",
    "accent": "#90f7d8",
    "font": "Unbounded, sans-serif",
    "paint": "#a890ff",
    "mark": "VELOS",
    "reveal": 0.52,
    "duration": 2800
  }
}

export function mount(root,p,api){
  api.css(`
    .section{position:absolute;inset:0;cursor:ew-resize;touch-action:pan-y;user-select:none;outline-offset:-4px}
    svg{width:100%;height:100%;display:block;overflow:visible}
    .section:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .grip{position:absolute;width:clamp(28px,5.4cqmin,58px);height:auto;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:var(--ink);color:var(--paper)}
    .grip svg{width:68%;height:68%;margin:16%;color:#191b22}
    .section:is(:hover,:focus-visible) .grip{background:var(--accent)}
  `)
  const {svg:s}=api
  const scene=api.el('div',{class:'section',role:'slider',tabindex:0,'aria-label':'Frame cutaway','aria-valuemin':0,'aria-valuemax':100},root)
  const v=s('svg',{'aria-hidden':'true'},scene)
  const defs=s('defs',{},v)
  const gradient=(id,colors,x2=0,y2=1)=>{
    const g=s('linearGradient',{id:'lm-'+id,x1:0,y1:0,x2,y2},defs)
    colors.forEach(([offset,color,opacity=1])=>s('stop',{offset,'stop-color':color,'stop-opacity':opacity},g))
    return `url(#lm-${id})`
  }
  const chrome=gradient('chrome',[[0,'#44444f'],[.24,'#c7c7cf'],[.4,'#777985'],[.8,'#393c46'],[1,'#a5a4a9']],1,.18)
  const carbon=gradient('carbon',[[0,'#676777'],[.18,'#242631'],[.55,'#1b1d22'],[.83,'#393c46'],[1,'#20222a']],.21,1)
  const lacquer=gradient('lacquer',[[0,'#fff',.2],[.11,'#ffffff',.54],[.23,'#ffffff',.04],[.48,'#080722',.1],[.89,'#09051c',.67],[1,'#09051c',.2]])
  const rim=gradient('rim',[[0,'#686974'],[.24,'#1d1e26'],[.63,'#363742'],[1,'#676776']],.93,.75)
  const path=(a,d,stroke,width=1,extra={})=>s('path',{d,stroke,'stroke-width':width,fill:'none','stroke-linejoin':'round','stroke-linecap':'round',...extra},a)
  const disc=(a,cx,cy,r,fill,stroke,width=1,more={})=>s('circle',{cx,cy,r,fill,stroke,'stroke-width':width,...more},a)
  const point=(x,y,r,d)=>[x+r*Math.cos(d),y+r*Math.sin(d)]
  const cuts=[0,1].map(i=>s('polygon',{},s('clipPath',{id:'lm-c'+i},defs)))
  const ink=p.ink,accent=p.accent,carbonBlack='#101116'
  function render(wire){
    const g=s('g',{'clip-path':`url(#lm-c${+wire})`},v)
    function metal(x,y,r,fill=carbon){
      disc(g,x,y,r,wire?'none':fill,wire?accent:'#747781',wire?1:.75)
    }
    function tube(x,y,ex,ey,width,end=width,paint=p.paint){
      const len=Math.hypot(ex-x,ey-y),w=width/2,h=end/2
      const t=s('g',{transform:`translate(${x} ${y}) rotate(${Math.atan2(ey-y,ex-x)*180/Math.PI})`},g)
      const d=`M0 ${-w} L${len} ${-h} L${len} ${h} L0 ${w}Z`
      path(t,d,wire?ink:paint,wire?1.15:1,{fill:wire?'none':paint,opacity:wire?.75:1})
      if(!wire) path(t,d,'none',0,{fill:lacquer})
      else path(t,`M0 0H${len}`,ink,.9,{'stroke-dasharray':'9 5',opacity:.28})
      return t
    }
    for(const x of [232,915]){
      const wheel=s('g',{transform:`translate(${x} 421)`},g)
      const ring=(r,col,w,a=1)=>disc(wheel,0,0,r,'none',col,w,{opacity:a})
      if(!wire){
        ring(212,'#0b0c11',20)
        ring(220,chrome,1.3,.65)
        ring(216,'#23232a',3.3)
        ring(209,'#8a7361',10)
        ring(206,'#d7ad84',2)
        ring(192,rim,24)
        ring(181,'#91919d',1.25)
        ring(186,'#191a20',3,.65)
        for(let angle of [29,209]){
          path(wheel,'M-49 -187 h12 m5 0 h39 m5 0 h14 m5 0 h13',ink,4.2,{transform:`rotate(${angle})`,opacity:.7})
        }
      } else {
        for(const [r,a] of [[222,.9],[218,.3],[205,.65],[201,.2],[180,.76]])ring(r,ink,1.3,a)
        disc(wheel,0,0,191,'none',accent,16,{'stroke-dasharray':'1 5',opacity:.3})
      }
      let spokes=''
      for(let i=0;i<24;i++){
        const angle=i*Math.PI/12
        spokes+=`M${point(0,0,14,angle+(i%2?1:-1)*.86)}L${point(0,0,180,angle)}`
        disc(wheel,...point(0,0,178,angle),1.6,wire?accent:'#a5a7b3',null,0,{opacity:.67})
      }
      path(wheel,spokes,wire?ink:'#a7a5b7',1.2,{opacity:wire?.46:.57})
      ring(42,wire?accent:chrome,7,.87)
      disc(wheel,0,0,42,'none',wire?'#171924':'#101218',3,{'stroke-dasharray':'4 5'})
      for(let i=0;i<6;i++)path(wheel,'M-5 -12 Q13 -20 11 -39',wire?accent:chrome,4,{transform:`rotate(${i*60})`})
      metal(x,421,15)
    }
    tube(399,118,378,54,23,20,carbonBlack)
    path(g,'M342 49 Q338 58 371 60 H388 L413 41',wire?ink:'#9d9faa',3.7)
    const saddle='M315 31Q322 24 343 30 Q376 37 430 35 Q444 35 444 42 Q440 46 383 44 C362 43 354 57 337 49 Q316 44 315 31Z'
    path(g,saddle,wire?ink:'#9999a4',1.2,{fill:wire?'none':carbon})
    tube(232,421,416,179,10,14)
    tube(232,421,499,463,14,21)
    tube(399,118,802,97,23,30)
    tube(395,107,497,463,23,34)
    tube(497,463,829,184,47,38)
    tube(797,79,833,196,37,33)
    const fork='M816 193 Q826 230 841 250 L907 424 Q914 435 923 420 L864 228 Q858 206 847 182Z'
    path(g,fork,wire?ink:p.paint,1,{fill:wire?'none':p.paint})
    if(!wire){
      path(g,fork,null,0,{fill:carbon,opacity:.37})
      path(g,'M846 191 Q856 219 858 235 L920 415','#ffffff',2.4,{opacity:.51})
      tube(392,103,397,118,28,28,carbonBlack)
      tube(794,73,799,88,36,36,carbonBlack)
      path(g,'M411 107 L785 84',ink,1.45,{opacity:.55})
      const mark=String(p.mark||'').trim().slice(0,24)
      if(mark)s('text',{transform:'translate(522 117) rotate(-3)',fill:'#171525','text-anchor':'middle','font-weight':900,'font-size':16,textLength:Math.min(148,mark.length*18),lengthAdjust:'spacingAndGlyphs'},g,mark)
      path(g,'M277 363 L302 331 M288 348 L302 330',ink,5.5)
    }
    tube(797,80,788,51,25,24,carbonBlack)
    tube(785,53,864,44,21,22,carbonBlack)
    const bar='M859 44C925 32 936 73 927 100C920 126 889 131 850 129'
    path(g,bar,wire?ink:'#5d5e67',18)
    path(g,bar,wire?'#181d26':carbonBlack,15)
    path(g,bar,wire?ink:'#474853',15,{'stroke-dasharray':'1 8',opacity:.6})
    path(g,'M892 42 L914 28 Q926 23 932 36 L937 52 L924 74 L913 58Z',wire?ink:'#67686f',1.3,{fill:wire?'none':carbon})
    path(g,'M934 50 Q939 65 949 71 L949 102',wire?ink:chrome,6)
    if(wire){
      const cells=s('g',{transform:'translate(497 463) rotate(-40.04)'},g)
      s('rect',{x:55,y:-17,width:303,height:34,rx:4,stroke:accent,'stroke-width':1.4,fill:accent,'fill-opacity':.07},cells)
      for(let i=0;i<15;i++){
        s('rect',{x:61+i*19.5,y:-13,width:15.5,height:26,rx:2,fill:accent,'fill-opacity':.3+(i%2)*.16,stroke:accent},cells)
        path(cells,`M${63+i*19.5} -8h11`,accent,1.6)
      }
      path(g,'M924 40Q879 70 805 54Q790 56 801 83L822 161Q828 182 805 201L771 225',accent,3.8)
      path(g,'M826 182Q816 132 777 133L452 142Q423 143 403 185L239 414',accent,2.2)
      path(g,'M540 427L516 447 M496 445 L411 150L394 89',accent,3)
      disc(g,497,463,40,'#18262b',accent,1.5)
      disc(g,497,463,33,'none',accent,8,{'stroke-dasharray':'5 3'})
      for(let i=0;i<7;i++)disc(g,...point(497,463,21,i*2*Math.PI/7),7,'none',ink,1.4)
    }
    for(const [x,y,r] of [[232,421,22],[497,463,58]]){
      const c=s('g',{transform:`translate(${x} ${y})`},g)
      disc(c,0,0,r,'none',wire?ink:chrome,6,{'stroke-dasharray':'4 4'})
      disc(c,0,0,r-5,'none',wire?ink:carbon,wire?1:10)
      if(!wire){
        for(let j=0;j<5;j++) path(c,`M-8 0L6 ${-r*.84}`,carbon,12,{transform:`rotate(${72*j})`})
        if(x===232)disc(c,0,0,13,chrome)
      }
    }
    const chain='M231 399L499 405A58 58 0 1 1 479 518L226 443A22 22 0 0 1 231 399Z'
    path(g,chain,wire?ink:'#3d3f4a',wire?1:4.7)
    path(g,chain,wire?accent:'#bdc0c6',wire?2.3:3,{'stroke-dasharray':'3 5'})
    tube(497,463,410,394,19,15,carbonBlack)
    tube(387,394,430,394,7,9,carbonBlack)
    for(const [x,y,r] of [[232,421,8],[915,421,8],[497,463,11],[410,394,4]]) {
      metal(x,y,r)
      disc(g,x,y,r/2,wire?accent:chrome)
    }
  }
  render(false);render(true)
  const line=path(v,'',accent,1.25,{'vector-effect':'non-scaling-stroke',opacity:.9})
  const grip=api.el('div',{class:'grip','aria-hidden':true},scene)
  path(s('svg',{viewBox:'0 0 30 30'},grip),'M11 9L5 15L11 21M19 9L25 15L19 21','currentColor',2)
  let a=Number.isFinite(+p.reveal)?Math.min(1,Math.max(0,+p.reveal)):.52,x0=0,w=1150,y0=0,h=665,held=null
  function move(t){
    a=Math.max(0,Math.min(1,t))
    const x=x0+w*a,y=y0+.806*h,at=b=>x+(y-b)*.21
    cuts[0].setAttribute('points',`-2000,-2000 ${at(-2000)},-2000 ${at(2200)},2200 -2000,2200`)
    cuts[1].setAttribute('points',`${at(-2000)},-2000 3200,-2000 3200,2200 ${at(2200)},2200`)
    line.setAttribute('d',`M${at(y0)} ${y0} L${at(y0+h)} ${y0+h}`)
    grip.style.left=`clamp(16px,${a*100}%,calc(100% - 16px))`
    grip.style.top='80.6%'
    scene.setAttribute('aria-valuenow',Math.round(100*a))
  }
  api.resize((width,height)=>{
    const r=width/Math.max(1,height)
    w=Math.min(2100,Math.max(638,Math.min(1150,720*r),665*r))
    h=w/Math.max(.36,r)
    x0=(1150-w)/2;y0=(665-h)/2
    v.setAttribute('viewBox',`${x0} ${y0} ${w} ${h}`)
    move(a)
  })
  function pointTo(e){const b=scene.getBoundingClientRect();move((e.clientX-b.left)/Math.max(1,b.width))}
  api.on(scene,'pointerdown',e=>{if(e.button!==0||held!=null)return;api.stop();held=e.pointerId;scene.setPointerCapture(held);pointTo(e)})
  api.on(scene,'pointermove',e=>{if(e.pointerId===held)pointTo(e)})
  api.on(scene,'lostpointercapture',()=>{held=null})
  api.on(scene,'keydown',e=>{
    const goal={ArrowLeft:a-.04,ArrowRight:a+.04,ArrowDown:a-.04,ArrowUp:a+.04,Home:0,End:1}[e.key]
    if(goal!=null){e.preventDefault();api.stop();move(goal)}
  })
  function seek(t){move(.87-.73*(.5-.5*Math.cos(t*Math.PI)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
