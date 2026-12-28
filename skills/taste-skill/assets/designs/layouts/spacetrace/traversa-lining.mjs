export const meta={
  id:'traversa-lining',title:'A second wall',kind:'layout',brand:'Traversa',role:'story',ratio:1.55,
  parts:['notes-from-the-swell'],tags:['architecture','material','acoustics','reading'],
  use:'Read the proposal for the back wall of a concert hall. Follow the three materials from the original brickwork to a movable curtain.',
  interaction:'Choose any material to open its construction note. Move between samples with the arrow keys. Press Escape or touch the image to close a note.',
  defaults:{brandName:'Traversa',paper:'#f4f3ee',ink:'#22231e',accent:'#932f1b',font:'"Instrument Serif",Georgia,serif',
    title:'A second wall',images:['@material/2','@material/9','@material/4'],
    materials:['Clay','Timber','Wool'],
    details:['Keep the fired brick exposed at the side doors.','Hang narrow ash slats clear of the masonry.','Run a heavy curtain behind the slats.'],
    paragraphs:[
      'A trolley leaves a long, pale scrape at the height of its handle. In the Goods Hall, that line runs almost the length of the building. We want to keep it.',
      'Behind the stalls, ash slats stand a hand’s breadth from the brick. A wool curtain rides the old loading rail. Draw it for a spoken piece. Gather it at the sides for a choir.'
    ],duration:2800}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .spread{position:absolute;inset:0;display:grid;align-items:center;grid-template-columns:58% 1fr;gap:6.25cqw;padding-right:5.5cqw}
    .samples{width:100%;height:min(83cqh,53cqw)}
    article{max-height:87%;min-height:0;overflow:auto;scrollbar-width:thin;padding:.55em .25em .6em 0;overscroll-behavior:contain}
    h2,p{margin:0;overflow-wrap:anywhere}
    h2{font:400 min(6.7cqw,10.7cqh)/.98 var(--font);letter-spacing:-.046em;text-wrap:balance;margin:0 0 .53em -.01em}
    .essay{font:400 min(1.82cqw,3.05cqh)/1.4 Newsreader,Georgia,serif;letter-spacing:-.018em;text-wrap:pretty}
    .essay p+p{text-indent:1.75em}
    .credit{font:550 min(1.25cqw,2.14cqh)/1.3 "DM Sans",Arial,sans-serif;letter-spacing:-.018em;color:var(--accent);margin-top:2.6em}
    @container(max-aspect-ratio:1.23){
      .spread{grid-template-columns:55% 1fr;gap:4.7cqw;padding-right:4.7cqw}
      .samples{height:51cqw}
      .essay{font-size:2.18cqw}
      .credit{font-size:1.54cqw}
    }
    @container(max-aspect-ratio:1/1){
      .spread{display:flex;flex-direction:column;justify-content:center;gap:3.8cqh;padding:0}
      .samples{height:min(42cqh,89cqw);flex:none}
      article{width:89%;max-height:47cqh;display:grid;grid-template-columns:32% auto;gap:0 6%;padding:.4em 0}
      h2{font-size:min(9cqw,8cqh);margin:0}
      .essay{font-size:min(3.1cqw,2.5cqh);grid-area:1/2/3/3}
      .credit{grid-area:2/1;margin:1.25em 0 0;font-size:min(2.4cqw,2cqh)}
    }
    @container(max-aspect-ratio:.63){
      .spread{justify-content:flex-start;gap:1.9cqh}
      .samples{height:56%;flex:none}
      article{display:block;width:87%;max-height:39.7%;padding:.45em 0 .7em}
      h2{font-size:min(11.9cqw,6.45cqh);margin-bottom:.46em}
      .essay{font-size:min(4.24cqw,2.13cqh);line-height:1.3}
      .credit{margin-top:1.1em;font-size:min(3.68cqw,1.97cqh)}
    }
  `)
  const page=api.el('section',{class:'spread'},root)
  const host=api.el('div',{class:'samples'},page)
  const essay=api.el('article',{'aria-label':p.title},page)
  api.el('h2',{},essay,p.title)
  const copy=api.el('div',{class:'essay'},essay)
  const paragraphs=Array.isArray(p.paragraphs)?p.paragraphs:[p.paragraphs]
  for(const sentence of paragraphs)api.el('p',{},copy,sentence)
  api.el('p',{class:'credit'},essay,'Material notes by '+brandName)
  const triple=key=>[0,1,2].map(i=>String(p[key]?.[i]||meta.defaults[key][i]))
  const field=api.part('notes-from-the-swell',host,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,
    label:brandName+' · Materials for the back wall',images:Array.isArray(p.images)?p.images:[],
    lines:triple('materials'),notes:triple('details'),marks:['*','†','‡']
  })
  return {seek:t=>field.seek(t),play:()=>field.play()}
}
