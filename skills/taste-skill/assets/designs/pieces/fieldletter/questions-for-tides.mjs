export const meta={
  id:'questions-for-tides',title:'Questions for the tide',kind:'component',
  tags:['photography','orbit','poetry','archive'],
  use:'Pair each photograph in a ten-part story with an open question.',
  interaction:'Choose any print to turn it to the top. Tap the question or use the arrow keys to advance.',
  ratio:1.2,
  defaults:{
    paper:'#F6F4ED',ink:'#15201D',accent:'#3B7464',font:'"Newsreader", Georgia, serif',
    images:['@coast/0','@garden/3','@people/0','@coast/4','@people/1','@city/7','@coast/3','@garden/5','@people/2','@coast/8'],
    questions:['How far inland\ndoes the tide go?','Can the garden\ntaste the sea?','Who taught you\nto read the water?','Where does a wave\ngo when it breaks?','Who still waits\nby the window?','What was here\nbefore the harbour?','Is there a shore\non the other side?','How does the salt\nfind the roots?','What did we leave\nin the shallows?','Which way now,\nold tide?'],
    duration:1080
  }
}

export function mount(root,p,api){
  api.css(`
    .tides {position:absolute;inset:0;background:var(--paper);color:var(--ink);overflow:hidden}
    .tides button {appearance:none;display:block;margin:0;padding:0;position:absolute;
      border:0;background:none;color:inherit;cursor:pointer;touch-action:manipulation}
    .tides button:focus-visible {outline:max(1px,.32cqmin) solid var(--accent);outline-offset:.65cqmin}
    .tides .print {transform:translate(-50%,-50%);background:var(--accent)}
    .print::before {content:"";position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
      width:max(24px,100%);height:max(24px,100%)}
    .print img {display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .print:is(:hover,:focus-visible) {z-index:4!important}
    .print:is(:hover,:focus-visible) img {transform:scale(1.13)}
    @media(prefers-reduced-motion:no-preference){.print img{transition:transform 300ms cubic-bezier(.15,.7,.2,1)}}
    .tides .question {top:50%;left:50%;width:57%;transform:translate(-50%,-50%);
      font:400 min(5.1cqw,6.6cqh)/1.065 var(--font);letter-spacing:-.043em;
      text-align:center;white-space:pre-line;text-wrap:balance;overflow-wrap:anywhere}
    .question span {display:block}
    .question svg {display:block;width:1em;height:.44em;margin:0 auto .67em;color:var(--accent)}
    .tides i {position:absolute;display:block;transform:translate(-50%,-50%);pointer-events:none}
  `)
  const stage=api.el('div',{class:'tides',role:'group','aria-label':'Photographs and questions'},root)
  const questions=meta.defaults.questions.map((q,i)=>String(p.questions?.[i%(p.questions.length||1)]??q))
  const center=api.el('button',{class:'question',type:'button',title:'Next photograph'},stage)
  const ornament=api.svg('svg',{viewBox:'0 0 64 28','aria-hidden':true},center)
  const tide=api.svg('path',{fill:'none',stroke:'currentColor','stroke-width':2.8,'stroke-linecap':'round'},ornament)
  const text=api.el('span',{'aria-live':'polite','aria-atomic':true},center)
  // The angular gaps collect the archive into pairs rather than even spokes.
  const angles=[-9,11,45,58,108,124,170,188,234,303]
  const formats=[[12,9],[8,6.5],[5,7],[10,7.8],[10,8],[6,5],[8,8.5],[7.5,6],[9,7],[10,8]]
  const distances=[1,.98,1.04,1.01,1.02,1.01,1.01,.92,1,1]
  const prints=questions.map((q,i)=>{
    const b=api.el('button',{class:'print',type:'button','aria-label':q.replace(/\s+/g,' ')},stage)
    api.el('img',{src:p.images?.[i%p.images.length]||null,alt:'',draggable:false},b)
    api.on(b,'click',()=>go(i))
    return b
  })
  const glints=[[79,3.8,2.4,'var(--accent)'],[145,2.8,3.8,'#A57336'],[279,4.2,3,'#85958C'],[329,3.6,1.85,'#BD934A']].map(([angle,w,h,color])=>{
    const chip=api.el('i',{'aria-hidden':true},stage)
    chip.style.cssText='width:'+w+'cqmin;height:'+h+'cqmin;background:'+color
    return {chip,angle}
  })
  let ratio=1,angle=angles[0],current=-1
  const wrap=deg=>((deg+180)%360+360)%360-180
  function place(el,degrees,r){
    const rad=degrees*Math.PI/180
    el.style.left=(50+Math.sin(rad)*r*35.2)+'%'
    el.style.top=(50-Math.cos(rad)*r*38.4)+'%'
  }
  function paint(value,selected){
    angle=value
    let active=0,nearest=Infinity
    prints.forEach((b,i)=>{
      const d=Math.abs(wrap(angles[i]-angle))
      if(d<nearest){active=i;nearest=d}
      const proximity=Math.max(0,1-d/32)
      const factor=.94+.225*proximity*proximity
      b.style.width=formats[i][0]*factor*Math.min(1,1.45/ratio)+'%'
      b.style.height=formats[i][1]*factor*Math.min(1.26,1.18*ratio)+'%'
      b.style.zIndex=String(1+Math.round(proximity*2))
      place(b,angles[i]-angle,distances[i])
    })
    glints.forEach(({chip,angle:a})=>place(chip,a-angle,.935))
    if(selected!=null)active=selected
    if(current!==active){
      current=active
      const q=questions[current]
      text.textContent=q
      center.setAttribute('aria-label',q.replace(/\s+/g,' ')+ ' Next photograph')
      const longest=Math.max(...q.split('\n').map(s=>s.length))
      const scale=Math.min(1,23/longest,Math.sqrt(54/Math.max(1,q.length)))
      center.style.fontSize='min('+5.1*scale+'cqw,'+6.6*scale+'cqh)'
      prints.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===current)))
      root.dispatchEvent(new CustomEvent('questions-change',{bubbles:true,composed:true,detail:{index:current}}))
    }
    const phase=Math.sin(angle*Math.PI/180)
    tide.setAttribute('d','M2 14 Q12 '+(1+phase*5)+' 22 14 T42 14 T62 14')
    text.style.opacity=String(1-.32*Math.min(1,nearest/18))
    text.style.transform='translateY('+(.09*Math.sin(wrap(angles[current]-value)*Math.PI/42))+'em)'
  }
  function go(index){
    const to=(index+angles.length)%angles.length,previous=current
    const target=angles[to]
    const from=angle,travel=wrap(target-from)
    if(Math.abs(travel)<.001){api.stop();paint(target);return}
    const ms=p.duration*(.53+.47*Math.abs(travel)/180)
    api.tween(ms,x=>paint(from+travel*x*x*(3-2*x),x<.5?previous:to))
  }
  api.on(center,'click',()=>go(current+1))
  api.on(stage,'keydown',e=>{
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
    e.preventDefault();go(current+(e.key==='ArrowRight'?1:-1))
  })
  api.resize((w,h)=>{ratio=Math.max(.01,w/Math.max(h,1));paint(angle)})
  const seek=x=>paint(angles[0]+(angles[3]-angles[0])*x*x*(3-2*x))
  return {seek,play(){go(current+3)}}
}
