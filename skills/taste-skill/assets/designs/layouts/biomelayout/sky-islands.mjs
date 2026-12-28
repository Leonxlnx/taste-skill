export const meta={
  id:'sky-islands', title:'Sky islands', kind:'layout', brand:'Relief Press',
  role:'feature', parts:['ridge-survey'], ratio:1.55,
  tags:['contours','alpine','elevation','geography'],
  use:'Explore how a single ridge separates into islands above a rising layer of cloud.',
  interaction:'Drag horizontally through the relief or use the arrow keys to change the elevation. The island count follows the outlines at the cut.',
  defaults:{
    paper:'#f0f3f5', ink:'#112e55', accent:'#155fdf', font:'Anton, Impact, sans-serif',
    images:['@alpine/8'], title:'Sky Islands', summit:2600, elevation:1534, duration:3200,
    copy:'Imagine a sea of clouds around this model ridge. Drag across the mountains to raise or lower the cloud line.'
  }
}

export function mount(root,p,api) {
  api.css(`
    .range{position:absolute;inset:0;isolation:isolate}
    .sky{position:absolute;inset:0 0 62%;overflow:hidden;isolation:isolate;background:var(--paper)}
    .sky img{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;
      object-position:56% 29%;z-index:-2}
    .sky::before{content:"";position:absolute;inset:0;z-index:-1;
      background:linear-gradient(90deg,color-mix(in srgb,var(--paper) 48%,transparent) 0%,transparent 66%)}
    .banner,.stack{position:absolute;display:block;left:3.85%;width:54.6%;height:65%;top:16.5%;
      font:400 153px var(--font);letter-spacing:.015em;fill:currentColor;overflow:visible}
    .stack{display:none}
    .model{position:absolute;inset:39% 29% 0 0}
    .caption{position:absolute;inset:41.5% 5% 4.5% 73.6%;display:flex;flex-direction:column;justify-content:center;gap:3.4cqh}
    output{display:flex;align-items:baseline;gap:.22em;flex-wrap:wrap;font:400 min(4.5cqw,7.3cqh)/1 var(--font);letter-spacing:-.028em}
    .number{font-size:2.08em;letter-spacing:-.048em;color:var(--accent);line-height:1}
    p{margin:0;font:500 min(1.59cqw,2.52cqh)/1.31 "DM Sans",Arial,sans-serif;letter-spacing:-.026em;
      overflow-wrap:anywhere;max-height:22cqh;overflow:auto;scrollbar-width:thin;text-wrap:pretty}
    @container (max-aspect-ratio: 6/5) {
      .banner{width:53%;height:52%;top:23.5%}
      .model{right:25%}
      .caption{left:76%;right:3.9%}
      p{font-size:1.8cqw;max-height:27cqh}
    }
    @container (max-aspect-ratio: 9/10) {
      .sky{bottom:68%}
      .banner{display:none}
      .stack{display:block;top:11.5%;left:5.1%;height:69%;width:51%}
      .sky img{object-position:55% 28%}
      .model{inset:32% 0 22%}
      .caption{inset:77.2% 5% 3.2%;display:grid;grid-template-columns:30% auto;gap:5%;align-items:center}
      output{font-size:min(7.5cqw,4.2cqh);justify-content:center;align-items:center;gap:.2em;line-height:1.06;flex-direction:column}
      .number{font-size:2.3em}
      p{font-size:min(4.1cqw,2.34cqh);line-height:1.24;max-height:19.2cqh}
    }
  `)
  const range=api.el('section',{class:'range','aria-label':p.title},root)
  const sky=api.el('div',{class:'sky'},range)
  const image=p.images?.[0]&&api.el('img',{src:p.images[0],alt:'',draggable:false},sky)
  if(image)api.on(image,'error',()=>image.remove())
  const title=String(p.title??meta.defaults.title).trim().toUpperCase()
  function banner(cls,w,h) {
    return api.svg('svg',{class:cls,viewBox:'0 0 '+w+' '+h,preserveAspectRatio:'none',
      role:'img','aria-label':title},sky)
  }
  const widthLine=(container,copy,y,width,size=153)=>{
    api.svg('text',{x:0,y,textLength:width,lengthAdjust:'spacingAndGlyphs',style:'font-size:'+size+'px'},container,copy)
  }
  widthLine(banner('banner',690,150),title,142,690)
  const words=title.split(/\s+/)
  const split=Math.ceil(words.length/2)
  const a=words.slice(0,split).join(' '), b=words.slice(split).join(' ')
  const portrait=banner('stack',410,295)
  if(b) {
    const length=Math.max(a.length,b.length)
    widthLine(portrait,a,138,410*a.length/length,151)
    widthLine(portrait,b,281,410*b.length/length,151)
  } else widthLine(portrait,title,210,410)
  const model=api.el('div',{class:'model'},range)
  const caption=api.el('div',{class:'caption'},range)
  const result=api.el('output',{'aria-atomic':true,'aria-live':'polite'},caption)
  const number=api.el('span',{class:'number'},result)
  const label=api.el('span',{},result)
  api.el('p',{},caption,p.copy)
  let last=-1
  function count({islands,height,summit}) {
    if(image)image.style.objectPosition='55% '+(24+8*height/summit)+'%'
    if(last===islands)return
    last=islands
    number.textContent=String(islands)
    label.textContent=islands===1?'island':'islands'
    result.setAttribute('aria-label',islands+' '+label.textContent+' above the cloud line')
  }
  api.on(model,'ridge-change',e=>count(e.detail))
  const part=api.part('ridge-survey',model,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:'"DM Sans", Arial, sans-serif',
    height:p.elevation,summit:p.summit,unit:'m',duration:p.duration
  })
  return {seek:t=>part.seek(t),play:()=>part.play()}
}
