export const meta={
  id:'ninewind-wake',title:'The turn stays with me',kind:'layout',brand:'Ninewind',role:'ending',
  tags:['poetry','sailing','reflection','photography'],parts:['ebb-script'],ratio:1.55,
  use:'Close the account of a first tack with a poem that reads back from the water.',
  interaction:'Pull the water sideways, tap the sea or use the arrow keys to advance the poem. The last line leads back to the beginning.',
  defaults:{
    brandName:'Ninewind',
    paper:'#051d2e',ink:'#fffbe5',accent:'#ff493d',font:'"Instrument Serif",Georgia,serif',
    images:['@coast/0','@coast/6','@coast/1'],duration:8700,
    openings:['Behind us,\na crooked','It frays into\na stitch of','Back ashore\nI still feel the'],
    endings:['wake.','foam.','turn.']
  }
}

export function mount(root,p,api){
  const {el,on,svg}=api
  const brandName=String(p.brandName??'').trim()||meta.brand
  const initial=brandName.normalize('NFC').toUpperCase().match(/[\p{L}\p{N}]/u)?.[0]||Array.from(brandName)[0]
  api.css(`
    .poem{position:absolute;inset:0;cursor:grab;user-select:none;touch-action:pan-y pinch-zoom}
    .poem:active{cursor:grabbing}
    .poem:focus-visible{outline-offset:-6px}
    .water,.boat{position:absolute;inset:0;height:100%;width:100%;pointer-events:none}
    .verse{position:absolute;left:8.9%;top:10.8%;width:27%;margin:0;white-space:pre-line;font:400 min(5.15cqw,7.56cqh)/.975 var(--font);letter-spacing:-.03em;pointer-events:none;overflow-wrap:anywhere}
    .advance{position:absolute;left:50%;bottom:7.7%;transform:translateX(-50%);white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:.8em;
      min-height:min(44px,11cqh);cursor:pointer;font:575 min(2.85cqh,2.1cqw)/1.1 'Archivo',Arial,sans-serif;letter-spacing:-.025em;padding:.35em;border:0;background:none}
    .advance svg{width:3.3em;height:1.1em;transition:transform 300ms ease}
    @media(hover:hover){.advance:hover svg{transform:translateX(.32em)}}
    @container(max-aspect-ratio: 1/1){
      .water{height:83%;top:17%}
      .verse{left:7.1%;width:85%;top:8%;font-size:min(13cqw,8.5cqh);line-height:.96}
      .advance{font-size:min(4.6cqw,2.8cqh);bottom:6.7%}
    }
    @media(prefers-reduced-motion:reduce){.advance svg{transition:none}}
  `)
  const lines=meta.defaults.openings.map((fallback,i)=>String(p.openings?.[i]||fallback))
  const words=meta.defaults.endings.map((fallback,i)=>String(p.endings?.[i]||fallback))
  const poem=el('div',{class:'poem',role:'button',tabindex:'0','aria-label':'Next line of the poem'},root)
  const water=el('div',{class:'water',inert:'','aria-hidden':'true'},poem)
  const tide=api.part('ebb-script',water,{paper:p.paper,ink:p.ink,accent:p.accent,font:p.font,images:p.images,tides:words})
  const verse=el('p',{class:'verse','aria-hidden':'true'},poem)
  const output=el('canvas',{class:'boat','aria-hidden':'true'},poem),ctx=output.getContext('2d')
  const advance=el('button',{class:'advance',type:'button'},root)
  const label=el('span',{},advance)
  const arrow=svg('svg',{viewBox:'0 0 82 24','aria-hidden':true},advance)
  svg('path',{d:'M1 13C14 2 22 22 36 13S56 9 77 13M65 3L79 13L62 21',
    fill:'none',stroke:'currentColor','stroke-width':2.8},arrow)

  // Paint a small paneled cutter once per pose. The wake samples its own
  // reflection in successively broader strips, just like the adjacent letters.
  const source=el('canvas',{width:600,height:440}),c=source.getContext('2d')
  const main=new Path2D('M144 16 Q114 92 37 168 Q88 156 144 159 Z')
  const jib=new Path2D('M148 46 L217 163 Q185 154 151 158 Z')
  function cutter(q){
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,300,220)
    c.save()
    c.translate(142,195);c.rotate(-.07+.14*Math.cos(q*2.7+.61));c.translate(-142,-195)
    const line=(x,y,u,v,col,w=1)=>{
      c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
    }
    const sail=(form,color)=>{
      c.save();c.fillStyle=color;c.fill(form);c.clip(form)
      for(let j=0;j<14;j++)line(24,22+j*14,230,4+j*14,'#10395b50',.73)
      for(let j=0;j<5;j++)line(40,166,200,76+j*19,'#10395b34',.73)
      c.restore()
    }
    line(144,6,144,191,p.paper,2.9)
    line(145,26,230,182,p.paper,1.05)
    line(144,16,24,185,p.paper,1)
    line(143,89,47,181,p.ink,.88)
    sail(main,p.ink);sail(jib,p.accent)
    c.fillStyle=p.accent;c.beginPath();c.moveTo(143,6);c.lineTo(99,13);c.lineTo(143,20);c.fill()
    if(initial==='N'){
      // The November check on the mainsail belongs to the school's N.
      for(let i=0;i<16;i++){
        const row=Math.floor(i/4),col=i%4
        c.fillStyle=(row+col)%2?p.ink:'#1548ac'
        c.fillRect(108+col*6,110+row*6,6.1,6.1)
      }
    }else{
      // The initial stays on the same small panel, including in the reflection.
      c.fillStyle='#1548ac';c.fillRect(108,110,24,24)
      c.font='900 23px Archivo,Arial,sans-serif'
      c.textAlign='center';c.textBaseline='middle'
      c.fillStyle=p.ink;c.fillText(initial,120,122,21)
    }
    c.fillStyle=p.paper;c.fill(new Path2D('M15 179Q142 185 249 175L216 196L52 197Z'))
    c.fillStyle=p.ink;c.fill(new Path2D('M17 180Q142 184 249 175L235 182Q145 188 28 186Z'))
    c.fillStyle=p.accent;c.fill(new Path2D('M36 189Q142 192 233 184L217 197L58 197Z'))
    c.fillStyle=p.ink;c.fill(new Path2D('M87 180L98 169H145L165 180Z'))
    c.restore()
  }

  let w=1,h=1,mobile=false,q=0,index=-1,drag=null
  const clamp=v=>Math.min(1,Math.max(0,v))
  function reflect(){
    cutter(q)
    ctx.clearRect(0,0,w,h)
    const y=h*((mobile?.17:0)+(mobile?.83:1)*(.574+.033*Math.sin(q*Math.PI)))
    const width=Math.min(w*(mobile?.274:.247),h*.38)
    const x=w*((mobile?.845:.743)+(mobile?.012:.035)*Math.sin(q*2.56-.55))
    const dx=x-width*.5,scale=width/600
    const bob=Math.sin(q*11.4)*width*.011
    ctx.drawImage(source,dx,y-390*scale+bob,width,440*scale)
    for(let row=0;row<375;){
      const frac=row/375,k=2+Math.floor(frac*10)
      const phase=q*11.5+Math.sqrt(4+row)*7.4
      const drift=width*(.018+.052*frac)*(Math.sin(phase)+.47*Math.sin(2.52*phase))
      const sample=Math.max(0,391-row-5+Math.sin(phase*.6)*4)
      ctx.globalAlpha=.52*(1-frac)**1.9
      ctx.drawImage(source,0,sample,600,k+1,dx+drift,y+row*scale-bob,width,k*scale+.32)
      row+=k
    }
    ctx.globalAlpha=1
  }
  function seek(t){
    q=2*t
    tide.seek(t)
    const i=Math.round(q),d=q-i
    if(i!==index){
      index=i
      verse.textContent=lines[i]
      verse.style.scale=String(Math.min(1,13/Math.max(...lines[i].split('\n').map(s=>s.length)),2/lines[i].split('\n').length))
      verse.style.transformOrigin='0 0'
      label.textContent=i===2?'Read again':'Next line'
      poem.setAttribute('aria-label',(brandName===meta.brand?'':brandName+' · ')+lines[i].replace(/\s+/g,' ')+' '+words[i]+' '+label.textContent)
    }
    verse.style.opacity=String(1-.8*Math.abs(d*2)**3)
    verse.style.transform='translateY('+(-d*13)+'%)'
    reflect()
  }
  api.resize((a,b)=>{
    const ratio=Math.min(2,1760/Math.max(1,a,b))
    w=output.width=Math.max(1,Math.round(a*ratio))
    h=output.height=Math.max(1,Math.round(b*ratio))
    mobile=a<=b
    reflect()
  })
  function travel(which){
    const from=q*.5
    api.tween(p.duration*(.082+.078*Math.abs(which-q)),u=>seek(from+(which*.5-from)*u*u*(3-2*u)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:which},bubbles:true,composed:true}))
  }
  const next=()=>travel((index+1)%3)
  on(advance,'click',next)
  on(poem,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();drag={id:e.pointerId,x:e.clientX,from:q,w:poem.clientWidth}
    poem.setPointerCapture(e.pointerId)
  })
  on(poem,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=drag.x-e.clientX
    if(Math.abs(dx)>5)seek(clamp(.5*drag.from+dx/Math.max(1,drag.w)))
  })
  on(poem,'pointerup',e=>{
    if(drag?.id!==e.pointerId)return
    const dx=drag.x-e.clientX
    drag=null
    if(Math.abs(dx)<=5)next()
    else travel(Math.round(Math.min(2,Math.max(0,q+.22*Math.sign(dx)))))
  })
  on(poem,'pointercancel',()=>{drag=null;travel(index)})
  on(poem,'click',e=>{if(!e.detail)next()})
  on(poem,'keydown',e=>{
    const i={ArrowLeft:(index+2)%3,ArrowRight:(index+1)%3,Home:0,End:2,' ':(index+1)%3,Enter:(index+1)%3}[e.key]
    if(typeof i!=='number')return
    e.preventDefault();travel(i)
  })
  seek(0)
  return {seek,play(){api.tween(p.duration,t=>seek(.5-.5*Math.cos(Math.PI*t)))}}
}
