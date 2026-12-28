export const meta={
  id:'borrowed-light',title:'Borrowed light',kind:'component',ratio:1.55,
  tags:['gradient map','painting','art direction','photography'],
  use:'Colour a photograph with a passage of a painting. Six groups of sampled tones map the midrange, with the chosen ink and paper at the ends.',
  interaction:'Move the aperture across the small print by touch or with the arrow keys. Click the large image or press Enter to compare it with the original.',
  defaults:{paper:'#fff5da',ink:'#182027',accent:'#ffd943',font:'Newsreader, Georgia, serif',images:['@fashion/1','@art/1'],text:'Corn Fields, 1900',duration:3600}
}
export function mount(root,p,api){
  api.css(`
    .compare{position:absolute;inset:0;cursor:zoom-out;overflow:hidden;padding:0;border:0;background:var(--ink);outline-offset:-5px}
    .compare:focus-visible{outline:2px solid var(--paper)}
    .compare img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;object-position:50% 31%}
    .grade{position:absolute;inset:0;filter:url(#borrowed-light-tones)}
    .stamp{position:absolute;left:6.4%;bottom:10%;width:min(35%,55cqh);filter:drop-shadow(.28cqmin 1.05cqmin 1.3cqmin #0005);user-select:none;--tooth:1.7cqmin}
    .stock{background:var(--paper);padding:7% 7% 0;
      mask:radial-gradient(circle var(--tooth) at 0 50%,#0000 27%,#000 34%) left center/52% var(--tooth) repeat-y,
      radial-gradient(circle var(--tooth) at 100% 50%,#0000 27%,#000 34%) right center/52% var(--tooth) repeat-y}
    .source{position:relative;overflow:hidden;aspect-ratio:1.76;cursor:crosshair;touch-action:none;outline-offset:3px}
    .source img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .window{position:absolute;width:38%;height:58%;border:max(1px,.27cqmin) solid var(--accent);box-shadow:0 0 0 100cqmin #12100c5e,inset 0 0 0 1px #0005;pointer-events:none}
    .window::before,.window::after{content:'';position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:var(--paper);width:14%;height:1px;box-shadow:0 0 2px #0008}
    .window::after{height:16%;width:1px}
    .credit{padding:.49em .15em .51em;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;letter-spacing:-.028em;font-size:min(2.6cqw,4.32cqh)}
    @container(max-aspect-ratio:1){
      .stamp{width:53%;left:7%;bottom:6%}.credit{font-size:4cqw}
    }
  `)
  const defs=api.svg('svg',{width:0,height:0,'aria-hidden':true},root)
  const filter=api.svg('filter',{id:'borrowed-light-tones',x:'0%',y:'0%',width:'100%',height:'100%','color-interpolation-filters':'sRGB'},defs)
  const row='.2126 .7152 .0722 0 0 '
  api.svg('feColorMatrix',{type:'matrix',values:row.repeat(3)+'0 0 0 1 0'},filter)
  const transfer=api.svg('feComponentTransfer',{},filter)
  const functions=['R','G','B'].map(channel=>api.svg('feFunc'+channel,{type:'table'},transfer))
  const compare=api.el('button',{class:'compare',type:'button','aria-label':'Show original photograph','aria-pressed':false},root)
  const url=p.images?.[0]
  api.el('img',{src:url,alt:'',draggable:false},compare)
  const grade=api.el('div',{class:'grade'},compare)
  api.el('img',{src:url,alt:'',draggable:false},grade)
  const stamp=api.el('div',{class:'stamp'},root)
  const stock=api.el('div',{class:'stock'},stamp)
  const source=api.el('div',{class:'source',role:'slider',tabindex:0,'aria-label':'Area of '+p.text+'. Use arrows to move the sample.','aria-valuemin':0,'aria-valuemax':100},stock)
  const small=api.el('img',{alt:'',draggable:false},source)
  const aperture=api.el('div',{class:'window'},source)
  api.el('div',{class:'credit'},stock,p.text)
  const lab=api.el('canvas',{width:176,height:100}),ctx=lab.getContext('2d',{willReadFrequently:true})
  const unpack=c=>{ctx.fillStyle=c;ctx.fillRect(0,0,1,1);return Array.from(ctx.getImageData(0,0,1,1).data).slice(0,3)}
  const dark=unpack(p.ink),white=unpack(p.paper),spot=unpack(p.accent)
  let data,palette=[],x=.36,y=.57,original=false,hold=null
  function map(){
    if(!data)palette=[dark,spot,white]
    else{
      const histogram=Array.from({length:256},()=>[0,0,0,0])
      const left=Math.round((x-.19)*175),top=Math.round((y-.29)*99)
      for(let j=top;j<top+58;j++)for(let i=left;i<left+67;i++){
        const k=(j*176+i)*4
        const l=Math.round(data[k]*.2126+data[k+1]*.7152+data[k+2]*.0722)
        const box=histogram[l]
        for(let c=0;c<3;c++)box[c]+=data[k+c]
        box[3]++
      }
      // Split the sorted pixels into six equal populations, sharing bins at the quantile edges.
      palette=[dark]
      const tone=c=>.2126*c[0]+.7152*c[1]+.0722*c[2]
      const darkest=tone(dark),lightest=tone(white)
      const target=58*67/6
      let k=0,used=0
      for(let j=0;j<6;j++){
        const sum=[0,0,0]
        let n=0
        while(n<target-1e-6&&k<256){
          const box=histogram[k],take=Math.min(box[3]-used,target-n)
          if(take>0)for(let c=0;c<3;c++)sum[c]+=take*box[c]/box[3]
          used+=take;n+=take
          if(used+.000001>=box[3]){k++;used=0}
        }
        // Retain some tonal separation when several samples come from one flat passage.
        const patch=sum.map(v=>v/Math.max(1,n))
        const targetTone=darkest+(lightest-darkest)*(j+1)/7
        const base=tone(patch),end=(targetTone>base)===(lightest>darkest)?white:dark
        const correction=.6*Math.min(1,Math.abs((targetTone-base)/(tone(end)-base||1)))
        palette.push(patch.map((v,i)=>Math.round(v+(end[i]-v)*correction)))
      }
      palette.push(white)
    }
    functions.forEach((f,i)=>f.setAttribute('tableValues',palette.map(c=>(c[i]/255).toFixed(5)).join(' ')))
  }
  function apply(a,b){
    x=Math.max(.19,Math.min(.81,a));y=Math.max(.29,Math.min(.71,b))
    aperture.style.left=(x-.19)*100+'%';aperture.style.top=(y-.29)*100+'%'
    source.setAttribute('aria-valuenow',Math.round((x-.19)*100/.62))
    source.setAttribute('aria-valuetext',Math.round(x*100)+' percent across, '+Math.round(y*100)+' percent down')
    map()
  }
  function reveal(state){
    original=state
    grade.style.opacity=state?'0':'1'
    compare.setAttribute('aria-pressed',String(state))
    compare.style.cursor=state?'zoom-in':'zoom-out'
  }
  function notify(){
    const colors=palette.map(row=>'#'+row.map(c=>c.toString(16).padStart(2,'0')).join(''))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:original?0:1,colors,region:[x-.19,y-.29,.38,.58]},bubbles:true,composed:true}))
  }
  function toggle(){api.stop();reveal(!original);notify()}
  api.on(compare,'click',toggle)
  api.on(small,'load',()=>{
    const w=small.naturalWidth,h=small.naturalHeight,sw=Math.min(w,h*1.76),sh=Math.min(h,w/1.76)
    ctx.fillStyle=p.paper;ctx.fillRect(0,0,176,100)
    ctx.drawImage(small,(w-sw)/2,(h-sh)/2,sw,sh,0,0,176,100)
    try{data=ctx.getImageData(0,0,176,100).data}
    catch{aperture.hidden=true;source.removeAttribute('tabindex');source.removeAttribute('role')}
    apply(x,y)
  })
  function move(e){
    if(hold?.id!==e.pointerId)return
    const box=source.getBoundingClientRect()
    apply((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
  }
  api.on(source,'pointerdown',e=>{
    if(e.button||hold||!data)return
    api.stop();hold={id:e.pointerId,x,y,original}
    reveal(false);source.setPointerCapture(e.pointerId);move(e)
  })
  api.on(source,'pointermove',move)
  for(const name of ['pointerup','pointercancel','lostpointercapture'])api.on(source,name,e=>{
    if(hold?.id!==e.pointerId)return
    if(name!=='pointerup'){apply(hold.x,hold.y);reveal(hold.original)}
    else notify()
    hold=null
  })
  api.on(source,'keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();return}
    const step=e.shiftKey?.01:.05
    const pos={ArrowLeft:[x-step,y],ArrowRight:[x+step,y],ArrowDown:[x,y+step],ArrowUp:[x,y-step],Home:[.19,y],End:[.81,y]}[e.key]
    if(!pos)return
    e.preventDefault();api.stop();reveal(false);apply(...pos);notify()
  })
  function seek(t){
    const u=.5-.5*Math.cos(t*Math.PI)
    reveal(false)
    apply(.36+.38*u-.22*Math.sin(2*Math.PI*u),.57-.23*Math.sin(Math.PI*t)+.06*u)
  }
  apply(x,y)
  if(url)small.src=p.images[1]||url
  return {seek,play(){api.tween(p.duration,seek)}}
}
