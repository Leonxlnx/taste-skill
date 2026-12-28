import { chapter } from '../_core/chapter.mjs'
import { clamp } from '../_core/motion.mjs'
import { createLens } from './lens.mjs'

export function mount(root, options = {}){
  return chapter(root,options,'distortion-desk',({el,listen,stage,refresh,win,doc})=>{
    const canvas=el('canvas','dd-wall',stage)
    const flat=el('div','dd-flat',stage)
    flat.hidden=true
    const names=options.modes||['Off','Flare','Prism','Bend']
    const items=options.items||[]
    canvas.setAttribute('role','img')
    canvas.setAttribute('aria-label',items.map(i=>i.alt).join('. '))
    const heading=el('h2','',stage,options.heading)
    const toolbar=el('div','dd-toolbar',stage)
    const set=el('div','dd-set',toolbar)
    const group=el('label','dd-amount',toolbar)
    const range=el('input','',group)
    range.type='range';range.min='0';range.max='250'
    const count=el('span','',group,options.amountLabel||'Amount')
    const value=el('output','',group)
    let w=1,h=1,columns=3,program,dead=false,pc=0,mode=clamp(options.mode??2,0,3),amount=options.amount??200
    let x=0,y=0,manual=false,previous=options.start||0
    const modes=names.slice(0,4).map((text,index)=>{
      const key=el('button','',set,text);key.type='button'
      listen(key,'click',()=>{mode=index;manual=true;refresh()})
      return key
    })
    listen(range,'input',()=>{manual=true;amount=Number(range.value);refresh()})
    listen(stage,'pointermove',e=>{
      if(e.pointerType!=='mouse'||e.target.closest('.dd-toolbar'))return
      const box=stage.getBoundingClientRect()
      x=(e.clientX-box.left)/box.width-.5
      y=(e.clientY-box.top)/box.height-.5
      refresh()
    })
    listen(stage,'pointerleave',()=>{x=y=0;refresh()})
    const strip=doc.createElement('canvas'),sw=540,sh=682
    strip.width=3*sw;strip.height=4*sh
    const ctx=strip.getContext('2d',{alpha:false})
    function fallback(){
      if(dead||!flat.hidden)return
      flat.hidden=false;canvas.hidden=true
      for(let i=0;i<36;i++){
        const item=items[i%12%items.length]
        if(!item)continue
        const photo=el('img','',flat)
        photo.src=item.src;photo.alt='';photo.draggable=false
      }
      refresh()
    }
    listen(canvas,'webglcontextlost',e=>{e.preventDefault();fallback()})
    const images=items.slice(0,12).map(item=>{
      const img=new win.Image()
      if(/^https?:/.test(item.src))img.crossOrigin='anonymous'
      img.src=item.src
      return img
    })
    Promise.all(images.map(image=>image.decode())).then(()=>{
      if(dead||!images.length)return
      ctx.fillStyle=options.background||'#090909';ctx.fillRect(0,0,strip.width,strip.height)
      const g=clamp(options.gap??.032,0,.2)*sw
      for(let i=0;i<12;i++){
        const img=images[i%images.length]
        const iw=sw-2*g,ih=sh-2*g
        const ratio=Math.max(iw/img.width,ih/img.height)
        const cw=iw/ratio,ch=ih/ratio
        ctx.drawImage(img,(img.width-cw)/2,(img.height-ch)/2,cw,ch,i%3*sw+g,Math.floor(i/3)*sh+g,iw,ih)
      }
      program=createLens(canvas,strip)
      strip.width=strip.height=1
      if(!program)fallback()
      refresh()
    }).catch(fallback)
    return {
      resize(width,height){
        const d=Math.min(win.devicePixelRatio||1,2000/Math.max(width,height))
        w=width;h=height
        columns=w<h?.65+1:3.04
        canvas.width=Math.round(width*d);canvas.height=Math.round(height*d)
        flat.style.width=300/columns+'%'
      },
      draw(t,still){
        if(Math.abs(t-previous)>.015)manual=false
        previous=t
        const cue=options.start??0
        if(!manual){
          const order=[3,2,1]
          mode=Math.abs(t-cue)<.012?(options.mode??2):order[Math.min(2,Math.floor(t*3))]
          amount=Math.round(clamp((options.amount??200)+Math.sin((t-cue)*7)*19,0,250))
        }
        modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
        range.value=String(amount);value.textContent=amount+'%'
        group.style.setProperty('--knob',amount/2.5+'%')
        pc=(t-.5)*(options.travel??.74)
        const lean=still?0:(options.parallax??.16)
        if(flat.hidden){
          program?.draw(columns,mode,amount,pc,x*lean,y*lean)
        }else{
          flat.style.transform='translate3d(-50%,'+(-100*(1.375+pc)/3)+'%,0) scale('+(1+(mode===3?.27:0)*amount/200)+')'
          flat.style.filter=mode===1?'brightness('+(1+amount/700)+')':mode===2?'saturate('+(1+amount/180)+')':'none'
        }
      },
      dispose(){dead=true;program?.dispose()}
    }
  })
}
