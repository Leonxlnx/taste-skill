export const meta={
  id:'half-light-suns',title:'Which sun looks brighter?',kind:'layout',brand:'Half Light',role:'feature',
  tags:['colour theory','simultaneous contrast','optical illusion','lesson'],parts:['suns-of-one-colour'],
  use:'Ask a class to judge a pair of suns, slide them together, then repeat the experiment with different inks.',
  interaction:'Vote below the water or pull the suns together. After the reveal, separate them or try the next colour combination.',
  ratio:1.6,defaults:{brandName:'Half Light',paper:'#ffe690',ink:'#20236c',accent:'#ff4934',font:'"DM Sans",Arial,sans-serif',
    question:'Which sun looks brighter?',duration:2380}
}
function nameParts(name,threshold=0){
  const letters=Array.from(name)
  const gaps=Array.from(name.matchAll(/\s+/gu),m=>m.index)
  const mid=name.length/2
  if(letters.length<=threshold)return [name]
  const cut=gaps.length?gaps.reduce((a,b)=>Math.abs(a-mid)<=Math.abs(b-mid)?a:b):letters.slice(0,Math.ceil(letters.length/2)).join('').length
  return cut<name.length?[name.slice(0,cut),name.slice(cut)]:[name]
}
export function mount(root,p,api){
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .lesson{position:absolute;inset:0;background:linear-gradient(to right,var(--light) 50%,var(--dark) 50%);color:var(--dark);isolation:isolate}
    .lesson:before{content:'';position:absolute;inset:54% 0 0;background:linear-gradient(to right,var(--dark) 50%,var(--light) 50%)}
    .tide{position:absolute;inset:14% 0 13%}
    .top{position:absolute;inset:4% 2% auto;pointer-events:none;text-align:center}
    .dual{background:linear-gradient(90deg,var(--dark) 50%,var(--light) 50%);background-clip:text;-webkit-background-clip:text;color:transparent}
    .imprint{display:flex;align-items:center;justify-content:center;gap:.45em;font-size:min(1.82cqw,3.2cqh);font-weight:750;line-height:1;letter-spacing:-.045em}
    .imprint span{flex:1;text-align:right}.imprint span:last-child{text-align:left;color:var(--light)}
    .imprint svg{display:block;width:2.6em}
    h2{margin:2.7cqh 0 0;letter-spacing:-.072em;font-size:var(--size);font-weight:700;line-height:.98;text-wrap:balance;overflow-wrap:anywhere}
    .fact{font-size:min(2.07cqw,3.35cqh);font-weight:500;line-height:1.1;letter-spacing:-.035em;margin:2.2cqh auto 0;text-wrap:balance}
    .choices{position:absolute;inset:87% 2% 1.8%;display:grid;grid-template-columns:repeat(3,1fr);align-items:center}
    button{background:none;border:none;cursor:pointer;line-height:1.12;font-size:min(3.1cqw,5.3cqh);font-weight:650;letter-spacing:-.052em;min-height:min(48px,10cqh);padding:.15em 0;touch-action:manipulation}
    button:first-child{color:var(--light)}
    button span{display:inline-block;position:relative}
    button span:after{content:'';position:absolute;left:0;right:0;bottom:-.09em;height:.063em;background:currentColor;transform:scaleX(0);transition:transform .23s}
    button:hover span:after,button:focus-visible span:after{transform:scaleX(1)}
    .mid{color:var(--light)}
    .mid span{background:linear-gradient(to right,var(--light) 50%,var(--dark) 50%);background-clip:text;-webkit-background-clip:text;color:transparent}
    .mid span:after{background:linear-gradient(to right,var(--light) 50%,var(--dark) 50%)}
    .mid:focus-visible{outline:none}.mid:focus-visible span:after{height:.1em}
    .answer .choices{grid-template-columns:1fr 1fr}.answer button{font-size:min(2.55cqw,4.4cqh)}
    .answer .mid{display:none}
    .answer .top{top:3.1%}.answer h2{margin-top:1.55cqh}
    .answer .fact{margin-top:1.35cqh;font-size:min(1.95cqw,2.85cqh)}
    @container(max-aspect-ratio: 1/1){
      .top{top:5%}.imprint{font-size:min(4.5cqw,3.2cqh)}
      h2{margin:4.1cqh 0 0;line-height:.93}
      .fact{width:93%;font-size:min(4.45cqw,2.7cqh);margin-top:2.3cqh}
      .tide{inset:17% 0 16%}
      .choices{inset:84% 1% 3%}
      button{font-size:min(6.6cqw,4.1cqh)}
      .answer button{font-size:min(5.2cqw,4.1cqh)}
      .answer h2{margin-top:2.55cqh}
      .answer .fact{font-size:min(4.35cqw,2.5cqh);margin-top:1.45cqh}
    }
    @container(min-aspect-ratio: 1/1) and (max-aspect-ratio: 6/5){
      .tide{inset:18% 0 14%}
    }
    @media(forced-colors:active){.dual,.mid span{color:CanvasText}.imprint span:last-child,button{color:ButtonText}}
  `)
  const sets=[[p.paper,p.ink,p.accent],['#f7b3dc','#3b1832','#a370ed'],['#cff785','#004847','#48baff'],['#d2daff','#351171','#ec48aa']]
  let palette=0,revealed=false,chosen=-1,join=0,portrait=false
  const scene=api.el('section',{class:'lesson','aria-label':brandName+' colour experiment'},root)
  const top=api.el('div',{class:'top'},scene)
  const mark=api.el('div',{class:'imprint'},top)
  const [left,right='']=brandName===meta.brand?['Half','Light']:nameParts(brandName)
  const first=api.el('span',{},mark,left)
  const logo=api.svg('svg',{viewBox:'0 0 52 22','aria-hidden':true},mark)
  api.svg('path',{fill:'var(--dark)',d:'M11 0a11 11 0 1 0 0 22H26V11H11Z'},logo)
  api.svg('path',{fill:'var(--light)',d:'M41 22a11 11 0 1 0 0-22H26v11h15Z'},logo)
  const last=api.el('span',{},mark,right)
  if(brandName!==meta.brand){
    const size=Math.min(1,11/Math.max(1,Array.from(left).length,Array.from(right).length))
    for(const side of [first,last]){
      side.style.fontSize=size+'em'
      side.style.minWidth='0'
      side.style.overflowWrap='anywhere'
    }
  }
  const caption=api.el('div',{'aria-live':'polite','aria-atomic':'true'},top)
  const headline=api.el('h2',{class:'dual'},caption)
  const fact=api.el('div',{class:'fact dual'},caption)
  const water=api.el('div',{class:'tide'},scene)
  // Place the heading over the uninterrupted sky.
  top.style.zIndex='1'
  const controls=api.el('div',{class:'choices',role:'group','aria-label':'Compare the suns'},scene)
  function options(){
    const [paper,ink,accent]=sets[palette]
    scene.style.setProperty('--light',paper)
    scene.style.setProperty('--dark',ink)
    return {paper,ink,accent,duration:p.duration}
  }
  const twin=api.part('suns-of-one-colour',water,options())
  const choices=['Left','Same','Right'].map((label,i)=>{
    const button=api.el('button',{type:'button',class:i===1?'mid':''},controls)
    const text=api.el('span',{},button,label)
    api.on(button,'click',()=>{
      if(revealed){
        if(i===2){
          palette=(palette+1)%sets.length
          twin.update(options())
          join=0
        }
        setAnswer(false,-1)
        glide(0)
      }else{
        setAnswer(true,i)
        glide(1)
      }
    })
    return {button,label,text}
  })
  function size(){
    const length=Array.from(headline.textContent).length
    const base=portrait?(revealed?9.8:12.75):(revealed?6.6:7.55)
    const fit=Math.min(1,(portrait?26:24)/Math.max(1,length))
    const limit=portrait?(revealed?6.4:7.95):(revealed?7.4:12.6)
    headline.style.setProperty('--size','min('+base*fit+'cqw,'+limit*fit+'cqh)')
  }
  function setAnswer(show,index){
    if(show===revealed&&index===chosen&&headline.textContent)return
    const middleFocused=choices[1].button.matches(':focus')
    revealed=show
    chosen=index
    scene.classList.toggle('answer',show)
    headline.textContent=show?'Both suns use one ink.':String(p.question||meta.defaults.question)
    fact.textContent=show?[
      'The pale sky can change how bright the left sun looks.',
      'You saw a match. Both suns share the same fill.',
      'The dark sky can make the right sun look brighter.'
    ][index]||'A colour can look different when its surroundings change.':''
    choices.forEach(({text,label},i)=>{text.textContent=show?['Separate suns','Same','Next colours'][i]:label})
    controls.setAttribute('aria-label',show?'Repeat the experiment':'Which sun looks brighter?')
    size()
    if(show&&middleFocused)choices[0].button.focus({preventScroll:true})
  }
  function move(q){
    join=q
    twin.seek(.84*Math.acos(1-2*q)/Math.PI)
  }
  function glide(goal){
    const from=join
    api.tween(Math.min(940,p.duration*.42)*Math.abs(goal-from),t=>move(from+(goal-from)*(.5-.5*Math.cos(t*Math.PI))))
  }
  for(const name of ['pointerdown','keydown'])api.on(water,name,()=>api.stop(),true)
  api.on(water,'select',e=>{
    if(!Number.isFinite(e.detail?.join))return
    api.stop()
    join=e.detail.join
    if(join>=.97)setAnswer(true,-1)
    else if(join<=.03)setAnswer(false,-1)
  })
  api.resize((w,h)=>{portrait=w<=h;size()})
  setAnswer(false,-1)
  function seek(t){
    join=.5-.5*Math.cos(Math.min(1,t/.84)*Math.PI)
    twin.seek(t)
    setAnswer(t>=.7,-1)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
