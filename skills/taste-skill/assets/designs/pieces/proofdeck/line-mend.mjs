export const meta={
  id:'line-mend',title:'Line mend',kind:'component',
  tags:['copyediting','proofreading','annotation'],
  use:'Keep a proposed edit attached to the exact words it will replace, including through line breaks.',
  interaction:'Choose underlined words. Tap the proposed wording to preview it in context, then Apply or Undo. Escape cancels a preview.',
  ratio:1.5,defaults:{paper:'#f4f3fa',ink:'#21212e',accent:'#5e47d4',font:'Newsreader, Georgia, serif',
    segments:['The last train ','pulled away from',' the quay ','just as soon as',' the fog lifted.'],
    revisions:['left','as'],duration:2600}
}
export function mount(root,p,api) {
  api.css(`
    .edit{position:absolute;inset:8.5% 9%;display:grid;grid-template-rows:74% 21%;row-gap:5%;--unit:min(1cqw,1.58cqh);--tint:color-mix(in srgb,var(--accent) 15%,transparent)}
    .body{display:grid;align-items:center;min-height:0}
    p{margin:0;font:inherit;font-weight:420;font-size:min(8.7cqw,13.4cqh);line-height:1.23;letter-spacing:-.037em;overflow-wrap:anywhere;white-space:pre-wrap}
    .anchor{cursor:pointer;box-decoration-break:clone;-webkit-box-decoration-break:clone;text-decoration:underline dotted color-mix(in srgb,var(--accent) 60%,transparent);text-decoration-thickness:.045em;text-underline-offset:.13em}
    .anchor[data-applied=true]{text-decoration-style:solid;text-decoration-color:color-mix(in srgb,var(--accent) 28%,transparent)}
    .anchor[aria-pressed=true]{background:var(--tint);box-shadow:0 0 0 .025em var(--tint);text-decoration:none;color:var(--accent)}
    .anchor[data-applied=true][aria-pressed=true]{background:none;box-shadow:none;text-decoration:underline solid;text-decoration-thickness:.045em}
    .anchor:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:.12em}
    .suggestion{display:flex;align-items:center;gap:1em;font:550 calc(3.35 * var(--unit))/1.12 'DM Sans',sans-serif;letter-spacing:-.02em;min-width:0}
    button{display:inline-flex;align-items:center;gap:.65em;padding:0;border:0;background:none;font:inherit;letter-spacing:inherit;cursor:pointer;color:inherit;text-align:left;min-width:0}
    .proposal{color:var(--accent);font-size:1.13em;line-height:1.17;padding:.33em .1em}
    .proposal span{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
    .proposal svg,.apply svg{height:1.1em;width:1.1em;flex:none}
    .apply{margin-left:auto;background:var(--ink);color:var(--paper);padding:.8em 1.12em;border-radius:.47em;flex:none}
    .route{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
    @media(hover:hover) and (pointer:fine){.anchor:hover{background:var(--tint)}.apply:hover{background:var(--accent)}.proposal:hover span{text-decoration:underline;text-underline-offset:.2em}}
    @media(prefers-reduced-motion:no-preference){button:active{transform:scale(.977)}}
    @container (aspect-ratio < 1/1){.edit{inset:10% 10%;grid-template-rows:77% 17%;gap:6%;--unit:1.24cqw}p{font-size:min(10.3cqw,9.7cqh)}}
    @container (aspect-ratio > 2/1){.edit{left:11%;right:11%;--unit:1.9cqh}p{font-size:15.5cqh}}
  `)
  const valid=Array.isArray(p.segments)&&p.segments.length>=3&&Array.isArray(p.revisions)&&p.revisions.length
  const segments=(valid?p.segments:meta.defaults.segments).map(String)
  const revisions=(valid?p.revisions:meta.defaults.revisions).map(String)
  const stage=api.el('div',{class:'edit'},root)
  const space=api.el('div',{class:'body'},stage)
  const paragraph=api.el('p',{},space)
  const route=api.svg('svg',{class:'route','aria-hidden':'true'},stage)
  const path=api.svg('path',{stroke:'var(--accent)','stroke-width':'1.1','stroke-linecap':'round',fill:'none',opacity:'.67'},route)
  const point=api.svg('circle',{fill:'var(--accent)'},route)
  const row=api.el('div',{class:'suggestion'},stage)
  const preview=api.el('button',{class:'proposal',type:'button'},row)
  const confirm=api.el('button',{class:'apply',type:'button'},row)
  function glyph(host){
    const svg=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},host)
    return api.svg('path',{},svg)
  }
  const eye=glyph(preview)
  const suggestion=api.el('span',{},preview)
  const icon=glyph(confirm)
  const action=api.el('span',{},confirm)
  let selected=0, ghost=false
  const edits=[]
  segments.forEach((text,i)=>{
    const replacement=revisions[(i-1)/2]
    if(i%2!==1 || !replacement || !text){api.el('span',{},paragraph,text);return}
    const index=edits.length
    const node=api.el('span',{class:'anchor',role:'button',tabindex:'0'},paragraph,text)
    edits.push({node,text,replacement,applied:false})
    function select(){
      api.stop()
      selected=index
      ghost=false
      paint()
    }
    api.on(node,'click',select)
    api.on(node,'keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();select()}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault()
        api.stop()
        selected=(selected+(e.key==='ArrowRight'?1:-1)+edits.length)%edits.length
        ghost=false
        paint()
        edits[selected].node.focus({preventScroll:true})
      }
    })
  })
  if(!edits.length){
    row.style.display='none'
    route.style.display='none'
    stage.style.gridTemplateRows='100%'
  }
  function fit(){
    paragraph.style.fontSize=''
    if(!stage.clientWidth||!stage.clientHeight)return
    let high=parseFloat(getComputedStyle(paragraph).fontSize),low=1
    if(paragraph.offsetHeight>space.clientHeight){
      for(let n=0;n<8;n++){
        const mid=(high+low)*.5
        paragraph.style.fontSize=mid+'px'
        if(paragraph.offsetHeight>space.clientHeight)high=mid
        else low=mid
      }
      paragraph.style.fontSize=low+'px'
    }
    if(!edits.length)return
    const rects=Array.from(edits[selected].node.getClientRects()).filter(r=>r.width>0)
    const rect=rects[rects.length-1]
    if(!rect)return
    const bounds=stage.getBoundingClientRect(), button=preview.getBoundingClientRect()
    if(!bounds.width||!bounds.height)return
    const sx=stage.clientWidth/bounds.width,sy=stage.clientHeight/bounds.height
    const unit=Math.min(stage.clientWidth*.013,stage.clientHeight*.024)
    const x=(rect.left-bounds.left)*sx+Math.min(unit*1.25,rect.width*sx*.5)
    const y=(rect.bottom-bounds.top)*sy+unit*.25
    const gutter=-unit*3.3,base=(button.top+button.height*.5-bounds.top)*sy
    const radius=Math.max(0,Math.min(unit*1.8,(base-y)/2))
    point.setAttribute('cx',x)
    point.setAttribute('cy',y)
    point.setAttribute('r',Math.max(1.3,unit*.52))
    path.setAttribute('d','M'+x+' '+y+'H'+(gutter+radius)+'Q'+gutter+' '+y+' '+gutter+' '+(y+radius)+'V'+(base-radius)+'Q'+gutter+' '+base+' '+(gutter+radius)+' '+base+'H'+(-unit*.8))
  }
  function paint() {
    if(!edits.length)return
    edits.forEach((edit,i)=>{
      const active=selected===i, show=edit.applied!==(active&&ghost)
      const text=show?edit.replacement:edit.text
      if(edit.node.textContent!==text)edit.node.textContent=text
      edit.node.style.opacity=''
      edit.node.dataset.applied=String(edit.applied)
      edit.node.setAttribute('aria-pressed',String(active))
      edit.node.setAttribute('aria-label','Review “'+text+'”')
    })
    const edit=edits[selected]
    const proposed=edit.applied?edit.text:edit.replacement
    suggestion.textContent=proposed
    preview.setAttribute('aria-pressed',String(ghost))
    preview.setAttribute('aria-label','Preview “'+proposed+'”')
    preview.title=ghost?'Return to current wording':'Preview “'+proposed+'”'
    eye.setAttribute('d',ghost?'M3 3l18 18M10 5q7-1 12 7l-3 4M6 6l-4 6q6 9 14 6M10 10a3 3 0 0 0 4 4':'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0')
    action.textContent=edit.applied?'Undo':'Apply'
    icon.setAttribute('d',edit.applied?'M9 5 3 11l6 6M4 11h10q7 0 7 7v1':'M4 12.5 9 18 20 6')
    confirm.setAttribute('aria-label',action.textContent+' “'+proposed+'”')
    fit()
    root.dispatchEvent(new CustomEvent('linemendchange',{bubbles:true,composed:true,detail:{selected,preview:ghost,applied:edits.map(e=>e.applied),text:paragraph.textContent}}))
  }
  api.on(preview,'click',()=>{api.stop();ghost=!ghost;paint()})
  api.on(confirm,'click',e=>{
    api.stop()
    const edit=edits[selected]
    edit.applied=!edit.applied
    const animate=!ghost && !api.reduced && e.detail
    ghost=false
    paint()
    if(animate)api.tween(190,t=>edit.node.style.opacity=String(1-.62*(1-t)**3))
  })
  api.on(stage,'keydown',e=>{if(e.key==='Escape'){api.stop();ghost=false;paint()}})
  function seek(t){
    if(!edits.length)return
    const applied=t>=.72, previewing=t>=.28&&t<.58
    if(selected!==0||edits[0].applied!==applied||edits.slice(1).some(e=>e.applied)||ghost!==previewing){
      selected=0
      ghost=previewing
      edits.forEach((e,i)=>e.applied=i===0&&applied)
      paint()
    }
    const gap=Math.min(...[.28,.58,.72].map(c=>Math.abs(t-c)))
    edits[0].node.style.opacity=String(.38+.62*Math.min(1,gap/.055))
  }
  api.resize(fit)
  root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  paint()
  return {seek(t){api.stop();seek(t)},play(){api.tween(p.duration,seek)}}
}
