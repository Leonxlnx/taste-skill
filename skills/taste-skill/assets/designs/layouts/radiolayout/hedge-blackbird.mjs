export const meta={
  id:'hedge-blackbird',title:'Blackbird',kind:'layout',brand:'Hedge Press',role:'story',
  tags:['poetry','ornithology','books','music'],parts:['thrush-script','vellum-dogear'],ratio:1.55,
  use:'A little book in which five notes set the five lines of a poem. Each pitch class chooses a different line.',
  interaction:'Pull a note up or down, then open the poem. Tap the blackbird to trace the tune silently.',
  defaults:{
    brandName:'Hedge Press',
    paper:'#fff9d6',ink:'#101e23',accent:'#db3c1f',font:'Newsreader, Georgia, serif',images:['@garden/7'],
    book:'Blackbird',publisher:'Hedge Press',pitches:[1,5,2,7,4],syllables:['tu','ri','lo','wi','li'],
    duration:5350,
    verse:[
      ['On the last day of frost,','Long before the post,','In a crack of blue,','Before the roofs turn gold,','At the edge of rain,','Deep in the pear tree,','Under a sky of milk,'],
      ['a sleeve of leaves trembles','the orchard stirs','a narrow bough bows','a hedge sinks lower','the garden wakes','the bent grass stirs','a wire bends'],
      ['at the rustle of wings.','beneath a black coat.','with the first train.','under a single foot.','under the weight of a note.','at a yellow beak.','at the sound of a name.'],
      ['The kitchen light comes on.','A cloud opens one eye.','The first train leaves.','A kettle answers.','A bus rounds the corner.','A window slides up.','The milk floats in the tea.'],
      ['The tree remembers.','The street hums softly.','Two sparrows take a turn.','The hedge sings it back.','My tea has gone cold.','We whistle it all day.','The branch goes on singing.']
    ]
  }
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const publisher=p.publisher===meta.defaults.publisher?brandName:p.publisher
  api.css(`
    .garden{position:absolute;inset:0;background:#173415;isolation:isolate}
    .leaves,.garden::before{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .leaves{object-fit:cover;filter:saturate(.77) brightness(.78);z-index:-3}
    .garden::before{content:'';background:linear-gradient(171deg,#00110000 45%,#01130f45 75%,#011008b0 99%);z-index:-2}
    .binding{position:absolute;left:49.6%;top:46%;width:min(72cqw,97cqh);height:min(76cqh,65cqw);
      transform:translate(-50%,-50%) rotate(-5deg);background:var(--paper);isolation:isolate;
      box-shadow:0 .25cqmin #dad7bd,0 .38cqmin #787864,0 .54cqmin #e3dec3,0 .67cqmin #c1bba4,0 .76cqmin #615e4c,
      -.1cqmin .87cqmin #eee9ce,-.17cqmin 1.1cqmin var(--ink),0 1.55cqmin 1.7cqmin #070c0385,
      .4cqmin 4.2cqmin 5.1cqmin #0c1809ad}
    .pages,.sheet{position:absolute;inset:0;width:100%;height:100%}
    .sheet{container-type:size;background:var(--paper);overflow:hidden}
    .binding::after,.binding::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:2}
    .binding::after{background:linear-gradient(90deg,#0005 0,#fff2 .48%,#fff0 1.1%,#241c180b 2.4%,#392d2038 3.2%,#fff6 3.6%,transparent 4.7%),
      linear-gradient(119deg,#fff1,transparent 58%,#190e080c 90%);
      box-shadow:inset 1px 0 0 #ffffff35,inset -1px 0 1px #0001}
    .binding::before{opacity:.5;mix-blend-mode:multiply;background:
      repeating-linear-gradient(3deg,#8b795213 0 .45px,transparent .8px 2.72px),
      repeating-linear-gradient(86deg,#736c5110 0 .6px,transparent .9px 3.1px)}
    .thrush{position:absolute;inset:29% 0 0}
    .title{position:absolute;top:3%;left:5.7%;width:91.5%;height:28.2%;fill:var(--ink);pointer-events:none}
    .title text{font:730 180px 'Archivo',Arial,sans-serif;letter-spacing:-.062em}
    .press{position:absolute;bottom:2.95%;right:3.1%;display:flex;align-items:center;gap:.31em;
      font:720 min(3cqw,3.8cqh)/1.07 'Archivo',Arial,sans-serif;letter-spacing:-.047em;max-width:38%;pointer-events:none}
    .press svg{height:1.45em;width:1.18em;flex:none;fill:currentColor}
    .press span{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:.13em .08em .12em}
    .poem{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:7cqh;padding-bottom:3cqh;text-align:center}
    .poem .press{position:static;max-width:80%;font-size:min(3.2cqw,4.35cqh)}
    .verse{position:relative;width:90%;font:470 min(6.6cqw,8.5cqh)/1.16 var(--font);letter-spacing:-.05em}
    .verse p{margin:0;line-height:1.2;padding:.06em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .verse p:nth-child(4){margin-top:.62em}
    .phrase{display:flex;align-items:center;justify-content:center;gap:.72em;color:var(--accent);font:italic 560 min(4.8cqw,5.6cqh)/1 var(--font);max-width:91%}
    .phrase span{flex:none;white-space:nowrap;padding:.12em .08em .05em}
    .phrase::before,.phrase::after{content:'';width:1.75em;height:.034em;background:currentColor}
    .read{position:absolute;bottom:2.7%;left:4%;right:4%;display:flex;align-items:center;justify-content:center;gap:1.22em;color:#fffee9;
      font:500 min(1.58cqw,2.52cqh)/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.028em;text-shadow:0 1px 4px #0e2b10}
    .read button{border:0;background:none;display:flex;align-items:center;gap:.5em;cursor:pointer;letter-spacing:inherit;
      font-weight:690;padding:.56em .06em;text-shadow:inherit}
    .read button:hover span{text-decoration:underline;text-underline-offset:.2em}
    .read svg{width:2.1em;height:1.1em;flex:none;stroke:currentColor;fill:none;stroke-width:1.7}
    @container(max-aspect-ratio: 11/10){
      .binding{top:45%;width:80cqw;height:71cqh;transform:translate(-50%,-50%) rotate(-4deg)}
      .read{font-size:min(2.74cqw,2.24cqh);bottom:4%}
    }
    @container(max-aspect-ratio: 4/5){
      .binding{width:84cqw;height:70cqh;top:44.5%;transform:translate(-50%,-50%) rotate(-3.7deg)}
      .read{bottom:4%;font-size:min(4.32cqw,2.35cqh);flex-direction:column;gap:.05em}
      .read button{font-size:1.12em;min-height:min(44px,7cqh)}
    }
    @container(max-aspect-ratio: 1/1){
      .press{font-size:4.74cqw;right:3.8%;bottom:3.8%;max-width:31%;flex-direction:column;gap:.12em}
      .press svg{height:2.2em;width:2em}
      .poem .press{font-size:5.75cqw}
      .poem .press svg{height:1.7em;width:1.5em}
      .verse{font-size:7.15cqw}
      .verse p{line-height:1.39}
      .phrase{font-size:6.65cqw;gap:.45em}
    }
    @container(max-aspect-ratio: 2/3){
      .title{height:20%;top:4.4%}
      .thrush{top:26%}
    }
  `)
  const garden=api.el('div',{class:'garden'},root)
  if(p.images?.length)api.el('img',{src:p.images[0],class:'leaves',draggable:false,alt:''},garden)
  const book=api.el('div',{class:'binding'},garden)
  const pages=api.el('div',{class:'pages'},book)
  const recto=api.el('div',{class:'sheet front'})
  const verso=api.el('div',{class:'sheet poem'})
  const turn=api.transition('vellum-dogear',pages,recto,verso,{paper:p.paper,ink:p.ink,accent:'#cbc7ae'})
  verso.style.setProperty('--accent',p.accent)
  verso.style.setProperty('--font',p.font)
  const tune=meta.defaults.pitches.map((n,i)=>Number.isInteger(p.pitches?.[i])?Math.min(10,Math.max(-2,p.pitches[i])):n)
  const title=api.svg('svg',{class:'title',viewBox:'0 -144 870 164',preserveAspectRatio:'none',role:'img','aria-label':p.book},recto)
  api.svg('text',{x:427,y:0,textLength:832,lengthAdjust:'spacingAndGlyphs','text-anchor':'middle'},title,p.book)
  const music=api.el('div',{class:'thrush'},recto)
  const bird=api.part('thrush-script',music,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,pitches:tune.slice(),syllables:p.syllables})
  const phrase=api.el('div',{class:'phrase','aria-label':'Notes'},verso)
  const verse=api.el('div',{class:'verse'},verso)
  const lines=tune.map(()=>({note:api.el('span',{},phrase),words:api.el('p',{},verse)}))
  function update(){
    tune.forEach((v,i)=>{
      const tone=(v+2)%7
      lines[i].note.textContent='CDEFGAB'[tone]+(5+Math.floor((v+2)/7))
      const line=String(p.verse?.[i]?.[tone]||meta.defaults.verse[i][tone])
      lines[i].words.textContent=line
      lines[i].words.style.fontSize=Math.min(1,28/Math.max(1,line.length))+'em'
    })
  }
  update()
  for(const sheet of [recto,verso]){
    const press=api.el('div',{class:'press'},sheet)
    const cut=api.svg('svg',{viewBox:'0 0 68 80','aria-hidden':'true'},press)
    api.svg('path',{d:'M31 78V56C13 53 5 38 1 11C24 18 32 30 31 44L11 24L33 52L34 28Q19 11 34 1Q49 12 38 28L37 50L55 26L39 42Q37 24 67 11Q60 52 38 56L39 78ZM8 54Q19 55 29 62L29 72Q11 69 8 54ZM61 54Q57 69 41 72L41 62Q50 56 61 54Z'},cut)
    const imprint=api.el('span',{},press,publisher)
    if(publisher!==meta.brand){
      imprint.style.maxWidth='100%'
      imprint.style.textAlign='center'
      imprint.style.textWrap='balance'
      imprint.style.overflowWrap='anywhere'
      imprint.style.whiteSpace='normal'
      if(String(publisher).length>12)imprint.style.fontSize=sheet===recto?'.77em':'.92em'
    }
  }
  const footer=api.el('div',{class:'read'},garden)
  const instruction=api.el('span',{},footer)
  const read=api.el('button',{type:'button'},footer)
  const name=api.el('span',{},read)
  const arrow=api.svg('svg',{viewBox:'0 0 48 24','aria-hidden':'true'},read)
  api.svg('path',{d:'M1 12H46M34 1L46 12L34 23'},arrow)
  let progress=0,open=null,goal=0
  function page(t){
    progress=t
    turn.seek(t)
    const inside=t>=.5
    if(open===inside)return
    open=inside
    recto.inert=inside
    verso.inert=!inside
    name.textContent=inside?'Change the tune':'Read your poem'
    instruction.textContent=inside?'One line for each note.':'Move a note to change a line.'
    read.setAttribute('aria-expanded',inside)
    read.setAttribute('aria-description',inside?lines.map(({words})=>words.textContent).join(' '):'Move a note to change a line.')
    arrow.style.transform=inside?'rotate(180deg)':''
  }
  function change(){
    const a=progress,b=goal=1-goal
    api.tween(1060,t=>page(a+(b-a)*t))
  }
  function pause(){
    api.stop()
    page(0)
    goal=0
  }
  api.on(music,'select',e=>{
    const {index,pitch}=e.detail||{}
    if(!Number.isInteger(index)||!Number.isInteger(pitch))return
    tune[index]=pitch
    update()
  })
  api.on(music,'pointerdown',pause,{capture:true})
  api.on(music,'keydown',pause,{capture:true})
  api.on(read,'click',change)
  function seek(t){
    bird.seek(Math.min(1,t/.49))
    page(Math.min(1,Math.max(0,(t-.52)/.36)))
    goal=Number(open)
  }
  page(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
