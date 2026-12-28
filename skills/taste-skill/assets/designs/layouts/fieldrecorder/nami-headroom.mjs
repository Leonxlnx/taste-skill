export const meta={
  id:'nami-headroom',title:'The stereo pair',brand:'Nami Audio',role:'feature',
  kind:'layout',parts:['ballistic-pair'],ratio:1.75,
  tags:['stereo balance','hi-fi','VU meters','rotary control'],
  use:'Pan a simulated reference tone and compare the FR–2’s two meters.',
  interaction:'Turn the balance dial or drag across the meters. Double-click or press Space to center. The arrows make fine adjustments.',
  defaults:{brandName:'Nami Audio',paper:'#bec5c5',ink:'#11191b',accent:'#d52a18',font:'"Archivo",Arial,sans-serif',channels:['L','R'],balance:.34,duration:3900}
}

function wordmark(api,parent,brandName) {
  const logo=api.svg('svg',{class:'nami',viewBox:'0 0 237 66',role:'img','aria-label':brandName,fill:'currentColor'},parent)
  if(brandName!==meta.brand) {
    function stamp(text,y,size) {
      if(/[^\x20-\x7e]/.test(text))size*=.88
      const row=api.svg('text',{x:2,y,'font-size':size,'font-weight':900,'letter-spacing':'-.052em',lengthAdjust:'spacingAndGlyphs'},logo,text)
      const measured=row.getComputedTextLength?.()
      const width=measured||size*Array.from(text).reduce((em,c)=>em+(/[ilI!.:,' ]/.test(c) ? .24 : /[mwMW@]|[^\x00-\xff]/.test(c) ? .87 : .54),0)
      row.setAttribute('textLength',Math.min(231,width))
    }
    const breaks=Array.from(brandName.matchAll(/\s+/gu),m=>m.index)
    if(brandName.length>14&&breaks.length) {
      const middle=brandName.length/2
      const split=breaks.reduce((a,b)=>Math.abs(a-middle)<Math.abs(b-middle)?a:b)
      stamp(brandName.slice(0,split),25,30)
      stamp(brandName.slice(split),57,30)
    } else stamp(brandName,51,60)
    return logo
  }
  api.svg('path',{'fill-rule':'evenodd',d:'M0 65V40Q0 14 29 14T58 40V65H39V39Q39 29 29 29T19 39V65ZM120 65H102V60Q96 66 86 66C52 66 52 14 86 14Q96 14 102 20V15H120ZM102 40C102 25 80 25 80 40S102 55 102 40ZM125 65V39C125 12 156 7 169 22C182 7 213 12 213 39V65H194V38C194 26 178 26 178 38V65H160V38C160 26 144 26 144 38V65ZM218 15H237V65H218Z'},logo)
  api.svg('path',{d:'M218 0H237V11H218Z',fill:'var(--accent)'},logo)
}

export function mount(root,p,api) {
  const brandName=String(p.brandName ?? '').trim() || meta.brand
  api.css(`
    .case{position:absolute;inset:0;isolation:isolate;background:linear-gradient(180deg,#191c1e,#454747 1%,#121617 1.8%,#0a0d0e 98%,#222729 99%,#151819)}
    .alloy{position:absolute;inset:3.1% 0 3.3%;background:
      linear-gradient(180deg,#fff8,transparent .7%,#07192112 1%,transparent 5%,transparent 94%,#181e2129 98.95%,#0f12144f 99.3%,#fff7 99.6%,#363e3e 100%),
      repeating-linear-gradient(0deg,#fff2 0 .4px,#141e2410 .5px 1px,transparent 1.1px 2.2px,#111c2510 2.4px 2.9px,#fff2 3.1px 3.7px,transparent 4px 5px),
      linear-gradient(107deg,#121a202a 1%,#fcfffc45 24%,#fff1 42%,#16272b0a 62%,#fafff828 78%,#0e1a1e21),
      var(--paper);box-shadow:0 -.14cqh .12cqh #010606,0 -.6cqh .55cqh #0006,0 .6cqh .4cqh #0007}
    .gauges{position:absolute;left:50%;top:31.3%;width:min(89cqw,135cqh);aspect-ratio:1240/530;transform:translate(-50%,-50%);filter:drop-shadow(.08cqh .62cqh .35cqh #04070957)}
    .maker{position:absolute;left:calc(50% - min(31.7cqw,47.5cqh));top:75%;transform:translate(-17%,-50%);font-weight:680;letter-spacing:-.046em}
    .nami{display:block;width:min(17.8cqw,27.7cqh);filter:drop-shadow(0 .11cqh 0 #f7fffbbb)}
    .model{display:block;font-size:min(3cqw,4.6cqh);line-height:1;margin-top:1.7cqh;letter-spacing:-.046em;text-shadow:0 .09cqh #f7fffbbb}
    .speaker{position:absolute;left:calc(50% + min(30.2cqw,45.3cqh));top:75%;width:min(24.4cqw,37.5cqh);height:min(9.8cqw,15.2cqh);transform:translate(-50%,-50%);display:block}
    .balance{position:absolute;left:50%;top:75.5%;width:min(30cqw,40cqh);aspect-ratio:1;transform:translate(-50%,-50%);user-select:none;touch-action:none;cursor:grab}
    .balance:active{cursor:grabbing}
    .scale,.metal,.indicator{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
    .metal{inset:19%;width:62%;height:62%;border-radius:50%;box-shadow:0 0 .1cqh .1cqh #020708,0 .4cqh .18cqh .2cqh #090e0f,0 1.4cqh .77cqh .48cqh #0713174d,.7cqh 2.65cqh 1.9cqh -.5cqh #06121763;background:
      radial-gradient(closest-side,transparent 84%,#f8feff 85%,#a7afad 85.9%,#3e4242 88%,#101417 88.8%,transparent 91%),
      conic-gradient(from 6deg,#6e7775,#e6ebe7 13%,#a5aaa9 24%,#eef1f0 31%,#728081 40%,#e0e6e5 54%,#8d9695 65%,#bcc5c4 74%,#f6fbf7 85%,#6e7775)}
    .metal::before{content:'';position:absolute;inset:0;border-radius:inherit;background:repeating-conic-gradient(#101415 0deg 1.25deg,#484c4e 1.3deg 1.85deg,#181c1d 2deg 3deg);mask-image:radial-gradient(closest-side,transparent 88.5%,#000 89%)}
    .metal::after{content:'';position:absolute;inset:7.9%;border-radius:inherit;background:repeating-radial-gradient(closest-side,#0c101223 0 .35px,#fff3 .52px .96px,transparent 1px 1.65px);box-shadow:inset 0 0 .2cqh .11cqh #fff9}
    .pin{position:absolute;width:min(1.7cqw,2.4cqh);aspect-ratio:1;border-radius:50%;background:linear-gradient(45deg,#75807e,#f9f9ee,#5e686b 75%,#9eabaa);box-shadow:0 0 0 .08cqh #1c2325,0 .125cqh .13cqh .16cqh #ffffff93,inset 0 0 .26cqh .12cqh #333b3d;transform:translate(-50%,-50%)}
    .pin::after{position:absolute;content:'';inset:43% 10%;background:linear-gradient(#050606,#333837);box-shadow:0 .12cqh #ffffff8f;transform:rotate(var(--turn))}
    @container (max-aspect-ratio: 6/5) {
      .maker{top:12%;left:50%;width:84%;display:flex;justify-content:space-between;align-items:center;transform:translate(-50%,-50%)}
      .nami{width:17cqw}
      .model{margin:0;font-size:5.1cqw}
      .speaker{left:50%;top:12%;width:24cqw;height:4.7cqw}
      .gauges{width:min(97cqw,102cqh);top:39.5%}
      .balance{width:36cqh;top:76.8%}
    }
    @container (max-aspect-ratio: 3/4) {
      .alloy{inset:1.9% 0 2.2%}
      .maker{top:7.4%;width:min(78cqw,32.5cqh)}
      .nami{width:min(26cqw,11.7cqh)}
      .model{font-size:min(7cqw,3.35cqh)}
      .speaker{display:none}
      .gauges{top:36.7%;width:min(92cqw,37.2cqh);aspect-ratio:684/992}
      .balance{top:79.4%;width:min(79cqw,35.9cqh)}
      .pin{width:min(3.2cqw,1.6cqh)}
    }
  `)
  const {el,svg:S}=api
  const body=el('div',{class:'case'},root)
  el('div',{class:'alloy'},body)
  for(const [x,y,a] of [[3.5,8,36],[96.5,8,14],[3.5,92,-7],[96.5,92,-54]]){
    const pin=el('div',{class:'pin','aria-hidden':true},body)
    pin.style.left=x+'%'
    pin.style.top=y+'%'
    pin.style.setProperty('--turn',a+'deg')
  }
  const maker=el('div',{class:'maker'},body)
  wordmark(api,maker,brandName)
  el('span',{class:'model'},maker,'FR–2')
  const speaker=S('svg',{class:'speaker','aria-hidden':true},body)
  const holes=S('pattern',{id:'nh-punch',patternUnits:'userSpaceOnUse',width:12,height:13},S('defs',{},speaker))
  for(const [cx,cy] of [[3,3],[9,9.5]]){
    S('circle',{cx,cy:cy+.75,r:2.55,fill:'#f9fff9'},holes)
    S('circle',{cx,cy,r:2.55,fill:'#586163'},holes)
    S('circle',{cx,cy:cy-.28,r:2.22,fill:'#12191c'},holes)
  }
  const mesh=S('rect',{width:'100%',height:'100%',fill:'url(#nh-punch)'},speaker)
  const host=el('div',{class:'gauges'},body)
  const dial=el('div',{class:'balance',tabindex:0,role:'slider','aria-label':'Stereo balance dial','aria-valuemin':-100,'aria-valuemax':100},body)
  const scale=S('svg',{class:'scale',viewBox:'-160 -160 320 320','aria-hidden':true,fill:'currentColor'},dial)
  for(let i=-26;i<=26;i++){
    const long=i%5===0||Math.abs(i)===26
    S('rect',{x:i?-.9:-1.85,y:i===0?-149:long?-137:-129,width:i?1.8:3.7,height:i===0?37:long?22:14,fill:i?'currentColor':'var(--accent)',transform:'rotate('+(i*5)+')'},scale)
  }
  const legend=(x,y,size,copy)=>S('text',{x,y,'text-anchor':'middle','font-size':size,'font-weight':700,'letter-spacing':1.2},scale,copy)
  legend(-80,120,21,'L')
  legend(80,120,21,'R')
  legend(0,141,16,'BALANCE')
  el('div',{class:'metal'},dial)
  const pointer=S('svg',{class:'indicator',viewBox:'-160 -160 320 320','aria-hidden':true},dial)
  S('rect',{x:-4.7,y:-83,width:9.4,height:41,rx:1.8,fill:'#fff',opacity:.68},pointer)
  S('rect',{x:-4.4,y:-84,width:8.8,height:40,rx:1.5,fill:'#4a4640'},pointer)
  S('rect',{x:-3.4,y:-82,width:6.8,height:38,rx:1,fill:'var(--accent)'},pointer)
  api.resize((w,h)=>{
    const d=Math.max(6,Math.min(w/104,h/68))
    holes.setAttribute('patternTransform','scale('+(d/12)+')')
    mesh.setAttribute('rx',d*.8)
  })
  const clamp=x=>Math.max(0,Math.min(1,Number(x)||0))
  let value=clamp(p.balance),hold=null
  function reflect(t) {
    value=t
    pointer.style.transform='rotate('+(260*t-130)+'deg)'
    const pan=Math.round(200*t-100)
    dial.setAttribute('aria-valuenow',pan)
    dial.setAttribute('aria-valuetext',pan?Math.abs(pan)+' percent '+(pan<0?'left':'right'):'Centered')
  }
  api.on(host,'position',e=>reflect(e.detail.value))
  api.on(host,'pointerdown',()=>api.stop(),true)
  api.on(host,'keydown',()=>api.stop(),true)
  const meter=api.part('ballistic-pair',host,{paper:'transparent',ink:p.ink,accent:p.accent,font:p.font,balance:value,channels:p.channels,duration:p.duration})
  reflect(value)
  function seek(t){meter.seek(clamp(t))}
  function angle(e){
    const box=dial.getBoundingClientRect()
    const dx=e.clientX-box.left-box.width*.5,dy=e.clientY-box.top-box.height*.5
    return {degrees:Math.atan2(dx,-dy)*180/Math.PI,r:Math.hypot(dx,dy)/box.width,width:box.width}
  }
  function change(t){
    const a=value,b=clamp(t)
    api.tween(265,u=>seek(a+(b-a)*(1-(1-u)**3)))
  }
  api.on(dial,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    meter.seek(value)
    dial.setPointerCapture(e.pointerId)
    const {degrees,r,width}=angle(e)
    hold={id:e.pointerId,x:e.clientX,from:value,angle:degrees,width,linear:r<.165}
    if(!hold.linear)seek(.5+degrees/260)
  })
  api.on(dial,'pointermove',e=>{
    if(hold?.id!==e.pointerId)return
    if(hold.linear){seek(hold.from+(e.clientX-hold.x)/(.8*hold.width));return}
    const {degrees}=angle(e)
    const step=((degrees-hold.angle+540)%360)-180
    hold.angle=degrees
    seek(value+step/260)
  })
  api.on(dial,'lostpointercapture',()=>{hold=null})
  api.on(dial,'dblclick',()=>change(.5))
  api.on(dial,'keydown',e=>{
    const jump=e.shiftKey ? .1 : .025
    const t={ArrowUp:value+jump,ArrowRight:value+jump,ArrowDown:value-jump,ArrowLeft:value-jump,Home:0,End:1,' ':.5}[e.key]
    if(t==null)return
    e.preventDefault()
    change(t)
  })
  return {seek,play:()=>meter.play()}
}
