export const meta={
  id:'slipleaf-press',title:'Pressed between pages',brand:'SlipLeaf Press',kind:'layout',role:'ending',
  parts:['botanical-bindery'],ratio:1.55,tags:['souvenir','bookmarks','garden','photography','PDF'],
  use:'Finish a botanical photo essay by building a personal set of paper bookmarks. The PDF fits up to five on an A4 sheet with trim marks and photo credits.',
  interaction:'Pull a volume open or use the arrows. Add or remove its bookmark, or press a bookmark to put it back. Save the finished set for printing.',
  defaults:{brandName:'SlipLeaf Press',paper:'#edb9cd',ink:'#162f28',accent:'#e3fa87',font:'Newsreader, Georgia, serif',
    images:['@garden/3','@garden/0','@garden/2','@garden/4','@garden/1'],
    volumes:['Peony','Calla','Fern','Banana','Arum'],
    credits:['Z3lvs','Bernard Spragg','Rowan Heuvel','Gkm563','Erwin Bosman'],
    keep:[0,1,3],duration:3400}
}

// One high-resolution, colour-managed-by-the-browser proof is placed at a fixed
// physical size on an A4 page. Binary stream lengths and xref positions are bytes.
function pressPage(jpeg,width,height,BlobClass){
  const chunks=[],offsets=[0],bytes=new TextEncoder()
  let cursor=0
  function append(text){
    const piece=typeof text==='string'?bytes.encode(text):text
    chunks.push(piece);cursor+=piece.byteLength
  }
  function object(id,text){offsets[id]=cursor;append(id+' 0 obj\n'+text)}
  append('%PDF-1.4\n%âãÏÓ\n')
  object(1,'<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n')
  object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.276 841.89] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>\nendobj\n')
  object(4,'<< /Type /XObject /Subtype /Image /Width '+width+' /Height '+height+
    ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.byteLength+' >>\nstream\n')
  append(jpeg);append('\nendstream\nendobj\n')
  const w=width*72/304.8,h=height*72/304.8
  const transform='q '+w.toFixed(5)+' 0 0 '+h.toFixed(5)+' '+((595.276-w)/2).toFixed(5)+' '+((841.89-h)/2).toFixed(5)+' cm /Sheet Do Q\n'
  object(5,'<< /Length '+bytes.encode(transform).length+' >>\nstream\n'+transform+'endstream\nendobj\n')
  const xref=cursor
  append('xref\n0 6\n0000000000 65535 f \n')
  for(const off of offsets.slice(1))append(String(off).padStart(10,'0')+' 00000 n \n')
  append('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n')
  return new BlobClass(chunks,{type:'application/pdf'})
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .desk{position:absolute;inset:0;isolation:isolate;overflow:hidden;
      background:linear-gradient(123deg,#ffffff24,transparent 58%,#41201219)}
    .shelf{position:absolute;left:2.9%;right:2.9%;top:36%;height:66%;transform-origin:50% 100%;
      transform:perspective(220cqw) rotateX(5deg) rotateZ(-1.45deg);box-shadow:0 -.11cqw .13cqw #fff6,
      -.23cqw .45cqw .4cqw #26191852,-.65cqw 1.4cqw 1.7cqw #30141742}
    .shelf:before{content:'';position:absolute;inset:-1.1cqh .12cqw 100%;
      background:repeating-linear-gradient(#edebd5 0 1px,#c3bea2 1.3px 1.8px);transform:skewX(-35deg);transform-origin:0 100%}
    .books{position:absolute;inset:0}
    .mark{position:absolute;top:3%;height:28%;left:4%;width:29%;display:flex;align-items:center;
      gap:.16em;font-size:min(6.6cqw,10cqh);font-weight:550;letter-spacing:-.088em;line-height:.81}
    .mark svg{display:block;width:1em;height:1.6em;flex:none}
    .mark span{display:block;white-space:pre-line;padding-top:.12em}
    .tray{position:absolute;isolation:isolate;left:33%;width:32%;top:0;height:39%}
    .print{position:absolute;left:50%;top:17%;width:min(7.5cqw,12.7cqh);aspect-ratio:34/142;border:0;padding:0;
      transform-origin:50% 91%;cursor:pointer;color:var(--ink);background:var(--accent);box-shadow:0 .2cqh .3cqh #1c180f45,-.5cqh .8cqh 1.1cqh #2b1d133d;
      transform:translateX(calc(-50% + var(--x))) rotate(var(--angle));transition:transform .45s cubic-bezier(.15,.83,.15,1)}
    .print:nth-of-type(even){color:var(--paper);background:var(--ink)}
    .print img{position:absolute;top:17%;left:6%;width:88%;height:59%;object-fit:cover}
    .print svg{position:absolute;width:24%;height:auto;top:5%;left:38%;fill:currentColor}
    .print:hover,.print:focus-visible{transform:translateX(calc(-50% + var(--x))) rotate(var(--angle)) translateY(-5%);z-index:12!important}
    .print:focus-visible{outline-color:var(--ink)}
    .empty{position:absolute;inset:20% 5% auto;margin:0;text-align:center;line-height:1;
      font-size:min(3cqw,5.75cqh);letter-spacing:-.044em;text-wrap:balance}
    .actions{position:absolute;inset:2% 4.2% 70% 66%;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:1cqh;
      font:600 min(1.7cqw,3cqh)/1.08 'DM Sans',Arial,sans-serif}
    .actions button{display:flex;align-items:center;justify-content:center;gap:.45em;line-height:1.1;letter-spacing:-.038em;
      min-height:min(44px,7cqh);cursor:pointer;border:none;background:none;padding:.46em .35em}
    .actions svg{width:1.1em;height:1.1em;flex:none}
    .actions .bundle{background:var(--ink);color:var(--accent);padding-block:.92em}
    .actions .bundle:focus-visible{outline-color:var(--ink)}
    .actions button:enabled:hover span{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:.055em}
    .actions button:disabled{opacity:.58;cursor:default}
    .actions span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .note{font-weight:500;line-height:1.13;font-size:.74em;margin:0;text-align:center}
    @container(max-aspect-ratio:1/1){
      .mark{left:6%;top:3%;height:9%;width:88%;justify-content:center;font-size:min(10.9cqw,6.45cqh)}
      .mark span{white-space:normal}
      .mark svg{width:.78em;height:1.22em}
      .tray{top:11.2%;height:37%;width:48%;left:1.5%}
      .shelf{top:45%;height:56.2%;left:2%;right:2%;transform:rotateZ(-1.5deg)}
      .actions{inset:14% 4% 58% 50%;font-size:min(4.4cqw,3.2cqh);gap:1.4cqh}
      .actions .bundle{padding:1em .45em}
      .actions .bundle span{white-space:normal}
      .empty{inset:23% 5% auto;font-size:min(7.6cqw,4.35cqh)}
      .print{width:min(15.6cqw,12cqh);top:22%;transform-origin:50% 80%}
    }
    @container(min-aspect-ratio:5/2){.print{top:7%}.shelf{top:37%}}
    @container(max-aspect-ratio:45/100){.print{width:17cqw;top:27%}}
  `)
  const el=api.el,s=api.svg,win=root.ownerDocument.defaultView
  const base=el('div',{class:'desk'},root)
  const mark=el('div',{class:'mark'},base)
  const flower=s('svg',{viewBox:'0 0 74 108',fill:'currentColor','aria-hidden':true},mark)
  // Two facing leaves form the spread of an open book.
  for(const sign of [-1,1]){
    s('path',{d:'M0 104Q-6 87 -32 85L-34 51Q-10 53 0 82Q-6 58 -19 43Q-28 33 -21 19Q-2 23 0 67Z',
      transform:'translate(37 0) scale('+sign+' 1)'},flower)
  }
  s('path',{d:'M37 1Q57 16 37 40Q17 16 37 1Z'},flower)
  const publisher=el('span',{},mark,brandName===meta.brand?'SlipLeaf\nPress':brandName)
  if(brandName!==meta.brand){
    const gaps=Array.from(brandName.matchAll(/\s+/g),m=>m.index)
    const cut=gaps.sort((a,b)=>Math.abs(a-brandName.length/2)-Math.abs(b-brandName.length/2))[0]
    publisher.style.whiteSpace='pre'
    publisher.style.flex='none'
    publisher.style.letterSpacing='-.055em'
    function fit(){
      const phone=root.clientWidth<=root.clientHeight
      mark.style.fontSize=''
      publisher.textContent=!phone&&cut?brandName.slice(0,cut)+'\n'+brandName.slice(cut).trimStart():brandName
      const flowerWidth=flower.getBoundingClientRect().width
      const em=flowerWidth/(phone?.78:1)
      const size=Math.min(1,.98*mark.clientWidth/Math.max(1,flowerWidth+em*.16+publisher.scrollWidth),
        .98*mark.clientHeight/Math.max(1,publisher.scrollHeight))
      if(em&&size>0&&size<1)mark.style.fontSize=em*size+'px'
    }
    api.resize(fit)
    root.ownerDocument?.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
  }
  const fileStem=brandName===meta.brand?'slipleaf':brandName.normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,48).replace(/^-|-$/g,'')||'press'
  const volumes=meta.defaults.volumes.map((v,i)=>String(p.volumes?.[i]??v).trim().slice(0,30)||'No. '+(i+1))
  const authors=meta.defaults.credits.map((v,i)=>String(p.credits?.[i]??v).trim())
  const urls=volumes.map((_,i)=>p.images?.[i%p.images.length]||'')
  const tray=el('div',{class:'tray',role:'group','aria-label':'Chosen bookmarks'},base)
  const empty=el('p',{class:'empty'},tray,'Choose a cover for your bookmark.')
  const chosen=new Set((Array.isArray(p.keep)?p.keep:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<5))
  let active=2,busy=false,url=''
  const prints=volumes.map((v,i)=>{
    const sheet=el('button',{class:'print',type:'button','aria-label':'Remove '+v+' bookmark',title:'Remove '+v},tray)
    const photo=el('img',{src:urls[i]||null,alt:'',draggable:false},sheet)
    const x=s('svg',{viewBox:'0 0 24 24','aria-hidden':true},sheet)
    s('path',{d:'M3 5L5 3L12 10L19 3L21 5L14 12L21 19L19 21L12 14L5 21L3 19L10 12Z'},x)
    api.on(sheet,'click',()=>{toggle(i);add.focus({preventScroll:true})})
    return {sheet,photo}
  })
  const actions=el('div',{class:'actions'},base)
  const add=el('button',{type:'button',class:'keep'},actions)
  const change=s('svg',{viewBox:'0 0 24 24','aria-hidden':true},add)
  const sign=s('path',{fill:'none',stroke:'currentColor','stroke-width':2.2},change)
  const choice=el('span',{},add)
  const save=el('button',{type:'button',class:'bundle'},actions)
  const bundle=el('span',{'aria-live':'polite'},save)
  const arrow=s('svg',{viewBox:'0 0 24 24','aria-hidden':true},save)
  s('path',{d:'M12 1V16M5 10L12 17L19 10M2 21H22',fill:'none',stroke:'currentColor','stroke-width':2},arrow)
  const note=el('p',{class:'note',role:'status'},actions)
  const shelf=el('div',{class:'shelf'},base)
  const library=el('div',{class:'books'},shelf)
  const books=api.part('botanical-bindery',library,{items:volumes,images:urls,paper:'#f7f4e7',
    ink:p.ink,accent:p.accent,font:p.font,duration:p.duration})
  function refresh(){
    const total=chosen.size
    empty.hidden=total>0
    prints.forEach(({sheet},i)=>{
      sheet.hidden=!chosen.has(i)
      sheet.disabled=busy
      const position=[...chosen].indexOf(i)-(total-1)/2
      sheet.style.setProperty('--x',position*(total>3?22:31)+'%')
      sheet.style.setProperty('--angle',position*(total>3?6.2:13)+'deg')
      sheet.style.zIndex=String(4+position*2)
    })
    add.disabled=busy;save.disabled=busy||!total
    sign.setAttribute('d',chosen.has(active)?'M2 12H22':'M2 12H22M12 2V22')
    choice.textContent=(chosen.has(active)?'Remove ':'Add ')+volumes[active]
    bundle.textContent=busy?'Preparing PDF':total?'Save '+total+(total===1?' bookmark':' bookmarks'):'Save bookmarks'
    note.textContent='A4 PDF · Print at actual size'
  }
  function toggle(index){
    if(busy)return
    if(chosen.has(index))chosen.delete(index)
    else chosen.add(index)
    refresh()
  }
  api.on(add,'click',()=>toggle(active))
  api.on(library,'select',e=>{
    if(!Number.isInteger(e.detail?.index))return
    api.stop();active=e.detail.index;refresh()
  })
  for(const type of ['pointerdown','keydown'])api.on(library,type,()=>api.stop(),true)
  function release(){if(url)win.URL.revokeObjectURL(url);url=''}
  api.on(save,'click',async()=>{
    if(busy||!chosen.size)return
    busy=true;refresh()
    const ids=[...chosen]
    let failed=false
    try{
      await Promise.all(ids.map(i=>prints[i].photo.decode()))
      if(api.signal.aborted)return
      // 12 pixels per millimetre. Each bookmark measures 34 by 142 mm.
      const page=el('canvas',{width:ids.length*456+72,height:1824})
      const ctx=page.getContext('2d')
      ctx.fillStyle='#fff';ctx.fillRect(0,0,page.width,page.height)
      ctx.textAlign='center'
      ids.forEach((i,j)=>{
        const x=60+j*456,y=60,w=408,h=1704
        const bg=i%2?p.ink:p.accent,fg=i%2?p.paper:p.ink
        ctx.save();ctx.translate(x,y)
        ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
        ctx.fillStyle=fg
        ctx.font='600 42px '+p.font
        if(brandName!==meta.brand){
          const width=ctx.measureText(brandName).width
          if(width>350)ctx.font='600 '+Math.floor(42*350/width)+'px '+p.font
        }
        ctx.fillText(brandName,204,94,350)
        const pic=prints[i].photo
        const scale=Math.max(362/pic.naturalWidth,1170/pic.naturalHeight)
        const a=362/scale,b=1170/scale
        ctx.drawImage(pic,(pic.naturalWidth-a)/2,(pic.naturalHeight-b)/2,a,b,23,148,362,1170)
        ctx.font='500 108px '+p.font;ctx.fillText(volumes[i],204,1453,360)
        if(authors[i]){
          ctx.font='400 23px Arial, sans-serif';ctx.fillText('Photograph by',204,1583,353)
          ctx.font='600 29px Arial, sans-serif';ctx.fillText(authors[i],204,1626,353)
        }
        ctx.beginPath();ctx.strokeStyle='#393934';ctx.lineWidth=1.5
        for(const a of [-1,1])for(const b of [-1,1]){
          const x=a>0?w:0,y=b>0?h:0
          ctx.moveTo(x+5*a,y);ctx.lineTo(x+20*a,y)
          ctx.moveTo(x,y+5*b);ctx.lineTo(x,y+30*b)
        }
        ctx.stroke();ctx.restore()
      })
      const jpg=await new Promise(resolve=>page.toBlob(resolve,'image/jpeg',.965))
      if(!jpg||jpg.type!=='image/jpeg')throw new Error('JPEG encoding unavailable')
      const data=new Uint8Array(await jpg.arrayBuffer())
      if(api.signal.aborted)return
      release()
      url=win.URL.createObjectURL(pressPage(data,page.width,page.height,win.Blob))
      const link=el('a',{href:url,download:fileStem+'-bookmarks.pdf',hidden:''},base)
      link.click();link.remove()
    }catch{failed=true}
    finally{
      busy=false
      if(!api.signal.aborted){
        refresh()
        if(failed)note.textContent='Couldn’t load the photos for print. Try another selection.'
      }
    }
  })
  function seek(t){
    books.seek(t)
    const z=2*t,step=Math.min(1,Math.floor(z))
    const index=[2,0,4][step+Number((z-step)*1.2>=.5)]
    if(active!==index){active=index;refresh()}
  }
  refresh()
  return {seek,play:()=>api.tween(p.duration,seek),destroy:release}
}
