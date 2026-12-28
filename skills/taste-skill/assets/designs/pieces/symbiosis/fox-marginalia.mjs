export const meta={
  id:'fox-marginalia',title:'Fox marginalia',kind:'component',ratio:1.55,
  tags:['fox','field notes','annotation','writing'],
  use:'Keep two editable observations beside a wildlife photograph and mark the details that prompted them.',
  interaction:'Edit a margin note, then touch or drag on the photograph to place its pencil ring. Arrow keys move the ring. Home restores its position.',
  defaults:{paper:'#f8dfac',ink:'#481d11',accent:'#ffcf56',font:'Newsreader, Georgia, serif',images:['@wild/7'],
    notes:['A pale rim along the far ear.','Fine whiskers below the jaw.'],duration:2400}
}

export function mount(root,p,api){
  api.css(`
    .portrait{position:absolute;overflow:hidden;padding:0;border:0;background:#142717;cursor:crosshair;touch-action:pan-y}
    .portrait:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
    .portrait img{position:absolute;object-fit:cover;pointer-events:none}
    .leaf{position:absolute;inset:0;background:var(--paper);pointer-events:none}
    .pencil{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
    .notes{position:absolute;inset:0;pointer-events:none}
    textarea{position:absolute;display:block;resize:none;pointer-events:auto;font:italic min(3.3cqw,5.25cqh)/1.07 var(--font);letter-spacing:-.043em;background:none;padding:0;border:0;margin:0;color:var(--ink);scrollbar-width:thin;scrollbar-color:var(--ink) transparent}
    textarea:focus-visible{outline:1px dashed var(--ink);outline-offset:3px}
    textarea::placeholder{color:inherit;opacity:.63}
    .track{position:absolute;fill:var(--ink);pointer-events:none;transform:rotate(-18deg);width:min(6.7cqw,11cqh);left:5%;top:7%}
    @container(aspect-ratio < 1){textarea{font-size:min(5.4cqw,3.8cqh)}.track{top:auto;bottom:2.5%;left:45%;width:8%}}
  `)
  const frame=api.el('button',{class:'portrait',type:'button','aria-label':'Place the pencil ring for the selected observation'},root)
  const image=api.el('img',{src:p.images[0],alt:''},frame)
  const sheet=api.el('div',{class:'leaf'},root)
  const art=api.svg('svg',{class:'pencil','aria-hidden':true},root)
  const notes=api.el('div',{class:'notes'},root)
  const mark=api.svg('svg',{class:'track',viewBox:'0 0 89 94','aria-hidden':true},root)
  api.svg('path',{d:'M24 70Q29 62 34 52C41 42 51 46 55 54Q59 63 68 69C74 82 66 88 55 83Q44 77 32 84C18 88 14 79 24 70M6 48C-3 21 17 20 24 44C30 62 12 63 6 48M23 27C18 4 38 1 41 25C44 45 26 48 23 27M48 23C48 3 71 1 66 27C60 46 44 43 48 23M68 40C77 19 95 27 83 48C73 64 58 57 68 40'},mark)
  const defaults=[[.462,.161],[.423,.72]]
  const points=defaults.map(pt=>pt.slice())
  const rows=defaults.map((_,i)=>{
    const g=api.svg('g',{},art)
    const line=api.svg('path',{fill:'none','stroke-width':1.45,'stroke-linecap':'round',stroke:'var(--accent)'},g)
    const ring=api.svg('path',{d:'M-40 4C-44-19-14-26 8-26C32-28 48-15 44 0C40 19 13 26-11 24C-44 24-52 3-37-11Q-29-21 0-22',
      stroke:'var(--accent)','stroke-width':1.75,'stroke-linecap':'round',fill:'none',pathLength:1,'stroke-dasharray':1},g)
    const field=api.el('textarea',{'aria-label':'Observation '+(i+1),maxlength:95,rows:4,spellcheck:true,placeholder:'Write a note'},notes)
    field.value=p.notes[i]??''
    api.on(field,'focus',()=>select(i))
    api.on(field,'input',()=>root.dispatchEvent(new CustomEvent('observation',{detail:{index:i,text:field.value,point:points[i].slice()},bubbles:true,composed:true})))
    return {field,ring,line,g}
  })
  let active=0,w=1,h=1,tall=false,x=0,y=0,W=1,H=1,phase=0
  function pose(a){
    phase=a
    rows.forEach(({field,ring,line,g},i)=>{
      const u=i?a:1-a
      const px=x+points[i][0]*W,py=y+points[i][1]*H
      const X=Math.max((tall?.04:.34)*w,Math.min(w*.963,px))
      const Y=Math.max(.052*h,Math.min(h*(tall?.62:.941),py))
      const sx=(tall?.245+i*.505:.308)*w,sy=(tall?.678:.35+.4*i)*h
      const r=Math.min(w,h)*(.00129+.00036*u)
      const curve=tall?'Q'+sx+' '+(sy-60*r)+' '+X+' '+Y:'C'+(sx+w*.082)+' '+sy+' '+(X-w*.095)+' '+(Y-h*.038)+' '+X+' '+Y
      line.setAttribute('d','M'+sx+' '+sy+curve)
      line.setAttribute('stroke-dasharray',3*r+' '+4.2*r)
      ring.setAttribute('transform','translate('+X+' '+Y+') rotate('+(i?-9:33)+') scale('+r+')')
      ring.style.strokeDashoffset=.43-.43*u
      g.style.opacity=.43+.57*u
      field.style.opacity=.69+.31*u
    })
  }
  function select(index){
    const from=phase
    active=index
    api.tween(530,t=>pose(from+(index-from)*(1-(1-t)**3)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize((width,height)=>{
    w=width;h=height;tall=w<h
    const left=tall?0:w*.29,fh=tall?h*.705:h
    const fw=w-left
    Object.assign(frame.style,{left:left+'px',width:fw+'px',height:fh+'px',top:0})
    W=Math.max(fw,fh*1.5);H=W/1.5
    x=left+(fw-W)*.38;y=(fh-H)*.31
    Object.assign(image.style,{width:W+'px',height:H+'px',left:x-left+'px',top:y+'px'})
    const torn=['0 '+(tall?'100%':'0')]
    for(let k=0;k<=120;k++){
      const d=(.41*Math.sin(k*33.69)+.12*Math.cos(k*10.83)+.39*Math.sin(k*.21))
      torn.push(tall?k/1.2+'% '+(68+d)+'%':(30.9+d)+'% '+k/1.2+'%')
    }
    torn.push((tall?100:0)+'% 100%')
    sheet.style.clipPath='polygon('+torn.join(',')+')'
    rows.forEach(({field},i)=>Object.assign(field.style,{width:tall?'40%':'22.5%',left:(tall?5+i*49:4.7)+'%',top:(tall?72:26+i*40)+'%',height:tall?'22%':'28%',transform:'rotate('+(i?1.6:-2.3)+'deg)'}))
    pose(phase)
  })
  function place(X,Y){
    points[active]=[Math.min(1,Math.max(0,X)),Math.min(1,Math.max(0,Y))]
    pose(phase)
  }
  function locate(e){
    const box=root.getBoundingClientRect()
    place(((e.clientX-box.left)*w/box.width-x)/W,((e.clientY-box.top)*h/box.height-y)/H)
  }
  const commit=()=>root.dispatchEvent(new CustomEvent('observation',{detail:{index:active,point:points[active].slice(),text:rows[active].field.value},bubbles:true,composed:true}))
  api.on(frame,'pointerdown',e=>{
    if(e.button||!e.isPrimary)return
    api.stop();pose(active);frame.setPointerCapture(e.pointerId);locate(e)
  })
  api.on(frame,'pointermove',e=>{if(frame.hasPointerCapture(e.pointerId))locate(e)})
  api.on(frame,'pointerup',commit)
  api.on(frame,'click',e=>{if(!e.detail)select(1-active)})
  api.on(frame,'keydown',e=>{
    const [U,V]=points[active]
    const step=e.shiftKey?.05:.01
    const target={ArrowUp:[U,V-step],ArrowDown:[U,V+step],ArrowLeft:[U-step,V],ArrowRight:[U+step,V],Home:defaults[active]}[e.key]
    if(!target)return
    e.preventDefault();api.stop();place(...target);commit()
  })
  function seek(t){active=t>.5?1:0;pose(.5-.5*Math.cos(t*Math.PI))}
  return {seek,play:()=>api.tween(p.duration,seek)}
}
