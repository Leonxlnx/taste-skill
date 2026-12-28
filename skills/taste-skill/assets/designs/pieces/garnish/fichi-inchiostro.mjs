export const meta={
  id:'fichi-inchiostro',title:'Fichi inchiostro',kind:'component',ratio:1.59,
  tags:['halftone','ink','fruit','lettering'],
  use:'Separate a fruit grower’s two printing inks to see the underlying color photograph.',
  interaction:'Pull the two halves apart or back together. Press Enter to change proof or use the arrow keys to register the ink.',
  defaults:{paper:'#f8cfd8',ink:'#45103d',accent:'#fa3267',font:'Bodoni Moda, Georgia, serif',images:['@kitchen/8'],word:'Fichi',duration:1850}
}
export function mount(root,p,api){
  api.css(`
    .block{position:absolute;inset:0;cursor:ew-resize;user-select:none;touch-action:pan-y;outline-offset:-4px}
    svg{width:100%;height:100%;display:block;pointer-events:none}
    text{font:900 463px var(--font);letter-spacing:-.08em}
  `)
  const pad=api.el('div',{class:'block',role:'slider',tabindex:'0','aria-label':p.word+', photographic proof','aria-valuemin':'0','aria-valuemax':'100'},root)
  const s=api.svg,svg=s('svg',{viewBox:'0 0 1200 800','aria-hidden':'true'},pad)
  const defs=s('defs',{},svg)
  const photo=s('g',{id:'crop'},defs)
  s('rect',{width:756,height:1344,fill:'var(--accent)'},photo)
  if(p.images?.[0])s('image',{width:756,height:1344,href:p.images[0],preserveAspectRatio:'xMidYMid slice'},photo)
  const dot=s('radialGradient',{id:'dot'},defs)
  for(const [offset,color] of [[0,'#000'],[.76,'#bfbfbf'],[1,'#fff']])s('stop',{offset,'stop-color':color},dot)
  const screen=s('pattern',{width:6,height:6,id:'dots',patternUnits:'userSpaceOnUse',patternTransform:'rotate(29)'},defs)
  s('rect',{width:6.05,height:6.05,fill:'url(#dot)'},screen)
  // Subtract the dot screen from image luminance before the ink is laid down.
  for(const [id,matrix] of [['plum','-8 -8 -2 0 7.25'],['rose','-2 -5 -1 0 4.65']]){
    const filter=s('filter',{id,'color-interpolation-filters':'sRGB',x:0,y:0,width:'100%',height:'100%'},defs)
    s('feColorMatrix',{type:'matrix',values:'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1 '+matrix},filter)
    const mask=s('mask',{id:'plate-'+id,maskUnits:'userSpaceOnUse',x:85,y:598,width:671,height:398},defs)
    const source=s('g',{filter:'url(#'+id+')'},mask)
    s('use',{href:'#crop'},source)
    s('rect',{x:0,y:590,width:756,height:414,fill:'url(#dots)',opacity:id==='plum' ? .34 : .22},source)
  }
  const cuts=[
    ['M106 796 C113 765 158 733 210 699 Q256 672 275 655 Q302 650 329 629 Q344 621 358 638 L370 662 C397 674 435 693 440 725 C448 788 421 860 364 906 C334 926 287 953 225 949 C165 945 137 913 116 875 Q99 840 106 796Z',269,788],
    ['M456 758 C459 722 476 706 505 694 Q531 679 556 665 C605 666 656 694 692 720 C735 761 755 779 750 829 C744 901 681 956 586 969 Q550 978 504 931 C465 892 448 847 450 790Z',595,817]
  ]
  const ink=s('g',{},svg)
  const kinds=[]
  function letters(fill){
    const t=s('text',{x:578,y:701,'text-anchor':'middle',textLength:Math.min(1060,Math.max(330,String(p.word).length*214)),lengthAdjust:'spacingAndGlyphs',fill},ink,p.word)
    kinds.push(t)
  }
  letters('var(--accent)');letters('var(--ink)')
  const fruit=cuts.map(([d,cx,cy],i)=>{
    const clip=s('clipPath',{id:'fruit'+i},defs)
    s('path',{d},clip)
    const group=s('g',{},svg),position=s('g',{transform:'translate('+(-cx)+' '+(-cy)+')'},group)
    const shade=s('path',{d,fill:'var(--accent)'},position)
    const body=s('g',{'clip-path':'url(#fruit'+i+')'},position)
    const color=s('use',{href:'#crop',style:'filter:brightness(1.33) contrast(1.07) saturate(1.18)'},body)
    const press=s('g',{},body)
    s('path',{d,fill:'var(--paper)'},press)
    s('path',{d,fill:'var(--accent)',mask:'url(#plate-rose)'},press)
    s('path',{d,fill:'var(--ink)',mask:'url(#plate-plum)'},press)
    return {group,shade,color,press}
  })
  let progress=0,grab
  function pose(t){
    progress=Math.max(0,Math.min(1,t))
    const x=progress,bloom=Math.sin(Math.PI*x)
    kinds[0].setAttribute('transform','translate('+(-6-20*bloom)+' '+(4-12*bloom)+')')
    ink.setAttribute('transform','translate(600 '+(x*30)+') scale('+(1-.13*x)+' 1) translate(-600 0)')
    for(const [i,half] of fruit.entries()){
      const sign=i?1:-1
      const cx=600+sign*(131+196*x),cy=238-25*x+sign*(23+33*bloom)
      half.group.setAttribute('transform','translate('+cx+' '+cy+') rotate('+sign*(19+27*x-12*bloom)+') scale('+(.887+.065*bloom-.078*x)+')')
      half.shade.setAttribute('transform','translate('+(-9+sign*bloom*34)+' '+(7+7*bloom)+')')
      half.press.setAttribute('opacity',1-x)
      half.color.setAttribute('opacity',Math.min(1,2*x))
    }
    pad.setAttribute('aria-valuenow',Math.round(100*x))
    pad.setAttribute('aria-valuetext',Math.round(100*x)+' percent photographic color')
  }
  const ease=t=>t*t*(3-2*t)
  function animate(goal,duration=p.duration*.6){
    const from=progress
    api.tween(duration,t=>pose(from+(goal-from)*ease(t)))
  }
  api.on(pad,'pointerdown',e=>{
    if(grab||e.button!==0)return
    api.stop()
    const r=pad.getBoundingClientRect()
    grab={x:e.clientX,sign:e.clientX>r.left+r.width/2?1:-1,id:e.pointerId,from:progress}
    pad.setPointerCapture(e.pointerId)
  })
  api.on(pad,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)pose(grab.from+grab.sign*dx/Math.max(1,pad.clientWidth*.22))
  })
  api.on(pad,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved)animate(progress<.5?1:0)
    grab=null
  })
  for(const key of ['pointercancel','lostpointercapture'])api.on(pad,key,e=>{if(e.pointerId===grab?.id)grab=null})
  api.on(pad,'keydown',e=>{
    const goal={ArrowLeft:progress-.1,ArrowRight:progress+.1,Home:0,End:1,Enter:progress<.5?1:0,' ':progress<.5?1:0}[e.key]
    if(goal==null)return
    e.preventDefault();animate(goal,Math.abs(goal-progress)<.2?120:p.duration*.6)
  })
  function seek(t){pose(ease(t))}
  seek(0)
  return {seek,play(){animate(progress>.5?0:1,p.duration)}}
}
