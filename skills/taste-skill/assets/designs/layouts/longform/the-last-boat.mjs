export const meta={
  id:'the-last-boat',title:'The last boat',kind:'layout',brand:'Longhand',role:'ending',
  parts:['edo-after-hours','vellum-dogear'],ratio:1.55,tags:['visual essay','woodblock','Hiroshige','night','reading'],
  use:'Finish an essay on crossings in a borrowed room. Three printed views appear through the screens. Turn back the collage to see each artwork in full.',
  interaction:'Slide the screens with a finger or the arrow keys, or choose a view. Press See the whole print to peel back the room. Escape returns to the room.',
  defaults:{
    paper:'#112826',ink:'#f6f1dc',accent:'#f3b998',font:'Newsreader, Georgia, serif',brandName:'Longhand',
    images:['@woodcut/3','@woodcut/5','@woodcut/9'],title:'The last boat',
    place:'Edo',artist:'Utagawa Hiroshige',views:['Sea','Snow','Boats'],
    scenes:['The Moon-Viewing Promontory, 1857','Meguro Drum Bridge and Sunset Hill, 1857','Fireworks at Ryōgoku, 1858'],
    actions:['See the whole print','Back to the room'],credit:'Cleveland Museum of Art',
    passages:[
      [
        'From the floor of this room I can see a boat with a small white sail. A little to the right a larger sail seems to be catching the same breeze.',
        'Follow it down. There is a stem, thin as a pen stroke, and at the bottom a flat oval resting on the mat. The second sail is a lamp.',
        'I want to stay here a little longer. So I have borrowed two more prints by Hiroshige and fitted them into the opening. The lamp stays where it is.'
      ],
      [
        'I slide the snow into the room. The bend in the river comes almost to the railing. What a small step it would take to get out into that field.',
        'With the sea gone, the lamp seems taller. Its shade tips out at the top like the mouth of a glass. I can make out the narrow side panels and the dark line around the rim.',
        'The whole print gives the river back its bridge. I had forgotten how far down the page I had to go to find it.'
      ],
      [
        'For the last view I bring the bridge at Ryōgoku right up to the room. There are so many people on it that at first I take their heads for the tops of the posts.',
        'Open the whole print. Go past the sparks and the long wavering trail, past the bridge itself. Below all the covered boats is a little open one, barely clear of the deep blue at the foot of the sheet.',
        'I meant to follow two people across a bridge. I am still here, waiting for a boat to go by.'
      ]
    ],duration:4850
  }
}

function imprint(api,host,name){
  const mark=api.el('div',{class:'logotype'},host)
  const type=api.el('span',{},mark,name)
  const pen=api.svg('svg',{viewBox:'0 0 170 15',fill:'none','aria-hidden':'true'},mark)
  api.svg('path',{d:'M3 9C31 7 125 -2 163 4C174 6 129 9 98 11C77 12 69 14 92 13L145 12',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round'},pen)
  function fit(){
    type.style.fontSize=''
    if(!mark.clientWidth||type.offsetWidth<=mark.clientWidth)return
    const base=parseFloat(host.ownerDocument.defaultView.getComputedStyle(type).fontSize)
    type.style.fontSize=(base*mark.clientWidth/type.offsetWidth)+'px'
  }
  api.resize(fit)
  host.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
}

export function mount(root,p,api){
  const {el,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .evening{position:absolute;inset:0;display:grid;grid-template-columns:min(49cqw,93cqh) minmax(0,1fr);gap:min(6cqw,10cqh);width:min(87cqw,168cqh);height:89%;margin:auto;--red:var(--accent);--room:var(--paper);--print:var(--ink);--type:var(--font)}
    .duplex,.view,.room,.sheet{position:relative;width:100%;height:100%;min-height:0;min-width:0}
    .sheet{background:var(--room);color:var(--print);font-family:var(--type)}
    figure{height:100%;margin:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:2.5cqh;justify-items:center}
    figure img{width:100%;height:100%;min-height:0;object-fit:contain}
    figcaption{font:450 clamp(13px,min(1.05cqw,1.96cqh),18px)/1.44 'DM Sans',Arial,sans-serif;letter-spacing:-.012em;max-width:51ch;text-align:center;text-wrap:balance;overflow-wrap:anywhere}
    .response{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;align-items:safe center;padding-block:2.7cqh}
    article{max-height:100%;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--accent) transparent;overflow-wrap:anywhere;padding:.6em 1.4cqw 1.1em 0;letter-spacing:-.016em;font-size:clamp(18px,min(1.84cqw,2.88cqh),35px);line-height:1.36;font-weight:410}
    article:focus-visible{outline-offset:-3px}
    h2{color:var(--accent);font-size:min(4.95cqw,7.7cqh);font-weight:385;line-height:1;letter-spacing:-.056em;text-wrap:balance;text-align:center;margin:0 auto .67em}
    p{margin:0 auto;max-width:29em;text-wrap:pretty}
    p+p{text-indent:1.5em}
    .logotype{position:relative;text-align:center;align-self:center;justify-self:center;line-height:1;width:min(42cqw,65cqh);font-family:Newsreader,Georgia,serif;font-style:italic;font-weight:720;letter-spacing:-.061em}
    .logotype span{display:inline-block;width:max-content;white-space:nowrap;letter-spacing:-.061em}
    .logotype svg{position:absolute;bottom:.03em;left:50%;transform:translate(-50%,41%);width:3.88em;height:auto;color:var(--red)}
    .logotype{width:100%;font-size:min(2.94cqw,4.55cqh);margin:4.7cqh auto .4em}
    button{display:flex;align-items:center;justify-content:center;gap:.88em;justify-self:center;cursor:pointer;min-height:44px;max-width:100%;color:var(--accent);font:500 clamp(15px,min(1.32cqw,2.28cqh),26px)/1.22 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;border:0;background:transparent;padding:.65em 1em;text-align:center;overflow-wrap:anywhere}
    button:hover span{text-decoration:underline;text-underline-offset:.2em}
    button svg{flex:none;width:1.45em}
    button[aria-expanded=true] svg{transform:rotate(180deg)}
    @container(max-aspect-ratio: 6/5){
      .evening{grid-template-columns:100%;grid-template-rows:calc(min(49cqh,100cqw) + var(--extension,0cqh)) minmax(0,1fr);height:100%;width:100%;gap:1cqh}
      .duplex{max-width:53cqh;margin:auto}
      .response{padding:0 7cqw .85cqh;justify-items:center}
      article{font-size:clamp(18px,min(5.1cqw,2.8cqh),29px);padding:.5em 0 1em}
      h2{font-size:min(10.3cqw,5.9cqh);margin-bottom:.53em}
      .logotype{font-size:min(7.5cqw,4.3cqh);margin-top:3.3cqh}
      figure{padding-top:2cqh;gap:1.4cqh}
      figcaption{max-width:89%;font-size:clamp(12px,min(3.37cqw,1.82cqh),17px)}
      button{font-size:clamp(15px,min(4cqw,2.1cqh),21px)}
    }
    @container(max-height:500px) and (aspect-ratio>6/5){
      .evening{width:min(93cqw,190cqh);height:94%;gap:4cqw}
      .response{padding-block:0}
      article{font-size:17px}
    }
  `)
  const ending=el('div',{class:'evening'},root)
  const stack=el('div',{class:'duplex'},ending)
  const view=el('div',{class:'view'})
  const host=el('div',{class:'room'},view)
  const plate=el('div',{class:'sheet'})
  const figure=el('figure',{},plate)
  const image=el('img',{draggable:false},figure)
  const credit=el('figcaption',{},figure)
  const lift=api.transition('vellum-dogear',stack,view,plate,{paper:p.ink,ink:p.paper,accent:p.accent,duration:p.duration*.24})
  const scene=api.part('edo-after-hours',host,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,
    title:p.place,artist:p.artist,views:p.views,scenes:p.scenes,duration:p.duration*.7
  })
  const response=el('div',{class:'response'},ending)
  const page=el('article',{tabindex:0,'aria-label':p.title},response)
  el('h2',{},page,p.title)
  const passage=el('div',{'aria-live':'polite','aria-atomic':'true'},page)
  imprint(api,page,brandName)
  const button=el('button',{type:'button'},response)
  const label=el('span',{},button)
  const arrow=svg('svg',{viewBox:'0 0 26 26',fill:'none','aria-hidden':'true'},button)
  svg('path',{d:'M3 22Q14 12 23 3M8 3Q19 3 23 3Q22 9 23 18',stroke:'currentColor','stroke-width':1.85,'stroke-linecap':'round'},arrow)
  let index=-1,fold=0,expanded=-1,target=0
  function read(i){
    if(i===index)return
    index=i
    passage.replaceChildren()
    for(const text of p.passages?.[i]||meta.defaults.passages[i])el('p',{},passage,text)
    page.scrollTop=0
    const name=p.scenes?.[i]||meta.defaults.scenes[i]
    image.alt=name
    if(p.images?.length)image.src=p.images[i%p.images.length]
    credit.textContent=[p.artist,name,p.credit].filter(Boolean).join('. ')+'.'
  }
  function show(t){
    if(t!==fold)ending.style.setProperty('--extension',(17*t*t*(3-2*t))+'cqh')
    fold=t
    lift.seek(t)
    const n=Number(t>=.5)
    if(expanded===n)return
    expanded=n
    label.textContent=p.actions?.[n]||meta.defaults.actions[n]
    button.setAttribute('aria-expanded',String(!!n))
  }
  // With the paper turned over the reader can inspect the complete source of each borrowed view.
  function turn(to){
    target=to
    const start=fold
    api.tween(Math.abs(to-start)*p.duration*.24,t=>show(start+(to-start)*t))
  }
  api.on(button,'click',()=>turn(1-target))
  api.on(ending,'keydown',e=>{
    if(e.key==='Escape'&&(fold>0||target===1)){e.preventDefault();button.focus({preventScroll:true});turn(0)}
  })
  api.on(host,'select',e=>{if(Number.isInteger(e.detail?.index))read(e.detail.index)})
  for(const event of ['pointerdown','keydown','click'])api.on(host,event,()=>{
    api.stop()
    target=0
    if(fold>0)show(0)
  },true)
  function seek(t){
    const stage=Math.min(1,t/.7)
    scene.seek(stage)
    const step=stage<.51?0:1
    const u=Math.min(1,Math.max(0,(stage-step*.51)/.4))
    read(Math.round(step+u*u*(3-2*u)))
    const progress=Math.max(0,Math.min(1,(t-.76)/.24))
    target=Number(progress>=.5)
    show(progress)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)},destroy(){api.stop()}}
}
