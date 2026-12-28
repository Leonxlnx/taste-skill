export const meta={
  id:'bend-repeat',title:'Bend · Flower repeat',kind:'layout',brand:'Bend',role:'feature',parts:['petal-fillet'],
  ratio:1.55,tags:['pattern','repeat','live corners','vector editor','textiles'],
  use:'Round the tips and recesses of a flower while watching the entire half-drop repeat change. Check the joins by panning a length of the finished pattern.',
  interaction:'Pull a point on the centre flower, or tab through the two corner groups and use the arrows. View pattern opens a seamless proof. Drag the cloth or use the arrow keys to inspect it. Switch between a straight and a half-drop repeat.',
  defaults:{brandName:'Bend',paper:'#210f48',ink:'#ff9dcc',accent:'#dcff57',font:'DM Sans, Arial, sans-serif',tip:18,recess:22,duration:3900}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .print{position:absolute;inset:0;font-size:min(2.06cqw,3.32cqh);font-weight:550;letter-spacing:-.043em}
    .cloth{position:absolute;inset:0 0 17%;overflow:hidden}
    .flower,.bend{position:absolute;top:50%;left:50%;transform:translate(-47.678571%,-50%)}
    .flower{width:var(--tile);height:calc(var(--tile)*.80357143)}
    .bend{transform:translate(-50%,-50%);width:calc(var(--tile)*.122);pointer-events:none}
    .yard{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    .print:not(.proof) .flower,.print:not(.proof) .bend{z-index:1}
    .proof .yard{touch-action:none;cursor:grab;pointer-events:auto}
    .proof .yard:active{cursor:grabbing}
    .proof .yard:focus-visible{outline:3px solid var(--accent);outline-offset:-6px}
    .proof .flower,.proof .bend{visibility:hidden}
    .press{position:absolute;inset:83% 0 0;display:flex;align-items:center;justify-content:center;gap:4.7cqw}
    p{margin:0;text-wrap:balance;line-height:1.1}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;min-height:min(44px,9cqh);color:var(--accent);
      background:none;padding:.25em 0;letter-spacing:inherit;cursor:pointer;border:none;font-weight:600}
    button:hover span{text-decoration:underline;text-underline-offset:.2em}
    button svg{width:1.12em;height:1.12em;flex:none}
    .press .arrange{display:none}
    .proof .arrange{display:inline-flex}
    @container (max-aspect-ratio: 1/1){
      .print{font-size:min(4.5cqw,2.63cqh)}
      .press{display:grid;grid-template-columns:auto auto;align-content:center;
        justify-content:center;gap:1.25cqh 6cqw;text-align:center;padding:0 3cqw}
      .press p{grid-column:1/-1}
      .print:not(.proof) .mode{grid-column:1/-1}
      button{min-height:min(44px,7cqh)}
    }
    @container (max-aspect-ratio: 3/5){
      .cloth{bottom:20%}
      .press{top:80%}
      .press p{max-width:16em;font-size:1.18em;justify-self:center}
    }
    .bend.named span{display:block;width:100%;min-width:0;font:900 20px/.98 Archivo,"Arial Black",sans-serif;
      letter-spacing:-.056em;text-wrap:wrap;overflow-wrap:normal}
    .bend.named{display:flex;align-items:center;text-align:center;width:calc(var(--tile)*.117);height:calc(var(--tile)*.091)}
  `)
  let fitName
  function bend(parent){
    if(brandName!==meta.brand){
      const lockup=api.el('div',{class:'bend named',role:'img','aria-label':brandName},parent)
      const title=api.el('span',{dir:'auto','aria-hidden':true},lockup,brandName)
      function fit(){
        const w=lockup.clientWidth,h=lockup.clientHeight
        if(!w||!h)return
        let min=0,max=h
        for(let i=0;i<11;i++){
          const size=(min+max)/2
          title.style.fontSize=size+'px'
          if(title.scrollWidth>w||title.offsetHeight>h)max=size
          else min=size
        }
        title.style.fontSize=min*.97+'px'
      }
      fitName=fit
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
      return lockup
    }
    const mark=api.svg('svg',{class:'bend',viewBox:'0 0 473 156',role:'img','aria-label':brandName,fill:'currentColor','fill-rule':'evenodd'},parent)
    const letters=[
      'M0 4H68C99 4 116 18 116 42Q116 66 94 74C112 78 122 90 122 109C122 139 103 153 72 153H0ZM42 37V62H60C69 62 74 57 74 49S68 37 59 37ZM42 91V120H62C74 120 79 115 79 105S72 91 61 91Z',
      'M236 105H163C164 119 171 126 183 126Q196 126 201 115H236C230 141 211 156 182 156C146 156 124 133 124 98C124 63 148 39 181 39C218 39 239 64 236 105ZM163 85H198Q197 69 181 69Q166 69 163 85Z',
      'M242 42H281V57Q292 39 315 39C339 39 351 54 351 79V153H310V90Q310 73 297 73Q283 73 283 91V153H242Z',
      'M433 0H473V153H434V138Q424 156 402 156C374 156 356 132 356 97C356 63 374 39 402 39Q422 39 433 55ZM396 97Q396 123 415 123Q434 123 434 97Q434 72 415 72Q396 72 396 97Z'
    ]
    letters.forEach(d=>api.svg('path',{d},mark))
    return mark
  }
  const scene=api.el('div',{class:'print'},root)
  const cloth=api.el('div',{class:'cloth'},scene)
  const host=api.el('div',{class:'flower'},cloth)
  const editor=api.part('petal-fillet',host,{paper:p.paper,ink:p.ink,accent:p.accent,tip:p.tip,recess:p.recess})
  // Keep the side repeats visible beneath the editor without covering its handles or radius label.
  editor.root.style.backgroundColor='transparent'
  bend(cloth)
  const yard=api.svg('svg',{class:'yard','aria-hidden':'true',fill:'currentColor'},cloth)
  const defs=api.svg('defs',{},yard)
  const flower=api.svg('path',{id:'bend-repeat-flower','fill-rule':'evenodd'},defs)
  const field=api.svg('g',{},yard)
  const footer=api.el('div',{class:'press'},scene)
  const note=api.el('p',{},footer,'Round a corner on the middle flower.')
  const arrange=api.el('button',{class:'arrange',type:'button'},footer)
  const repeat=api.svg('svg',{viewBox:'0 0 24 24',fill:'currentColor','aria-hidden':true},arrange)
  const dots=api.svg('path',{},repeat)
  const alternate=api.el('span',{},arrange,'Straight rows')
  const toggle=api.el('button',{class:'mode',type:'button'},footer)
  const view=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},toggle)
  const icon=api.svg('path',{},view)
  const mode=api.el('span',{},toggle,'View pattern')
  // Use one tangent arc at each vertex. The original points remain fixed in both repeats.
  const vertex=Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8,r=i%2?108:206
    return [r*Math.sin(a),-r*Math.cos(a)]
  })
  const corners=vertex.map(([x,y],i)=>{
    const tangent=k=>{
      const [a,b]=vertex[(i+k+16)%16],h=Math.hypot(a-x,b-y)
      return [(a-x)/h,(b-y)/h]
    }
    const a=tangent(-1),b=tangent(1),angle=Math.acos(a[0]*b[0]+a[1]*b[1])/2
    return {start:r=>[x+a[0]*r/Math.tan(angle),y+a[1]*r/Math.tan(angle)],
      end:r=>[x+b[0]*r/Math.tan(angle),y+b[1]*r/Math.tan(angle)]}
  })
  function cut(tip,recess){
    const d=corners.map(({start,end},i)=>{
      const r=i%2?recess:tip
      return (i?'L':'M')+start(r)+'A'+r+' '+r+' 0 0 '+(i%2?0:1)+' '+end(r)
    }).join('')
    flower.setAttribute('d',d+'ZM-44 0A44 44 0 1 1 44 0A44 44 0 1 1 -44 0Z')
  }
  cut(Math.min(20,Math.max(1,Math.round(Number(p.tip)||1))),Math.min(43,Math.max(1,Math.round(Number(p.recess)||1))))
  api.on(host,'input',e=>{if(e.detail?.tip)cut(e.detail.tip,e.detail.recess)})
  for(const name of ['pointerdown','keydown'])api.on(host,name,api.stop,true)
  let proof=false,stagger=true,x=0,y=0,zoom=1,worldW=1,worldH=1,scale=1,drag=null,range=''
  function draw(){
    const dx=stagger?372:420
    const width=worldW*zoom,height=worldH*zoom
    x=x%(2*dx);y=y%420
    const columns=Math.ceil(width/(2*dx))+3,rows=Math.ceil(height/840)+2
    const key=[columns,rows,proof,stagger].join(',')
    if(range!==key){
      range=key
      field.replaceChildren()
      for(let i=-columns;i<=columns;i++){
        for(let j=-rows;j<=rows;j++){
          if(!proof&&!i&&!j)continue
          const v=j*420+(stagger&&i%2?210:0)
          api.svg('use',{href:'#bend-repeat-flower',x:i*dx,y:v},field)
        }
      }
    }
    yard.setAttribute('viewBox',[-width/2-x,-height/2-y,width,height].join(' '))
  }
  api.resize(()=>{
    const w=cloth.clientWidth,h=cloth.clientHeight
    if(!w||!h)return
    scale=Math.min(w/505,h/453)
    worldW=w/scale;worldH=h/scale
    cloth.style.setProperty('--tile',560*scale+'px')
    fitName?.()
    draw()
  })
  function describe(){
    scene.classList.toggle('proof',proof)
    host.inert=proof
    yard.setAttribute('aria-hidden',String(!proof))
    if(proof){
      yard.setAttribute('tabindex','0')
      yard.setAttribute('role','group')
      yard.setAttribute('aria-label',(stagger?'Half-drop':'Straight')+' repeat. Drag the pattern or use the arrow keys.')
    }else{
      yard.removeAttribute('tabindex')
      yard.removeAttribute('role')
      yard.removeAttribute('aria-label')
    }
    mode.textContent=proof?'Edit corners':'View pattern'
    icon.setAttribute('d',proof?'M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10':'M2 9V2H9M15 2H22V9M22 15V22H15M9 22H2V15')
    note.textContent=proof?'Drag the pattern to check the joins.':'Round a corner on the middle flower.'
    alternate.textContent=stagger?'Straight rows':'Half drop'
    dots.setAttribute('d',stagger?'M2 2H10V10H2ZM14 2H22V10H14ZM2 14H10V22H2ZM14 14H22V22H14Z':'M2 2H10V10H2ZM14 8H22V16H14ZM2 14H10V22H2Z')
  }
  describe()
  api.on(toggle,'click',()=>{
    api.stop()
    drag=null
    if(proof){
      const start=zoom,a=x,b=y
      api.tween(390,t=>{
        const f=(1+Math.cos(Math.PI*t))/2
        zoom=1+(start-1)*f;x=a*f;y=b*f
        if(t===1){proof=false;describe()}
        draw()
      })
    }else{
      proof=true;describe()
      api.tween(460,t=>{zoom=1+1.6*(1-(1-t)**3);draw()})
    }
  })
  api.on(arrange,'click',()=>{
    stagger=!stagger
    describe();draw()
    root.dispatchEvent(new CustomEvent('select',{detail:{index:stagger?0:1},bubbles:true,composed:true}))
  })
  api.on(yard,'pointerdown',e=>{
    if(!proof||e.button!==0||drag)return
    api.stop()
    yard.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:x,b:y}
  })
  api.on(yard,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    x=drag.a+(e.clientX-drag.x)*zoom/scale
    y=drag.b+(e.clientY-drag.y)*zoom/scale
    draw()
  })
  api.on(yard,'lostpointercapture',()=>{drag=null})
  api.on(yard,'keydown',e=>{
    if(!proof||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','Escape'].includes(e.key))return
    api.stop();e.preventDefault()
    if(e.key==='Escape'){toggle.focus({preventScroll:true});toggle.click();return}
    const step=e.shiftKey?80:24
    x+=step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))
    y+=step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))
    if(e.key==='Home')x=y=0
    draw()
  })
  function seek(t){
    if(proof){proof=false;drag=null;zoom=1;x=y=0;describe();draw()}
    editor.seek(t)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
