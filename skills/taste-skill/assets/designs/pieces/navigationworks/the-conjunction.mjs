export const meta={
  id:'the-conjunction',title:'The conjunction',kind:'component',
  tags:['fashion','menu','diptych','typography'],
  use:'Link two complementary photographic edits through a shared ampersand.',
  interaction:'Pull toward either photograph, or choose its title. Left and Right select directly. Tap the open edit or press Escape to reunite the pair.',
  ratio:1.55,
  defaults:{
    paper:'#40112e',ink:'#fef8f0',accent:'#ffccc3',font:'Instrument Serif, Georgia, serif',
    images:['@fashion/4','@fashion/2'],titles:['Shade','Light'],notes:['Silver on glass','After the sun'],join:'&',
    label:'Eyewear stories',duration:1040
  }
}
export function mount(root,p,api){
  api.css(`
    .pair,.edit{position:absolute;inset:0;width:100%;height:100%}
    .pair{isolation:isolate;touch-action:pan-y;user-select:none;cursor:ew-resize}
    .edit{border:0;padding:0;background:transparent;pointer-events:none}
    .edit span,.join{position:absolute;display:block}
    .look,.word{pointer-events:auto;cursor:pointer}
    .look{overflow:hidden}
    .look img{width:100%;height:100%;object-fit:cover;pointer-events:none}
    .word,.sub{transform:translate(-50%,-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.25}
    .word{letter-spacing:-.043em;z-index:3}
    .sub{font:500 min(2cqw,3.8cqh)/1.45 'DM Sans',Arial,sans-serif;pointer-events:none}
    .join{color:var(--accent);line-height:1;z-index:2;pointer-events:none;transform-origin:center;letter-spacing:-.04em}
    .edit:focus-visible{outline:0}
    .edit:focus-visible .word{text-decoration:underline .04em;text-underline-offset:.09em}
    @media(hover:hover){.edit:hover .word{color:var(--accent)}}
    @container(aspect-ratio < 1){.sub{font-size:3.3cqw}}
  `)
  const pair=api.el('div',{class:'pair',role:'group','aria-label':p.label},root)
  const sign=api.el('span',{class:'join','aria-hidden':true},pair,p.join)
  const edits=[0,1].map(i=>{
    const title=String(p.titles[i]||meta.defaults.titles[i])
    const button=api.el('button',{class:'edit',type:'button','aria-label':title},pair)
    const photo=api.el('span',{class:'look'},button)
    const img=api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},photo)
    const word=api.el('span',{class:'word'},button,title)
    const sub=api.el('span',{class:'sub'},button,p.notes[i])
    api.on(button,'click',e=>{
      if(dragged&&e.detail){dragged=false;return}
      switchTo(selected===i?-1:i)
    })
    return {button,photo,img,word,sub}
  })
  let width=1,height=1,selected=-1,phase=0,grab=null,dragged=false
  const lerp=(a,b,x)=>a+(b-a)*x
  const value=i=>i<0?0:2*i-1
  function pose(x){
    phase=x
    const a=Math.abs(x),tall=height>width
    sign.style.left=(50-24*x)+'%'
    sign.style.top=(46+4*x)+'%'
    sign.style.fontSize=Math.min(height*1.03,width*(tall?.72:.51))/Math.max(1,String(p.join).length*.78)+'px'
    sign.style.transform='translate(-50%,-50%) rotate('+(-12+22*x)+'deg) scale('+(1-.38*a)+')'
    sign.style.opacity=1-.92*a
    edits.forEach(({photo,img,word,sub},i)=>{
      const own=Math.max(0,i?x:-x),other=a-own
      const start=tall ? (i?[.408,.479,.546,.47]:[.046,.05,.535,.468])
                       : (i?[.552,.302,.409,.627]:[.056,.067,.357,.639])
      const end=i?[.472,0,.528,1]:[0,0,.528,1]
      const [l,t,w,h]=start.map((n,j)=>lerp(n,end[j],own))
      Object.assign(photo.style,{left:(l+other*(i?.54:-.54))*100+'%',top:t*100+'%',width:w*100+'%',height:h*100+'%',opacity:1-other})
      img.style.transform='scale('+(1.05-.05*own+.18*other)+')'
      img.style.objectPosition=i?'56% center':'center 43%'
      const initialX=tall?(i?.782:.208):(i?.756:.242)
      const cx=initialX*(1-a)+(i?.236:.764)*own+(i?.764:.236)*other
      const cy=(tall?(i?.257:.741):(i?.172:.827))*(1-a)+.452*own+.846*other
      const measure=width*((tall?.39:.43)*(1-a)+.426*own+.36*other)
      const size=Math.min(height*(.224-.135*other),measure/(.455*word.textContent.length))
      Object.assign(word.style,{
        left:cx*100+'%',top:cy*100+'%',width:measure+'px',fontSize:size+'px',opacity:1-.23*other
      })
      Object.assign(sub.style,{left:cx*100+'%',top:(cy*height+size*.67+.018*height)+'px',width:'42%',opacity:Math.max(0,own*4-3)})
    })
  }
  function mark(i){
    selected=i
    edits.forEach(({button,word,sub},j)=>{
      button.setAttribute('aria-expanded',String(i===j))
      button.setAttribute('aria-label',word.textContent+(i===j?' — '+sub.textContent+'. Close':''))
    })
  }
  function switchTo(index){
    const from=phase,to=value(index),was=selected
    mark(index)
    api.tween(p.duration*(.38+.35*Math.abs(to-from)),t=>pose(lerp(from,to,t*t*(3-2*t))))
    if(index>=0&&was!==index)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(pair,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    dragged=false
    grab={id:e.pointerId,x:e.clientX,start:phase}
  })
  api.on(pair,'pointermove',e=>{
    if(!grab||e.pointerId!==grab.id)return
    const dx=e.clientX-grab.x
    if(!dragged&&Math.abs(dx)<7)return
    if(!dragged){api.stop();pair.setPointerCapture(e.pointerId);dragged=true}
    pose(Math.max(-1,Math.min(1,grab.start+dx/Math.max(1,width*.34))))
  })
  api.on(pair,'pointerup',e=>{
    if(!grab||e.pointerId!==grab.id)return
    grab=null
    if(dragged)switchTo(Math.abs(phase)<.4?-1:phase<0?0:1)
  })
  api.on(pair,'pointercancel',()=>{grab=null;if(dragged)switchTo(selected)})
  api.on(pair,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape'].includes(e.key))return
    e.preventDefault()
    const next=e.key==='Escape'?-1:Number(e.key==='ArrowRight')
    switchTo(next)
    if(next>=0)edits[next].button.focus({preventScroll:true})
  })
  function seek(t){mark(t>0?0:-1);pose(-t*t*(3-2*t))}
  api.resize((w,h)=>{width=w;height=h;pose(phase)})
  mark(-1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
