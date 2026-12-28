export const meta={
  id:'pixel-witness',title:'Pixel witness',kind:'component',
  tags:['pixel art','design QA','visual diff','comparison'],
  use:'Isolate the exact changed pixels when a lens moves in a two-colour camera symbol.',
  interaction:'Drag the lens or nudge it with arrow keys. Compare Base, Diff and Edit. The registration control aligns the lens and can undo the alignment.',
  ratio:1.55,defaults:{paper:'#eaf0f6',ink:'#182033',accent:'#3044fb',loss:'#eb3d60',font:'DM Sans, sans-serif',shiftX:5,shiftY:-3,duration:2650}
}

const W=128,H=76
function chassis(x,y){
  const box=(l,t,r,b)=>x>=l&&x<=r&&y>=t&&y<=b
  // Shutter dial, release, prism shoulders and exposure wheel.
  if(box(17,10,35,13))return y===10||x%3!==0
  if(box(21,14,31,15)||box(40,13,44,15))return true
  if(box(56,7,85,15)&&x>=55+(15-y)*.77&&x<=86-(15-y)*.77)return y<10||x<61+(15-y)*.7||x>80-(15-y)*.7
  if(box(94,12,108,15))return y===12||x%3!==0
  if(box(9,24,12,31)||box(115,24,118,31))return y===24||y===31||x===9||x===118
  if(!box(12,16,115,68))return false
  const corner=Math.max(0,17-x,x-110)+Math.max(0,21-y,y-63)
  if(corner>6)return false
  if(corner>=4||x<=14||x>=113||y<=18||y>=66)return true
  if(box(15,26,41,27)||box(99,26,112,27))return true
  if(box(15,30,31,65)){
    if(x===31||y===30)return true
    if(box(18,33,27,62))return (x+y)%3!==0
  }
  if(box(34,30,36,65))return true
  if(box(23,21,30,23))return true
  if(box(99,21,109,24))return x===99||x===109||y===21||y===24
  if(box(103,32,109,38))return Math.hypot(x-106,y-35)<=3
  if(box(101,58,108,61))return (x-101)%3<2
  return box(40,58,42,60)
}

function glass(dx,dy) {
  const d=Math.hypot(dx,dy)
  if(d>20.65)return false
  if(d>=18.2)return true
  if(d>=16.3)return (Math.abs(dx)<1||Math.abs(dy)<1)
  if(d>=13.3)return true
  if(d>=10.8)return false
  if(Math.hypot(dx+3,dy+4)<3.05||Math.hypot(dx+6,dy)<1.5)return false
  return true
}

export function mount(root,p,api) {
  api.css(`
    .diff{position:absolute;inset:4% 6.6% 6.5%;display:grid;grid-template-rows:minmax(0,1fr) 17%;gap:3%;--u:min(1cqw,1.8cqh);font-size:calc(3.12 * var(--u));font-weight:550;user-select:none;letter-spacing:-.03em}
    .proof{align-self:center;justify-self:center;position:relative;width:min(100%,117cqh);aspect-ratio:128/76;max-height:100%}
    canvas{display:block;width:100%;height:100%;image-rendering:pixelated;cursor:move;touch-action:none}
    .proof::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,var(--paper) .5px,transparent .5px) 0 0/0.78125% 100%,linear-gradient(to bottom,var(--paper) .5px,transparent .5px) 0 0/100% 1.31579%;opacity:.18}
    .tools,.modes,.counts{display:flex;align-items:center}
    .tools{gap:1em}
    button{color:inherit;background:none;cursor:pointer;font:inherit;letter-spacing:inherit;padding:.45em .55em;border:none;position:relative}
    .modes{margin-left:-.55em}
    .modes button{opacity:.59}
    .modes button[aria-pressed=true]{opacity:1}
    .modes button[aria-pressed=true]::after{content:'';position:absolute;left:.55em;right:.55em;bottom:.1em;height:.11em;background:currentColor}
    .counts{gap:.65em;font:500 .92em 'IBM Plex Mono',monospace;margin-left:auto;letter-spacing:-.05em;white-space:nowrap}
    .gone{color:color-mix(in srgb,var(--loss) 77%,var(--ink))}
    .added{color:color-mix(in srgb,var(--accent) 84%,var(--ink))}
    .register{display:flex;align-items:center;justify-content:center;aspect-ratio:1;width:2.45em;padding:.5em;border-radius:50%;background:var(--ink);color:var(--paper)}
    .register svg{width:100%;height:100%}
    :focus-visible{outline:2px solid var(--accent);outline-offset:.25em}
    @media(hover:hover) and (pointer:fine){.modes button:hover{opacity:1}.register:hover{background:var(--accent)}}
    @media(prefers-reduced-motion:no-preference){button:active{transform:scale(.97)}}
    @container (aspect-ratio < 1/1){
      .diff{inset:12% 5.5%;font-size:3.85cqw;grid-template-rows:minmax(0,1fr) 23%;gap:0}
      .tools{flex-wrap:wrap;justify-content:space-between;align-content:center;gap:.45em}
      .counts{margin:0;order:3;flex-basis:100%}
    }
    @container (aspect-ratio > 2/1){.diff{inset:4% 16% 6.5%}}
  `)
  const wrap=api.el('div',{class:'diff'},root)
  wrap.style.setProperty('--loss',p.loss)
  const proof=api.el('div',{class:'proof'},wrap)
  const canvas=api.el('canvas',{width:W,height:H,tabindex:'0',role:'group','aria-label':'Camera symbol. Move the lens with the arrow keys.'},proof)
  const ctx=canvas.getContext('2d')
  const tools=api.el('div',{class:'tools'},wrap)
  const modes=api.el('div',{class:'modes',role:'group','aria-label':'Comparison mode'},tools)
  const buttons=['Base','Diff','Edit'].map((label,i)=>{
    const btn=api.el('button',{type:'button'},modes,label)
    api.on(btn,'click',()=>{api.stop();draw(dx,dy,i)})
    return btn
  })
  const counts=api.el('output',{class:'counts','aria-live':'off'},tools)
  const minus=api.el('span',{class:'gone'},counts)
  const plus=api.el('span',{class:'added'},counts)
  api.el('span',{},counts,'px')
  const snap=api.el('button',{class:'register',type:'button'},tools)
  const svg=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},snap)
  const icon=api.svg('path',{},svg)
  const fixed=new Uint8Array(W*H), base=new Uint8Array(W*H)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x
    fixed[i]=chassis(x,y)
    base[i]=fixed[i]||glass(x-70,y-42)
  }
  const cap=(value,max)=>Math.max(-max,Math.min(max,Math.round(Number(value)||0)))
  const original=[cap(p.shiftX,10),cap(p.shiftY,6)]
  let dx=original[0],dy=original[1],mode=1, backup=dx||dy?[dx,dy]:[5,-3],drag=null
  function draw(x,y,m=mode){
    dx=cap(x,10)
    dy=cap(y,6)
    mode=m
    const aligned=!dx&&!dy
    if(!aligned)backup=[dx,dy]
    let removed=0,added=0
    ctx.clearRect(0,0,W,H)
    const colors=[null,p.ink,p.loss,p.accent]
    // Run-length draw each binary row. Every displayed and counted pixel
    // comes from the same before/after comparison, independent of CSS scale.
    for(let row=0;row<H;row++){
      let color=0,from=0
      for(let col=0;col<=W;col++){
        let next=0
        if(col<W){
          const i=row*W+col
          const a=base[i],b=fixed[i]||Number(glass(col-70-dx,row-42-dy))
          if(a&&!b)removed++
          if(!a&&b)added++
          next=m===0?a:m===2?b:a===b?a:a?2:3
        }
        if(next!==color){
          if(color){
            ctx.globalAlpha=color===1&&m===1&&!aligned ? .46 : 1
            ctx.fillStyle=colors[color]
            ctx.fillRect(from,row,col-from,1)
          }
          color=next
          from=col
        }
      }
    }
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(m===i)))
    minus.textContent='−'+removed
    plus.textContent='+'+added
    counts.setAttribute('aria-label',removed+' removed, '+added+' added pixels')
    const label=aligned?'Restore offset':'Align lens'
    snap.title=label
    snap.setAttribute('aria-label',label)
    icon.setAttribute('d',aligned?'M9 5 3 11l6 6M4 11h10q7 0 7 7v1':'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v6m0 10v6M1 12h6m10 0h6M12 12h.1')
    canvas.title='Lens offset ('+dx+', '+dy+') px'
    canvas.setAttribute('aria-description',canvas.title)
  }
  api.on(snap,'click',()=>{
    api.stop()
    draw(...(dx||dy?[0,0]:backup),1)
  })
  api.on(canvas,'pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return
    api.stop()
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:dx,b:dy,m:mode,backup}
    if(!mode)draw(dx,dy,1)
  })
  api.on(canvas,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const r=canvas.getBoundingClientRect()
    const a=cap(drag.a+(e.clientX-drag.x)*W/r.width,10)
    const b=cap(drag.b+(e.clientY-drag.y)*H/r.height,6)
    if(a!==dx||b!==dy)draw(a,b)
  })
  api.on(canvas,'pointercancel',e=>{
    if(drag?.id===e.pointerId){draw(drag.a,drag.b,drag.m);backup=drag.backup;drag=null}
  })
  api.on(canvas,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  api.on(canvas,'keydown',e=>{
    const v={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!v&&e.key!=='Escape'&&e.key!=='Home')return
    api.stop()
    e.preventDefault()
    if(v)draw(dx+v[0],dy+v[1],mode||1)
    else draw(...(e.key==='Escape'?original:[0,0]),1)
  })
  function seek(t){
    const a=Math.max(0,Math.min(1,(t-.52)/.36))
    const f=.5+.5*Math.cos(a*Math.PI)
    draw(original[0]*f,original[1]*f,t<.13?0:t<.27?2:1)
    if(!dx&&!dy)backup=original.some(Boolean)?original:[5,-3]
  }
  draw(...original)
  return {seek(t){api.stop();seek(t)},play(){api.tween(p.duration,seek)}}
}
