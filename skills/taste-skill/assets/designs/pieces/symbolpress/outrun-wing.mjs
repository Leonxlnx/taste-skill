export const meta = {
  id:'outrun-wing',title:'Outrun wing',kind:'component',
  tags:['running','footwear','sports club','kilometres','identity'],
  use:'Select a club run with a winged racing flat that flexes through its stride.',
  interaction:'Click to cycle distances, or use the arrow keys to pick a route.',
  ratio:1.75,
  defaults:{paper:'#e5f65b',ink:'#131917',accent:'#3044e5',font:'"Anton",Impact,sans-serif',
    text:'OUTRUN',distances:['5K','10K','21K'],routes:['Canal loop','East docks','River trail'],duration:1280}
}
export function mount(root,p,api){
  api.css(`
    .race{position:absolute;inset:0;width:100%;height:100%;display:block;padding:0;border:0;background:none;cursor:pointer;touch-action:manipulation}
    .race:focus-visible{outline-offset:-6px}
    svg{width:100%;height:100%;display:block;overflow:visible}
  `)
  const button=api.el('button',{class:'race',type:'button'},root)
  const svg=api.svg('svg',{'aria-hidden':'true',fill:'currentColor'},button)
  const group=(parent,t)=>api.svg('g',{transform:t},parent)
  const tracks=group(svg)
  const lines=[0,1,2,3].map(()=>api.svg('path',{},tracks))
  const pose=group(svg)
  const rear=group(pose)
  const outsole=api.svg('path',{fill:'var(--accent)'},rear)
  const upper=api.svg('path',{},rear)
  const collar=api.svg('path',{d:'M274 161Q330 207 391 142L364 197Q304 218 274 161Z',fill:'var(--paper)'},rear)
  const laces=group(rear)
  for(let i=0;i<4;i++){
    api.svg('path',{d:'M-16 0L38 -19L47 -8L-5 12Z',fill:'var(--paper)',transform:`translate(${402+28*i} ${150+20*i})`},laces)
  }
  const feather=group(rear)
  const fins=Array.from({length:3},()=>api.svg('path',{fill:'var(--accent)',stroke:'var(--paper)','stroke-width':6,'stroke-linejoin':'round'},feather))
  const branding=group(svg)
  const title=api.svg('text',{x:0,y:0,'letter-spacing':'-.04em',lengthAdjust:'spacingAndGlyphs',textLength:1040},branding,p.text)
  const mileage=group(svg)
  const distance=api.svg('text',{fill:'var(--accent)','text-anchor':'middle',lengthAdjust:'spacingAndGlyphs','letter-spacing':'-.055em'},mileage)
  const route=api.svg('text',{'font-family':'"Archivo",Arial,sans-serif','font-weight':700,'letter-spacing':'-.055em','text-anchor':'middle'},mileage)
  const options=p.distances?.length?p.distances:['5K']
  let from=0,direction=1,index=-1,phase=0,compact=false
  function select(i){
    if(index===i)return
    index=i
    distance.textContent=String(options[i])
    route.textContent=String(p.routes?.[i]||'')
    button.setAttribute('aria-label',[p.text,options[i],route.textContent,'Next run'].join('. '))
  }
  function draw(t){
    phase=t
    select((from+(t<.5?0:direction)+options.length)%options.length)
    const a=2*Math.PI*t, takeoff=Math.sin(Math.PI*t)
    const lift=takeoff**2, shift=Math.sin(a)
    const bend=Math.max(0,Math.sin(a*1.5))*(1-lift*.64)
    const x=compact?62:9
    const y=compact?68:7
    pose.setAttribute('transform',`translate(${x+61*shift} ${y-39*lift}) rotate(${-8-10*shift+6*bend} 410 279)`)
    rear.setAttribute('transform',`translate(${14*lift} ${11*bend})`)
    // The forefoot stays planted until push-off, with a matching curve on the sole.
    const tip=296-27*bend
    const mid=354-17*bend
    upper.setAttribute('d',`M170 314Q174 271 209 199L228 146Q239 123 278 155
      C336 197 368 124 385 97Q396 79 418 102L541 213
      Q566 232 615 240C659 247 688 ${tip-39} 692 ${tip}
      C645 ${mid} 493 352 373 335L203 321Z`)
    outsole.setAttribute('d',`M169 323L368 346C485 364 645 ${mid+10} 693 ${tip+8}
      Q691 ${tip+47} 620 ${mid+9}L603 ${mid+4}L582 ${mid+18}Q496 388 412 375L368 360
      Q313 350 280 362L170 349Q156 345 169 323Z`)
    collar.setAttribute('transform',`rotate(${5*bend} 300 180)`)
    fins.forEach((v,i)=>{
      const ax=394-44*i,ay=216+35*i
      const bx=30+36*i,by=15+106*i
      v.setAttribute('d',`M${ax} ${ay}Q${ax-94} ${ay-150+i*33} ${bx} ${by}Q${bx+56} ${by+115-i*27} ${ax-89} ${ay}Z`)
      v.setAttribute('transform',`rotate(${(6+i*3)*shift+3*lift} ${ax} ${ay})`)
    })
    tracks.setAttribute('transform',`translate(${x} ${y+397})`)
    lines.forEach((v,i)=>{
      const end=152+119*i-64*lift+39*Math.sin(a+i*.58)
      v.setAttribute('d',`M-400 ${i*11}H${end}l-9 6H-400Z`)
    })
    const flip=Math.max(.001,Math.abs(Math.cos(Math.PI*t)))
    mileage.setAttribute('transform',compact?
      `translate(410 753) skewX(-10) scale(1 ${flip})`:
      `translate(913 329) skewX(-10) scale(1 ${flip})`)
    const maxW=compact?637:321
    const h=Math.min(compact?262:301,maxW/Math.max(.7,distance.textContent.length*.37))
    distance.setAttribute('font-size',h)
    distance.setAttribute('textLength',Math.min(maxW,h*distance.textContent.length*.54))
    route.setAttribute('y',compact?67:68)
    route.setAttribute('font-size',Math.min(compact?55:48,maxW/Math.max(1,route.textContent.length*.52)))
    branding.setAttribute('transform',compact?'translate(6 1081) scale(.74 1) skewX(-10)':'translate(27 680) skewX(-10)')
    title.setAttribute('font-size',Math.min(268,2400/Math.max(1,String(p.text).length)))
  }
  function seek(t){from=0;direction=1;draw(t)}
  function run(dir,notify){
    from=index;direction=dir
    api.tween(p.duration,draw)
    if(notify)root.dispatchEvent(new CustomEvent('select',{detail:{index:(from+dir+options.length)%options.length},bubbles:true,composed:true}))
  }
  api.resize((w,h)=>{
    compact=w<1.17*h
    svg.setAttribute('viewBox',compact?'-25 0 863 1144':'0 -9 1140 746')
    draw(phase)
  })
  api.on(button,'click',()=>run(1,true))
  api.on(button,'keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();run(e.key==='ArrowRight'?1:-1,true)
    }
  })
  return {seek,play:()=>run(1,false)}
}
