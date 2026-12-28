export const meta={
  id:'cairn-crossing',title:'Cairn crossing',kind:'component',ratio:1.75,
  tags:['trail','illustration','profile','distance','elevation'],
  use:'Measure any stretch of a walk. Supply elevations in metres at equally spaced points along a route in kilometres. The demo is an imaginary traverse.',
  interaction:'Slide either stone pile or move the entire highlighted section. Tab to a cairn and use the arrows to nudge it.',
  defaults:{font:'Barlow Condensed, Impact, sans-serif',paper:'#c1d9e8',ink:'#092e33',accent:'#f7ea6e',lengthKm:12,startKm:2,endKm:8.7,
    elevations:[350,372,440,428,460,548,630,686,668,707,831,820,752,675,639,603,619,700,765,846,966,952,1008,1082,1107,1098,888,820,843,786,806,960,928,763,728,657,666,604,514,556,548,509,429],
    labels:['Distance','Ascent','Descent'],duration:2600}
}
export function mount(root,p,api){
  api.css(`
    .ridge{position:absolute;inset:0;touch-action:pan-y;cursor:grab;user-select:none}
    .ridge:active{cursor:grabbing}
    canvas{display:block;width:100%;height:100%}
    .readout{position:absolute;inset:auto 4% 5%;display:grid;grid-template-columns:repeat(3,1fr);gap:4%;color:var(--paper);pointer-events:none}
    .measure{min-width:0;text-align:center}
    .value{display:flex;justify-content:center;align-items:baseline;gap:.12em;font-size:min(9.2cqw,14.7cqh);font-weight:600;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.03em}
    .value span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .unit{font-size:.44em;letter-spacing:-.01em;font-weight:500}
    .name{display:block;margin-top:1.6cqh;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 min(2.1cqw,3.8cqh) Manrope,sans-serif}
    .measure:first-child{color:var(--accent)}
    .handle{position:absolute;transform:translate(-50%,-88%);width:max(32px,8cqmin);height:max(40px,14cqmin);border-radius:50%;cursor:ew-resize}
    .handle:focus-visible{outline:2px solid var(--ink);outline-offset:0;box-shadow:0 0 0 4px var(--accent)}
    @container(aspect-ratio < 1/1){
      .readout{inset:auto 2% 7%;gap:1%}
      .value{font-size:min(10.3cqw,12cqh)}
      .name{font-size:min(3.2cqw,4cqh)}
    }
  `)
  const area=api.el('div',{class:'ridge'},root)
  const canvas=api.el('canvas',{'aria-hidden':'true'},area),c=canvas.getContext('2d')
  const out=api.el('div',{class:'readout'},area)
  const values=['km','m','m'].map((unit,i)=>{
    const meter=api.el('div',{class:'measure'},out)
    const value=api.el('div',{class:'value'},meter),number=api.el('span',{},value)
    api.el('small',{class:'unit'},value,unit)
    api.el('span',{class:'name'},meter,p.labels?.[i]||meta.defaults.labels[i])
    return number
  })
  const raw=Array.isArray(p.elevations)?p.elevations.map(Number).filter(Number.isFinite).slice(0,2000):[]
  const data=raw.length>1?raw:meta.defaults.elevations,n=data.length-1
  const total=Math.max(.1,Math.min(999,Number(p.lengthKm)||12)),step=total/100
  const min=Math.min(...data),span=Math.max(1,Math.max(...data)-min)
  const pin=(x,lo=0,hi=total)=>Math.max(lo,Math.min(hi,x))
  const a=pin(Number(p.startKm)||0,0,total-step),b=pin(Number.isFinite(+p.endKm)?+p.endKm:total,a+step,total)
  let range=[a,b],w=0,h=0,drag=null
  const hands=[0,1].map(i=>{
    const hand=api.el('div',{class:'handle',role:'slider',tabindex:0,'aria-label':i?'End of walk':'Start of walk'},area)
    api.on(hand,'keydown',e=>{
      const d=step*(e.shiftKey?10:1),v=range[i]
      const x={ArrowLeft:v-d,ArrowRight:v+d,ArrowUp:v+d,ArrowDown:v-d,Home:0,End:total}[e.key]
      if(x==null)return
      e.preventDefault();api.stop();move(i,x)
    })
    return hand
  })
  const height=d=>{
    const f=pin(d)*n/total,i=Math.min(n-1,Math.floor(f))
    return data[i]+(data[i+1]-data[i])*(f-i)
  }
  const X=d=>w*(.062+.876*d/total), Y=v=>h*(.625-.38*(v-min)/span)
  // Block-printed rock strata and distant trees stay fixed while the sample moves.
  const background=api.el('canvas'),g=background.getContext('2d')
  function landscape(){
    background.width=w;background.height=h
    let seed=757
    const noise=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
    g.fillStyle=p.paper;g.fillRect(0,0,w,h)
    g.fillStyle=p.accent
    g.beginPath();g.arc(w*.236,h*.25,Math.min(h*.147,w*.145),0,Math.PI*2);g.fill()
    g.fillStyle=p.ink
    for(let j=0;j<3;j++){
      g.globalAlpha=[.09,.12,.17][j]
      g.beginPath()
      const m=Math.ceil(w/2),peak=x=>.31+j*.092+.046*Math.cos(8*x+2*j)+.043*Math.sin(13*x-6*j)+.025*Math.cos(25*x)+.011*Math.cos(56*x-3*j)
      let rough=0
      for(let i=0;i<=m;i++){
        rough=rough*.76+(noise()-.5)*.009
        const x=i/m,y=h*(peak(x)+rough)
        g.lineTo(x*w,y)
        if(j===2){
          const l=(noise()**2*.061+.004)*Math.min(w,h)
          g.lineTo(x*w+l*.05,y-l*.5);g.lineTo(x*w+l*.09,y-l);g.lineTo(x*w+l*.18,y)
        }
      }
      g.lineTo(w,h);g.lineTo(0,h);g.closePath();g.fill()
    }
    g.globalAlpha=1
    g.beginPath();g.moveTo(0,Y(data[0]))
    data.forEach((v,i)=>g.lineTo(X(i/n*total),Y(v)))
    g.lineTo(w,Y(data[n]));g.lineTo(w,h);g.lineTo(0,h);g.closePath()
    g.fillStyle=p.ink;g.fill()
    g.save()
    g.clip()
    g.strokeStyle=p.paper
    const size=Math.max(2,Math.min(w,h)*.006)
    for(let i=-1;i<w/size+15;i++){
      const x=size*i,d=total*(x/w-.062)/.876
      const y=Y(height(d)),l=(.69*h-y)*(.27+.6*noise())
      g.beginPath();g.moveTo(x,y-2);g.lineTo(x-l*.21,y+l)
      g.globalAlpha=.12+noise()*.18;g.lineWidth=.2*size+noise()*.28*size;g.stroke()
    }
    g.restore()
  }
  function cairn(x,y,i){
    const s=Math.min(h*.0013,w*.001)
    c.save()
    c.translate(x,y)
    c.scale(s*(i?1:-1),s)
    c.strokeStyle=p.ink;c.lineJoin='round';c.lineWidth=2.2
    for(const [j,d] of [
      'M-29 1Q-32 -6 -20 -10L4 -16Q17 -17 29 -6L31 -1L21 3L-17 4Z',
      'M-21 -12L-17 -24L3 -32L19 -29L24 -20L13 -14L-5 -14Z',
      'M-13 -29L-19 -37L-9 -44L6 -46L15 -40L12 -32Z',
      'M-8 -45L-6 -57L-1 -65L9 -59L8 -49L3 -44Z'
    ].entries()){
      const stone=new Path2D(d)
      c.fillStyle=j===3?p.accent:p.ink;c.fill(stone);c.stroke(stone)
    }
    c.strokeStyle=p.paper;c.globalAlpha=.57;c.lineWidth=1.6
    c.stroke(new Path2D('M-20 -11L3 -14L19 -12M-15 -27L-2 -31L10 -31M-13 -37L-8 -40L5 -41M-22 -6L-14 -7'))
    c.restore()
  }
  function render(){
    let up=0,down=0,prev=height(range[0])
    for(let i=1;i<=n;i++){
      const d=total*i/n
      if(d<=range[0])continue
      const v=height(Math.min(d,range[1]))
      if(v>prev)up+=v-prev
      else down+=prev-v
      prev=v
      if(d>=range[1])break
    }
    const distance=range[1]-range[0]
    values[0].textContent=distance.toFixed(distance<1?2:1)
    values[1].textContent=Math.round(up);values[2].textContent=Math.round(down)
    if(!w||!h)return
    c.drawImage(background,0,0)
    const positions=range.map(d=>[X(d),Y(height(d))])
    c.beginPath()
    c.moveTo(...positions[0])
    for(let i=1;i<n;i++)if(i/n*total>range[0]&&i/n*total<range[1])c.lineTo(X(i/n*total),Y(data[i]))
    c.lineTo(...positions[1])
    c.lineJoin='round'
    c.strokeStyle=p.accent;c.lineWidth=Math.max(2,h*.013);c.stroke()
    c.lineTo(positions[1][0],h*.68);c.lineTo(positions[0][0],h*.68);c.closePath()
    c.fillStyle=p.accent;c.globalAlpha=.16;c.fill();c.globalAlpha=1
    const unit=Math.min(w,h)
    c.beginPath()
    for(let j=0;j<=50;j++){
      const x=X(total*j/50)
      c.moveTo(x,h*.69)
      c.lineTo(x,h*(j%5?.7:.714))
    }
    c.lineWidth=.0019*unit;c.strokeStyle=p.paper;c.globalAlpha=.5;c.stroke();c.globalAlpha=1
    positions.forEach(([x,y],i)=>{
      const hand=hands[i], km=range[i]
      hand.style.left=100*x/w+'%';hand.style.top=100*y/h+'%'
      hand.setAttribute('aria-valuemin',i?range[0]+step:0)
      hand.setAttribute('aria-valuemax',i?total:range[1]-step)
      hand.setAttribute('aria-valuenow',km)
      hand.setAttribute('aria-valuetext',km.toFixed(2)+' km, '+Math.round(height(km))+' m')
      c.beginPath();c.moveTo(x,y);c.lineTo(x,h*.714);c.strokeStyle=p.accent;c.lineWidth=unit*.0032;c.stroke()
      cairn(x,y,i)
      c.beginPath();c.arc(x,y,unit*.011,0,7);c.fill()
    })
  }
  function move(i,x){
    range[i]=i?pin(x,range[0]+step):pin(x,0,range[1]-step)
    render()
  }
  const here=e=>{
    const r=area.getBoundingClientRect()
    return total*((e.clientX-r.left)/(r.width||1)-.062)/.876
  }
  api.on(area,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop()
    const dot=here(e),[lo,hi]=range
    const i=hands.includes(e.target)?hands.indexOf(e.target):dot>lo+step*4&&dot<hi-step*4?2:dot<(lo+hi)*.5?0:1
    area.setPointerCapture(e.pointerId)
    drag={i,dot,lo,hi,id:e.pointerId}
    if(i<2&&!hands.includes(e.target))move(i,dot)
  })
  api.on(area,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const {lo,hi,i,dot}=drag,d=here(e)
    if(i<2)move(i,d)
    else{
      const dx=pin(d-dot,-lo,total-hi)
      range=[lo+dx,hi+dx];render()
    }
  })
  api.on(area,'lostpointercapture',()=>{drag=null})
  api.resize((width,height)=>{
    const density=Math.min(2,2048/Math.max(1,width,height))
    w=canvas.width=Math.round(width*density);h=canvas.height=Math.round(height*density)
    if(w&&h)landscape()
    render()
  })
  function seek(t){
    const s=(1-Math.cos(t*Math.PI))*.5
    range=[a+(total*.45-a)*s,b+(total*.98-b)*s]
    render()
  }
  return{seek,play(){api.tween(p.duration,seek)}}
}
