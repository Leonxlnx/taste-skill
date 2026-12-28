export const meta = {
  id:'half-turn-register',title:'A chair in two inks',brand:'Half Turn',kind:'layout',role:'story',
  parts:['spot-pull'],tags:['poster design','proof','print registration','halftone'],
  use:'Compare the original Shell Chair poster with an enlarged two-ink study of its photograph.',
  interaction:'Pull the blue screen, or turn it by either cross. Use the registration control to bring the two impressions together. Arrow keys move the screen and Shift with an arrow rotates it.',
  ratio:1.55,
  defaults:{
    brandName:'Half Turn',focusY:.76,alt:'',
    paper:'#F5F6F8',ink:'#08090C',accent:'#193ED7',font:'DM Sans, Arial, sans-serif',
    images:['@prints/7'],title:'Shell Chair',format:'600 × 750 mm',credit:'Photograph by Andrew Jasso',
    text:'Print the chair twice and the wire legs give away the slightest slip.',
    frequency:109,duration:1900
  }
}

export function mount(root,p,api){
  api.css(`
    .study{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--paper)}
    .proof{position:absolute;inset:0 40% 0 0}
    .notes{position:absolute;right:4.7%;width:31.2%;top:0;bottom:0;display:grid;align-content:center;justify-items:start;gap:min(7.7cqh,6cqw)}
    figure{display:flex;align-items:flex-end;gap:2.1cqw;margin:0;width:100%}
    .original{display:block;width:min(12.8cqw,21cqh);aspect-ratio:4/5;object-fit:contain;flex:none;transform:rotate(-5deg);box-shadow:0 .55cqmin .5cqmin #15161a13,0 1.55cqmin 2.4cqmin #15161a14;background:white}
    figcaption{font-size:clamp(12px,min(1.19cqw,2.1cqh),23px);line-height:1.15;letter-spacing:-.03em;overflow-wrap:anywhere;max-height:22cqh;overflow:auto;text-wrap:pretty;padding-bottom:.32em}
    figcaption span{display:block}
    .title{font-weight:640;letter-spacing:-.048em;font-size:1.52em;margin-bottom:.09em}
    .credit{margin-top:.66em;max-width:11em}
    .copy{margin:0;font:inherit;font-weight:510;letter-spacing:-.058em;line-height:1.025;font-size:min(3.43cqw,5.75cqh);text-wrap:pretty;overflow-wrap:anywhere;max-height:38cqh;overflow:auto;padding-right:.09em;padding-bottom:.09em}
    .control{display:flex;align-items:center;gap:.67em;padding:0;cursor:pointer;background:none;border:0;color:var(--accent);font-weight:610;min-height:44px;font-size:clamp(15px,min(1.64cqw,2.8cqh),30px);letter-spacing:-.045em;line-height:1.12;text-align:left;touch-action:manipulation}
    .control svg{display:block;flex:none;width:2.4em;height:2.4em;overflow:visible}
    .control span{position:relative}
    .control span:after{content:'';position:absolute;inset:auto 0 -.16em;height:1.5px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .32s cubic-bezier(.16,.76,.19,1)}
    @media(hover:hover){.control:hover span:after{transform:scaleX(1)}}
    @container (max-aspect-ratio: 11/10){
      .proof{inset:0 0 46%}
      .notes{inset:58% 6% 4%;width:auto;display:grid;grid-template-columns:28% minmax(0,1fr);grid-template-rows:minmax(0,auto) auto;column-gap:7%;row-gap:min(3.4cqh,4cqw);align-content:center;align-items:center}
      figure{flex-direction:column;align-items:flex-start;align-self:start;grid-row:1/3;gap:min(2.4cqh,3.8cqw);padding-top:1%}
      .original{width:min(21cqw,13.2cqh);margin-left:3%}
      figcaption{font-size:clamp(11px,min(3cqw,1.9cqh),19px);max-height:17cqh;padding:0}
      .title{font-size:1.32em}.credit{margin-top:.44em}
      .copy{font-size:min(6.6cqw,4.35cqh);line-height:1.04;max-height:26.8cqh}
      .control{font-size:clamp(14px,min(4.3cqw,2.6cqh),24px);gap:.57em}
      .control svg{width:2.05em;height:2.05em}
    }
    @container (max-aspect-ratio: 7/10){
      .proof{inset:0 0 48%}
      .notes{top:55%;bottom:3.5%;column-gap:8%;grid-template-columns:29% minmax(0,1fr)}
      .original{width:min(24cqw,14cqh)}
      .copy{font-size:min(6.65cqw,3.73cqh);max-height:29cqh}
    }
    @container (min-aspect-ratio: 11/10) and (max-height:490px){
      .notes{width:33%;right:3.4%;gap:3.5cqh}
      .original{width:min(12cqw,19cqh)}
      .title{font-size:1.2em}.credit{margin-top:.26em}
      figcaption{font-size:clamp(9px,1.35cqw,13px);max-height:26cqh}
      .copy{font-size:min(3.2cqw,5.55cqh)}
      .control{font-size:clamp(11px,1.8cqw,16px)}
    }
  `)
  const brandName=String(p.brandName??'').trim()||meta.brand
  const stage=api.el('article',{class:'study','aria-label':brandName+'. A two-ink study of '+p.title},root)
  const proof=api.el('div',{class:'proof'},stage)
  const images=(p.images||[]).filter(Boolean)
  const screen=api.part('spot-pull',proof,{...p,images})
  const notes=api.el('div',{class:'notes'},stage)
  const original=api.el('figure',{},notes)
  if(images.length)api.el('img',{src:images[0],class:'original',alt:p.alt||p.title+' poster',draggable:false},original)
  const caption=api.el('figcaption',{},original)
  for(const key of ['title','format','credit'])api.el('span',{class:key},caption,p[key])
  api.el('p',{class:'copy'},notes,p.text)
  const align=api.el('button',{class:'control',type:'button'},notes)
  const guide=api.svg('svg',{viewBox:'-27 -27 54 54',fill:'none','aria-hidden':'true'},align)
  // Two targets on the print control mirror the separation of the two screens.
  function target(color){
    const g=api.svg('g',{stroke:color,'stroke-width':2.1},guide)
    api.svg('circle',{r:14.5},g)
    api.svg('path',{d:'M-22 0H22M0 -22V22'},g)
    return g
  }
  target('var(--ink)')
  const blue=target('currentColor')
  const label=api.el('span',{},align)
  let t=0,registered=false,moved=false
  function flag(ready){
    registered=ready
    const action=ready?'Offset the inks':'Align the inks'
    if(action!==label.textContent)label.textContent=action
  }
  function indicator(v){
    blue.setAttribute('transform','translate('+(-5*v)+' '+(4*v)+') rotate('+(-12*v)+')')
  }
  function seek(value){
    moved=false
    t=value
    screen.seek(t)
    indicator(1-t)
    flag(t>=1)
  }
  function run(goal){
    if(moved&&goal===1){seek(1);return}
    const from=t
    api.tween(p.duration*(goal===0?.73:1),v=>seek(from+(goal-from)*v))
  }
  // Manual proof work lives in the child. Restore the alignment command after a move.
  function manual(e){
    api.stop()
    const home=e.type==='keydown'&&[' ','Home','Enter'].includes(e.key)
    if(e.type==='keydown'&&!home&&!e.key.startsWith('Arrow')&&e.key!=='Escape')return
    moved=!home
    t=home?1:0
    indicator(1-t)
    flag(home)
  }
  api.on(proof,'pointermove',e=>{if(e.buttons&1)manual(e)},true)
  api.on(proof,'pointerdown',()=>api.stop(),true)
  api.on(proof,'keydown',manual,true)
  api.on(align,'click',()=>run(registered?0:1))
  seek(0)
  return {seek,play(){run(registered?0:1)}}
}
