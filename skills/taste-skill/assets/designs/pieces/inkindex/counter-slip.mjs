export const meta={
  id:'counter-slip',title:'Counter slip',kind:'component',ratio:1.55,
  tags:['shop','inventory','receipt','sorting','objects'],
  use:'Browse an object shop from a torn counter list that sorts in place by price.',
  interaction:'Tap the enlarged price to reverse the price order. Hover or focus to view a piece, then tap or press Enter to select it.',
  defaults:{paper:'#fffef2',ink:'#251b12',accent:'#a22c0b',font:'"Space Mono","Courier New",monospace',
    pieces:['Stool','Ewer','Dome light','Tea set','Bud vase','Bowl'],amounts:[180,88,215,64,92,42],currency:'€',
    images:['@atelier/0','@atelier/4','@atelier/8','@atelier/7','@atelier/1','@atelier/5'],duration:3500}
}
export function mount(root,p,api){
  const items=(Array.isArray(p.pieces)&&p.pieces.length?p.pieces:meta.defaults.pieces).map(String)
  const n=items.length,start=Math.min(2,n-1),cost=items.map((_,i)=>Math.max(0,Number(p.amounts?.[i])||0))
  const levels=i=>items.map((_,j)=>Number(j===i))
  const ascending=items.map((_,i)=>i).sort((a,b)=>cost[a]-cost[b]),descending=[...ascending].reverse()
  const positions=order=>items.map((_,i)=>order.indexOf(i))
  let chosen=start,shown=start,amount=levels(start),ranks=positions(descending),order=descending
  api.css(`
    .slip{position:absolute;inset:0;user-select:none;touch-action:manipulation}
    .stock{position:absolute;inset:0 0 0 35%;overflow:hidden;background:var(--ink)}
    .stock img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
    .bill{position:absolute;left:0;top:0;width:40%;height:100%;background:var(--paper)}
    .bill:before{content:"";position:absolute;top:0;bottom:0;left:calc(100% - 1px);width:1.4cqmin;background:var(--paper);mask:conic-gradient(from 225deg at right,black 90deg,transparent 0) 0 0/100% 2.8cqmin repeat-y}
    .menu{position:absolute;left:10%;width:81%;height:52%;top:38%}
    .bill button{position:absolute;display:flex;align-items:center;background:none;border:0;padding:0;cursor:pointer;line-height:1;letter-spacing:-.06em;white-space:nowrap;overflow:hidden}
    .bill button:focus-visible{outline-offset:0;outline-color:var(--accent)}
    .sum{top:8%;left:10%;width:81%;height:27%;color:var(--accent);border-bottom:1px dashed currentColor!important;justify-content:space-between}
    .sum span{overflow:hidden;text-overflow:ellipsis;letter-spacing:-.08em}
    .sum svg{width:12%;height:38%;flex:none;stroke:currentColor;fill:none}
    .sum:active span{opacity:.72}
    .line-item{width:100%;text-align:left}
    .line-item span{overflow:hidden;text-overflow:ellipsis}
    .line-item .name{max-width:67%}
    .line-item .money{max-width:30%}
    .line-item i{border-bottom:1px dotted currentColor;flex:1;opacity:.5;margin:.55em .26em 0;min-width:0}
    @container(aspect-ratio < 11/10){
      .stock{inset:0 0 46% 0}
      .bill{left:0;width:100%;height:48%;top:auto;bottom:0}
      .bill:before{left:0;bottom:calc(100% - 1px);top:auto;width:100%;height:1.9cqmin;mask:conic-gradient(from 135deg at top,black 90deg,transparent 0) 0 0/3.8cqmin 100% repeat-x}
      .menu{left:38%;width:56%;top:9%;height:82%}
      .sum{left:4%;top:10%;height:80%;width:30%;border:0!important;flex-direction:column;justify-content:center;gap:7%}
      .sum span{width:100%}
      .sum svg{height:16%;width:30%}
    }
  `)
  const slip=api.el('div',{class:'slip'},root)
  const stock=api.el('div',{class:'stock','aria-hidden':true},slip)
  const bill=api.el('div',{class:'bill'},slip)
  const sum=api.el('button',{class:'sum',type:'button'},bill)
  const total=api.el('span',{},sum)
  const arrow=api.svg('svg',{viewBox:'0 0 32 72','aria-hidden':true},sum)
  api.svg('path',{d:'M16 3V67M2 50L16 68 30 50','stroke-width':3},arrow)
  const list=api.el('div',{class:'menu',role:'group','aria-label':'Shop pieces'},bill)
  const rows=items.map((name,i)=>{
    const photo=api.el('img',{src:p.images?.[i%p.images?.length],alt:'',draggable:false},stock)
    const b=api.el('button',{type:'button',class:'line-item','aria-label':name+', '+p.currency+cost[i]},list)
    api.el('span',{class:'name'},b,name);api.el('i',{'aria-hidden':true},b)
    api.el('span',{class:'money'},b,cost[i])
    api.on(b,'pointerenter',e=>{if(e.pointerType==='mouse')preview(i)})
    api.on(b,'focus',()=>preview(i))
    api.on(b,'click',()=>{
      choose(i);preview(i)
      root.dispatchEvent(new CustomEvent('select',{detail:{index:i},bubbles:true,composed:true}))
    })
    api.on(b,'keydown',e=>{
      const j=order.indexOf(i)
      const k=({ArrowUp:(j+n-1)%n,ArrowDown:(j+1)%n,Home:0,End:n-1})[e.key]
      if(Number.isInteger(k)){e.preventDefault();rows[order[k]].b.focus({preventScroll:true})}
      if(e.key==='Escape')preview(chosen)
    })
    return {photo,b}
  })
  let sumSize=1
  function layout(w,h){
    const small=w<1.1*h
    sumSize=Math.min((small?.117:.116)*w,(small?.175:.156)*h)
    list.style.fontSize=Math.min((small?.05:.031)*w,(small?.29:.41)*h/n)+'px'
    rows.forEach(r=>{r.b.style.height=100/n+'%'})
    render(amount,ranks)
  }
  function render(levels,slots){
    amount=levels;ranks=slots
    const index=levels.indexOf(Math.max(...levels))
    let clip=0
    rows.forEach(({photo,b},i)=>{
      const q=levels[i]
      b.style.transform='translateY('+100*slots[i]+'%)'
      b.style.color=i===index?'var(--accent)':'var(--ink)'
      b.style.fontWeight=i===index?700:400
      photo.style.visibility=q?'visible':'hidden'
      photo.style.clipPath='inset(0 '+Math.max(0,1-clip-q)*100+'% 0 '+clip*100+'%)'
      photo.style.objectPosition=(50+(1-q)*(clip>.1?-14:14))+'% center'
      clip+=q
    })
    total.textContent=String(p.currency??'')+cost[index]
    sum.style.fontSize=sumSize*Math.min(1,4/total.textContent.length)+'px'
    const up=order===ascending
    arrow.style.transform=up?'rotate(180deg)':'none'
    sum.setAttribute('aria-label',total.textContent+'. Sort by price, '+(up?'highest':'lowest')+' first')
  }
  function choose(i){
    chosen=i;rows.forEach(({b},j)=>b.setAttribute('aria-pressed',String(i===j)))
  }
  function preview(i,resort=false){
    if(i===shown&&!resort)return
    shown=i
    const a=amount,b=levels(i),c=ranks,d=positions(order)
    api.tween(Math.min(resort?700:455,p.duration*.19),t=>{
      const u=t*t*(3-2*t)
      render(a.map((x,j)=>x+(b[j]-x)*u),c.map((x,j)=>x+(d[j]-x)*u))
    })
  }
  api.on(sum,'click',()=>{
    order=order===ascending?descending:ascending
    order.forEach(i=>list.appendChild(rows[i].b))
    preview(chosen,true)
  })
  api.on(list,'pointerleave',e=>{if(e.pointerType==='mouse')preview(chosen)})
  api.on(list,'focusout',e=>{if(!list.contains(e.relatedTarget))preview(chosen)})
  order.forEach(i=>list.appendChild(rows[i].b))
  choose(start);api.resize(layout)
  function seek(t){
    const u=Math.min(1,t*1.6),f=u*u*(3-2*u),v=Math.min(1,Math.max(0,(t-.48)*2.22)),g=v*v*(3-2*v)
    const a=levels(start),b=levels(Math.min(1,n-1)),c=positions(descending),d=positions(ascending)
    const next=v<.5?descending:ascending
    if(order!==next){order=next;order.forEach(i=>list.appendChild(rows[i].b))}
    render(a.map((x,i)=>x+(b[i]-x)*f),c.map((x,i)=>x+(d[i]-x)*g))
    choose(amount.indexOf(Math.max(...amount)));shown=f>0&&f<1||g>0&&g<1?-1:chosen
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
