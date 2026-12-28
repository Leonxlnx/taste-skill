export const meta={
  id:'tone-pair',title:'Tone pair',kind:'component',
  tags:['duotone','photography','spot colour','image processing'],
  use:'Map the light and dark ends of a photograph to two independently chosen colours.',
  interaction:'Choose samples under Shadows and Highlights. The arrows move through the colours in a row. Escape restores the original pair.',
  ratio:1.35,defaults:{paper:'#faf9f2',ink:'#213353',accent:'#ffd9af',font:'Space Grotesk, Arial, sans-serif',
    images:['@people/0'],shadows:['#473434','#7d1f39','#004b3f','#302151'],highlights:['#f9f8ee','#f5aeae','#c5dcf5','#dce984'],duration:3300}
}

export function mount(root,p,api){
  api.css(`
    .print{position:absolute;inset:2.4cqmin;display:grid;grid-template-columns:56fr 44fr}
    .portrait{position:relative;overflow:hidden}
    .portrait img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%;filter:url(#wp-pair-map)}
    .filters{position:absolute;inset:0;pointer-events:none}
    .colours{display:grid;grid-template-rows:1fr 1fr}
    .panel{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 12%;
      font-size:min(2.07cqw,3.8cqh)}
    .key{font-size:.87em;letter-spacing:-.02em;font-weight:500}
    .value{font-size:2.85em;font-weight:500;line-height:1.12;letter-spacing:-.065em;font-variant-numeric:tabular-nums}
    .palette{display:flex;gap:.2em;width:100%;margin-top:1.4em}
    .chip{flex:1;padding:0;height:min(6cqw,10cqh);border:0;position:relative;cursor:pointer;background:transparent}
    .chip:before{content:'';position:absolute;inset:12% 0 12%;background:var(--swatch);outline:1px solid color-mix(in srgb,currentColor 20%,transparent)}
    .chip[aria-pressed=true]:before,.chip:hover:before{inset:4% 0;outline-color:currentColor}
    .chip svg{position:absolute;inset:26%;width:48%;height:48%;visibility:hidden}
    .chip[aria-pressed=true] svg{visibility:visible}
    @container (aspect-ratio < 11/10){
      .print{grid-template-columns:100%;grid-template-rows:64% 36%}
      .colours{grid-template-columns:1fr 1fr;grid-template-rows:100%}
      .panel{font-size:min(3.35cqw,3.6cqh);padding:0 9%}
      .value{font-size:2.35em}
      .palette{margin-top:1.05em}
      .chip{height:min(9cqw,10cqh)}
    }
  `)
  const proof=api.el('div',{class:'print'},root)
  const photo=api.el('div',{class:'portrait'},proof)
  const svg=api.svg('svg',{class:'filters',width:0,height:0,'aria-hidden':true},photo)
  const filter=api.svg('filter',{id:'wp-pair-map',x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'},api.svg('defs',{},svg))
  const matrix=api.svg('feColorMatrix',{type:'matrix'},filter)
  api.el('img',{src:p.images?.[0],alt:'Two-colour photograph',draggable:false},photo)
  const colours=api.el('div',{class:'colours'},proof)
  const valid=s=>/^#[\da-f]{6}$/i.test(s)
  const palette=(first,rest,fallback)=>[valid(first)?first:fallback,...(Array.isArray(rest)?rest.filter(valid):[])].slice(0,7)
  const pools=[palette(p.ink,p.shadows,meta.defaults.ink),palette(p.accent,p.highlights,meta.defaults.accent)]
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  const asHex=color=>'#'+color.map(c=>Math.round(c).toString(16).padStart(2,'0')).join('').toUpperCase()
  const resolve=ids=>ids.map((n,i)=>rgb(pools[i][n]))
  let ids=[0,0],pair=resolve(ids)
  const rows=pools.map((options,r)=>{
    const label=r?'Highlights':'Shadows'
    const panel=api.el('div',{class:'panel'},colours)
    api.el('span',{class:'key'},panel,label)
    const value=api.el('div',{class:'value'},panel)
    const group=api.el('div',{class:'palette',role:'group','aria-label':label},panel)
    const buttons=options.map((color,i)=>{
      const button=api.el('button',{class:'chip',type:'button','aria-label':label+' '+color,title:color},group)
      button.style.setProperty('--swatch',color)
      const mark=api.svg('svg',{viewBox:'0 0 16 16','aria-hidden':true},button)
      api.svg('path',{d:'M1.5 8 6.5 13 14.5 3',stroke:'currentColor',fill:'none','stroke-width':1.6},mark)
      api.on(button,'click',()=>choose(r,i))
      api.on(button,'keydown',e=>{
        if(e.key==='Escape')return choose(r,0,true)
        const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key]
        const target=step?(i+options.length+step)%options.length:e.key==='Home'?0:e.key==='End'?options.length-1:-1
        if(target<0)return
        e.preventDefault()
        buttons[target].focus({preventScroll:true})
        choose(r,target)
      })
      return button
    })
    return {panel,value,buttons}
  })
  function render(next){
    pair=next
    const [dark,light]=pair
    // Each output channel is its low endpoint plus luminance times the distance to the high endpoint.
    const values=dark.flatMap((c,i)=>{
      const delta=(light[i]-c)/255
      return [.2126*delta,.7152*delta,.0722*delta,0,c/255]
    })
    matrix.setAttribute('values',values.concat([0,0,0,1,0]).join(' '))
    rows.forEach(({panel,value,buttons},r)=>{
      const col=pair[r]
      panel.style.background=asHex(col)
      panel.style.color=col[0]*.299+col[1]*.587+col[2]*.114>146?'#141414':'#ffffff'
      value.textContent=asHex(col)
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===ids[r])))
    })
  }
  function blend(a,b,t){
    render(a.map((col,i)=>col.map((v,j)=>v+(b[i][j]-v)*t)))
  }
  function choose(row,index,reset=false){
    ids=reset?[0,0]:ids.map((n,r)=>r===row?index:n)
    const from=pair,to=resolve(ids)
    api.tween(360,t=>blend(from,to,t*t*(3-2*t)))
    root.dispatchEvent(new CustomEvent('select',{detail:{index,row,colors:to.map(asHex)},bubbles:true,composed:true}))
  }
  function seek(t){
    const path=[[0,0],[2,0],[2,3],[3,4]].map(key=>key.map((v,i)=>v%pools[i].length))
    const i=Math.min(2,Math.floor(t*3)),x=Math.min(1,Math.max(0,(t*3-i-.11)*1.5))
    ids=path[x>=.5?i+1:i]
    blend(resolve(path[i]),resolve(path[i+1]),x*x*(3-2*x))
  }
  render(pair)
  return {seek,play(){api.tween(p.duration,seek)}}
}
