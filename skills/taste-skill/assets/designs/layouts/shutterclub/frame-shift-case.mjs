export const meta={
  id:'frame-shift-case',title:'The cloth edition',kind:'layout',brand:'Frame Shift',role:'chooser',
  parts:['form-slipcase'],ratio:1.55,tags:['publishing','packaging','cloth','photography','edition'],
  use:'Try four book cloths on the annual’s case and inspect its three separate volumes.',
  interaction:'Press a fabric cutting to rebind the case. Choose a spine or use Left and Right to take a volume out. Press the cover to turn it over, or Escape to put it back.',
  defaults:{brandName:'Frame Shift',paper:'#bdcdda',ink:'#11171c',accent:'#fa431f',font:'Archivo, Arial, sans-serif',
    title:'The light issue',series:'Frame Shift annual',names:['Sittings','Yard light','Drift'],
    copy:'Sittings, Yard light and Drift. Three sewn volumes, each with a line study on the back cover.',
    clothNames:['Persimmon','Midnight','Kelp','Damson'],dyes:['#162643','#355a53','#672b40'],
    images:['@art/0','@people/3','@coast/0'],duration:3480}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .edition{position:absolute;inset:0;isolation:isolate}
    .books{position:absolute;top:0;left:0;width:69%;height:100%}
    .proof{position:absolute;right:-1.6%;top:-3.5%;width:35%;height:107%;background:#f3f5ef;color:var(--ink);transform:rotate(1.25deg);box-shadow:-.17cqw .15cqw .38cqw #0d1b2944,-1.15cqw .58cqw 2.45cqw #17293d27}
    .proof:before{content:'';position:absolute;inset:0 auto 0 -1.32cqw;width:1.37cqw;background:inherit;mask:radial-gradient(circle at 0 50%,transparent 0 .45cqw,#000 .47cqw) 0 0/100% 1.64cqw repeat-y}
    .content{position:absolute;inset:10% 15% 11% 9%;display:flex;flex-direction:column;justify-content:space-between}
    .mark{display:block;width:min(16.2cqw,26cqh);height:min(12cqw,17cqh);fill:var(--dye)}
    .text{max-width:100%}
    h2,p{margin:0;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
    h2{font-size:min(4.35cqw,6.6cqh);line-height:.98;font-weight:790;letter-spacing:-.073em;text-wrap:balance;-webkit-line-clamp:2;padding:.06em 0}
    p{margin-top:2.5cqh;font:430 min(2.22cqw,3.21cqh)/1.1 "Newsreader",Georgia,serif;letter-spacing:-.035em;-webkit-line-clamp:5;padding-top:.12em;text-wrap:pretty}
    .caption{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.22em;font-size:min(1.58cqw,2.4cqh);letter-spacing:-.04em;font-weight:610}
    output{font-weight:770;color:color-mix(in srgb,var(--dye) 75%,var(--ink));max-width:100%;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .swatches{display:flex;align-items:flex-start;justify-content:space-between;margin-top:3.4cqh;gap:4%}
    .cloth{background:none;position:relative;padding:0;border:0;height:min(12cqh,8.6cqw);width:22%;cursor:pointer;isolation:isolate;filter:drop-shadow(.18cqw .3cqw .22cqw #12223240)}
    .cloth:before,.cloth:after{content:'';position:absolute;inset:0}
    .cloth:before{background-color:var(--fabric);background-image:repeating-linear-gradient(86deg,#fff1 0 1px,#0001 1px 2px,transparent 2px 3px),repeating-linear-gradient(6deg,#fff2 0 1px,#0002 1px 2px,transparent 2px 3px);clip-path:polygon(0 0,10% 5%,20% 0,30% 5%,40% 0,50% 5%,60% 0,70% 5%,80% 0,90% 5%,100% 0,100% 100%,90% 95%,80% 100%,70% 95%,60% 100%,50% 95%,40% 100%,30% 95%,20% 100%,10% 95%,0 100%)}
    .cloth:after{background:linear-gradient(120deg,#fff2,transparent 46%,#1113);inset:6% 0}
    .cloth[aria-pressed=true]{transform:translateY(-8%) rotate(-5deg);filter:drop-shadow(.25cqw .44cqw .3cqw #121c274d)}
    .cloth[aria-pressed=true]:after{inset:30% 33% 34% 37%;background:#fff;clip-path:polygon(0 42%,13% 29%,39% 57%,85% 4%,100% 18%,39% 87%)}
    .cloth:hover:before{filter:brightness(1.17)}
    @container(aspect-ratio < 11/10){
      .books{width:63%}
      .proof{width:40.5%}
      .content{inset:13% 14% 14% 8%}
      .mark{width:23cqw;height:14cqw}
      h2{font-size:5.1cqw}p{font-size:2.95cqw}
      .caption{font-size:2cqw}
    }
    @container(aspect-ratio < 9/10){
      .books{width:100%;height:58%}
      .proof{width:108%;height:45%;right:-4%;top:57%;transform:rotate(-1.6deg);box-shadow:0 -.18cqh .4cqh #0d1b2933,0 -1cqh 1.8cqh #17293d1c}
      .proof:before{inset:-1.4cqh 0 auto;width:100%;height:1.5cqh;mask:radial-gradient(circle at 50% 0,transparent 0 .46cqh,#000 .48cqh) 0 0/1.76cqh 100% repeat-x}
      .content{inset:6% 10% 15%;display:grid;grid-template-columns:22% 1fr;grid-template-rows:auto auto 1fr;gap:1.5cqh 4cqw;align-items:center}
      .mark{width:100%;height:min(13cqw,6.4cqh)}
      .text{display:contents}
      h2{font-size:min(8.15cqw,4.7cqh);letter-spacing:-.062em}
      p,.binding{grid-column:1/-1}
      p{font-size:min(5.5cqw,3cqh);margin:0;line-height:1.06;-webkit-line-clamp:4}
      .caption{font-size:min(4.4cqw,2.45cqh)}
      .swatches{gap:5%;margin-top:1.8cqh}
      .cloth{height:min(16cqw,8.7cqh)}
    }
  `)
  const custom=brandName!==meta.brand
  const caps=brandName.toUpperCase()
  const initials=caps.split(/\s+/).map(w=>w.match(/[\p{L}\p{N}]/u)?.[0]).filter(Boolean)
  const monogram=custom?(initials.slice(0,2).join('')||Array.from(caps)[0]):'FS'
  const series=custom&&p.series===meta.defaults.series?brandName+' annual':p.series
  let imprint=series
  if(custom&&p.series===meta.defaults.series){
    // Fit the small type on the slipcase. Keep the full name on the proof.
    const measure=api.el('canvas').getContext('2d')
    measure.font='600 19px Archivo, Arial, sans-serif'
    const fits=s=>measure.measureText(s).width-.76*s.length<282
    if(!fits(series))imprint=fits(brandName)?brandName:monogram+' annual'
  }
  const edition=api.el('section',{class:'edition','aria-label':series},root)
  const host=api.el('div',{class:'books'},edition)
  const options={paper:p.paper,ink:p.ink,accent:p.accent,title:monogram,series:imprint,names:p.names,images:p.images,
    font:'Anton, Impact, sans-serif',cloth:['#f0f3f0','#c5dcf4','#ff8762'],duration:p.duration}
  const books=api.part('form-slipcase',host,options)
  const proof=api.el('div',{class:'proof'},edition)
  const content=api.el('div',{class:'content'},proof)
  const mark=api.svg('svg',{class:'mark',viewBox:'0 -1 188 122',preserveAspectRatio:'none',role:'img','aria-label':brandName},content)
  const line=api.svg('g',{transform:'translate(18 0) skewX(-8.5)'},mark)
  if(!custom){
    api.svg('path',{d:'M0 0H80V23H34V42H72V65H34V120H0Z'},line)
    api.svg('path',{transform:'translate(79 0)',d:'M89 38H55V31Q55 19 45 19Q36 19 36 28Q36 36 49 42L66 50Q91 62 91 84Q91 121 45 121Q0 121 0 84V78H35V86Q35 101 46 101Q56 101 56 91Q56 82 43 75L25 66Q1 54 1 33Q1 -1 46 -1Q89 -1 89 32Z'},line)
  }else{
    const letters=Array.from(caps),mid=Math.ceil(letters.length/2)
    const space=letters.reduce((at,c,i)=>/\s/.test(c)&&Math.abs(i-mid)<Math.abs(at-mid)?i:at,-1)
    const cut=space>0?space:letters.length>8?mid:0
    const rows=cut?[letters.slice(0,cut).join('').trim(),letters.slice(cut).join('').trim()]:[caps]
    rows.forEach((value,i)=>{
      const size=rows.length===1?98:51
      const stamp=api.svg('text',{x:0,y:rows.length===1?100:51+i*56,'font-family':'Anton, Impact, sans-serif',
        'font-size':size,lengthAdjust:'spacingAndGlyphs'},line,value)
      const fit=()=>{
        stamp.removeAttribute('textLength')
        const width=stamp.getComputedTextLength?.()||size*.55*Array.from(value).length
        stamp.setAttribute('textLength',Math.min(167,width*1.14))
      }
      fit()
      root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
    })
  }
  const text=api.el('div',{class:'text'},content)
  api.el('h2',{},text,p.title)
  api.el('p',{},text,p.copy)
  const binding=api.el('div',{class:'binding'},content)
  const caption=api.el('div',{class:'caption'},binding)
  api.el('span',{},caption,'Case cloth')
  const active=api.el('output',{'aria-live':'polite'},caption)
  const strip=api.el('div',{class:'swatches',role:'group','aria-label':'Case cloth'},binding)
  const dyes=[p.accent,...meta.defaults.dyes.map((value,i)=>p.dyes?.[i]||value)]
  const names=dyes.map((_,i)=>String(p.clothNames?.[i]||meta.defaults.clothNames[i]))
  let chosen=0
  const buttons=dyes.map((dye,i)=>{
    const button=api.el('button',{class:'cloth',type:'button','aria-label':names[i],title:names[i]},strip)
    button.style.setProperty('--fabric',dye)
    api.on(button,'click',()=>choose(i))
    api.on(button,'keydown',e=>{
      const to={ArrowLeft:(i+3)%4,ArrowRight:(i+1)%4,Home:0,End:3}[e.key]
      if(!Number.isInteger(to))return
      e.preventDefault();buttons[to].focus({preventScroll:true});choose(to)
    })
    return button
  })
  function choose(i){
    active.textContent=names[i]
    proof.style.setProperty('--dye',dyes[i])
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    if(i===chosen)return
    chosen=i
    books.update({accent:dyes[i]})
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i,cloth:names[i]},bubbles:true,composed:true}))
  }
  choose(0)
  return {seek(t){books.seek(t)},play(){books.play()}}
}
