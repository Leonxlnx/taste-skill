export const meta={
  id:'pendant-painters',title:'Pendant painters',kind:'component',ratio:1.55,
  tags:['art','comparison','museum','diptych','pairing'],
  use:'Pair two artists for side-by-side study. Each painting changes independently and the central ampersand exchanges their places.',
  interaction:'Tap a painting to turn its page. Left and Right step through artists. Tap or press Enter on the ampersand to exchange sides.',
  defaults:{paper:'#fff8ca',ink:'#282136',accent:'#5329cf',font:'"Instrument Serif",Georgia,serif',
    artists:['Van Gogh','Monet','Morisot','Cézanne','Maufra','Vallotton'],
    works:['Adeline Ravoux','Water Lilies','Reading','Mount Sainte-Victoire','The Cliffs at Beg-ar-Fry','Corn Fields'],
    images:['@art/0','@art/2','@art/3','@art/4','@art/6','@art/1'],duration:3500}
}
export function mount(root,p,api){
  const artists=(p.artists?.length?p.artists:meta.defaults.artists).slice(0,20), count=artists.length
  const pair=[0,Math.min(1,count-1)]
  api.css(`
    .pendants,.gate,.view,.view img,.leaf,.caption,.join{position:absolute;inset:0}
    .pendants{isolation:isolate;user-select:none;touch-action:pan-y}
    button{border:0;background:none;margin:0;padding:0;cursor:pointer}
    .gate{width:50%;height:100%;overflow:visible}
    .gate.right{left:50%}
    .view{overflow:hidden;width:113%;height:74%;background:var(--ink);clip-path:polygon(0 0,100% 0,100% 34.93%,76.99% 100%,0 100%)}
    .right .view{inset:auto 0 0 auto;clip-path:polygon(23.01% 0,100% 0,100% 100%,0 100%,0 65.07%)}
    .view img{pointer-events:none;width:100%;height:100%;object-fit:cover}
    .caption{width:82%;height:23%;top:75%;left:3%;overflow:hidden}
    .right .caption{top:2%;left:15%}
    .join{width:28%;height:60%;left:36%;top:20%;transform-origin:50% 50%;color:var(--accent);z-index:3}
    .join svg{width:100%;height:100%;display:block;overflow:visible}
    .join text{font-family:"Bodoni Moda",Georgia,serif;fill:currentColor;stroke:var(--paper);stroke-width:11;paint-order:stroke;stroke-linejoin:round}
    .gate:hover,.gate:focus-visible{color:var(--accent)}
    .gate:focus-visible{outline-offset:-4px}
    .join:hover,.join:focus-visible{color:var(--ink)}
    .caption text{fill:currentColor;letter-spacing:-.05em}
    @container(aspect-ratio < 1){
      .gate{width:100%;height:50%}.gate.right{left:0;top:50%}
      .view{width:76%;height:112%;clip-path:polygon(0 0,100% 0,100% 78.57%,31.58% 100%,0 100%)}
      .right .view{clip-path:polygon(68.42% 0,100% 0,100% 100%,0 100%,0 21.43%)}
      .caption,.right .caption{width:39cqh;height:21cqw;inset:44% auto auto 88%;transform:translate(-50%,-50%) rotate(90deg)}
      .right .caption{top:56%;left:12%;transform:translate(-50%,-50%) rotate(-90deg)}
      .join{left:25%;width:50%;height:34%;top:33%}
    }
  `)
  const stage=api.el('div',{class:'pendants'},root)
  const halves=pair.map((_,side)=>{
    const button=api.el('button',{type:'button',class:side?'gate right':'gate'},stage)
    const view=api.el('div',{class:'view'},button)
    const leaves=artists.map((a,i)=>{
      const leaf=api.el('div',{class:'leaf'},view)
      const photo=api.el('img',{src:p.images?.[i%p.images.length],alt:'',draggable:false},leaf)
      if(i===0)photo.style.objectPosition='50% 37%'
      return {photo,leaf}
    })
    const line=api.svg('svg',{class:'caption',viewBox:'0 0 400 126',preserveAspectRatio:'none','aria-hidden':true},button)
    const name=api.svg('text',{x:side?81:5,y:98,'font-size':111,textLength:309,lengthAdjust:'spacingAndGlyphs'},line)
    api.svg('path',{d:'M11 64H67M43 40L67 64L43 88',transform:side?'translate(0 0)':'translate(325 0)',stroke:'currentColor','stroke-width':5,fill:'none'},line)
    api.on(button,'click',()=>turn(side,1))
    api.on(button,'keydown',e=>{
      const dir=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[e.key]
      if(dir){e.preventDefault();turn(side,dir)}
    })
    return {button,name,leaves}
  })
  const swap=api.el('button',{type:'button',class:'join','aria-label':'Exchange paintings'},stage)
  const sign=api.svg('svg',{viewBox:'0 0 300 380',preserveAspectRatio:'none','aria-hidden':true},swap)
  api.svg('text',{'font-size':386,x:150,y:323,'text-anchor':'middle',textLength:283,lengthAdjust:'spacingAndGlyphs'},sign,'&')
  const clip=(v)=>Math.max(0,Math.min(1,v))
  function layout(from,to,t,direction,exchange){
    const u=t*t*(3-2*t)
    halves.forEach(({button,name,leaves},side)=>{
      const a=from[side],b=to[side],index=u<.5?a:b,change=a!==b
      const d=(side?-1:1)*direction
      leaves.forEach(({leaf,photo},i)=>{
        leaf.hidden=i!==a&&i!==b
        if(leaf.hidden){
          leaf.style.transform='none'
          photo.style.transform='none'
          return
        }
        const enter=i===b, travel=change?(enter?1-u:-u)*d:0
        leaf.style.transform=exchange?`translateX(${travel*99.95}%)`:`translateY(${travel*99.95}%)`
        photo.style.transform=`scale(${1+Math.abs(travel)*.25})`
      })
      name.textContent=artists[index]
      name.setAttribute('transform',`translate(0 ${change?d*(index===a?-u:1-u)*164:0})`)
      button.setAttribute('aria-label',[artists[index],p.works?.[index],'Next painting'].filter(Boolean).join(', '))
      pair[side]=index
    })
    sign.style.transform=`rotate(${exchange?360*u:Math.sin(Math.PI*u)*direction*10}deg) scale(${1+.09*Math.sin(Math.PI*u)})`
  }
  function change(to,side,d=1){
    const from=[...pair],index=to[side]
    api.tween(p.duration*.21,t=>layout(from,to,t,d,side===2))
    root.dispatchEvent(new CustomEvent('select',{detail:{index:index??to[0],pair:to,side:side===2?'swap':side},bubbles:true,composed:true}))
  }
  function turn(side,d){
    const to=[...pair]
    let next=(pair[side]+d+count)%count
    if(next===to[1-side]&&count>2)next=(next+d+count)%count
    if(count===2){change(to.reverse(),2);return}
    to[side]=next
    change(to,side,d)
  }
  api.on(swap,'click',()=>change([...pair].reverse(),2))
  function seek(t){
    const a=0,b=1%count,c=2%count,d=3%count
    const frames=[[a,b],[c,b],[c,d],[d,c]]
    const x=t*3,k=Math.min(2,Math.floor(x))
    layout(frames[k],frames[k+1],clip((x-k)*1.45),1,k===2)
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
