export const meta={
  id:'pebble-cut',title:'Pebble cut',kind:'component',ratio:1.55,
  tags:['distribution','range','field study','stone'],
  use:'Compare independent pebble samples by diameter. One silhouette represents one pebble. Counts include both ends of the chosen interval.',
  interaction:'Pull either end of the measuring bracket, or focus one end and use the arrows to change its limit.',
  defaults:{paper:'#e2edf0',ink:'#18282f',accent:'#ba3520',font:'Newsreader, Georgia, serif',duration:5400,
    label:'Diameter',unit:'mm',start:8,step:1,range:[4,8],
    samples:[{name:'West bank',counts:[1,1,2,2,3,5,4,5,3,2,2,1,0,1,0]},
             {name:'East bank',counts:[0,0,1,0,2,1,1,3,2,4,5,3,3,1,1]}]}
}
export function mount(root,p,api){
  const pair=meta.defaults.samples.map((s,i)=>p.samples?.[i]?.counts?.length?p.samples[i]:s)
  const n=Math.max(2,Math.min(40,Math.max(...pair.map(d=>d.counts.length))))
  const hist=pair.map(s=>Array.from({length:n},(_,i)=>Math.min(32,Math.max(0,Math.round(Number(s.counts[i])||0)))))
  const sum=row=>row.reduce((total,x)=>total+x,0)
  const peak=Math.max(1,...hist.flat())
  const low=Number(p.start)||0,interval=Math.max(.001,Number(p.step)||1)
  const value=k=>+((low+k*interval).toFixed(3))
  const limit=k=>Math.min(n-1,Math.max(0,Math.round(Number(k)||0)))
  const original=[limit(p.range?.[0]),limit(p.range?.[1]??n-1)].sort((a,b)=>a-b)
  api.css(`
    .banks{position:absolute;inset:0;touch-action:pan-y;cursor:ew-resize;user-select:none}
    .banks svg{position:absolute;left:6%;width:88%;top:20%;height:60%;overflow:visible}
    .sample{position:absolute;left:6.5%;display:flex;align-items:baseline;gap:2.5cqw;right:6.5%;line-height:1}
    .sample b{font-size:min(10.3cqw,14cqh);font-weight:500;letter-spacing:-.07em}
    .sample span{font-size:min(4.6cqw,6cqh);letter-spacing:-.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .north{top:5%}.south{bottom:2.5%;flex-direction:row-reverse;color:var(--accent)}
    .caliper{position:absolute;top:20%;height:60%;width:5.4%;transform:translateX(-50%);cursor:ew-resize;outline-offset:0}
    .reading{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);white-space:nowrap;font:500 min(2.95cqw,4.35cqh)/1.15 'IBM Plex Mono',monospace;letter-spacing:-.06em;pointer-events:none;background:var(--paper);padding:.05em .26em}
    .caliper:focus-visible{outline:2px dashed var(--ink);z-index:2}
    .caliper:hover::before,.caliper:focus-visible::before{content:"";position:absolute;inset:-1.5% 47%;background:var(--ink)}
    @container(aspect-ratio < 1){.banks svg,.caliper{top:23%;height:54%}.north{top:9%}.south{bottom:8%}.sample b{font-size:14cqw}.sample span{font-size:6cqw}.reading{font-size:3.85cqw}}
  `)
  const box=api.el('div',{class:'banks',role:'group','aria-label':'Unpaired diameter samples. Each stone represents one observation.'},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 900 420',preserveAspectRatio:'none','aria-hidden':true},box)
  const cell=900/n,dy=168/peak
  const lines=s('g',{stroke:p.ink,'stroke-width':1},svg)
  const results=pair.map((sample,i)=>{
    const line=api.el('div',{class:'sample '+(i?'south':'north')},box)
    const result=api.el('b',{},line)
    api.el('span',{},line,sample.name)
    return result
  })
  const paths=[
    'M-44 3C-46 -14 -21 -34 9 -34Q33 -34 43 -9Q50 21 24 30C-13 42 -43 26 -44 3Z',
    'M-44 -9Q-36 -30 -19 -31C13 -33 49 -11 43 12Q38 32 16 32C-15 33 -49 22 -44 -9Z',
    'M-38 17Q-50 5 -33 -20C-24 -35 15 -37 36 -20Q48 -8 42 13L16 32Q-21 39 -38 17Z',
    'M-43 -4C-43 -36 2 -31 27 -29Q43 -26 43 -4C44 20 21 35 -17 32Q-42 28 -43 -4Z'
  ]
  const columns=Array.from({length:n},(_,i)=>{
    const x=(i+.5)*cell
    s('path',{d:`M${x} 182v7M${x} 231v7`},lines)
    const column=s('g',{},svg)
    hist.forEach((row,j)=>{
      for(let k=0;k<row[i];k++){
        const key=(i*17+j*11+k*5)%37
        const y=j?244+dy*(k+.5):176-dy*(k+.5)
        const g=s('g',{transform:`translate(${x} ${y}) scale(${cell*.0101} ${dy*.0119}) rotate(${key-18})`},column)
        s('path',{d:paths[key%4],fill:j?p.accent:p.ink},g)
        if(key%3!==0)s('path',{d:key%2?'M-24 -24Q-7 -8 -2 31M-18 -26Q-1 -9 3 31':'M-36 11Q-16 5 1 -11L17 -28',stroke:p.paper,'stroke-width':2,opacity:.8,fill:'none'},g)
      }
    })
    return column
  })
  const rulers=[0,1].map(i=>{
    const g=s('g',{stroke:p.ink,'stroke-width':2.6,fill:'none'},svg)
    const direction=i?-1:1
    s('path',{d:`M${12*direction} -3H0V417H${12*direction}`},g)
    const handle=api.el('div',{class:'caliper',role:'slider',tabindex:'0','aria-label':(i?'Maximum ':'Minimum ')+p.label},box)
    return {g,handle}
  })
  const label=api.el('div',{class:'reading'},box)
  let current=original.slice(),side=0
  function render(a,b){
    const from=limit(a),to=Math.max(from,limit(b))
    current=[from,to]
    rulers.forEach(({g,handle},i)=>{
      const x=Math.max(0,Math.min(n,(i?b+1:a)))
      g.setAttribute('transform','translate('+cell*x+' 0)')
      handle.style.left=6+88*x/n+'%'
      handle.setAttribute('aria-valuemin',value(i?from:0))
      handle.setAttribute('aria-valuemax',value(i?n-1:to))
      handle.setAttribute('aria-valuenow',value(current[i]))
    })
    columns.forEach((col,i)=>col.setAttribute('opacity',Math.max(.16,Math.min(1,i+1-a,b+1-i))))
    const counts=hist.map((row,i)=>{
      const selected=sum(row.slice(from,to+1)),total=sum(row)
      results[i].textContent=selected+' / '+total
      return pair[i].name+' '+selected+' of '+total
    })
    label.textContent=`${p.label}  ${value(from)}–${value(to)} ${p.unit}`
    rulers.forEach(({handle},i)=>handle.setAttribute('aria-valuetext',`${value(current[i])} ${p.unit}, ${counts.join(', ')}`))
  }
  function change(i,v){
    if(i===0)render(Math.min(limit(v),current[1]),current[1])
    else render(current[0],Math.max(limit(v),current[0]))
  }
  function notify(){root.dispatchEvent(new CustomEvent('select',{detail:{index:side,range:current.map(value)},bubbles:true,composed:true}))}
  const indexAt=e=>{const r=svg.getBoundingClientRect();return (e.clientX-r.left)*n/(r.width||1)}
  api.on(box,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    const x=indexAt(e)
    side=x<(current[0]+current[1]+1)*.5?0:1
    box.setPointerCapture(e.pointerId);change(side,x-side)
  })
  api.on(box,'pointermove',e=>{if(box.hasPointerCapture(e.pointerId))change(side,indexAt(e)-side)})
  api.on(box,'lostpointercapture',notify)
  rulers.forEach(({handle},i)=>api.on(handle,'keydown',e=>{
    const k={Home:0,End:n-1,ArrowRight:current[i]+1,ArrowUp:current[i]+1,ArrowLeft:current[i]-1,ArrowDown:current[i]-1}[e.key]
    if(typeof k==='number'){e.preventDefault();api.stop();side=i;change(i,k);notify()}
  }))
  const span=original[1]-original[0]
  const points=[[0,span],[n-1-span,n-1],[0,n-1],original]
  function seek(t){
    const u=t*3,a=points[Math.floor(u)],b=points[Math.ceil(u)],f=.5-.5*Math.cos((u%1)*Math.PI)
    render(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
  }
  render(...original)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
