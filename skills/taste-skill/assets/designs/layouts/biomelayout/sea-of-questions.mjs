export const meta={
  id:'sea-of-questions', title:'A sea of questions', kind:'layout', brand:'Soundings',
  role:'gallery', parts:['questions-for-tides'], ratio:1.55,
  tags:['coast','close looking','ocean','photography'],
  use:'Lead a close-looking exercise with a question for each of ten coastal photographs.',
  interaction:'Choose a picture on the disc or tap its question to advance. Open the large photograph to see it uncropped. Tap again or press Escape to return.',
  defaults:{
    paper:'#f5f4ed', ink:'#112a3a', accent:'#486c83', font:'Newsreader, Georgia, serif', duration:1150,
    images:['@coast/7','@coast/1','@coast/4','@coast/2','@coast/9','@coast/3','@coast/8','@coast/0','@coast/5','@coast/6'],
    questions:[
      'How many gulls\ndid you mistake\nfor spray?',
      'Where does the rock\nmeet the water?',
      'Which way is the\nboard pointing?',
      'How high above\nthe water are we?',
      'Which rock would\nyou step on first?',
      'How far can you\nfollow the headland?',
      'What colour is\nthe moving water?',
      'Which part of the\nwave will fall first?',
      'Where did you lose\nsight of the shore?',
      'What caught the\nlast of the light?'
    ],
    captions:['Over the surf','Valahnúkamöl','Beyond the break','Balboa Island','Agate Beach','Port Orford','Heceta Beach','Newport Beach','Sea fog','Last light'],
    credits:['Frank McKenna','Joe deSousa','Ishan @seefromthesky','Christian Van Bebber','Z3lvs','Tim Mossholder','Nathan Anderson','Jeremy Bishop','Eliana Berger','Jakub Gorajek']
  }
}

export function mount(root,p,api) {
  api.css(`
    .water,.pool,.frames,.frames img,.shade{position:absolute;inset:0;width:100%;height:100%;display:block}
    .water{isolation:isolate;overflow:hidden;background:var(--ink)}
    .pool{padding:0;cursor:zoom-in;border:none;background:none;overflow:hidden;color:var(--paper)}
    .pool:focus-visible{outline:2px solid currentColor;outline-offset:-6px}
    .pool[aria-pressed=true]{cursor:zoom-out}
    .frames img{object-fit:contain;pointer-events:none;user-select:none;opacity:0}
    .frames img.selected{opacity:1}
    .frames.soft img{transition:opacity 370ms cubic-bezier(.27,.58,.29,.97)}
    .shade{inset:auto 0 0;height:26%;background:linear-gradient(transparent,rgba(0,15,28,.58))}
    .tide-table{position:absolute;width:min(55.2cqw,82.5cqh);height:min(55.2cqw,82.5cqh);top:50%;left:5.25%;
      border-radius:50%;overflow:hidden;clip-path:circle(50%);background:var(--paper);translate:0 -50%}
    .sign{position:absolute;bottom:4.7%;right:4.3%;display:flex;align-items:center;justify-content:flex-end;
      gap:.57em;max-width:37%;font:400 min(2.55cqw,4.2cqh)/1.09 var(--font);letter-spacing:-.037em;
      text-align:right;overflow-wrap:anywhere;text-wrap:pretty}
    .sign svg{width:.74em;height:.74em;display:block;flex:none;margin-top:-.14em}
    .credits{position:absolute;bottom:4.55%;left:4.3%;font:400 min(1.47cqw,2.4cqh)/1.3 "DM Sans",Arial,sans-serif;
      letter-spacing:-.025em;max-width:45%;overflow-wrap:anywhere;text-align:left}
    .pool:focus-visible .subject{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}
    @container (max-aspect-ratio: 1/1){
      .tide-table{top:auto;bottom:11%;left:50%;translate:-50% 0;width:min(92cqw,61.2cqh);height:min(92cqw,61.2cqh)}
      .sign{font-size:min(6.7cqw,3.8cqh);bottom:4%;right:5%;max-width:89%}
      .credits{bottom:4%;left:5%;font-size:min(3.9cqw,2.2cqh);max-width:42%}
      .pool[aria-pressed=true] .sign{max-width:45%;font-size:min(5.1cqw,3cqh)}
    }
  `)
  const stage=api.el('section',{class:'water','aria-label':'Coastal photographs'},root)
  const button=api.el('button',{class:'pool',type:'button','aria-pressed':false},stage)
  const frames=api.el('span',{class:'frames','aria-hidden':true},button)
  const shade=api.el('span',{class:'shade','aria-hidden':true},button)
  const sign=api.el('span',{class:'sign'},button)
  const subject=api.el('span',{class:'subject'},sign)
  const icon=api.svg('svg',{viewBox:'0 0 24 24','aria-hidden':true},sign)
  const path=api.svg('path',{stroke:'currentColor','stroke-width':1.65,fill:'none'},icon)
  const author=api.el('span',{class:'credits'},button)
  const disc=api.el('div',{class:'tide-table'},stage)
  let w=1,h=1,selected=-1,exposed=false,progress=0
  const sources=p.images?.length?p.images:[null]
  const prints=sources.map((src,i)=>{
    const img=api.el('img',{src,alt:'',draggable:false},frames)
    api.on(img,'load',()=>position(img,i))
    return img
  })
  const value=(key,index)=>String(p[key]?.[index]??'')
  // Fit the photograph to the same centre in both states. The exposed print
  // has an even breathing space with a little more paper at the foot.
  function position(img,i){
    const ratio=img.naturalWidth/Math.max(1,img.naturalHeight)||1.5
    const zoom=Math.max((w/h)/ratio,ratio/(w/h))
    const focus=i===0?.655:i===2?.625:.5
    const x=(.5-focus)*Math.max(0,h*ratio-w)*(1-progress)
    const scale=zoom+(.835-zoom)*progress
    img.style.transform='translate('+x+'px,'+(-.042*h*progress)+'px) scale('+scale+')'
  }
  function details(){
    const i=selected%prints.length
    const title=value('captions',i)||'Photograph'
    const credit=value('credits',i)
    subject.textContent=title
    author.textContent=exposed?credit:''
    button.setAttribute('aria-pressed',String(exposed))
    button.setAttribute('aria-label',exposed?'Return to the questions. '+[title,credit].filter(Boolean).join(', '):'See the full photograph, '+title)
    path.setAttribute('d',exposed?'M1 8H8V1 M16 23V16H23 M8 8L1 1 M16 16L23 23':'M1 9V1H9 M15 23H23V15 M1 1L9 9 M23 23L15 15')
  }
  function select(index){
    if(index===selected)return
    selected=index
    position(prints[index%prints.length],index%prints.length)
    prints.forEach((img,i)=>img.classList.toggle('selected',i===selected%prints.length))
    details()
  }
  function spread(q){
    progress=q
    if(selected>=0)position(prints[selected%prints.length],selected%prints.length)
    const travel=w>h?'translateX('+(-126*q)+'%)':'translateY('+(150*q)+'%)'
    disc.style.transform=travel+' rotate('+(-24*q)+'deg)'
    disc.style.opacity=String(1-q*q)
    author.style.opacity=String(q)
    shade.style.opacity=String(1-q)
  }
  function display(full){
    exposed=full
    disc.inert=full
    details()
    const from=progress
    api.tween(p.duration*.68,x=>{
      const t=x*x*(3-2*x)
      spread(from+((full?1:0)-from)*t)
    })
  }
  function reset(){
    exposed=false
    disc.inert=false
    details()
    spread(0)
  }
  const soft=()=>frames.classList.toggle('soft',!api.reduced)
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    prints.forEach(position)
    spread(progress)
  })
  api.on(disc,'questions-change',e=>select(e.detail.index))
  api.on(disc,'pointerdown',soft,true)
  api.on(disc,'keydown',soft,true)
  api.on(button,'click',()=>display(!exposed))
  api.on(stage,'keydown',e=>{
    if(e.key==='Escape'&&exposed){e.preventDefault();display(false)}
  })
  const parts=api.part('questions-for-tides',disc,{
    paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,duration:p.duration,images:p.images,questions:p.questions
  })
  select(0)
  spread(0)
  return {
    seek(t){frames.classList.remove('soft');reset();parts.seek(t)},
    play(){reset();soft();parts.play()}
  }
}
