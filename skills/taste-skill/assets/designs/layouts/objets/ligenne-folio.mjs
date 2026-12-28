export const meta={
  id:'ligenne-folio',title:'Folio, from text to plate',kind:'layout',brand:'Ligenne',role:'feature',ratio:1.55,
  parts:['folio-reader'],tags:['lighting','reading','editorial','articulation'],
  use:'Aim a task lamp across an illustrated book. Check how the beam reaches the text, the gutter and the far edge of the plate.',
  interaction:'Choose the title page or the print to light it. Drag the lamp or use its arrow keys for fine adjustment.',
  defaults:{brandName:'Ligenne',paper:'#fff9e3',ink:'#171e32',accent:'#c9ce4f',font:'Newsreader,Georgia,serif',name:'Folio',description:'A reading lamp by Ligenne',aim:24,duration:2450}
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .study{position:absolute;inset:0;background:#0e1524;--x:30%}
    .desk{position:absolute;left:0;top:-2%;height:78%;width:100%}
    .book{position:absolute;left:-3%;width:106%;top:71%;height:38%;display:flex;transform:rotate(-1.3deg);transform-origin:50% 0;filter:drop-shadow(0 -1cqh 1.8cqh #0608165c)}
    .leaf{cursor:pointer;position:relative;display:block;width:50%;height:100%;margin:0;padding:0;border:0;text-align:left;background:var(--paper);overflow:hidden;isolation:isolate;border-radius:49% 51% 0 0 / 5% 10% 0 0;box-shadow:0 -1.5px 0 #dcc7a9,0 -3px 0 #644034}
    .plate{border-radius:49% 51% 0 0 / 10% 7% 0 0}
    .leaf::after,.leaf::before{content:'';position:absolute;inset:0;pointer-events:none}
    .leaf::after{background:linear-gradient(90deg,transparent 58%,#38202105 77%,#fffcdd38 85%,#3b271f09 94%,#28182751 99%,#1814268a);z-index:3}
    .plate::after{transform:scaleX(-1)}
    .leaf::before{background:linear-gradient(#fff9c270,transparent 48%),linear-gradient(90deg,#18183180,#25294521 72%,#14233b60);mix-blend-mode:multiply;z-index:1;opacity:0}
    .book::after{content:'';pointer-events:none;position:absolute;inset:-1.5% 0 0;background:radial-gradient(ellipse 42% 133% at var(--x) 30%,#fff5b915 1%,#ffe48a12 26%,#0d153048 79%,#07112a80);mix-blend-mode:multiply}
    .leaf:hover::before{opacity:.08}
    .leaf:focus-visible{outline:2.5px solid var(--ink);outline-offset:-2.1cqh;z-index:1}
    .title{position:absolute;top:10%;left:17%;width:74%;height:64%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
    .title svg{width:93%;max-width:49cqh;overflow:visible}
    .title text{font:400 136px var(--font);letter-spacing:-7px}
    .byline{font:500 min(1.38cqw,2.38cqh)/1.16 "DM Sans",Arial,sans-serif;letter-spacing:-.03em;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
    .byline.credit{display:block;max-width:100%;text-wrap:balance;overflow:visible}
    .engraving{display:block;position:absolute;width:84%;height:84%;top:13%;left:8%;color:var(--ink);background:#e2d6af}
    @container(min-aspect-ratio:6/5){
      .title{top:5%}
      .title svg{max-width:43cqh}
    }
    @container(max-aspect-ratio:6/5){
      .book{top:68%;height:41%}
      .desk{height:74%;width:110%;left:-5%}
      .title{left:14%;width:77%;height:61%}
      .byline{font-size:min(2.1cqw,2.1cqh)}
    }
    @container(max-aspect-ratio:4/5){
      .desk{height:66%;top:-1%;width:105%;left:-2.5%}
      .book{height:46%;top:60%;left:-2%;width:104%;transform:rotate(-2.2deg)}
      .title{top:15%;left:14%;height:58%;justify-content:center;gap:2.3cqh}
      .title svg{width:100%}
      .byline{max-width:13ch;line-height:1.24;font-size:3.85cqw}
      .engraving{top:10%;height:89%;width:83%}
      .leaf:focus-visible{outline-offset:-1.8cqw}
      .book::after{background:radial-gradient(ellipse 48% 90% at var(--x) 33%,#fff5b909,#efcf7208 20%,#11234238 70%,#1b183c76)}
    }
    @container(max-aspect-ratio:3/5){
      .desk{top:-3%;height:67%;width:109%;left:-4.5%}
      .book{height:47%;top:57%}
      .title{top:9%;height:65%}
    }
    @container(min-aspect-ratio:2/1){
      .title{flex-direction:row;align-items:center;justify-content:flex-start;gap:2.5cqw;left:15%;width:80%}
      .title svg{width:56%}
      .byline{width:13ch;font-size:2.8cqh}
    }
  `)
  const study=api.el('div',{class:'study'},root)
  const desk=api.el('div',{class:'desk'},study)
  const book=api.el('div',{class:'book',role:'group','aria-label':'Aim the light at a page'},study)
  const credit=p.description===meta.defaults.description&&brandName!==meta.brand
  const description=credit?'A reading lamp by '+brandName:p.description
  const verso=api.el('button',{class:'leaf',type:'button','aria-label':'Light the title page. '+p.name+'. '+description},book)
  const title=api.el('span',{class:'title'},verso)
  const word=api.svg('svg',{viewBox:'0 0 295 116',role:'img','aria-label':p.name},title)
  api.svg('text',{x:0,y:101,textLength:286,lengthAdjust:'spacingAndGlyphs',fill:'currentColor'},word,p.name)
  api.el('span',{class:credit?'byline credit':'byline'},title,description)
  const plate=api.el('button',{class:'leaf plate',type:'button','aria-label':'Light the landscape print'},book)
  // Recut the little red sun in the book as a two-colour panorama at reading scale.
  const engraving=api.svg('svg',{viewBox:'0 0 500 245',preserveAspectRatio:'xMidYMid slice',class:'engraving','aria-hidden':true},plate)
  api.svg('circle',{cx:261,cy:68,r:52,fill:'#c84a33'},engraving)
  for(let n=0;n<34;n++){
    const step=n*4.8
    const a=106+step, b=62+step*1.36, c=119+step*.86, d=90+step*1.24
    const wave='M-10 '+a+
      ' C67 '+(a-19)+' 94 '+(b-13)+' 153 '+b+
      ' S219 '+(c+13)+' 275 '+c+
      ' S360 '+(d-6)+' 414 '+d+
      ' S461 '+(a+67)+' 525 '+(a+29)+' V300H-10Z'
    api.svg('path',{d:wave,fill:'currentColor',stroke:'#e2d6af','stroke-width':1.32},engraving)
  }
  function follow(value){
    const t=Math.max(0,Math.min(1,value/100||0))
    study.style.setProperty('--x',(20+60*t)+'%')
    verso.setAttribute('aria-pressed',String(t<.42))
    plate.setAttribute('aria-pressed',String(t>.58))
  }
  follow(p.aim)
  api.on(desk,'lampchange',e=>follow(e.detail.value))
  const lamp=api.part('folio-reader',desk,{paper:'#243756',ink:'#0a1224',accent:p.accent,font:p.font,text:p.name,aim:p.aim,duration:p.duration})
  for(const [leaf,value] of [[verso,0],[plate,100]]){
    api.on(leaf,'click',()=>lamp.root.dispatchEvent(new CustomEvent('lampset',{detail:{value}})))
  }
  return {seek:t=>lamp.seek(t),play:()=>lamp.play()}
}
