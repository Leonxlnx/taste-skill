export const meta={
  id:'ligenne-tide',title:'Tide, folded to size',kind:'layout',brand:'Ligenne',role:'opening',ratio:1.6,
  parts:['paper-tide'],tags:['lighting','pendant','pleating','dimensions'],
  use:'Try the proportions of a pleated pendant above a console. Read its height and diameter as it opens.',
  interaction:'Pull the shade vertically, or select Extend shade or Fold up to compare the extremes. Arrow keys move the rim in smaller steps.',
  defaults:{brandName:'Ligenne',paper:'#f4f2e7',ink:'#282422',accent:'#ffd496',font:'"Instrument Serif",Georgia,serif',wall:'#4b353e',name:'Tide',material:'Pleated paper pendant',extension:36,pleats:32,duration:2550}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .room{position:absolute;inset:0 auto 0 0;width:137%}
    .stock{--size:min(1cqw,1.56cqh);position:absolute;left:5.1%;top:0;width:calc(27.5 * var(--size));filter:drop-shadow(.8cqw 2.4cqh 1.8cqw #11050966);pointer-events:none}
    .sheet{background:linear-gradient(105deg,#96886216,transparent 58%,#fffdf453),var(--paper);padding:calc(3.65 * var(--size)) 10% calc(1.7 * var(--size))}
    .imprint{display:flex;align-items:center;gap:.22em;font:400 calc(2.15 * var(--size))/.92 var(--font);letter-spacing:-.04em}
    .imprint svg{display:block;width:1em;height:1em}
    h2{margin:calc(3.8 * var(--size)) 0 calc(.94 * var(--size));font-weight:400;line-height:1}
    h2 svg{display:block;overflow:visible;width:100%}
    h2 text{font:400 153px var(--font);letter-spacing:-6px}
    .stock p,.specs{margin:0;font:500 max(11px,calc(1.32 * var(--size)))/1.22 "DM Sans",Arial,sans-serif;letter-spacing:-.027em}
    .stock p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
    .specs{margin-top:calc(3.2 * var(--size));font-variant-numeric:tabular-nums}
    .specs div{display:flex;gap:.25em;justify-content:space-between;margin-bottom:.3em}
    .specs dd{margin:0}
    button{display:inline-flex;align-items:center;gap:.65em;border:0;padding:0;min-height:max(36px,calc(3.6 * var(--size)));margin:calc(1.05 * var(--size)) 0 0;cursor:pointer;background:none;pointer-events:auto;font:500 max(12px,calc(1.32 * var(--size)))/1.2 "DM Sans",Arial,sans-serif;letter-spacing:-.028em}
    button svg{width:.9em;height:1.24em}
    button span{border-bottom:1px solid currentColor;padding-bottom:.12em}
    button:hover span,button:focus-visible span{border-bottom-width:2px}
    .folds{width:100%;height:calc((4.3 + var(--pull) * 7.7) * var(--size));pointer-events:none}
    .facet{height:25%;position:relative;background:var(--paper);clip-path:polygon(0 0,100% 0,98% 100%,2% 100%);margin-top:-.6px}
    .facet:nth-child(2n){clip-path:polygon(2% 0,98% 0,100% 100%,0 100%)}
    .facet::after{content:'';position:absolute;inset:0;background:linear-gradient(#2c210e28,#3b2a1254 90%,#2c210e68);opacity:calc(1 - var(--pull) * .63)}
    .facet:nth-child(2n)::after{background:linear-gradient(#44301944,#3322090a 69%,#fffdfb5c)}
    @container(max-aspect-ratio:7/5){
      .stock{left:3.9%;width:26.8cqw}
      .room{width:139%}
    }
    @container(max-aspect-ratio:6/5){
      .room{width:114%;height:79%;left:-1%;top:21%}
      .stock{left:0;width:100%}
      .sheet{display:grid;grid-template-columns:46% 43%;justify-content:space-between;align-items:center;padding:min(5.2cqw,3.8cqh) 6.5% min(4cqw,2.4cqh)}
      h2{margin:min(2.3cqw,1.4cqh) 0 min(2.4cqw,1.3cqh);max-width:22cqh}
      .imprint{font-size:min(6cqw,3.1cqh)}
      .stock p,.specs,button{font-size:min(3.55cqw,2.1cqh)}
      .specs{margin:1cqh 0 0}
      button{margin-top:1.5cqh;min-height:min(10.5cqw,5.3cqh)}
      .folds{height:calc((3 + var(--pull) * 3.8) * 1cqh)}
    }
    @container(max-aspect-ratio:3/5){
      .room{width:128%;left:-6%}
      .sheet{min-height:23cqh}
      h2{max-width:none;margin:3.1cqw 0 2cqw}
      .stock p,.specs,button{font-size:min(3.7cqw,2.2cqh)}
    }
    @container(min-aspect-ratio:19/10){
      .stock{width:42cqh;left:8%}
      .room{width:129%}
    }
    @container(max-height:460px) and (min-aspect-ratio:6/5){
      .sheet{padding-top:2.5cqh;padding-bottom:1.5cqh}
      h2{margin-top:2.7cqh}.specs{margin-top:2.6cqh}
      .stock p,.specs,button{font-size:clamp(7px,3cqh,11px)}button{min-height:7cqh;margin-top:1cqh}
    }
  `)
  const room=api.el('div',{class:'room'},root)
  const stock=api.el('section',{class:'stock'},root)
  const sheet=api.el('div',{class:'sheet'},stock)
  const face=api.el('div',{},sheet)
  const imprint=api.el('div',{class:'imprint'},face)
  const mark=api.svg('svg',{viewBox:'0 0 32 32',fill:'currentColor','aria-hidden':true},imprint)
  for(let n=0;n<3;n++)api.svg('path',{d:'M1 22 17 2 31 22 17 13Z',transform:'translate(0 '+(n*5)+') scale(1 .86)'},mark)
  const studio=api.el('span',{},imprint,brandName)
  if(brandName!==meta.brand){
    mark.style.flex='none'
    studio.style.fontSize=Math.max(.78,Math.min(1,13/[...brandName].length))+'em'
    studio.style.lineHeight='1.04'
    studio.style.overflowWrap='anywhere'
    studio.style.textWrap='balance'
  }
  const heading=api.el('h2',{'aria-label':p.name},face)
  const word=api.svg('svg',{viewBox:'0 0 224 128','aria-hidden':true},heading)
  const type=api.svg('text',{x:112,y:114,'text-anchor':'middle',textLength:224,lengthAdjust:'spacingAndGlyphs',fill:'currentColor'},word,p.name)
  if(String(p.name).length>7)type.style.fontSize='108px'
  api.el('p',{},face,p.material)
  const measures=api.el('div',{},sheet)
  const list=api.el('dl',{class:'specs'},measures)
  const dims=['Height','Diameter'].map(label=>{
    const row=api.el('div',{},list)
    api.el('dt',{},row,label)
    return api.el('dd',{},row)
  })
  const toggle=api.el('button',{type:'button'},measures)
  const verb=api.el('span',{},toggle)
  const arrow=api.svg('svg',{viewBox:'0 0 16 22',fill:'none','aria-hidden':true},toggle)
  api.svg('path',{d:'M8 1V20 M1 13L8 20 15 13',stroke:'currentColor','stroke-width':1.45},arrow)
  const folds=api.el('div',{class:'folds','aria-hidden':true},stock)
  for(let i=0;i<4;i++)api.el('div',{class:'facet'},folds)
  let extended=false
  function measure(n){
    const t=Math.max(0,Math.min(1,n/100||0))
    extended=t>=.58
    stock.style.setProperty('--pull',String(t))
    dims[0].textContent=((142+164*t)/10).toFixed(1)+' cm'
    dims[1].textContent=((454-112*t)/10).toFixed(1)+' cm'
    verb.textContent=extended?'Fold up':'Extend shade'
    arrow.style.transform=extended?'rotate(180deg)':''
  }
  measure(+p.extension)
  api.on(room,'lampchange',e=>measure(e.detail.value))
  const lamp=api.part('paper-tide',room,{paper:p.wall,ink:'#200f19',accent:p.accent,extension:p.extension,pleats:p.pleats,duration:p.duration})
  api.on(toggle,'click',()=>lamp.root.dispatchEvent(new CustomEvent('lampset',{detail:{value:extended?0:100}})))
  return {seek:t=>lamp.seek(t),play:()=>lamp.play()}
}
