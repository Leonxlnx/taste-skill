export const meta={
  id:'traversa-daylight',title:'Daylight in the parcel room',kind:'layout',brand:'Traversa',role:'feature',ratio:1.55,
  parts:['chapel-oculus'],tags:['architecture','daylight','section','reuse'],
  use:'Study a proposed roof light above a rehearsal room. Compare the path of a sunbeam with its width at floor level.',
  interaction:'Follow a day from eight to four. Pause the sun, drag it along the arc or pull the edges of the roof opening. Both accept the arrow keys.',
  defaults:{brandName:'Traversa',paper:'#242222',ink:'#f6efe0',accent:'#ffca73',font:'Newsreader, Georgia, serif',
    title:'Five bays,\none light',intro:'In the old parcel room, the choir rehearses under one roof light. Drag its edges to widen the beam.',
    images:['@city/9'],imageAlt:'A passage in side light, used as a study of shadow.',hour:10.15,aperture:112,duration:11600}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .study{position:absolute;inset:0;isolation:isolate}
    .section{position:absolute;inset:0}
    .opening{position:absolute;right:5.7%;top:3%;height:37%;width:min(17cqw,26cqh);border-radius:50% 50% 0 0 / 35% 35% 0 0;overflow:hidden;pointer-events:none}
    .opening img{display:block;width:100%;height:100%;object-fit:cover;object-position:50% 58%;filter:saturate(.71)}
    .opening::after{content:'';position:absolute;inset:0;background:var(--accent);opacity:.2;mix-blend-mode:color}
    .story{position:absolute;left:4.65%;top:0;width:22.3%;height:43%;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:1.9cqh;pointer-events:none}
    h2,p{margin:0;font-weight:400;overflow-wrap:anywhere;white-space:pre-line}
    h2{font-size:min(5.5cqw,8.35cqh);letter-spacing:-.064em;line-height:.91;margin:.2em 0 0 -.034em;text-wrap:balance}
    .copy,button{font:450 min(1.34cqw,2.1cqh)/1.34 'DM Sans',Arial,sans-serif;letter-spacing:-.021em}
    .copy{max-width:31ch;text-wrap:pretty;max-height:12.3cqh;overflow:auto;scrollbar-width:thin;pointer-events:auto}
    button{display:inline-flex;align-items:center;gap:.56em;color:var(--accent);cursor:pointer;min-height:min(4.6cqh,42px);border:0;padding:0;background:none;pointer-events:auto}
    button svg{width:2em;height:auto;overflow:visible}
    button:hover span,button:focus-visible span{text-decoration:underline;text-underline-offset:.2em}
    @container(max-aspect-ratio:7/5){
      .section{top:12%}
      .story{height:50%;width:23%}
      .copy,button{font-size:min(1.66cqw,2.15cqh)}
      h2{font-size:5.7cqw}
      .opening{width:21%;height:40%;top:5%}
    }
    @container(max-aspect-ratio:6/5){
      .section{top:21%}
      .story{height:53%;width:22.5%;gap:2.55cqh}
      .copy,button{font-size:1.8cqw}
      .copy{max-height:17cqh}
      .opening{width:20%;height:37%;top:7%}
    }
    @container(max-aspect-ratio:1/1){
      .story{display:contents}
      h2{position:absolute;left:6.1%;top:15.5%;transform:translateY(-50%);width:50%;font-size:min(12.1cqw,8.4cqh)}
      .opening{right:6%;top:3%;width:min(32cqw,21cqh);height:24%}
      .section{top:27.5%;height:52%}
      .copy,button{position:absolute;left:6%;font-size:min(4.05cqw,2.25cqh)}
      .copy{top:81%;width:88%;max-width:46ch;max-height:11.2cqh}
      button{top:93%;min-height:5.5cqh}
    }
    @container(max-aspect-ratio:.48){
      .section{top:26%;height:52%}
      .opening{height:21%;top:4%}
      .copy{top:80%}
      button{top:92%}
    }
  `)
  const wrap=api.el('section',{class:'study','aria-label':brandName+' · Rehearsal room daylight study'},root)
  const host=api.el('div',{class:'section'},wrap)
  const art=api.el('div',{class:'opening'},wrap)
  if(p.images?.[0])api.el('img',{src:p.images[0],alt:p.imageAlt,draggable:false},art)
  const story=api.el('div',{class:'story'},wrap)
  const title=api.el('h2',{},story,p.title)
  const length=String(p.title??'').length
  if(length>22)title.style.fontSize='min('+Math.max(2.15,102/length)+'cqw,'+Math.max(3,146/length)+'cqh)'
  api.el('p',{class:'copy'},story,p.intro)
  const follow=api.el('button',{type:'button'},story)
  const symbol=api.svg('svg',{viewBox:'0 0 38 25',fill:'none','aria-hidden':true},follow)
  api.svg('path',{d:'M1 22A18 18 0 0 1 37 22M0 22H38',stroke:'currentColor','stroke-width':1.2},symbol)
  const sun=api.svg('circle',{r:4.4,fill:'currentColor'},symbol)
  const label=api.el('span',{},follow)
  const section=api.part('chapel-oculus',host,{paper:p.paper,ink:p.ink,accent:p.accent,font:'"DM Sans",Arial,sans-serif',aperture:p.aperture,hour:p.hour,duration:p.duration})
  let position=0,running=false
  function state(){
    label.textContent=running?'Pause the sun':position>0&&position<1?'Continue the day':'Follow the sun'
  }
  function mark(t){
    const phi=(1-t)*Math.PI
    sun.setAttribute('cx',19+18*Math.cos(phi))
    sun.setAttribute('cy',22-18*Math.sin(phi))
  }
  function frame(t){
    position=t
    section.seek(t)
    mark(.5-.5*Math.cos(t*Math.PI))
  }
  function pause(){
    api.stop()
    running=false
    state()
  }
  function start(t){
    running=true
    state()
    api.tween(+p.duration*(1-t),u=>{
      frame(t+(1-t)*u)
      if(u===1){running=false;state()}
    })
  }
  api.on(follow,'click',()=>running?pause():start(position>=1?0:position))
  for(const kind of ['pointerdown','keydown'])api.on(host,kind,()=>{
    position=0
    pause()
    mark(.5)
  },true)
  state()
  mark((Math.min(16,Math.max(8,Number(p.hour)||10.15))-8)/8)
  return {seek(t){running=false;frame(t);state()},play(){start(0)}}
}
