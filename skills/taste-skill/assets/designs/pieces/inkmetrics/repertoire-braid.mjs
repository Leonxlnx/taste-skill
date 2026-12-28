export const meta={
  id:'repertoire-braid',title:'Repertoire braid',kind:'component',ratio:1.88,
  tags:['ranking','music','bump chart','print'],
  use:'Track the order of instruments by solo time through a sample suite. Each movement lists instruments from longest solo to shortest.',
  interaction:'Trace a ribbon or pick its name to follow one instrument. Arrow keys move through the parts in opening order.',
  defaults:{paper:'#edeee9',ink:'#191b20',accent:'#2449e8',font:'Barlow Condensed, Impact, sans-serif',duration:5700,
    selected:2,movements:[
      {label:'Prelude',order:['Flute','Cello','Piano','Viola']},
      {label:'Waltz',order:['Piano','Viola','Flute','Cello']},
      {label:'Canon',order:['Cello','Piano','Flute','Viola']},
      {label:'Air',order:['Viola','Cello','Piano','Flute']},
      {label:'Finale',order:['Piano','Cello','Viola','Flute']}
    ]}
}
export function mount(root,p,api){
  const movements=p.movements?.[0]?.order?.length?p.movements.slice(0,10):meta.defaults.movements
  const names=[...new Set(movements[0].order.map(String))].slice(0,8)
  const n=names.length
  const columns=movements.map(m=>[...new Set([...(m.order||[]).map(String).filter(a=>names.includes(a)),...names])])
  const m=columns.length, initial=Math.max(0,Math.min(n-1,Math.floor(+p.selected||0)))
  api.css(`
    .score{position:absolute;inset:0;user-select:none;touch-action:manipulation}
    .score svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
    .part{position:absolute;left:2%;width:21%;padding:0 1.8% 0 0;background:none;border:0;text-align:right;font-weight:600;line-height:1;text-transform:uppercase;letter-spacing:-.035em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
    .part[aria-pressed=true]{color:var(--accent)}
    .part:hover{text-decoration:underline;text-underline-offset:.1em}
    .movement{position:absolute;top:6.5%;font:500 min(2.1cqw,3.8cqh)/1.2 'DM Sans',sans-serif;letter-spacing:-.03em;transform:translate(-50%,-50%);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
    .track{cursor:pointer;outline:none}
    .score text{font-weight:600;font-variant-numeric:tabular-nums}
    @container(aspect-ratio < 1){.movement{font-size:2.8cqw}.part{left:1%;width:22%;padding-right:1%}}
  `)
  const holder=api.el('div',{class:'score',role:'group','aria-label':'Solo time ranked by movement, longest first'},root)
  const s=api.svg,svg=s('svg',{'aria-hidden':true},holder)
  const plane=s('g',{},svg)
  const current=s('g',{},svg)
  const headings=movements.map(({label})=>api.el('span',{class:'movement'},holder,label))
  let active=initial,progress=1
  const rows=names.map((name,i)=>{
    const rank=columns.map(col=>col.indexOf(name))
    const button=api.el('button',{class:'part',type:'button','aria-label':name+', '+rank.map((r,j)=>movements[j].label+' '+(r+1)).join(', ')},holder,name)
    const group=s('g',{class:'track',fill:'none','stroke-linecap':'round'},plane)
    const under=s('path',{stroke:p.paper},group)
    const stripe=s('path',{stroke:p.ink},group)
    const inset=s('path',{stroke:p.paper},group)
    const hit=s('path',{stroke:'transparent','pointer-events':'stroke'},group)
    const points=rank.map((r,j)=>{
      const mark=s('g',{},group)
      const disc=s('circle',{},mark)
      const numeral=s('text',{'text-anchor':'middle',fill:p.paper,dy:'.34em'},mark,r+1)
      return {mark,disc,numeral}
    })
    api.on(group,'click',()=>pick(i))
    api.on(button,'click',()=>pick(i))
    api.on(button,'keydown',e=>{
      const k={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[e.key]
      if(typeof k==='number'){
        e.preventDefault();const next=(k+n)%n
        rows[next].button.focus({preventScroll:true});pick(next)
      }
    })
    return {button,group,rank,under,stripe,inset,hit,points}
  })
  const overlay=s('g',{'pointer-events':'none'},current)
  const color=s('path',{stroke:p.accent,fill:'none','stroke-linecap':'round',pathLength:1},overlay)
  const cut=s('path',{stroke:p.paper,fill:'none','stroke-linecap':'round',pathLength:1},overlay)
  const stamps=s('g',{'pointer-events':'none'},current)
  function layout(w,h){
    const W=Math.max(w,1),H=Math.max(h,1)
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`)
    const step=.84*H/n
    const x=j=>W*(.266+(m<2?.33:.653*j/(m-1)))
    const y=k=>.119*H+(k+.5)*step
    const r=Math.min(.034*W,step*.235,.205*W/Math.max(1,m-1))
    headings.forEach((g,j)=>{
      g.style.left=x(j)+'px';g.style.maxWidth=(m===1?.7:.63/(m-1))*W+'px'
    })
    rows.forEach(({button,rank,under,stripe,inset,points,hit},i)=>{
      button.style.top=(y(i)-step*.45)+'px';button.style.height=step*.9+'px'
      button.style.fontSize=Math.min(.066*W,.42*step,.45*W/Math.max(6,names[i].length))+'px'
      let d=`M${x(0)} ${y(rank[0])}`
      for(let j=1;j<m;j++){
        const a=x(j-1),b=x(j),dx=(b-a)*.49
        d+=`C${a+dx} ${y(rank[j-1])} ${b-dx} ${y(rank[j])} ${b} ${y(rank[j])}`
      }
      for(const [path,size] of [[under,1.31],[stripe,.89],[inset,.13],[hit,1.6]]){
        path.setAttribute('d',d);path.setAttribute('stroke-width',size*r)
      }
      points.forEach(({mark,disc,numeral},j)=>{
        mark.setAttribute('transform',`translate(${x(j)} ${y(rank[j])})`)
        disc.setAttribute('r',r)
        numeral.setAttribute('font-size',r*1.52)
      })
    })
    color.setAttribute('stroke-width',r*.89);cut.setAttribute('stroke-width',r*.13)
    paint(active,progress,true)
  }
  function paint(index,t,force=false){
    if(index!==active||force){
      active=index
      for(const [i,row] of rows.entries()){
        row.button.setAttribute('aria-pressed',String(i===index))
        plane.appendChild(row.group)
        row.points.forEach(({mark,disc})=>{disc.setAttribute('fill',p.ink);row.group.appendChild(mark)})
      }
      const row=rows[index]
      plane.appendChild(row.group)
      for(const path of [color,cut])path.setAttribute('d',row.stripe.getAttribute('d')||'')
      for(const point of row.points)stamps.appendChild(point.mark)
    }
    progress=t
    for(const path of [color,cut])path.setAttribute('stroke-dasharray',t+' 1')
    rows[index].points.forEach(({disc},j)=>disc.setAttribute('fill',j<=t*(m-1)+.0001?p.accent:p.ink))
  }
  function pick(index){
    api.tween(750,t=>paint(index,1-(1-t)**2))
    root.dispatchEvent(new CustomEvent('select',{detail:{index},bubbles:true,composed:true}))
  }
  api.resize(layout)
  function seek(t){
    const k=Math.min(n-1,Math.floor(t*n))
    const v=Math.min(1,(t*n-k)*1.24)
    paint((initial+1+k)%n,1-(1-v)**2)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
