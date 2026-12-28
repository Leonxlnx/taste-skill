export const meta = {
  id:'veil-proof',title:'Veil proof',kind:'component',ratio:1.55,
  tags:['redaction preview','archive','linked text','correspondence'],
  use:'Review which details on a fictional postcard would be covered. Matching references share a mask. This is a visual preview and retains the source text.',
  interaction:'Press any black bar or underlined phrase to change every occurrence. The eye toggles the entire proof. Tab and Enter work throughout.',
  defaults:{
    paper:'#fffaf3',ink:'#211e23',accent:'#304689',font:'IBM Plex Mono, Consolas, monospace',duration:3400,
    images:['@woodcut/0'],text:'Dear {0},\n\nI left the keys at\n{1}. Ask for\n{2} before the\nlast boat leaves.\n\nWith love,\n{3}',
    address:'{0} Ellis\n{4}\nLarkhaven',details:['Mina','West Pier','Livia','Sora','8 Kelpie Lane'],covered:[0,1,4],postmark:'16 JUL 58'
  }
}

export function mount(root,p,api){
  const values=p.details?.length ? p.details : meta.defaults.details
  const refs=values.map(()=>[])
  const initial=values.map((_,i)=>Number(!!p.covered?.includes(i)))
  let target=initial.slice(),current=initial.slice()
  api.css(`
    .letter{position:absolute;inset:0;isolation:isolate;overflow:hidden;font-size:min(3.43cqw,5.6cqh);line-height:1.42;letter-spacing:-.05em}
    .letter:before{content:'';position:absolute;top:10%;bottom:10%;left:53%;width:1px;background:var(--ink);opacity:.28}
    .letter .edging{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .note,.address{position:absolute;white-space:pre-wrap;overflow-wrap:anywhere;overflow:hidden}
    .note{left:5%;top:50%;width:46%;transform:translateY(-50%) rotate(-1.3deg);max-height:87%}
    .address{width:38%;right:4.5%;top:42%;max-height:34%;font-size:.92em;line-height:1.76}
    .address:before{content:'';position:absolute;left:0;top:1.53em;right:0;height:1px;background:var(--accent);opacity:.42;box-shadow:0 1.76em 0 var(--accent),0 3.52em 0 var(--accent)}
    .stamp{position:absolute;top:7%;right:6%;width:18%;height:27%;transform:rotate(5deg);padding:1cqw;background:var(--accent);outline:1px dashed var(--accent);outline-offset:.43cqw}
    .stamp img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.7)}
    .post{position:absolute;width:34%;height:auto;right:11%;top:9%;color:var(--ink);opacity:.83;transform:rotate(-13deg);pointer-events:none}
    button{position:relative;cursor:pointer;background:transparent;border:0;padding:0;letter-spacing:inherit;line-height:inherit;white-space:nowrap;max-width:100%;text-overflow:ellipsis}
    .secret{color:var(--accent);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.12em}
    .secret .bar{position:absolute;inset:10% -.05em 5%;transform-origin:left center;pointer-events:none;background:var(--ink);clip-path:polygon(0 3%,49% 1%,99% 3%,100% 97%,72% 99%,1% 97%)}
    .secret[aria-pressed=true]:hover .bar{background:var(--accent)}
    .secret[aria-pressed=false]:hover{background:color-mix(in srgb,var(--accent) 10%,transparent)}
    .secret:focus-visible{outline-offset:0}
    .all{position:absolute;bottom:8%;right:6%;display:flex;align-items:center;font:600 min(2.4cqw,4cqh)/1.4 'DM Sans',Arial,sans-serif;letter-spacing:0;gap:.55em;color:var(--accent);padding:.25em}
    .all svg{width:1.7em;height:1.6em}
    .all:hover{text-decoration:underline}
    @container(max-width:450px){.all{font-size:min(3.45cqw,5cqh)}}
    @container(max-aspect-ratio:1/1){
      .letter{font-size:min(4.65cqw,4.9cqh)}
      .note{top:7%;transform:rotate(-1.3deg);width:64%;max-height:61%;left:7%}
      .letter:before{left:6%;right:6%;top:69%;bottom:auto;width:auto;height:1px}
      .address{left:7%;top:73%;width:52%;max-height:24%;font-size:.86em}
      .stamp{height:16%;width:23%}.post{width:40%;top:16%;right:4%}
      .all{bottom:11%;right:5%;font-size:3.4cqw}
    }
    @container(min-aspect-ratio:1.9/1){.post{width:27%;right:14%;top:5%}}
  `)
  const letter=api.el('div',{class:'letter'},root)
  const trim=api.svg('svg',{class:'edging',viewBox:'0 0 1000 640',preserveAspectRatio:'none','aria-hidden':true},letter)
  for(const y of [0,625]){
    for(let i=-1;i<32;i++)api.svg('path',{d:'M'+(i*34)+' '+y+'h23l-11 15h-23Z',fill:i%2?'var(--accent)':'#b3312e',opacity:.87},trim)
  }
  const stamp=api.el('div',{class:'stamp'},letter)
  if(p.images?.length)api.el('img',{src:p.images[0],alt:''},stamp)
  const post=api.svg('svg',{viewBox:'0 0 340 187',class:'post',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},letter)
  for(const r of [62,72])api.svg('circle',{cx:85,cy:90,r},post)
  for(let n=0;n<5;n++)api.svg('path',{d:'M162 '+(56+18*n)+' q24 -15 45 0t45 0t45 0t45 0'},post)
  api.svg('path',{d:'M28 66H142M28 116H142M60 48h50M60 134h50'},post)
  api.svg('text',{x:85,y:97,fill:'currentColor',stroke:'none','text-anchor':'middle','font-size':19,'letter-spacing':'0'},post,p.postmark)
  function compose(source,className){
    const block=api.el('div',{class:className},letter)
    for(const word of String(source).split(/(\{\d+\})/)){
      const i=/^\{\d+\}$/.test(word)?Number(word.slice(1,-1)):-1
      if(!refs[i]){api.el('span',{},block,word);continue}
      const b=api.el('button',{class:'secret',type:'button'},block,values[i])
      const bar=api.el('span',{class:'bar','aria-hidden':true},b)
      refs[i].push({b,bar})
      api.on(b,'click',()=>change(target.map((v,j)=>j===i?1-v:v),i))
    }
  }
  compose(p.text,'note')
  compose(p.address,'address')
  const all=api.el('button',{type:'button',class:'all'},letter)
  const eye=api.svg('svg',{viewBox:'0 0 36 32',fill:'none',stroke:'currentColor','stroke-width':2,'aria-hidden':true},all)
  api.svg('path',{d:'M2 16Q18-6 34 16Q18 38 2 16Z'},eye)
  api.svg('circle',{cx:18,cy:16,r:5},eye)
  const slash=api.svg('path',{d:'M6 3L30 29','stroke-width':2.8},eye)
  const action=api.el('span',{},all)
  const masked=()=>target.every((x,i)=>x||!refs[i].length)
  function render(levels){
    current=levels
    refs.forEach((matches,i)=>{
      for(const {b,bar} of matches){
        bar.style.transform='scaleX('+levels[i]+') rotate('+(i%2?.9:-1)+ 'deg)'
        b.setAttribute('aria-label',(target[i]?'Reveal detail ':'Cover detail ')+(i+1)+(target[i]?'':' '+values[i]))
        b.setAttribute('aria-pressed',String(!!target[i]))
      }
    })
    action.textContent=masked()?'Show all':'Cover all'
    slash.style.display=masked()?'none':''
  }
  function change(next,index){
    const start=current
    target=next
    api.tween(Math.min(600,p.duration*.24),t=>render(start.map((a,i)=>a+(target[i]-a)*(1-(1-t)**3))))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.on(all,'click',()=>change(target.map(()=>Number(!masked())),values.length))
  api.on(letter,'keydown',e=>{if(e.key==='Escape')change(initial.slice(),values.length+1)})
  function seek(t){
    const levels=values.map((_,i)=>Math.min(1,Math.max(0,t*(values.length+1.4)-i)/1.4))
    target=levels.map(Math.round)
    render(levels.map(v=>v*v*(3-2*v)))
  }
  render(initial)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
