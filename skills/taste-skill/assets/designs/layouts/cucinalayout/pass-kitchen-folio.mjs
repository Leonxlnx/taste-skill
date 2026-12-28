export const meta={
  id:'pass-kitchen-folio',kind:'layout',title:'Before the first bite',brand:'Pass',role:'story',ratio:1.55,
  parts:['mise-en-pieces','register-shift'],tags:['kitchen','photography','print','editorial','collage'],
  use:'Open three photographs of kitchen work to read individual captions and photographer credits.',
  interaction:'Pull a torn edge to recompose the photographs or tap a frame to enlarge it. Tap again to see the spread. Pull the red ink on the masthead to shift the print.',
  defaults:{brandName:'Pass',paper:'#fafcff',ink:'#073275',accent:'#f0472a',font:'Archivo, Arial, sans-serif',duration:3960,
    masthead:'PASS',images:['@kitchen/1','@kitchen/6','@kitchen/4'],
    headlines:['At the rollers','A pinch of green','Linguine al pesto','Before the first bite'],
    captions:['In Mérida, Mexico, fresh ribbons leave the rollers and fall between flour-dusted fingers.',
      'A gloved hand tucks a few greens into place on the top plate of a stack.',
      'In Beynost, France, chopped nuts and thin shavings of cheese top a tangle of pesto linguine.',
      'Follow the hands from the pasta rollers to the plate. Open a photograph to read its caption.'],
    credits:['Jorge Zapata','Kristin Hardwick','Benoît Prieur']}
}
export function mount(root,p,api){
  const brand=String(p.brandName??'').trim()||meta.brand
  const {el,svg}=api
  api.css(`
    .folio{position:absolute;inset:0;display:grid;grid-template-columns:37% 1fr 17%;grid-template-rows:minmax(0,1fr) 29%;grid-template-areas:'print print print' 'name copy fork'}
    .print{grid-area:print;min-height:0;min-width:0}
    .name{grid-area:name;min-width:0;min-height:0}
    .copy{grid-area:copy;align-self:center;max-height:100%;overflow:auto;scrollbar-width:thin;padding:1.5cqh 0}
    h2{margin:0 0 .22em;letter-spacing:-.054em;font:500 min(4.05cqw,6.85cqh)/1.02 'Newsreader',Georgia,serif;text-wrap:balance;overflow-wrap:anywhere}
    p{margin:0;font:500 min(1.46cqw,2.4cqh)/1.29 var(--font);letter-spacing:-.022em;max-width:48ch;overflow-wrap:anywhere;text-wrap:pretty}
    cite{display:block;font:650 min(1.19cqw,2cqh)/1.27 var(--font);letter-spacing:-.02em;margin-top:.6em}
    cite:empty{display:none}
    .fork{grid-area:fork;display:block;width:100%;height:100%;padding:1cqh 2.4cqw 1cqh .9cqw;pointer-events:none}
    @container (aspect-ratio < 11/10){
      .folio{grid-template-columns:70% 30%;grid-template-rows:19% minmax(0,1fr) 23%;grid-template-areas:'name fork' 'print print' 'copy copy'}
      .copy{padding:1cqh 6cqw}
      h2{font-size:min(8.7cqw,5.25cqh);margin-bottom:.24em}
      p{font-size:min(4cqw,2.35cqh);line-height:1.26}
      cite{font-size:min(3.55cqw,2.03cqh)}
      .fork{padding:1.5cqh 5cqw 1.5cqh 0}
    }
    @container (aspect-ratio > 2/1){
      .folio{grid-template-rows:68% 32%;grid-template-columns:34% 1fr 19%}
      p{max-width:58ch}
    }
  `)
  // Empty slots are intentional when a photograph has no caption or credit.
  const field=(k,i)=>String(p[k]?.[i]??'')
  const folio=el('article',{class:'folio','aria-label':brand+' kitchen photographs'},root)
  const print=el('div',{class:'print'},folio),title=el('div',{class:'name'},folio)
  const caption=el('div',{class:'copy','aria-live':'polite','aria-atomic':'true'},folio)
  const headline=el('h2',{},caption),description=el('p',{},caption),credit=el('cite',{},caption)
  // Two impressions of a fork with a coil wound through the tines.
  const mark=svg('svg',{class:'fork',viewBox:'0 0 170 220','aria-hidden':'true'},folio)
  const shapes=[
    'M66 15Q65 67 70 76Q72 80 75 77L78 15H82L83 75Q86 82 89 75L92 15H96L97 76Q100 83 103 76L106 15H110L113 74Q112 90 99 97L95 99C92 121 107 190 101 201Q95 213 82 205Q77 201 78 187L83 101Q57 94 61 66L62 15Z',
    'M68 40C19 27 9 54 43 62C63 67 124 55 130 72C135 87 108 88 93 86M103 32C136 26 151 38 132 48C113 58 22 54 24 76C26 96 53 73 43 109Q37 130 51 129'
  ]
  function strike(color){
    const g=svg('g',{stroke:color,'stroke-linecap':'round','stroke-linejoin':'round',style:'mix-blend-mode:multiply'},mark)
    svg('path',{d:shapes[0],fill:color,'stroke-width':1},g)
    svg('path',{d:shapes[1],fill:'none','stroke-width':5.4},g)
    return g
  }
  const blue=strike('var(--ink)'),red=strike('var(--accent)')
  blue.setAttribute('transform','rotate(24 85 110)')
  const spread=api.part('mise-en-pieces',print,{images:p.images,paper:p.paper,ink:'#131520',accent:p.accent,captions:[0,1,2].map(i=>field('headlines',i)),duration:p.duration*.65})
  const masthead=p.masthead===meta.defaults.masthead?brand.toUpperCase():p.masthead
  const press=api.part('register-shift',title,{text:masthead,paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration*.5})
  let current=-2,drag
  function report(i){
    if(current===i)return
    current=i
    const n=i<0?3:i
    headline.textContent=field('headlines',n);description.textContent=field('captions',n)
    const byline=i<0?'':field('credits',i).trim()
    credit.textContent=byline?'Photograph by '+byline:''
    caption.scrollTop=0
  }
  api.on(print,'select',e=>report(e.detail.index))
  api.on(print,'pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY}},true)
  api.on(print,'pointermove',e=>{
    if(drag?.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)report(-1)
  },true)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])api.on(print,type,()=>{drag=null},true)
  for(const type of ['pointerdown','keydown'])api.on(folio,type,()=>api.stop(),true)
  function seek(t){
    const ink=Math.min(1,t*1.52)
    press.seek(ink)
    red.setAttribute('transform','translate('+(4+Math.sin(ink*Math.PI*2)*6)+' -3) rotate('+(25-11*Math.sin(ink*Math.PI))+' 85 110)')
    spread.seek(t)
    report(t<.23?-1:t<.72?0:2)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
