export const meta={
  id:'coping-recoil',title:'Coping recoil',kind:'component',ratio:1.47,
  tags:['skating','editorial','type','impact'],
  use:'Bounce a zine title along the concrete steps under an airborne skateboarder.',
  interaction:'Press beneath a letter and release to send a jump along the title. Left and right move the launch point. Space jumps.',
  defaults:{paper:'#ffbfd5',ink:'#fcffb3',accent:'#ff491c',font:'Anton, Impact, sans-serif',images:['@motion/9'],alt:'A skateboarder flips the board above concrete steps in a skatepark lined with palm trees.',text:'DROP',duration:1680}
}
export function mount(root,p,api){
  api.css(`.bowl{position:absolute;inset:0;cursor:pointer;touch-action:manipulation;user-select:none;isolation:isolate;background:var(--paper)}
    .bowl:focus-visible{outline:3px solid var(--ink);outline-offset:-7px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    image{mix-blend-mode:multiply;filter:grayscale(1) contrast(1.09)}`)
  const word=Array.from(String(p.text||'DROP').toUpperCase()).slice(0,14)
  const panel=api.el('div',{class:'bowl',role:'button',tabindex:0,'aria-label':'Bounce the title '+word.join(''),'aria-description':p.alt},root)
  const s=api.svg,pic=s('svg',{viewBox:'0 0 1600 1200','aria-hidden':true,preserveAspectRatio:'xMidYMid slice'},panel)
  s('rect',{width:1600,height:1200,fill:p.paper},pic)
  s('image',{x:0,y:0,width:1600,height:1200,preserveAspectRatio:'xMidYMid slice',href:p.images?.[0]||''},pic)
  const plane=s('g',{},pic)
  const letters=word.map((c,i)=>{
    const box=s('g',{},plane)
    const group=s('g',{},box)
    const layers=[]
    for(const [fill,stroke,width] of [['none',p.accent,5],['none',p.accent,5],[p.accent,p.accent,7],[p.ink,'#14121e',5]]){
      const letter=s('text',{x:0,y:0,'font-size':384,'text-anchor':'middle',fill,stroke,'stroke-width':width,'paint-order':'stroke',textLength:225,lengthAdjust:'spacingAndGlyphs'},group,c)
      layers.push(letter)
    }
    return {box,layers,index:i}
  })
  let chosen=0,pointer=null,amplitude=1,now=0,startX=0,titleWidth=1
  function pose(t,source,power=1,pressed=false){
    now=t
    for(const {layers,index} of letters){
      const delay=.32*Math.abs(index-source)/Math.max(1,word.length-1)
      const u=Math.min(1,Math.max(0,(t-delay)/.68))
      const h=u<.72?Math.sin(u/.72*Math.PI):.18*Math.sin((u-.72)/.28*Math.PI)
      const lift=h*power, squash=(pressed&&source===index?.19:0)+.105*Math.exp(-((u-.725)**2)*720)
      for(const [j,glyph] of layers.entries()){
        const depth=[.09,.39,.79,1][j]
        const y=-depth*lift*301+(3-j)*16
        const x=(index%2?-1:1)*lift*depth*17+(j-3)*6
        const angle=(index-source)*lift*depth*4
        glyph.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${1+.35*squash} ${1-squash})`)
      }
    }
  }
  api.resize((w,h)=>{
    const ratio=w/Math.max(1,h)
    const width=Math.min(1600,1200*Math.max(.1,ratio))
    const height=width/Math.max(.1,ratio)
    const left=Math.max(0,670-width*.5)
    const top=Math.max(0,Math.min(200,(1200-height)*.56))
    pic.setAttribute('viewBox',`${left} ${top} ${width} ${height}`)
    const wide=ratio>2.32
    const span=wide?608:Math.min(width*.83,1270)
    const x=wide?902:left+(width-span)*.5
    const y=Math.min(1080,top+height-Math.min(69,height*.105))
    const scaleY=wide?Math.min(.78,height/570):Math.min(1.09,span/550,Math.max(.43,(y-698)/333))
    startX=(x-left)/width
    titleWidth=span/width
    plane.setAttribute('transform',`translate(${x} ${y}) skewY(-2.2) skewX(-8) scale(${span/(253*word.length)} ${scaleY})`)
    letters.forEach(({box,index})=>box.setAttribute('transform',`translate(${125+index*253} 0)`))
  })
  const seek=t=>pose(t,0)
  function jump(){
    const start=chosen,lift=amplitude
    api.tween(p.duration,t=>pose(t,start,lift))
    amplitude=1
  }
  api.on(panel,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();pointer=e.pointerId;panel.setPointerCapture(pointer)
    const box=panel.getBoundingClientRect()
    chosen=Math.min(word.length-1,Math.max(0,Math.floor(((e.clientX-box.left)/Math.max(1,box.width)-startX)/titleWidth*word.length)))
    amplitude=.72+.5*(e.clientY-box.top)/Math.max(1,box.height)
    pose(0,chosen,1,true)
  })
  api.on(panel,'pointerup',e=>{if(pointer===e.pointerId){pointer=null;jump()}})
  api.on(panel,'lostpointercapture',()=>{if(pointer!=null){pointer=null;pose(0,chosen)}})
  api.on(panel,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return
    e.preventDefault()
    if(e.key.startsWith('Arrow'))chosen=(chosen+(e.key==='ArrowLeft'?word.length-1:1))%word.length
    if(!e.repeat){api.stop();pose(0,chosen,1,true)}
  })
  api.on(panel,'keyup',e=>{if(['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))jump()})
  api.on(panel,'blur',()=>{if(now===0)pose(0,chosen)})
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
