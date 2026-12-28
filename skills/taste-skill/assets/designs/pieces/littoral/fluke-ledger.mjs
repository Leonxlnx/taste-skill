export const meta = {
  "id": "fluke-ledger",
  "title": "Fluke ledger",
  "kind": "component",
  "tags": [
    "atlas",
    "illustration",
    "whale",
    "selection"
  ],
  "use": "Compare the outlines and markings of three illustrated whale flukes in a natural history exhibit.",
  "interaction": "Choose a marking or tap the print to turn to the next fluke. Left and right arrows cycle through all three.",
  "ratio": 1.75,
  "defaults": {
    "paper": "#f4f2e6",
    "ink": "#152c36",
    "accent": "#266a80",
    "font": "\"Newsreader\",Georgia,serif",
    "names": [
      "Marbling",
      "Rake marks",
      "Speckles"
    ],
    "duration": 1250
  }
}

export function mount(root,p,api){
  api.css(`
    canvas{display:block;width:100%;height:83%;cursor:pointer;touch-action:pan-y}
    canvas:focus-visible{outline-offset:-6px}
    .key{position:absolute;inset:auto 4% 5%;display:flex;justify-content:center;align-items:flex-end;gap:6%}
    button{min-width:0;max-width:29%;font-size:min(4.4cqw,7.5cqh);line-height:1.2;font-weight:450;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;background:none;
      padding:.14em 0 .025em;border:0;border-bottom:.056em solid transparent}
    button[aria-pressed=true]{color:var(--accent);border-color:currentColor}button:hover{color:var(--accent)}
  `)
  const canvas=api.el('canvas',{role:'button',tabindex:'0','aria-label':'Show another fluke'},root)
  const nav=api.el('div',{class:'key',role:'group','aria-label':'Choose a fluke pattern'},root)
  const c=canvas.getContext('2d')
  const labels=['Marbling','Rake marks','Speckles'].map((name,i)=>String(p.names?.[i]||name))
  const {sin,cos,PI}=Math,tau=2*PI
  const plates=new Map()
  function engrave(index){
    if(plates.has(index))return plates.get(index)
    const plate=api.el('canvas',{width:1800,height:756})
    const b=plate.getContext('2d')
    b.scale(1.8,1.8);b.translate(500,0)
    let seed=5+index*481
    const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
    function scratch(color,size,d,alpha=1){
      b.globalAlpha=alpha;b.lineWidth=size;b.strokeStyle=color;b.stroke(new Path2D(d));b.globalAlpha=1
    }
    function oval(x,y,rx,ry,angle,fill,alpha=1){
      b.beginPath();b.ellipse(x,y,rx,ry,angle,0,tau);b.fillStyle=fill;b.globalAlpha=alpha;b.fill();b.globalAlpha=1
    }
    for(const side of [-1,1]){
      b.save();b.scale(side,1)
      const upper=x=>130-63*sin(PI*x/478)+46*Math.exp(-x/12)+side*16*sin(PI*x/470)+index*17*sin(x/114)+5*cos(x*.044)
      // A broken trailing edge, with a different bite in each silhouette.
      const contour=new Path2D()
      contour.moveTo(-2,upper(0))
      for(let x=0;x<=460;x+=4){
        const bite=Math.max(0,1-Math.abs(x-147-index*88-side*40)/13)
        contour.lineTo(x,upper(x)+random()*3+4*sin(x*.32)**8+bite*22)
      }
      contour.bezierCurveTo(476,141,451,193,418,205)
      contour.bezierCurveTo(420,198,423,188,419,182)
      contour.bezierCurveTo(369,219,206,227,136,281)
      contour.bezierCurveTo(66,330,84,387,85,419)
      contour.lineTo(-2,419);contour.closePath()
      for(let j=0;j<90;j++){
        const x=108+random()*304
        const base=282-(x-115)*.31,dy=12+random()**2*99
        scratch(p.accent,.8+random()*1.8,`M${x} ${base-14}q-1 26 1 ${dy}`,.3+random()*.5)
        oval(x+1,base+dy-5,1.1,2.4,0,p.accent,.7)
      }
      b.fillStyle=p.ink;b.fill(contour);b.clip(contour)
      for(let i=0;i<100;i++){
        const y=49+i*3.3
        scratch(p.paper,.48+random()*.72,`M-8 ${y+120} C78 ${y+4} 306 ${y-42} 475 ${y-11}`,.08+.17*random())
      }
      for(let i=0;i<84;i++){
        const at=i*5
        scratch(p.paper,.78,`M${at} ${upper(at)+6}C${at+24} 172 ${at*.4} 242 ${at*.17} 382`,random()*.32)
      }
      if(index===0){
        const patch=new Path2D('M38 211C83 180 128 165 176 129Q209 109 217 136Q240 172 303 130Q329 107 386 119C359 189 254 201 201 216Q126 235 62 291Z')
        b.fillStyle=p.paper;b.fill(patch)
        for(let i=0;i<590;i++){
          const x=41+random()*340,y=134+random()*94-(x-209)*.20
          const hollow=b.isPointInPath(patch,(500+side*x)*1.8,y*1.8)
          const r=.7+random()**3*6
          oval(x,y,r*1.4,r,-.48,hollow?p.ink:p.paper,.39+random()*.61)
        }
      }else if(index===1){
        for(let j=0;j<3;j++){
          const x=102+random()*275,y=upper(x)+random()*32
          for(let k=0;k<4;k++){
            const start=x+k*5+random()*2
            scratch(p.paper,1.5+random()*3,`M${start} ${y}q-12 69 ${-32-3*k} ${103-random()*23}`,.66+random()*.32)
          }
        }
        for(let i=0;i<52;i++)oval(random()*403,92+random()*160,1+random()*6,1+random()*2,-1,p.paper,.72)
      }else{
        for(let j=0;j<640;j++){
          const x=random()*420,y=upper(x)+random()**.68*125,r=random()**4*9+.5
          oval(x,y,r*1.1,r*.78,-.56,p.paper,.53+random()*.47)
        }
      }
      for(let i=0;i<350;i++){
        const x=random()*446,y=upper(x)+random()**3*21+4
        const r=.3+random()**3*3.6
        oval(x,y,r,r*.79,.35,p.paper,.78)
        oval(x+.2,y+.5,r*.5,r*.37,0,p.ink)
      }
      for(let j=0;j<60;j++){
        const x=random()*83
        scratch(p.paper,random()*1.3,`M${x} 413q-11 ${-99+random()*30} ${x*.83} -174`,.12+random()*.42)
      }
      b.restore()
    }
    plates.set(index,plate)
    return plate
  }
  let w=1,h=1,index=0,from=0,to=1,progress=0
  const buttons=labels.map((name,i)=>{
    const node=api.el('button',{type:'button','aria-label':name},nav,name)
    api.on(node,'click',()=>choose(i))
    return node
  })
  function render(a,b,t){
    from=a;to=b;progress=t
    const next=t<.5?a:b
    if(next!==index){
      index=next
      root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
    }
    buttons.forEach((v,i)=>v.setAttribute('aria-pressed',String(i===index)))
    const k=Math.min(w/1040,h/467),fall=sin(t*PI)**3
    c.clearRect(0,0,w,h)
    c.save();c.translate(w/2,h*.5);c.scale(k,k);c.translate(-500,-243)
    c.save();c.beginPath();c.rect(-30,-30,1060,413);c.clip()
    const meet=(plate,u,side)=>{
      const q=.5-.5*cos(PI*u)
      c.save();c.translate(500+side*1000*q*q,380+48*q*q)
      c.rotate(side*.12*fall)
      c.scale(1-.48*fall,1-.23*fall)
      c.drawImage(engrave(plate),-500,-380,1000,420)
      c.restore()
    }
    if(t<1)meet(a,t,-1)
    if(t>0)meet(b,1-t,1)
    c.restore()
    for(let i=0;i<19;i++){
      const y=373+i*4
      c.lineWidth=i<6?2.8:1.45;c.strokeStyle=i%4?p.ink:p.accent
      c.beginPath()
      const left=Math.round(i*14+18*sin(i)),right=1000-left
      for(let x=left;x<right;x+=4){
        const dy=1.6*sin(i+tau*t+x*.045)+.82*cos(i*7+x*.131)+sin(x*.245+12*i)
        const foam=sin(x*.084+i*5)*cos(.049*x)*(.31+fall)*Math.exp(-((x-500)**2)/47000)
        if(x===left||sin(x*.13+4*i)*sin(i*.18+x*.023)>.61)c.moveTo(x,y+dy)
        else c.lineTo(x,y+dy+foam*17)
      }
      c.stroke()
    }
    c.restore()
  }
  function choose(i){const a=index;api.tween(p.duration,t=>render(a,i,t))}
  api.on(canvas,'click',()=>choose((index+1)%3))
  api.on(root,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault()
      const n=(index+(e.key==='ArrowRight'?1:2))%3
      if(e.target!==canvas)buttons[n].focus()
      choose(n)
    }else if(e.target===canvas&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose((index+1)%3)}
  })
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height*.83)
    const d=Math.min(2,1890/Math.max(w,h))
    canvas.width=Math.ceil(w*d);canvas.height=Math.ceil(h*d)
    c.setTransform(d,0,0,d,0,0);render(from,to,progress)
  })
  function seek(t){render(0,1,t)}
  return {seek,play(){choose((index+1)%3)}}
}
