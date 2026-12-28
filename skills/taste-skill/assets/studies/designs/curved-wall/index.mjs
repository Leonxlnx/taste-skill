import {motion,mod,clamp} from '../_core/motion.mjs'

export function mount(root, options = {}) {
  return motion(root,options,'curved-wall',ctx=>{
    const {pic,el,items,node,state,listen}=ctx
    const columns=5,rows=7,total=columns*rows,stride=options.stride??5
    let gap,pw,ph,camera,step,tall=false
    const cards=Array.from({length:total},(_,i)=>{
      const tile=el('div',node,'cw-tile')
      const img=pic(i,tile)
      const title=el('div',tile,'cw-title')
      const category=el('div',tile,'cw-category')
      return {tile,img,title,category,id:-1}
    })
    node.style.color=options.ink||'#fff'
    state.paused=true
    const controls=el('div',node,'cw-controls')
    const action=(text,handler)=>{
      const b=el('button',controls)
      b.type='button';b.textContent=text;listen(b,'click',handler);return b
    }
    const home=()=>{state.target=0;state.row=0;ctx.redraw()}
    const stepTo=(s,d,key)=>{
      if(key==='ArrowUp'||key==='ArrowDown')s.row=Math.round(s.row)+d
      else s.target=Math.round(s.target)+d
    }
    if(options.onBack)action(options.backLabel||'Back',options.onBack)
    else action(options.homeLabel||'Home',home)
    action(options.nextLabel||'Next',()=>{stepTo(state,1);ctx.redraw()})
    const spotlight=el('div',node,'cw-inspect')
    spotlight.setAttribute('role','group');spotlight.hidden=true
    const large=pic(0,spotlight)
    const close=el('button',spotlight);close.type='button';close.textContent=options.closeLabel||'Close'
    function hide(){spotlight.hidden=true;controls.inert=false;node.focus({preventScroll:true})}
    function inspect(id){
      const item=items[mod(id,items.length)]
      if(options.onSelect){options.onSelect(item);return}
      large.src=item.src;large.alt=item.alt
      spotlight.setAttribute('aria-label',item.title)
      spotlight.hidden=false;controls.inert=true
      close.focus({preventScroll:true})
    }
    // Touch can synthesize a click on the newly revealed overlay after pointerup.
    let inside=false
    listen(spotlight,'pointerdown',()=>{inside=true})
    listen(spotlight,'pointercancel',()=>{inside=false})
    listen(spotlight,'click',e=>{
      if(inside||!e.detail||e.target===close)hide()
      inside=false
    })
    listen(node,'keydown',e=>{
      if(e.key==='Escape'&&!spotlight.hidden){hide();e.stopPropagation()}
      if(e.target!==node||!['Enter',' '].includes(e.key))return
      e.preventDefault();e.stopImmediatePropagation()
      inspect(Math.round(state.target)+stride*Math.round(state.row))
    })
    const drag=(s,x,y)=>{s.target-=x/(pw+gap);s.row-=y/(ph+gap)}
    return {
      axis:'both',step:stepTo,reset:home,hint:'Enter opens a project.',blocked:()=>!spotlight.hidden,
      move:drag,
      release(s,x,y){
        drag(s,155*x,155*y)
        s.target=Math.round(s.target);s.row=Math.round(s.row)
      },
      tap(s,e){
        if(!spotlight.hidden)return
        const tile=node.ownerDocument.elementFromPoint(e.clientX,e.clientY)?.closest('.cw-tile')
        if(tile&&node.contains(tile))inspect(Number(tile.dataset.id))
      },
      resize(s){
        tall=s.w<s.h*.85
        gap=clamp(s.w*.005,3,14)
        pw=s.w*(tall?(options.phoneWidth??.7):(options.width??.348))
        ph=pw*(tall?1.26:1.074)
        camera=s.w*(tall?1.15:1.32)
        step=2*Math.atan((pw+gap)/(2*camera))
        node.style.setProperty('--brightness',options.brightness??.75)
      },
      draw(s){
        const x=Math.round(s.x),y=Math.round(s.y)
        let n=0
        for(let i=x-2;i<=x+2;i++)for(let j=y-3;j<=y+3;j++){
          const {tile,img,title,category}=cards[n++]
          const a=(i-s.x)*step
          const v=(j-s.y)*(ph+gap)
          if(Math.abs(a)>Math.atan(s.w*.5/camera)+step*.56||Math.abs(v)>(s.h+ph)*.53){
            tile.hidden=true;continue
          }
          const id=mod(i+stride*j,items.length)
          const item=items[id]
          if(tile.dataset.id!==String(id)){
            tile.dataset.id=id
            img.src=item.src
            title.textContent=item.title
            category.textContent=item.category||''
          }
          tile.hidden=false
          const u=camera*Math.sin(a),z=camera*(1-Math.cos(a))
          Object.assign(tile.style,{width:pw+'px',height:ph+'px',
            transform:'translate(-50%,-50%) perspective('+camera+'px) translate3d('+u+'px,'+v+'px,'+z+'px) rotateY('+-a+'rad)'})
        }
      }
    }
  })
}
