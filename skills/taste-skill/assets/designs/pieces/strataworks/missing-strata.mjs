export const meta={
  id:'missing-strata',title:'Missing strata',kind:'component',ratio:1.72,
  tags:['geology','angular unconformity','time','sedimentation'],
  use:'Cut through a schematic angular unconformity. Compare an older tilted sequence with a younger horizontal bed.',
  interaction:'Press a geological process to run the cross section forward or backward. Use Left and Right for adjacent events.',
  defaults:{paper:'#f9e485',ink:'#282929',accent:'#ba472d',font:'Space Grotesk, Arial, sans-serif',duration:8300,
    stages:['Bedding','Tilt','Erosion','Burial'],
    notes:['Sand and mud accumulate in layers.','The older beds rise and tip together.','The exposed edges wear away.','New sediment covers the cut surface.'],
    beds:['#e09471','#f3d9ac','#698f85','#f3d9ac','#cf7055','#f3d9ac','#648d8b'],cover:'#f6f1db',tilt:22}
}
export function mount(root,p,api){
  const box=api.el('div',{class:'section'},root),cv=api.el('canvas',{'aria-hidden':true},box),ctx=cv.getContext('2d')
  const controls=api.el('div',{class:'verbs',role:'group','aria-label':'Formation of an angular unconformity'},box)
  const note=api.el('div',{class:'lesson'},box)
  api.css(`
  .section,.section canvas{position:absolute;inset:0;width:100%;height:100%}
  .section canvas{cursor:pointer}
  .verbs{position:absolute;left:4.7%;right:4.7%;top:5%;display:flex;align-items:baseline;justify-content:space-between;gap:2%}
  .verbs button{position:relative;font-size:min(5.35cqw,10cqh);letter-spacing:-.07em;font-weight:600;line-height:1.12;min-width:0;border:0;background:transparent;cursor:pointer;margin:0;padding:0 0 .11em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .verbs button[aria-pressed=true]{color:var(--accent);box-shadow:inset 0 -.063em var(--accent)}
  .verbs button:hover{color:var(--accent)}
  .lesson{position:absolute;top:21%;left:4.7%;width:77%;font:400 min(2.42cqw,4.2cqh)/1.17 "Newsreader",Georgia,serif;text-wrap:pretty;display:-webkit-box;-webkit-line-clamp:2;overflow:hidden;-webkit-box-orient:vertical;pointer-events:none}
  @container(aspect-ratio < 1){.verbs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1cqh 5cqw;justify-items:start}.verbs button{font-size:min(9.3cqw,5.5cqh);max-width:100%}.lesson{font-size:min(4.6cqw,3.2cqh);width:90%}}
  `)
  const layers=p.beds?.length?p.beds:meta.defaults.beds
  const verbs=meta.defaults.stages.map((s,i)=>{
    const b=api.el('button',{type:'button'},controls,p.stages?.[i]||s)
    api.on(b,'click',()=>go(i))
    api.on(b,'keydown',e=>{
      const to={ArrowLeft:Math.max(i-1,0),ArrowRight:Math.min(i+1,3),Home:0,End:3}[e.key]
      if(to!=null){e.preventDefault();verbs[to].focus({preventScroll:true});go(to)}
    })
    return b
  })
  let W,H,position=3,index=-1,plate
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
  // Lay down the engraved rock texture once on a larger temporary canvas.
  function engrave(){
    plate=api.el('canvas');plate.width=1800;plate.height=1150
    const c=plate.getContext('2d')
    const edge=(x,i)=>i*80+7*Math.sin(x*.019+i*.24)+4*Math.cos(x*.033)+2.4*Math.sin(x*.074+i*2)+1.2*Math.sin(x*.4+i*7)
    let seed=684,rand=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<15;i++){
      const y=i*80
      c.save();c.beginPath()
      for(let x=0;x<=1800;x+=3)c.lineTo(x,edge(x,i)+10)
      for(let x=1800;x>=0;x-=3)c.lineTo(x,edge(x,i+1)+11)
      c.closePath();c.fillStyle=layers[i%layers.length];c.fill()
      c.lineWidth=2.3;c.strokeStyle=p.ink;c.stroke();c.clip()
      c.beginPath()
      if(i%4===0){
        for(let j=0;j<800;j++){
          let x=rand()*1800,z=y+rand()*120
          c.moveTo(x,z);c.lineTo(x+2+rand()*5,z-2)
        }
      }else if(i%4===1){
        for(let j=-1;j<8;j++){
          for(let x=-80+(j%2)*37;x<1800;x+=81){
            const z=y+j*16
            c.moveTo(x,z);c.lineTo(x+81,z);c.moveTo(x,z);c.lineTo(x-3,z+16)
          }
        }
      }else if(i%4===2){
        for(let x=-110;x<1850;x+=7){c.moveTo(x,y-20);c.lineTo(x+69,y+120)}
      }else{
        for(let j=0;j<11;j++){
          for(let x=0;x<=1800;x+=5){
            const z=edge(x,i)+10+j*8+3*Math.sin(x*.014+j*.47)
            x===0?c.moveTo(x,z):c.lineTo(x,z)
          }
        }
      }
      c.lineWidth=1.38;c.globalAlpha=.72;c.stroke()
      c.restore()
    }
  }
  function show(v){
    position=v
    if(!W||!H||!plate)return
    const i=Math.round(v),tilt=ease(v),wear=ease(v-1),cap=ease(v-2)
    const lean=Math.min(.55,Math.tan(Math.min(32,Math.max(3,+p.tilt||22))*Math.PI/180)*W/H)*tilt
    if(i!==index){
      const last=index;index=i
      verbs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
      note.textContent=p.notes?.[i]||meta.defaults.notes[i]
      if(last>=0)root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    }
    const slope=x=>H*(.485-tilt*.113+(x-.87*wear)*lean)
    const wave=x=>H*(.009*Math.sin(x*34)+.008*Math.cos(x*17)+.004*Math.sin(x*117)+.0018*Math.cos(x*430))
    const cut=x=>Math.max(slope(x)+wave(x),H*(.033+.592*wear)+wave(x)*.68)
    ctx.clearRect(0,0,W,H)
    function band(upper,lower){
      ctx.beginPath()
      for(let i=0;i<=320;i++){let x=i/320;ctx.lineTo(x*W,upper(x))}
      for(let i=320;i>=0;i--){let x=i/320;ctx.lineTo(x*W,lower(x))}
      ctx.closePath()
    }
    ctx.save();band(cut,()=>H+3);ctx.clip()
    ctx.save()
    ctx.transform(W/1160,H*lean/1160,0,H/997,-W*.17,slope(-.17)-H*.021)
    ctx.drawImage(plate,0,0);ctx.restore();ctx.restore()
    ctx.strokeStyle=p.ink;ctx.lineWidth=Math.max(1.3,H*.004)
    if(cap>0){
      const top=x=>cut(x)*(1-cap)+cap*H*(.369+.007*Math.cos(x*21)+.003*Math.sin(x*177))
      band(top,cut);ctx.fillStyle=p.cover;ctx.fill();ctx.save();ctx.clip()
      for(let j=0;j<5;j++){
        ctx.beginPath()
        for(let i=0;i<=220;i++){
          const x=i/220;ctx.lineTo(x*W,top(x)+H*(.045*(j+1)+.004*Math.sin(28*x+j)))
        }
        ctx.lineWidth=Math.max(.6,H*.0019);ctx.stroke()
        ctx.beginPath()
        for(let i=0;i<32;i++){
          const x=(i+.45*(j%2))/32,y=top(x)+H*(.0225+.045*j)
          ctx.moveTo(x*W,y);ctx.lineTo(x*W+W*.007,y-H*.003)
        }
        ctx.stroke()
      }
      ctx.restore()
    }
    ctx.beginPath()
    for(let i=0;i<=320;i++)ctx.lineTo(i/320*W,cut(i/320))
    ctx.lineWidth=Math.max(1.4,H*.0045);ctx.stroke()
  }
  api.resize((w,h)=>{
    W=w;H=h;const s=Math.min(2,1600/Math.max(1,W,H))
    cv.width=W*s;cv.height=H*s;ctx.setTransform(s,0,0,s,0,0)
    if(!plate)engrave()
    show(position)
  })
  function go(to){const from=position;api.tween(790+Math.abs(to-from)*420,t=>show(from+(to-from)*t))}
  api.on(cv,'click',()=>go((index+1)%4))
  const seek=t=>show(3*t)
  return {seek,play(){api.tween(p.duration,seek)}}
}
