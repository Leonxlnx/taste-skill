export const meta={
  id:'blur-school-night-prints',title:'Blur School • Night Prints',brand:'Blur School',kind:'layout',role:'ending',
  parts:['quay-projection'],ratio:1.6,tags:['photography','projection','night','installation'],
  use:'Finish a field class by testing the legibility of a photograph at architectural scale. Students can preview a picture from their own device.',
  interaction:'Aim the light, swipe or tap across the grain silos, or press an arrow key to compare frames. Project a local photograph, then remove it to return to the class edit.',
  defaults:{brandName:'Blur School',font:'Archivo, Arial, sans-serif',paper:'#100f2b',ink:'#080817',accent:'#ffb1d0',duration:2200,
    images:['@motion/0','@motion/2','@motion/4','@motion/7','@motion/5'],
    heading:'NIGHT PRINTS',question:'Which frame reads from across the water?',guide:'Swipe the silos to compare photographs.'}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .harbour{position:absolute;inset:0;isolation:isolate;overflow:hidden;background:var(--ink);color:#fff7f9}
    .projection{position:absolute;inset:0}
    .sign{position:absolute;left:12%;width:52%;height:13%;top:0;pointer-events:none;margin:0}
    .sign svg{width:100%;height:100%;display:block;overflow:visible}
    .sign text{font:400 86px 'Anton', Impact, sans-serif;letter-spacing:.025em}
    .landing{position:absolute;bottom:0;left:0;right:0;height:24%;display:flex;align-items:center;
       justify-content:space-between;padding:3.5cqh 6.6cqw 0;gap:4cqw;pointer-events:none;
       background:linear-gradient(transparent,color-mix(in srgb,var(--ink) 61%,transparent) 46%,var(--ink))}
    .invitation{width:48%;min-width:0}
    p{margin:0;letter-spacing:-.043em;font-size:min(2.94cqw,5.1cqh);font-weight:550;line-height:1;text-wrap:balance;overflow-wrap:anywhere}
    .guide{font-size:min(1.43cqw,2.52cqh);font-weight:470;line-height:1.18;margin-top:.7em;letter-spacing:-.022em}
    .actions{display:flex;flex-direction:column;align-items:flex-end;flex:none;pointer-events:auto}
    button{display:inline-flex;align-items:center;justify-content:center;gap:.45em;font:inherit;
        color:var(--accent);border:0;background:transparent;padding:0;cursor:pointer}
    button:hover span,button:hover{text-decoration:underline;text-underline-offset:.14em;text-decoration-thickness:.057em}
    button[hidden]{display:none}
    .choose{font-size:min(3.13cqw,5.5cqh);font-weight:670;letter-spacing:-.058em;line-height:1.15;min-height:min(44px,7cqh)}
    .choose svg{width:1.65em;flex:none;fill:none;stroke:currentColor;stroke-width:3}
    .status{font-size:min(1.33cqw,2.35cqh);font-weight:450;letter-spacing:-.019em;line-height:1.18;max-width:28em;min-height:1em;text-align:right}
    .remove{color:#fff7f9;font-size:min(1.53cqw,2.45cqh);font-weight:560;letter-spacing:-.024em;min-height:4.7cqh;margin-top:.32em}
    @container (max-aspect-ratio: 1/1){
      .projection{inset:3% 0 15%}
      .harbour{background:linear-gradient(var(--paper) 10%,var(--ink) 76%)}
      .sign{left:11%;width:55%;top:3%;height:10.66%}
      .landing{height:34%;padding:5.1cqh 7cqw 3.8cqh;align-items:flex-start;justify-content:space-between;flex-direction:column;gap:1.6cqh;
        background:linear-gradient(transparent,var(--ink) 55%)}
      .invitation{width:100%}
      p{font-size:min(7.5cqw,4.6cqh);max-width:16em}
      .guide{font-size:min(4cqw,2.46cqh);margin-top:.53em}
      .actions{display:grid;grid-template-columns:1fr auto;align-items:center;justify-items:start;gap:.38cqh 3cqw;width:100%}
      .choose{font-size:min(7.04cqw,4.65cqh);gap:.4em;min-height:5.2cqh}
      .remove{font-size:min(3.7cqw,2.12cqh);min-height:5cqh;text-align:right;margin:0;justify-self:end}
      .status{grid-area:2/1/3/3;text-align:left;font-size:min(3.59cqw,2.3cqh);max-width:100%}
    }
    @container (max-aspect-ratio:.6/1){
      .sign{height:9%;top:4.24%}
      .landing{height:35%;padding-top:4.3cqh;padding-bottom:4.9cqh}
      p{font-size:7.6cqw}.guide{font-size:4.22cqw}
    }
  `)
  const section=api.el('section',{class:'harbour','aria-label':brandName+' outdoor projection'},root)
  const light=api.el('div',{class:'projection'},section)
  const screen=api.part('quay-projection',light,{images:p.images,paper:p.paper,ink:p.ink,accent:p.accent,duration:p.duration})
  // Set a raised letter sign on the same roof slope as the silo bank.
  const title=api.el('h2',{class:'sign','aria-label':p.heading},section)
  const sign=api.svg('svg',{viewBox:'0 0 740 130',preserveAspectRatio:'none','aria-hidden':'true'},title)
  const frame=api.svg('g',{transform:'translate(2 5) skewY(2.76)'},sign)
  for(let i=0;i<13;i++){
    const x=8+i*59.7
    api.svg('path',{d:'M'+x+' 16V108l9 15M'+x+' 93l-11 20',stroke:p.ink,fill:'none','stroke-width':2.5},frame)
  }
  for(const height of [31,76,96]){
    api.svg('path',{d:'M1 '+height+'H731',stroke:p.ink,'stroke-width':3},frame)
  }
  for(const [x,y,fill] of [[6,81,p.ink],[4,78,p.ink],[1,75,p.accent]]){
    api.svg('text',{x,y,fill,textLength:726,lengthAdjust:'spacingAndGlyphs'},frame,p.heading)
  }
  const landing=api.el('div',{class:'landing'},section)
  const words=api.el('div',{class:'invitation'},landing)
  api.el('p',{},words,p.question)
  api.el('p',{class:'guide'},words,p.guide)
  const actions=api.el('div',{class:'actions'},landing)
  const picker=api.el('input',{type:'file','aria-label':'Choose a local photograph for projection',accept:'image/jpeg,image/png,image/webp,image/avif',hidden:''},actions)
  const choose=api.el('button',{class:'choose',type:'button'},actions)
  const beam=api.svg('svg',{viewBox:'0 0 80 50','aria-hidden':'true'},choose)
  for(let i=0;i<5;i++)api.svg('ellipse',{cx:13+i*12,cy:25,rx:9+i*.95,ry:9+i*3.4,transform:'rotate(16 '+(13+i*12)+' 25)'},beam)
  const buttonTitle=api.el('span',{},choose,'Project your own')
  const remove=api.el('button',{type:'button',hidden:'',class:'remove','aria-label':'Remove my photograph'},actions,'Remove')
  const local='Your photo stays on this device.'
  const status=api.el('span',{class:'status',role:'status'},actions,local)
  const urls=root.ownerDocument.defaultView.URL
  let current=null,pending=null
  function discard(url){if(url)urls.revokeObjectURL(url)}
  function show(url){
    const old=current;current=url
    screen.update({images:current?[current,...p.images]:p.images})
    discard(old)
    remove.hidden=!current
    buttonTitle.textContent=current?'Change photo':'Project your own'
    status.textContent=current?'Your photo is in the projection.':local
  }
  api.on(choose,'click',()=>picker.click())
  api.on(remove,'click',()=>{
    discard(pending);pending=null;show(null);choose.focus({preventScroll:true})
  })
  api.on(picker,'change',async()=>{
    const file=picker.files?.[0]
    picker.value=''
    if(!file)return
    discard(pending);pending=null
    if(!/^image\/(jpeg|png|webp|avif)$/i.test(file.type)){
      status.textContent='Choose a JPEG, PNG, WebP or AVIF.'
      return
    }
    const url=urls.createObjectURL(file)
    pending=url;status.textContent='Checking the photograph…'
    const test=api.el('img',{src:url,alt:''})
    try{
      await test.decode()
      if(api.signal.aborted||pending!==url)return
      pending=null;show(url)
    }catch{
      if(api.signal.aborted||pending!==url)return
      discard(url);pending=null;status.textContent='Couldn’t open that photo. Try a different file.'
    }
  })
  return {seek(t){screen.seek(t)},play(){screen.play()},destroy(){discard(current);discard(pending)}}
}
