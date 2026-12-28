export const meta={
  id:'three-lines',title:'Three Lines',kind:'layout',role:'feature',brand:'Three Lines',
  parts:['summer-drift'],ratio:1.55,
  tags:['poetry','woodblock','Japanese prints','composition','gallery'],
  use:'Make a three-line poem by choosing the order of three Japanese woodblock prints.',
  interaction:'Pull the pictures sideways or use the arrow keys. Select a print and keep its line. Press a saved print to remove it. The third choice opens the poem. Escape takes back the last line.',
  defaults:{brandName:'Three Lines',
    paper:'#E5EDEB',ink:'#142F49',accent:'#AB3028',font:'"Newsreader",Georgia,serif',duration:2930,
    images:[2,9,1,5,7,0,6].map(i=>'@woodcut/'+i),
    lines:['the reeds lean closer','a spark falls through the sky','umbrellas cross the river','snow on the railing','a road between the trees','a fork of lightning','the rain runs sideways'],
    credits:[
      'Utagawa Kuniyoshi, Ōmori','Utagawa Hiroshige, Fireworks at Ryōgoku','Utagawa Hiroshige, Sudden Shower over Shin-Ōhashi Bridge and Atake',
      'Utagawa Hiroshige, Meguro Drum Bridge and Sunset Hill','Yoshida Hiroshi, Cryptomeria Avenue',
      'Katsushika Hokusai, Rain Below the Mountain','Utagawa Hiroshige, Driving Rain at Shōno'
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .desk,.leaf{position:absolute;inset:0;isolation:isolate}
    .stream{position:absolute;width:123%;height:109%;top:-5.5%;left:-11.5%}
    .signature{position:absolute;inset:3.5% auto auto 3.2%;display:flex;align-items:center;gap:.22em;
      font-size:min(6.6cqw,10cqh);line-height:1;letter-spacing:-.071em;font-weight:450;
      pointer-events:none;z-index:3;text-shadow:0 0 .11em var(--paper)}
    .signature svg{width:.9em;height:.9em;flex:none;color:var(--accent);margin-top:-.15em}
    .signature::before{content:'';position:absolute;inset:-.14em -.18em -.08em -.18em;z-index:-1;background:var(--paper)}
    button{display:inline-flex;align-items:center;gap:.55em;background:none;cursor:pointer;min-height:min(44px,9cqh);border:0;
      padding:.2em 0;letter-spacing:-.036em;font:500 min(2.15cqw,3.8cqh)/1.1 'DM Sans',Arial,sans-serif}
    .actions{position:absolute;bottom:2.9%;left:3.55%;right:3.55%;display:flex;align-items:center;
      justify-content:space-between;pointer-events:none}
    .actions button,.tally{pointer-events:auto}
    .keep{color:var(--accent);background:var(--paper);padding-left:.2em}
    button svg{flex:none;width:1.43em;height:1.43em}
    .keep svg{transition:rotate .35s ease-out}
    .keep[data-remove] svg{rotate:45deg}
    .keep:hover span,.read button:hover{text-decoration:underline;text-underline-offset:.2em;text-decoration-thickness:1px}
    .tally{display:flex;align-items:center;gap:1.15cqw}
    .tally button{display:block;position:relative;padding:0;rotate:-5deg;transition:rotate .3s,translate .3s}
    .tally button:nth-child(2){rotate:5deg}
    .tally button:hover{translate:0 -.15em;rotate:0deg}
    .tally img{display:block;width:min(7.5cqw,11cqh);height:min(5.2cqw,8cqh);object-fit:cover;box-shadow:.09em .16em .28em #10293527}
    .tally button::after{content:'×';position:absolute;top:-.35em;right:-.31em;width:1.12em;height:1.12em;background:var(--accent);
      color:var(--paper);text-align:center;line-height:1.04;font-size:.74em}
    .poem{position:absolute;inset:0;background:var(--paper);z-index:2;display:grid;grid-template-columns:58% 42%;align-items:center}
    .poem[hidden]{display:none}
    .panels{position:relative;display:flex;gap:.4cqw;width:100%;height:100%;padding-left:3.6cqw;align-items:center;pointer-events:none}
    .panels img{width:calc((100% - .8cqw)/3);height:63%;object-fit:cover;display:block}
    .panels img:nth-child(2){margin-top:11cqh}
    .panels img:nth-child(3){margin-top:-6cqh}
    .read{display:flex;flex-direction:column;gap:5cqh;padding:0 2.75cqw 0 4cqw}
    .read p{margin:0;font:400 min(3.55cqw,6cqh)/1.37 var(--font);letter-spacing:-.048em;overflow-wrap:anywhere;white-space:pre-line}
    .read nav{display:flex;gap:2.5cqw}
    .read button{font-size:min(1.75cqw,3.6cqh);color:var(--accent)}
    .read button+button{color:var(--ink)}
    @container(max-aspect-ratio:1/1){
      .signature{inset:5% auto auto 6%;font-size:min(12.5cqw,9.3cqh)}
      .stream{width:168%;left:-34%;height:87%;top:9%}
      .actions{left:6.25%;right:6.25%;bottom:4.7%}
      button{font-size:min(5.1cqw,4.45cqh)}
      .tally{gap:2.8cqw}
      .tally img{width:14.5cqw;height:13cqw}
      .poem{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:4.8cqh;padding-top:12cqh}
      .panels{height:42%;padding:0 6%;gap:.85cqw}
      .panels img{height:86%;width:calc((100% - 1.7cqw)/3)}
      .panels img:nth-child(2){margin-top:6cqh}
      .panels img:nth-child(3){margin-top:-3cqh}
      .read{padding:0 6%;gap:3.4cqh}
      .read p{font-size:min(8.35cqw,5.3cqh);line-height:1.16}
      .read nav{gap:6.25cqw}
      .read button{font-size:min(4.7cqw,3.45cqh)}
    }
  `)
  const desk=api.el('div',{class:'desk'},root)
  const logo=api.el('div',{class:'signature'},desk)
  const knot=api.svg('svg',{viewBox:'0 0 90 90','aria-hidden':true},logo)
  for(const y of [0,20,40]){
    api.svg('path',{transform:'translate(0 '+y+')',d:'M0 39C23 41 25 4 51 9Q75 16 88 0Q77 32 50 23C28 15 26 49 0 39Z',fill:'currentColor'},knot)
  }
  api.el('span',{},logo,brandName)
  if(brandName!==meta.brand){
    logo.style.width='max-content'
    logo.style.maxWidth='none'
    function fitName(){
      logo.style.fontSize=''
      const w=root.clientWidth,h=root.clientHeight
      if(!w||!h)return
      const room=w*(w<=h ? .84 : .49)
      const ratio=room/Math.max(1,logo.offsetWidth)
      if(ratio<1)logo.style.fontSize=parseFloat(getComputedStyle(logo).fontSize)*ratio*.985+'px'
    }
    api.resize(fitName)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitName()})
  }
  const studio=api.el('div',{class:'leaf'},desk)
  const host=api.el('div',{class:'stream'},studio)
  const actions=api.el('div',{class:'actions'},studio)
  const tally=api.el('div',{class:'tally',role:'group','aria-label':'Kept lines'},actions)
  const keep=api.el('button',{class:'keep',type:'button'},actions)
  const copy=api.el('span',{},keep)
  const mark=api.svg('svg',{viewBox:'0 0 42 42','aria-hidden':true},keep)
  api.svg('path',{d:'M21 1Q21 20 41 21Q21 22 21 41Q20 22 1 21Q20 20 21 1Z',fill:'currentColor'},mark)
  const poem=api.el('div',{class:'poem',hidden:'',role:'region','aria-label':'Your three-line poem'},desk)
  const panels=api.el('div',{class:'panels'},poem)
  const reading=api.el('div',{class:'read'},poem)
  const verse=api.el('p',{tabindex:-1},reading)
  const links=api.el('nav',{'aria-label':'Edit poem'},reading)
  const back=api.el('button',{type:'button'},links,'Change last line')
  const clear=api.el('button',{type:'button'},links,'Start again')
  const lines=Array.from({length:7},(_,i)=>String(p.lines?.[i]??meta.defaults.lines[i]))
  const image=i=>p.images?.[i%p.images.length]||null
  const kept=[]
  let index=5,ready=false
  function reflect(){
    const exists=kept.includes(index)
    copy.textContent=exists?'Remove line':['Begin a poem','Keep this line','Finish poem'][kept.length]||'Finish poem'
    keep.toggleAttribute('data-remove',exists)
    keep.setAttribute('aria-label',copy.textContent+' — '+lines[index])
  }
  api.on(host,'summer-change',e=>{
    index=e.detail.index
    reflect()
    if(ready)root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  })
  const drift=api.part('summer-drift',host,{images:p.images,lines,captionPaper:p.paper,paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,duration:910})
  drift.seek(1)
  ready=true
  function compose(){
    tally.replaceChildren()
    const done=kept.length===3
    if(!done)for(const i of kept){
      const thumb=api.el('button',{type:'button','data-line':i,'aria-label':'Remove '+lines[i]},tally)
      api.el('img',{src:image(i),alt:'',draggable:false},thumb)
    }
    reflect()
    studio.inert=done
    poem.hidden=!done
    if(!done)return
    panels.replaceChildren()
    panels.style.scale='1'
    const plates=kept.map(i=>api.el('img',{src:image(i),alt:p.credits?.[i]??meta.defaults.credits[i]},panels))
    verse.textContent=kept.map(i=>lines[i]).join('\n')
    verse.focus({preventScroll:true})
    api.tween(770,t=>{
      plates.forEach((plate,i)=>{
        const u=Math.max(0,Math.min(1,(t-i*.11)/.78))
        plate.style.translate='0 '+((1-u)**3*(i===1?35:-35))+'%'
        plate.style.opacity=String(1-(1-u)**2)
      })
    })
  }
  function edit(reset=false){
    api.stop()
    if(reset)kept.length=0
    else kept.pop()
    compose()
    keep.focus({preventScroll:true})
  }
  api.on(keep,'click',()=>{
    api.stop()
    const n=kept.indexOf(index)
    if(n===-1)kept.push(index)
    else kept.splice(n,1)
    compose()
  })
  api.on(tally,'click',e=>{
    const button=e.target.closest('button')
    if(!button)return
    const n=kept.indexOf(Number(button.dataset.line))
    if(n>=0)kept.splice(n,1)
    compose()
    keep.focus({preventScroll:true})
  })
  api.on(back,'click',()=>edit())
  api.on(clear,'click',()=>edit(true))
  api.on(root,'keydown',e=>{if(e.key==='Escape'&&!poem.hidden)edit()})
  for(const type of ['pointerdown','keydown'])api.on(host,type,()=>api.stop())
  compose()
  function seek(t){
    if(!poem.hidden){
      for(const plate of panels.children){plate.style.opacity='1';plate.style.translate='0 0'}
      panels.style.scale=String(1+.037*Math.sin(t*Math.PI))
      return
    }
    drift.seek(1-Math.sin(t*Math.PI)**2)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
