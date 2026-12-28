export const meta={
  id:'lunga-pasta-guide',kind:'layout',title:'Length and breadth',brand:'Lunga',role:'chooser',
  parts:['nido-di-pasta'],tags:['pasta','menu','pairing','ribbons','width'],
  use:'Match a fresh pasta cut to a sauce by comparing the breadth of its ribbons.',
  interaction:'Choose a ribbon or tap the knot for another cut. Drag the knot to turn it. Arrow keys also change the pasta.',
  ratio:1.55,
  defaults:{brandName:'Lunga',paper:'#162ec2',ink:'#f6f7ff',accent:'#ffcf52',font:'Archivo, Arial, sans-serif',duration:3750,
    cuts:['Linguine','Tagliatelle','Pappardelle'],widths:[3,7,18],
    sauces:['Lemon & parsley','Walnut & sage','Wild mushroom ragù'],
    notes:['Toss the fine strands in olive oil with lemon zest and chopped flat-leaf parsley.','Crisp sage leaves in brown butter. Add toasted walnuts and fold in the ribbons.','Tear the mushrooms into broad strips to match the pasta. Sear them before adding the tomatoes.']}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg}=api
  api.css(`
    .guide{position:absolute;inset:0;display:grid;grid-template-columns:16% minmax(0,1fr) 25%;align-items:center}
    .name{width:100%;height:92%;padding-inline-start:3cqw;display:block;margin:0}
    .name svg{width:100%;height:100%;display:block}
    .across{display:none}
    .plate{width:100%;height:96%;min-width:0;min-height:0}
    .index{height:88%;display:flex;flex-direction:column;justify-content:center;gap:6cqh;min-height:0}
    .choices{display:flex;flex-direction:column;gap:3.7cqh}
    .sample{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1.5cqh;cursor:pointer;background:none;padding:0;border:0;text-align:left;min-height:min(7cqh,46px);outline-offset:-2px}
    .sample:focus-visible{outline:2px solid currentColor}
    .spec{width:100%;padding-right:3cqw;display:flex;align-items:baseline;justify-content:space-between;font-size:min(1.63cqw,3cqh);letter-spacing:-.04em;gap:.45em}
    .spec span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .spec small{font-size:.77em;white-space:nowrap;font-variant-numeric:tabular-nums}
    .sample svg{display:block;width:100%;height:var(--size);color:var(--ink);transform:translateX(19%)}
    .sample[aria-pressed=true],.sample[aria-pressed=true] svg{color:var(--accent)}
    .sample[aria-pressed=true] svg{transform:none}
    @media(hover:hover){.sample:hover svg{transform:translateX(4%)}.sample[aria-pressed=true]:hover svg{transform:none}}
    .match{padding-right:3.3cqw;max-height:37cqh;overflow:auto;scrollbar-width:thin}
    .match h2{color:var(--accent);font:400 min(3.55cqw,6.1cqh)/.96 'Instrument Serif',Georgia,serif;letter-spacing:-.025em;text-wrap:balance;margin:0 0 .36em}
    .match p{font-size:min(1.33cqw,2.38cqh);line-height:1.32;letter-spacing:-.021em;margin:0;text-wrap:pretty;overflow-wrap:anywhere}
    .match h2,.match p{overflow-wrap:anywhere}
    @container (aspect-ratio < 11/10){
      .guide{grid-template-columns:100%;grid-template-rows:19% minmax(0,1fr) 32%}
      .name{padding:3cqh 5cqw 0;height:100%}
      .along{display:none}.across{display:block}
      .plate{height:100%}
      .index{height:100%;padding:1cqh 5cqw 2.4cqh;justify-content:space-between;gap:1.5cqh}
      .choices{flex-direction:row;gap:3cqw}
      .sample{flex:1;min-width:0;gap:1cqh;justify-content:flex-start;align-items:stretch}
      .spec{padding:0;display:grid;grid-template-columns:100%;justify-content:start;gap:.2em;font-size:min(4.05cqw,2.55cqh)}
      .sample svg{height:calc(var(--size)*.52);transform:scaleX(.77);transform-origin:0 50%}
      .match{padding:0;flex:1;align-content:center}
      .match h2{font-size:min(8.7cqw,5.25cqh);margin-bottom:.24em}
      .match p{font-size:min(4.1cqw,2.4cqh);max-width:48ch}
    }
    @container (aspect-ratio > 2/1){.guide{grid-template-columns:14% 54% 32%}.index{gap:4cqh}.spec{font-size:3.35cqh}.match{padding-right:8cqw}}
  `)
  const guide=el('section',{class:'guide','aria-label':brand+' pasta and sauce pairings'},root)
  const name=el('h1',{class:'name','aria-label':brand},guide)
  // The G takes a square bite out of the round bowl. The A has the same narrow counter as the U.
  const mark=svg('svg',{viewBox:'0 0 124 495',preserveAspectRatio:'none','aria-hidden':true},name)
  const letters=[
    'M0 2H36V91H75V122H0Z',
    'M78 2H114V85Q114 94 124 94Q134 94 134 85V2H170V83C170 112 154 124 124 124S78 112 78 83Z',
    'M178 2H214L241 60V2H273V122H239L210 62V122H178Z',
    'M379 48H342V41Q342 29 330 29Q318 29 318 43V81Q318 96 331 96Q345 96 345 81V79H330V56H380V82Q380 124 330 124Q281 124 281 80V43Q281 0 330 0Q379 0 379 42Z',
    'M382 122L411 2H465L494 122H455L452 103H424L421 122ZM428 77H448L438 27Z'
  ]
  for(const [cls,tr] of [['along','translate(0 495) rotate(-90)'],['across','scale(.2505 3.992)']]){
    if(brand===meta.brand){
      svg('path',{class:cls,d:letters.join(' '),fill:'currentColor','fill-rule':'evenodd',transform:tr},mark)
    }else{
      // Both orientations share the same 495 by 124 lettering bed.
      const label=brand.toUpperCase()
      const units=Array.from(label).reduce((sum,c)=>sum+(/[I!.,' ]/.test(c)?.32:/[MW]/.test(c)?.92:.68),0)
      const size=Math.min(143,640/units)
      svg('text',{class:cls,transform:tr,x:247.5,y:62+.34*size,fill:'currentColor',
        'font-size':size,'font-weight':900,'letter-spacing':'-.04em','text-anchor':'middle',
        textLength:Math.min(480,size*units),lengthAdjust:'spacingAndGlyphs'},mark,label)
    }
  }
  const mount=el('div',{class:'plate'},guide)
  const index=el('div',{class:'index'},guide),choose=el('div',{class:'choices',role:'group','aria-label':'Ribbon widths'},index)
  const match=el('div',{class:'match','aria-live':'polite','aria-atomic':'true'},index)
  const sauce=el('h2',{},match),note=el('p',{},match)
  const field=(k,i)=>String(p[k]?.[i]||meta.defaults[k][i])
  const cuts=[0,1,2].map(i=>field('cuts',i)),widths=cuts.map((_,i)=>Math.min(32,Math.max(1,Number(p.widths?.[i])||meta.defaults.widths[i])))
  const pasta=api.part('nido-di-pasta',mount,{paper:p.paper,ink:p.ink,accent:p.accent,font:'Instrument Serif, Georgia, serif',cuts,widths,duration:p.duration*.65})
  let current=-1
  const samples=cuts.map((cut,i)=>{
    const b=el('button',{class:'sample',type:'button','aria-label':cut+', '+widths[i]+' mm'},choose)
    b.style.setProperty('--size',(widths[i]*6.7/Math.max(...widths))+'cqh')
    const label=el('span',{class:'spec'},b)
    el('span',{},label,cut);el('small',{},label,widths[i]+' mm')
    const strip=svg('svg',{viewBox:'0 0 380 36',preserveAspectRatio:'none','aria-hidden':true},b)
    svg('path',{d:'M0 36Q10 20 2 0H380V36Z',fill:'currentColor'},strip)
    api.on(b,'click',()=>select(i))
    api.on(b,'keydown',e=>{
      const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:1,ArrowUp:-1}[e.key]
      if(step){e.preventDefault();const n=(i+step+3)%3;samples[n].focus();select(n)}
    })
    return b
  })
  function show(i){
    if(i===current)return
    current=i
    samples.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
    sauce.textContent=field('sauces',i)
    note.textContent=field('notes',i)
    match.scrollTop=0
  }
  function select(i){
    api.stop()
    pasta.seek([.91,0,.49][i]);show(i)
    root.dispatchEvent(new CustomEvent('select',{detail:{index:i},composed:true,bubbles:true}))
  }
  for(const type of ['pointerdown','keydown'])api.on(mount,type,()=>api.stop(),true)
  api.on(mount,'select',e=>show(e.detail.index))
  function seek(t){pasta.seek(t);show((1+Math.floor(2.99*t))%3)}
  show(1)
  return {seek,play(){api.tween(p.duration,seek)}}
}
