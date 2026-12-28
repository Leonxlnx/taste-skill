export const meta = {
  id:'wire-order', title:'Wire order', kind:'component',
  tags:['dependencies','workflow','drag','build system'],
  use:'Lay out a site build without changing which files feed each transform.',
  interaction:'Drag the middle jobs up or down. The arrow keys swap neighbours. Untangle removes wire crossings and Restore brings the previous arrangement back.',
  ratio:1.64, defaults:{
    paper:'#15171c',ink:'#f3f5fa',accent:'#acbaff',font:'DM Sans, system-ui, sans-serif',
    files:['cover.tif','body.otf','index.md','theme.scss'], jobs:['Resize','Subset','Render','Compile'],
    target:'dist/',duration:2450
  }
}

export function mount(root,p,api) {
  api.css(`
    .field{position:absolute;inset:0;user-select:none;--unit:min(1cqw,1.65cqh);font-size:min(2.15cqw,4.2cqh)}
    svg{display:block;overflow:visible}
    .lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .file,.job,.package{position:absolute;top:0;transform:translateY(-50%);display:flex;align-items:center;gap:.55em;white-space:nowrap;letter-spacing:-.03em}
    .file{left:4%;width:18%;font-size:.92em}
    .file svg{width:1.35em;flex:none;color:var(--wire)}
    span{overflow:hidden;text-overflow:ellipsis;min-width:0}
    .job{border:0;width:19%;height:min(7.7cqw,12cqh);padding:0 1.4cqw 0 1.05cqw;border-radius:calc(1.3 * var(--unit));background:color-mix(in srgb,var(--ink) 9%,var(--paper));font-weight:550;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 9%,transparent),0 .25em .6em #0002;cursor:grab;touch-action:none}
    .job svg{color:var(--wire);width:1.25em;flex:none}
    .job::before,.job::after{content:'';position:absolute;left:0;top:50%;width:.41em;aspect-ratio:1;border-radius:50%;background:var(--wire);transform:translate(-50%,-50%);box-shadow:0 0 0 .11em var(--paper)}
    .job::after{left:100%}
    .job:hover,.job:focus-visible,.moving{background:color-mix(in srgb,var(--wire) 16%,var(--paper));box-shadow:inset 0 0 0 1.4px var(--wire)}
    .moving{cursor:grabbing;z-index:3}
    .job i{margin-left:auto;background:radial-gradient(circle,currentColor .06em,transparent .08em) 0 0/.26em .26em;width:.52em;height:.8em;opacity:.5;flex:none}
    .package{left:81%;width:17%;font-size:1.12em;font-weight:650}
    .package svg{width:1.45em;color:var(--ink);flex:none}
    footer{position:absolute;bottom:6%;inset-inline:0;display:flex;align-items:center;justify-content:center;gap:1.15em;font-size:min(1.83cqw,3.8cqh)}
    output{font-variant-numeric:tabular-nums;opacity:.66}
    footer button{display:flex;align-items:center;gap:.54em;cursor:pointer;background:var(--accent);border:0;border-radius:.64em;color:var(--paper);font-weight:680;min-width:8.2em;justify-content:center;padding:.65em .87em}
    footer svg{width:1.15em}
    footer button:hover{background:var(--ink)}
    @container (max-aspect-ratio: 6/5){
      .field{font-size:min(3.12cqw,3.67cqh)}
      .file{flex-direction:column;gap:.48em;align-items:start;left:5%;width:21%}
      .file svg{width:1.7em}
      .file span{max-width:100%}
      .job{width:23%;height:12cqw;gap:.3em;padding:0 1.6cqw;border-radius:1.9cqw}
      .job i{display:none}
      .package{flex-direction:column;width:16%;font-size:1em}
      .package span{max-width:100%}
      .package svg{width:2em}
      footer{font-size:3.3cqw}
    }
  `)
  const field=api.el('div',{class:'field'},root)
  const svg=api.svg('svg',{class:'lines','aria-hidden':true,preserveAspectRatio:'none'},field)
  const colors=['#83d7ca',p.accent,'#f3bb91','#ed9ecd']
  const defs=['M4 3h10l6 6v12H4Z M14 3v6h6','M3 19V5h18v14ZM3 17l5-6 4 4 4-5 5 7 M15.5 8h.1',
    'M5 8V5h14v3 M12 5v14 M9 19h6','M3 5h18v14H3Z M7 9h10M7 12h10M7 15h6','M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16']
  const icon=(parent,d)=>{
    const g=api.svg('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true},parent)
    api.svg('path',{d},g)
    return g
  }
  const set=(el,name,v)=>el.setAttribute(name,v)
  const nodes=colors.map((color,i)=>{
    const wire=api.svg('g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},svg)
    const gap=api.svg('path',{stroke:'var(--paper)'},wire)
    const path=api.svg('path',{stroke:color},wire)
    const src=api.svg('circle',{fill:color},wire)
    const file=api.el('div',{class:'file'},field)
    const name=p.files?.[i] || meta.defaults.files[i], job=p.jobs?.[i] || meta.defaults.jobs[i]
    file.style.setProperty('--wire',color)
    const sheet=icon(file,defs[0])
    api.svg('path',{d:'M8 13h8M8 16h6'},sheet)
    api.el('span',{title:name},file,name)
    const button=api.el('button',{class:'job',type:'button',title:job+' · Drag to reorder'},field)
    button.style.setProperty('--wire',color)
    icon(button,defs[i+1])
    api.el('span',{},button,job)
    api.el('i',{'aria-hidden':true},button)
    return {wire,gap,path,src,file,name,button,job}
  })
  const pkg=api.el('div',{class:'package'},field)
  icon(pkg,'M2 5h7l3 3h10v12H2ZM2 11h20')
  api.el('span',{},pkg,p.target)
  const footer=api.el('footer',{},field)
  const count=api.el('output',{'aria-live':'off'},footer)
  const action=api.el('button',{type:'button'},footer)
  const symbol=icon(action,'').firstChild
  const label=api.el('span',{},action)
  const original=[1,3,0,2], sorted=[0,1,2,3]
  let w=1,h=1,order=original.slice(), backup=original.slice(), picked=null, focus=-1
  const pos=rows=>sorted.map(i=>[rows.indexOf(i),0])
  let layout=pos(order)
  const y=k=>(.139+k*.188)*h
  const clamp=x=>Math.min(3,Math.max(0,x))
  const announce=i=>root.dispatchEvent(new CustomEvent('select',{detail:{index:i,order:[...order]},bubbles:true,composed:true}))
  function draw(loc){
    layout=loc
    const compact=w/h<=1.2, a=compact?.276:.236, b=compact?.23:.19, cx=compact?.541:.523, end=compact?.805:.792
    const sw=Math.min(w*.0031,h*.0052), middle=y(1.5)
    pkg.style.top=middle+'px'
    const rows=[...sorted].sort((a,b)=>loc[a][0]-loc[b][0])
    let pairs=0
    nodes.forEach(({button,file,gap,path,src,wire,job,name},i)=>{
      const [row,offset]=loc[i], x=(cx+offset-b*.5)*w, r=x+b*w
      const top=y(i), to=y(row), start=a*w, last=end*w, sink=middle+(row-1.5)*sw*2.35
      file.style.top=top+'px'
      button.style.left=x+'px'
      button.style.top=to+'px'
      const d='M'+start+' '+top+' C'+(start+(x-start)*.48)+' '+top+' '+(x-(x-start)*.48)+' '+to+' '+x+' '+to+
        ' M'+r+' '+to+' C'+(r+.6*(last-r))+' '+to+' '+(last-.55*(last-r))+' '+sink+' '+last+' '+sink
      set(gap,'d',d); set(gap,'stroke-width',sw*3.6)
      set(path,'d',d); set(path,'stroke-width',sw*(focus===i?1.52:1))
      set(src,'cx',start);set(src,'cy',top);set(src,'r',sw*1.35)
      wire.style.opacity=focus===i||focus<0?'1':'.28'
      const index=rows.indexOf(i)
      set(button,'aria-label',job+' from '+name+', row '+(index+1)+' of 4. Use arrow keys to reorder.')
      pairs+=rows.slice(0,index).filter(j=>j>i).length
    })
    count.textContent=pairs+' crossing'+(pairs===1?'':'s')
    label.textContent=pairs?'Untangle':'Restore'
    set(symbol,'d',pairs?'M3 6h18M3 12h18M3 18h18M7 4 5 6l2 2M17 10l2 2-2 2M7 16l-2 2 2 2':'M8 4 3 9l5 5M3 9h11a6 6 0 0 1 0 12h-2')
  }
  function paths(initial,goal){
    const chain=[initial.slice()]
    for(let i=0;i<4;i++){
      const rows=chain.at(-1).slice()
      for(let j=rows.indexOf(goal[i]);j>i;j--){
        ;[rows[j],rows[j-1]]=[rows[j-1],rows[j]]
        chain.push(rows.slice())
      }
    }
    return chain
  }
  function sample(chain,t){
    const u=t*(chain.length-1), k=Math.floor(u), f=(1-Math.cos((u-k)*Math.PI))/2
    const a=chain[k], b=chain[k+1]||a
    order=(f<.5?a:b).slice()
    draw(sorted.map(i=>{
      const from=a.indexOf(i), delta=b.indexOf(i)-from
      const arc=Math.min(1,1.65*Math.sin(Math.PI*(u-k)))
      return [from+delta*f,delta*arc*(w/h<=1.2?.125:.11)]
    }))
  }
  function rearrange(rows,index){
    const chain=paths(order,rows)
    if(order.some((n,k)=>n!==k))backup=order.slice()
    api.tween(350*Math.max(1,chain.length-1),t=>{
      sample(chain,t)
      if(t===1)announce(index)
    })
  }
  api.on(action,'click',()=>rearrange(order.every((i,j)=>i===j)?backup:sorted,order[0]))
  const move=(rows,i,k)=>{
    const result=rows.filter(v=>v!==i)
    result.splice(k,0,i)
    return result
  }
  nodes.forEach(({button},i)=>{
    const highlight=k=>{if(!picked){focus=k;draw(layout)}}
    api.on(button,'pointerenter',()=>highlight(i))
    api.on(button,'pointerleave',()=>highlight(-1))
    api.on(button,'pointerdown',e=>{
      if(e.button!==0||picked)return
      api.stop()
      picked={id:e.pointerId,i,origin:e.clientY,start:order.slice(),row:layout[i][0]}
      focus=i
      button.setPointerCapture(e.pointerId)
      button.classList.add('moving')
    })
    api.on(button,'pointermove',e=>{
      if(!picked||e.pointerId!==picked.id)return
      const at=clamp(picked.row+(e.clientY-picked.origin)/(.188*field.getBoundingClientRect().height))
      order=move(picked.start,i,Math.round(at))
      const here=pos(order)
      here[i]=[at,.055*Math.sin(Math.abs(at-Math.round(at))*Math.PI)]
      draw(here)
    })
    const release=e=>{
      if(!picked||e.pointerId!==picked.id)return
      if(e.type==='pointercancel')order=picked.start
      else if(picked.start.some((n,k)=>n!==k))backup=picked.start
      picked=null;focus=-1
      button.classList.remove('moving')
      const a=layout,b=pos(order)
      api.tween(170,t=>draw(a.map(([v,x],j)=>[b[j][0]+(v-b[j][0])*(1-t)**3,x*(1-t)**3])))
      announce(i)
    }
    api.on(button,'lostpointercapture',release)
    api.on(button,'pointerup',release)
    api.on(button,'pointercancel',release)
    api.on(button,'keydown',e=>{
      const k=order.indexOf(i)
      const next={ArrowDown:k+1,ArrowRight:k+1,ArrowUp:k-1,ArrowLeft:k-1,Home:0,End:3}[e.key]
      if(next==null||picked)return
      e.preventDefault()
      rearrange(move(order,i,clamp(next)),i)
    })
    api.on(button,'click',e=>{if(!e.detail&&!picked)rearrange(move(order,i,(order.indexOf(i)+1)%4),i)})
  })
  api.resize((width,height)=>{w=width||1;h=height||1;set(svg,'viewBox','0 0 '+w+' '+h);draw(layout)})
  const demo=[[1,3,0,2],[1,0,3,2],[0,1,3,2],[0,1,2,3]]
  const seek=t=>{backup=original.slice();sample(demo,Math.min(1,Math.max(0,(t-.055)/.87)))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
