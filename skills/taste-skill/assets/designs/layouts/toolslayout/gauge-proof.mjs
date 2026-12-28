export const meta = {
  id:'gauge-proof', title:'Gauge • Two-axis proof', kind:'layout', brand:'Gauge',
  role:'chooser', parts:['counterform'], ratio:1.55,
  tags:['foundry','lettering','type design','typography','comparison'],
  use:'Compare the shape of one lowercase character against a whole line of companion capitals as the cut changes.',
  interaction:'Drag the dot through the letters, scrub either number or focus a value and use the arrow keys. Pin an outline, change the cut and compare the two wordmarks.',
  defaults:{brandName:'Gauge',paper:'#e3ec60',ink:'#171914',accent:'#bf2252',font:'"Manrope",sans-serif',weight:64,aperture:58,duration:5200}
}

// Lettering for the spine. Vertical strokes, overshoots, joins and open
// terminals are drawn on a common 100-unit cap height.
function capitals(weight,aperture){
  const u=Math.min(1,Math.max(0,weight*.01)),v=Math.min(1,Math.max(0,aperture*.01))
  const w=5+23*u,h=w*.81,c=41.5,b=41.5-w,gap=10+19*v
  const g=[
    'M',83,49-gap,
    'C',81,8,66,-1.3,c,-1.3,'C',13,-1.3,0,15,0,50,
    'C',0,85,13,101.3,41,101.3,'C',52,101.3,62,99,68,92,
    'L',70,100,'H',83,'V',48+v*5,'H',42+v*6,'V',48+v*5+h*.78,'H',83-w*.79,
    'Q',83-w*.79,101-h,42,101-h,
    'C',w+5,101-h,w,70,w,50,'C',w,29,w+3,h-1,c,h-1,
    'Q',c+b*.92,h-1,83-w,49-gap,'Z'
  ].join(' ')
  const cross=71-13*v,diag=.9*w
  const a=[
    'M0 100L',42.5-w*.6,0,'H',42.5+w*.6,'L85 100H',85-diag,
    'L',85-diag-(100-cross-h*.6)*.28,cross+h*.6,
    'H',diag+(100-cross-h*.6)*.28,'L',diag,100,'Z',
    'M',diag+(100-cross+h*.32)*.285,cross-h*.32,
    'L42.5',6+w*.36,'L',85-diag-(100-cross+h*.32)*.285,cross-h*.32,'Z'
  ].join(' ')
  const bowl=64+v*6
  const uShape=[
    'M0 0H',w,'V',bowl,
    'Q',w,101-h,41,101-h,'Q',82-w,101-h,82-w,bowl,'V0H82V63',
    'Q82 101.3 41 101.3Q0 101.3 0 63Z'
  ].join(' ')
  const mid=48-v*3
  const e=[
    'M0 0H72V',h,'H',w,'V',mid-h*.44,'H',68-10*v,
    'V',mid+h*.44,'H',w,'V',100-h,'H73V100H0Z'
  ].join(' ')
  return [g,a,uShape,g,e]
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .sheet{position:absolute;inset:0;background:var(--paper);--band:21.5cqw;--ledge:11cqh;
      font-family:var(--font);color:var(--ink);overflow:hidden}
    .spine{position:absolute;inset:0 auto 0 0;width:var(--band);background:var(--ink);color:var(--paper)}
    .title{position:absolute;left:50%;top:50%;width:95cqh;height:calc(var(--band)*.795);
      transform:translate(-50%,-50%) rotate(-90deg);overflow:visible}
    .work{position:absolute;left:var(--band);right:0;top:3cqh;bottom:var(--ledge)}
    .store{position:absolute;left:calc(var(--band) + (100cqw - var(--band))*.075);bottom:4.7cqh;
      display:flex;align-items:center;gap:.68em;padding:.6em 0;border:none;background:none;cursor:pointer;
      font:650 clamp(14px,min(1.62cqw,2.52cqh),44px)/1.15 var(--font);letter-spacing:-.036em;color:inherit;
      max-width:calc((100cqw - var(--band))*.85)}
    .store svg{width:1.34em;height:1.34em;flex:none}
    .store[aria-pressed="true"] .impression{stroke:var(--accent);fill:var(--accent)}
    .store:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    .store span{text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
    .ghost{pointer-events:none;stroke:var(--accent);fill:none}
    @media (hover:hover) and (pointer:fine){.store:hover span{text-decoration:underline;text-underline-offset:.2em}}
    @container(max-aspect-ratio:1/1){
      .sheet{--band:min(39cqw,23cqh);--ledge:9cqh}
      .spine{inset:0 0 auto;width:100%;height:var(--band)}
      .title{width:93cqw;height:calc(var(--band)*.785);transform:translate(-50%,-50%)}
      .work{top:var(--band);left:0}
      .store{left:9%;bottom:2.6cqh;font-size:clamp(14px,min(4cqw,2.24cqh),35px);max-width:82%}
    }
    @container(min-aspect-ratio:2/1){
      .sheet{--band:18cqw}
      .store{left:calc(var(--band) + (100cqw - var(--band))*.14)}
    }
  `)
  const sheet=api.el('section',{class:'sheet','aria-label':brandName+' type specimen'},root)
  const spine=api.el('div',{class:'spine'},sheet)
  const title=api.svg('svg',{class:'title',viewBox:'0 -2 425 104',preserveAspectRatio:'none',role:'img','aria-label':brandName},spine)
  function fitName(width,height,cx,cy){
    const meter=api.el('canvas').getContext('2d')
    meter.font='900 100px Archivo, Arial, sans-serif'
    const text=brandName.toUpperCase()
    const cuts=Array.from(text.matchAll(/\s+/gu))
    let rows=[text]
    if(cuts.length&&meter.measureText(text).width>165*width/height){
      const cut=cuts.reduce((a,b)=>Math.abs(a.index-text.length/2)<Math.abs(b.index-text.length/2)?a:b)
      rows=[text.slice(0,cut.index),text.slice(cut.index+cut[0].length)]
    }
    const boxes=rows.map(row=>meter.measureText(row))
    const rise=Math.max(.74,...boxes.map(b=>b.actualBoundingBoxAscent/100))
    const fall=Math.max(.035,...boxes.map(b=>b.actualBoundingBoxDescent/100))
    const pitch=rise+fall+.055,stack=pitch*rows.length-.055
    const widths=boxes.map((b,i)=>Math.max(.15,b.width/100-.045*Array.from(rows[i]).length))
    const longest=Math.max(...widths),size=Math.min(height/stack,1.22*width/longest)
    const unit=Math.min(size*1.065,width/longest)
    return rows.map((row,i)=>({text:row,attrs:{x:cx,y:cy+size*(rise+pitch*i-stack/2),
      'font-size':size,'font-weight':900,'font-family':'Archivo,Arial,sans-serif','letter-spacing':'-.045em',
      'text-anchor':'middle',textLength:unit*widths[i],lengthAdjust:'spacingAndGlyphs'}}))
  }
  const rows=brandName===meta.brand?null:fitName(411,93,212.5,50)
  const makeLine=(attrs)=>{
    const line=api.svg('g',{'fill-rule':'evenodd',...attrs},title)
    if(rows)return rows.map(row=>api.svg('text',{...row.attrs,visibility:'hidden','vector-effect':'non-scaling-stroke'},line,row.text))
    return [0,87,174,262,352].map(x=>api.svg('path',{transform:'translate('+x+' 0)','vector-effect':'non-scaling-stroke'},line))
  }
  const letters=makeLine({fill:'currentColor'})
  const outline=makeLine({class:'ghost','stroke-width':2,'stroke-linejoin':'round'})
  const host=api.el('div',{class:'work'},sheet)
  const pin=api.el('button',{class:'store',type:'button','aria-pressed':'false'},sheet)
  const icon=api.svg('svg',{viewBox:'0 0 28 28',fill:'none',stroke:'currentColor','stroke-width':1.9,'aria-hidden':'true'},pin)
  api.svg('path',{d:'M17 7V2H2V17H7'},icon)
  api.svg('path',{d:'M10 10H25V25H10Z',class:'impression'},icon)
  const caption=api.el('span',{},pin,'Pin an outline')
  // The custom specimen uses weight, width and tracking. Its pinned line keeps its own settings.
  const shape=(weight,aperture)=>rows?{weight,aperture}:capitals(weight,aperture)
  let state=shape(+p.weight,+p.aperture),pinned=false
  const paint=(nodes,shapes)=>nodes.forEach((node,i)=>{
    if(!rows){node.setAttribute('d',shapes?.[i]||'');return}
    node.setAttribute('visibility',shapes?'visible':'hidden')
    if(!shapes)return
    const u=Math.min(1,Math.max(0,shapes.weight*.01||0))
    const v=Math.min(1,Math.max(0,shapes.aperture*.01||0))
    node.setAttribute('font-weight',Math.round(100+800*u))
    node.style.fontVariationSettings='"wdth" '+(62+63*v)
    node.setAttribute('letter-spacing',(-.06+.075*v)+'em')
    node.setAttribute('textLength',rows[i].attrs.textLength*(.82+.18*v))
  })
  api.on(pin,'click',()=>{
    pinned=!pinned
    paint(outline,pinned?state:null)
    pin.setAttribute('aria-pressed',String(pinned))
    caption.textContent=pinned?'Clear outline':'Pin an outline'
  })
  api.on(host,'counterformchange',event=>{
    const {weight,aperture}=event.detail
    state=shape(weight,aperture)
    paint(letters,state)
  })
  paint(letters,state)
  const child=api.part('counterform',host,{weight:p.weight,aperture:p.aperture,paper:p.paper,
    ink:p.ink,accent:p.accent,font:p.font,duration:p.duration})
  return {seek:t=>child.seek(t),play:()=>child.play()}
}
