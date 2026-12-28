export const meta={
  id:'monet-endpapers',title:'Monet endpapers',kind:'component',
  tags:['publishing','monograph','painting','perspective'],
  use:'Open an exhibition catalogue from Spring Flowers to a split panorama of Water Lilies.',
  interaction:'Pull the cover left, click the book, or use the arrow keys to open and close it.',
  ratio:1.55,
  defaults:{paper:'#bdc7b5',ink:'#20362b',accent:'#f2dec1',font:'"Bodoni Moda",Georgia,serif',
    images:['@art/8','@art/2'],title:'Monet',years:['1864','1926'],cover:'Spring Flowers',plate:'Water Lilies (Agapanthus)',credit:'Claude Monet, c. 1915–26',duration:1800}
}

export function mount(root,p,api) {
  api.css(`
    .volume{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y;perspective:220cqw;overflow:hidden}
    .volume:active{cursor:grabbing}
    .volume:focus-visible{outline-offset:-6px}
    .period{position:absolute;white-space:nowrap;letter-spacing:-.08em;line-height:1;text-align:center;pointer-events:none}
    .codex{position:absolute;left:50%;top:50%;transform-origin:0 50%;transform-style:preserve-3d}
    .codex *{pointer-events:none}
    .board,.hinge,.jacket,.sheet,.mat{position:absolute;inset:0}
    .block{background:#e2d9bf;transform:translateZ(-1px);box-shadow:0 .003em 0 #f7f1e4,0 .006em 0 #a39b88,0 .01em 0 #e4dccb,0 .014em 0 #cdcabc,0 .019em 0 var(--ink),0 .03em .03em #1723204a,.026em .07em .065em #0c190f55}
    .hinge{transform-style:preserve-3d;transform-origin:0 50%}
    .jacket,.sheet{backface-visibility:hidden}
    .jacket{display:flex;flex-direction:column;justify-content:space-evenly;align-items:center;background:var(--ink);color:var(--accent);box-shadow:0 .002em 0 #0b130d,.004em .004em .004em #13231963;overflow:hidden}
    .jacket::after{position:absolute;inset:0;content:'';background:linear-gradient(90deg,#09140999,#d5e0bb45 1.1%,#10180522 2%,#0005 3.2%,#ffffff0d 3.8%,transparent 4.2%),repeating-linear-gradient(15deg,#00000008 0 1px,#fff1 1px 2px);mix-blend-mode:overlay}
    .cover-title,.cover-work{font-size:.239em;line-height:1;letter-spacing:-.088em;white-space:nowrap;max-width:90%;overflow:hidden;text-overflow:ellipsis}
    .cover-work{font:500 .028em Manrope,Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase}
    .oval{height:58%;width:48%;border-radius:50%;overflow:hidden;outline:.002em solid var(--accent);outline-offset:.012em}
    .oval img{display:block;width:100%;height:100%;object-fit:cover}
    .sheet{background:#f8f6ec;color:#252525;overflow:hidden;box-shadow:inset 0 0 0 .004em var(--ink)}
    .left{transform:rotateY(180deg);box-shadow:inset 0 0 0 .005em var(--ink),-.006em .006em 0 #181d16,.005em .038em .056em #10201338}
    .mat{top:7%;bottom:13%;overflow:hidden}
    .left .mat{left:6%}.right .mat{right:6%}
    .mat img{height:100%;width:200%;position:absolute;object-fit:cover;top:0;left:0}
    .right .mat img{left:-100%}
    .sheet::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#180e0759,#f2dcbc24 4%,transparent 15%);pointer-events:none}
    .left::after{transform:scaleX(-1)}
    .caption{position:absolute;bottom:4.7%;font-size:.041em;line-height:1.18;letter-spacing:-.018em;white-space:nowrap;overflow:hidden;max-width:89%;text-overflow:ellipsis}
    .left .caption{left:6%}.right .caption{right:6%;font:500 .030em Manrope,Arial,sans-serif}
  `)
  const scene=api.el('div',{class:'volume',role:'button',tabindex:0},root)
  const dates=[0,1].map(i=>api.el('span',{class:'period','aria-hidden':'true'},scene,p.years[i]||''))
  const book=api.el('div',{class:'codex','aria-hidden':'true'},scene)
  api.el('div',{class:'board block'},book)
  function page(side,parent,label){
    const sheet=api.el('div',{class:'sheet '+side},parent)
    const mat=api.el('div',{class:'mat'},sheet)
    api.el('img',{src:p.images[1%p.images.length]||null,alt:''},mat)
    api.el('div',{class:'caption'},sheet,label)
    return sheet
  }
  const right=page('right',book,p.credit)
  const hinge=api.el('div',{class:'hinge'},book)
  const cover=api.el('div',{class:'jacket'},hinge)
  const title=api.el('span',{class:'cover-title'},cover,p.title)
  title.style.fontSize=Math.min(.245,1.22/Math.max(1,String(p.title).length))+'em'
  const oval=api.el('div',{class:'oval'},cover)
  api.el('img',{src:p.images[0]||null,alt:''},oval)
  api.el('span',{class:'cover-work'},cover,p.cover)
  const left=page('left',hinge,p.plate)
  let W=1,H=1,q=0,target=0,drag=null
  function render(t){
    q=t
    const tall=W/H<1.1
    const open=Math.min(W*.452,H*.804)
    const closed=Math.min(W*(tall?.72:.51),H*(tall?.585:.785))
    const size=closed+(open-closed)*t
    const z=Math.sin(t*Math.PI)
    const radius=size*.498*(1-t)
    const twist=-7+8*t
    const tilt=4+3*z
    Object.assign(book.style,{
      fontSize:size+'px',width:size+'px',height:(size*.99)+'px',
      transform:`translateY(-50%) rotateX(${tilt}deg) rotateZ(${twist}deg) translateX(${-radius}px)`
    })
    hinge.style.transform=`rotateY(${-180*t}deg)`
    right.style.filter=`brightness(${1-.3*z})`
    left.style.filter=`brightness(${1-.25*z})`
    dates.forEach((date,i)=>{
      const x=tall?.50:i?.866:.134
      const y=tall?(i?.905:.092):.5
      const fs=Math.min(tall?.177*W:.153*W,tall?.158*H:.283*H)/Math.max(1,date.textContent.length/4)
      Object.assign(date.style,{
        fontSize:fs+'px',left:x*100+'%',top:y*100+'%',opacity:Math.max(0,1-t*2.7),
        transform:`translate(-50%,-50%) rotate(${tall?0:i?90:-90}deg) translateY(${-t*fs}px)`
      })
    })
    scene.setAttribute('aria-expanded',String(t>.5))
    scene.setAttribute('aria-label',t>.5?`${p.plate}, ${p.credit}. Close catalogue`:`${p.title}, ${p.cover}. Open catalogue`)
  }
  function toggle(next){
    const from=q
    target=next
    api.tween(p.duration*Math.max(.2,Math.abs(next-from)),t=>render(from+(next-from)*(.5-.5*Math.cos(t*Math.PI))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:next},bubbles:true,composed:true}))
  }
  api.on(scene,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={x:e.clientX,q,id:e.pointerId}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    render(Math.max(0,Math.min(1,drag.q+(drag.x-e.clientX)/Math.max(1,W*.53))))
  })
  api.on(scene,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const flip=Math.abs(e.clientX-drag.x)<5
    drag=null;toggle(flip?1-target:Math.round(q))
  })
  api.on(scene,'lostpointercapture',()=>{if(drag){drag=null;toggle(target)}})
  api.on(scene,'click',e=>{if(e.detail===0)toggle(1-target)})
  api.on(scene,'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Escape',' ','Enter'].includes(e.key))return
    e.preventDefault();toggle(e.key==='ArrowLeft'?1:['ArrowRight','Escape'].includes(e.key)?0:1-target)
  })
  api.resize((w,h)=>{W=w;H=h;render(q)})
  function seek(t){target=Number(t>.5);render(.5-.5*Math.cos(t*Math.PI))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
