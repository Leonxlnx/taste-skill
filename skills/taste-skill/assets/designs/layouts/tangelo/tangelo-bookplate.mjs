export const meta={
  id:'tangelo-bookplate',title:'A bookplate of your own',brand:'Tangelo',kind:'layout',role:'ending',
  parts:['vellum-dogear'],tags:['bookplate','keepsake','print','personalisation'],
  use:'Finish a visit to the press with a personalised bookplate the reader can print and paste into a book.',
  interaction:'Edit the name, turn the paper to switch between Tilda and Cleo, then save the selected print as a scalable SVG. Leave the line blank to write by hand.',
  ratio:1.6,
  defaults:{brandName:'Tangelo',paper:'#f9df56',ink:'#191a2b',accent:'#fa5438',font:'Fraunces, Georgia, serif',name:'Milo',duration:1420}
}

const imprint='M2 19L103 16L100 52L79 53L83 143L37 146L39 55L5 59Z M151 55L152 44L193 47L190 145L151 144L152 134C131 160 89 144 89 99C89 55 124 30 151 55Z M152 93C152 65 124 68 125 96C126 127 154 123 152 93Z M203 47L241 45L241 58C257 35 301 37 301 80L303 143L262 146L263 89C264 69 242 70 242 90L243 144L205 145Z M375 54L376 44L416 46L413 138C411 190 363 207 312 180L323 151C354 166 381 166 375 132C350 156 311 137 311 99C309 49 351 31 375 54Z M375 93C376 66 347 68 348 95C348 122 375 119 375 93Z M465 107C469 125 494 120 506 110L524 132C491 161 425 150 425 98C425 26 535 24 526 101Z M463 86L491 82C490 61 465 65 463 86Z M532 15L574 11L571 145L535 146Z M582 93C582 25 688 27 690 95C692 162 583 166 582 93Z M649 96C650 66 619 65 621 97C623 129 651 123 649 96Z M636 38C641 8 666 1 689 3C681 30 663 39 636 38Z M630 37C612 37 599 28 598 12C617 10 630 19 630 37Z'

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .desk{position:absolute;inset:0;--cream:#fffbe6;--green:#006451;--blue:#2442a3;--print:min(36.5cqw,63cqh);isolation:isolate}
    .desk h2,.desk p{margin:0}
    .desk button{background:none;border:0;padding:0;cursor:pointer}
    .details{position:absolute;top:48.6%;transform:translateY(-50%);left:9.6%;width:38%;display:flex;flex-direction:column;align-items:flex-start}
    .desk h2{font-weight:770;font-size:min(9.3cqw,14.4cqh);line-height:.92;letter-spacing:-.043em}
    .desk h2 span{display:block}
    .desk p,.actions{font:650 min(1.63cqw,2.77cqh)/1.31 'DM Sans',system-ui,sans-serif;letter-spacing:-.025em}
    .desk p{max-width:28ch;margin-top:3.4cqh;text-wrap:pretty}
    .edit{display:flex;position:relative;align-items:center;width:92%;margin-top:4.7cqh;cursor:text}
    .edit input{background:none;border:0;border-bottom:2px solid currentColor;border-radius:0;color:var(--blue);font:660 min(3.55cqw,6.6cqh)/1.1 var(--font);letter-spacing:-.042em;width:100%;padding:0 1.4em .2em .08em;text-overflow:ellipsis;min-width:0}
    .edit input::placeholder{font-size:.77em;color:var(--blue);opacity:.7}
    .edit input:focus-visible{outline:2px dashed var(--blue);outline-offset:.25em}
    .edit svg{position:absolute;width:min(2.6cqw,4.6cqh);right:1%;bottom:22%;overflow:visible}
    .actions{display:flex;align-items:center;gap:2.1cqw;margin-top:4.6cqh;font-size:min(1.41cqw,2.45cqh);white-space:nowrap}
    .actions>*{display:inline-flex;align-items:center;gap:.6em;min-height:44px}
    .desk .save{position:relative;color:var(--cream);padding:.91em 1.38em;font-weight:730;letter-spacing:-.018em;isolation:isolate}
    .save::before{content:"";position:absolute;z-index:-1;inset:0;background:var(--ink);clip-path:polygon(.6% 3.2%,98% 0,100% 96%,0 100%);transition:transform .28s,background .24s}
    .save svg{width:1.23em;transition:transform .24s}
    .desk .change{font-weight:730;text-decoration:underline;text-underline-offset:.32em;text-decoration-thickness:1.5px}
    .stack{position:absolute;left:71.2%;top:50%;width:var(--print);aspect-ratio:13/16;transform:translate(-50%,-50%) rotate(6.6deg);isolation:isolate}
    .under,.print,.turn{position:absolute;inset:0;width:100%;height:100%}
    .under,.turn{box-shadow:0 .25cqh .23cqh #35130435,0 1.6cqh 1.8cqh -.5cqh #46291432}
    .under{background:var(--green);transform:rotate(-13deg) translate(-2.2%,-.8%);overflow:hidden}
    .under svg{width:100%;height:100%}
    .turn{display:block;cursor:pointer;isolation:isolate;transition:transform .38s cubic-bezier(.15,.83,.3,1)}
    .print{display:block}
    .sheet,.sheet>svg{display:block;width:100%;height:100%}
    .offcut,.scissors{position:absolute;pointer-events:none;z-index:-1;overflow:visible}
    .scissors{bottom:-2%;left:30%;width:24%;transform:rotate(9deg)}
    .offcut{top:-1%;left:-1%;width:min(17%,28cqh)}
    .chip{position:absolute;right:-1%;bottom:-1%;width:12%;pointer-events:none}
    @media (hover:hover){
      .save:hover::before{transform:rotate(-2deg) scale(1.04);background:var(--blue)}
      .save:hover svg{transform:translateY(12%)}
      .change:hover{color:var(--blue)}
      .turn:hover{transform:rotate(-2.3deg) translate(-.5%,-.8%)}
    }
    @container (max-aspect-ratio: 6/5){
      .desk{--print:39cqw}
      .details{left:6.4%;width:39%}
      .desk p{font-size:2cqw}
      .actions{font-size:1.65cqw}
      .stack{left:72.4%}
      .scissors{width:34%;left:23%}
    }
    @container (max-aspect-ratio: 1/1){
      .desk{--print:min(69cqw,40cqh)}
      .details{display:contents}
      .desk h2{position:absolute;width:100%;text-align:center;left:0;top:4.65%;font-size:min(12cqw,7.8cqh)}
      .desk h2 span{display:inline}
      .desk p{position:absolute;text-align:center;top:13%;max-width:none;left:11%;width:78%;margin:0;font-size:min(4cqw,2.55cqh);line-height:1.24;text-wrap:balance}
      .stack{left:51.2%;top:47.2%;transform:translate(-50%,-50%) rotate(4.5deg)}
      .under{transform:rotate(-10deg) translate(-1.6%,-.5%)}
      .edit,.actions{position:absolute;left:50%;width:min(81cqw,54cqh);transform:translateX(-50%);margin:0}
      .edit{bottom:15.7%}
      .edit input{font-size:min(8.6cqw,5.6cqh);padding-bottom:.13em}
      .edit svg{width:min(6cqw,4.5cqh)}
      .actions{bottom:4.9%;font-size:min(3.81cqw,2.5cqh);justify-content:space-between}
      .scissors{width:53%;left:76%;bottom:35%;transform:rotate(108deg)}
      .offcut{top:26%;width:36%;left:-12%;transform:rotate(-56deg)}
      .chip{display:none}
    }
    @container (max-aspect-ratio: 1/1) and (min-aspect-ratio: 3/5){
      .desk{--print:35cqh}
      .desk p{top:14%;font-size:2.25cqh;width:60%;left:20%}
      .desk h2{font-size:7.45cqh}
      .offcut{width:31%;left:-3%}
      .scissors{width:41%;left:71%}
      .stack{top:46.5%}
    }
  `)
  const stage=api.el('section',{class:'desk','aria-label':brandName+' bookplate workshop'},root)
  const v=api.svg
  const svg=(host,viewBox,cls)=>v('svg',{viewBox,class:cls,'aria-hidden':true},host)
  const group=(host,transform)=>v('g',{transform},host)
  const draw=(host,d,fill,attrs={})=>v('path',{d,fill,...attrs},host)
  const circle=(host,cx,cy,r,fill)=>v('circle',{cx,cy,r,fill},host)
  const k=p.ink,r=p.accent,b='#2442a3',g='#006451',y='#f9df56',w='#fffbe6',m='#9edfc1',rose='#f5bcca'
  const control=api.el('div',{class:'details'},stage)
  const heading=api.el('h2',{},control)
  api.el('span',{},heading,'Yours ')
  api.el('span',{},heading,'to keep.')
  api.el('p',{},control,'Give your bookplate a name. Print it, cut it out and paste it inside the cover.')
  const edit=api.el('label',{class:'edit'},control)
  const input=api.el('input',{'aria-label':'Name on the bookplate',type:'text',placeholder:'Your name',maxlength:26,autocomplete:'off',spellcheck:'false'},edit)
  input.value=String(p.name??'').slice(0,26)
  const pencil=svg(edit,'0 0 42 46')
  draw(pencil,'M1 43L6 29L30 1L41 10L17 39Z',r)
  draw(pencil,'M1 43L6 29L17 39ZM25 7L37 16L35 18L23 10Z',k)
  draw(pencil,'M10 28L23 13L12 31Z',w)
  const actions=api.el('div',{class:'actions'},control)
  const save=api.el('button',{class:'save',type:'button','aria-label':'Save the selected bookplate as an SVG'},actions)
  api.el('span',{},save,'Save bookplate')
  draw(svg(save,'0 0 27 27'),'M12 1L15 1L15 13L20 9L22 11L13 20L5 11L7 9L12 13ZM1 18L4 18L4 23L23 23L23 17L26 17L26 26L1 26Z','currentColor')
  const change=api.el('button',{class:'change',type:'button'},actions,'Change picture')
  const stack=api.el('div',{class:'stack'},stage)
  const under=svg(api.el('div',{class:'under'},stack),'0 0 520 640')
  const turn=api.el('button',{class:'turn',type:'button'},stack)
  const print=api.el('div',{class:'print'},turn)
  const scissors=svg(stage,'0 0 380 147','scissors')
  draw(scissors,'M91 68L363 9Q361 32 167 78L115 93Z',k)
  draw(scissors,'M116 66L361 12L333 26Z',w)
  draw(scissors,'M116 49L346 128Q327 138 126 86Z',k)
  draw(scissors,'M47 13C100 9 97 70 160 70L136 94C101 81 98 72 77 80C-2 113 -23 18 47 13ZM47 30C4 34 31 89 78 54Q72 31 47 30Z',r,{'fill-rule':'evenodd'})
  draw(scissors,'M50 131C39 100 88 93 100 80L137 65L169 77C113 80 125 147 82 151Q55 150 50 131ZM66 123Q69 145 93 128Q106 115 106 103Q70 102 66 123Z',r,{'fill-rule':'evenodd'})
  circle(scissors,147,73,9,w);circle(scissors,147,73,4,k)
  const offcut=svg(stage,'0 0 219 152','offcut')
  draw(offcut,'M-20 151L-20 -9L203 -8L89 57L71 32L50 84Z',b)
  draw(offcut,'M26 94L91 79L57 115ZM126 48L182 24L196 67Z',r)
  const chip=svg(stage,'0 0 157 137','chip')
  draw(chip,'M33 140L159 9L159 152Z',g)
  draw(chip,'M12 116L39 60L75 66Z',b)

  // The press artwork is also the portable document. Every shape and colour is
  // explicit so the file can be printed away from the surrounding stylesheet.
  const leaf=(host,x,z,a,scale,tint,vein)=>{
    const l=group(host,'translate('+x+' '+z+') rotate('+a+') scale('+scale+')')
    draw(l,'M0 0Q-39 -32 -1 -84Q30 -65 19 -28L12 -34L15 -20Z',tint)
    draw(l,'M-1 -3L-2 -74L2 -42L12 -58L2 -31L1 -8ZM-3 -28L-14 -53L-4 -41Z',vein)
  }
  function blossom(host,x,z,tint,scale=1){
    const bloom=group(host,'translate('+x+' '+z+') scale('+scale+')')
    draw(bloom,'M-8 -15C-1 -33 12 -23 13 -14C33 -18 33 0 19 4C29 20 9 27 3 17C-1 35 -17 22 -13 13C-31 13 -31 -3 -20 -6Q-25 -22 -8 -15Z',tint)
    circle(bloom,0,0,9,y)
    draw(bloom,'M-6 2L-3 -5L-2 3ZM2 6L1 -3L5 4Z',k)
  }
  function border(scene,ink){
    v('rect',{width:520,height:640,fill:w},scene)
    v('rect',{x:14,y:14,width:492,height:612,fill:'none',stroke:ink,'stroke-width':4},scene)
    v('rect',{x:39,y:39,width:442,height:562,fill:'none',stroke:ink,'stroke-width':2},scene)
    for(let i=0;i<20;i++){
      for(const x of [27,493]){
        draw(group(scene,'translate('+x+' '+(53+i*28.05)+')'),'M0 -12Q-14 3 0 11Q12 2 0 -12Z',ink)
      }
    }
    for(let i=0;i<15;i++){
      for(const z of [27,613]){
        draw(group(scene,'translate('+(56+i*29.12)+' '+z+')'),'M-12 0Q0 -13 12 0Q0 12 -12 0Z',ink)
      }
    }
    for(const x of [27,493])for(const z of [27,613])circle(scene,x,z,8,ink)
  }
  border(under,g)
  v('rect',{x:40,y:40,width:440,height:560,fill:g},under)
  for(let i=0;i<6;i++)for(let j=0;j<7;j++){
    const shape=group(under,'translate('+(78+72*i)+' '+(74+j*78)+')')
    leaf(shape,-4,23,26,.66,m,g)
    if((i+j)%2===0)blossom(shape,-4,2,r,.68)
  }
  function tiger(scene){
    draw(scene,'M58 367L58 227C58 -5 463 -6 461 221L461 367Z',k)
    draw(scene,'M231 74Q175 111 241 140C191 168 153 85 231 74Z',y)
    for(const [x,z,s] of [[152,129,1],[266,105,.72],[327,145,1.2],[392,158,.74],[139,178,.54],[282,77,.61]]){
      draw(group(scene,'translate('+x+' '+z+') scale('+s+')'),'M0 -17L4 -3L15 0L3 3L0 18L-4 3L-15 0L-3 -3Z',w)
    }
    leaf(scene,121,264,-17,1.5,g,m)
    leaf(scene,120,278,-52,1.1,m,g)
    leaf(scene,392,291,21,1.68,m,g)
    leaf(scene,403,271,-5,1.2,g,m)
    blossom(scene,99,160,r,.75);blossom(scene,411,173,r,.74)
    draw(scene,'M111 305C111 166 365 123 404 245C432 333 407 347 286 346L180 349Z',r)
    draw(scene,'M254 173L289 221L277 171ZM305 173L328 227L332 177ZM348 183L358 231L371 196ZM383 207L372 250L395 225ZM411 254L374 275L412 275ZM406 294L380 296L406 314Z',k)
    draw(scene,'M259 308C321 290 347 328 386 302L385 337L255 342Z',w)
    draw(scene,'M294 315L314 326L293 330ZM325 316L342 333L317 325Z',k)
    // Both ears sit behind the broad cheek ruff.
    draw(scene,'M136 254C83 208 145 139 185 198L234 207C281 157 335 207 288 255Z',r)
    draw(scene,'M138 234Q112 192 155 189L172 212ZM253 211C291 181 304 225 279 240Z',w)
    draw(scene,'M122 243Q157 180 234 204Q286 214 290 262L306 275L284 281L302 297Q245 349 183 331L121 301L111 292L125 283L100 277Z',r)
    draw(scene,'M162 210L184 249L181 205ZM194 201L205 241L218 201ZM232 204L226 244L254 212ZM128 235L166 255L121 250ZM285 251L251 268L289 262ZM283 281L257 282L280 291Z',k)
    draw(scene,'M146 270C140 303 190 301 207 288C253 316 283 290 250 270Q241 277 209 268Q157 276 146 270Z',w)
    draw(scene,'M146 252Q162 265 182 254Q166 279 146 252ZM225 255Q242 266 260 250Q248 277 225 255ZM191 272Q202 265 217 271L205 285Z',k)
    draw(scene,'M181 287L111 284M177 293L106 304M227 288L291 279M231 292L291 303','none',{stroke:k,'stroke-width':2.8})
    draw(scene,'M109 327Q132 285 185 317Q230 304 241 334L233 348H115Z',w)
    draw(scene,'M128 342L146 324L142 341ZM152 344L172 324L164 344ZM201 335L212 317L213 336Z',k)
    draw(scene,'M375 318Q462 360 251 359L135 355C76 354 82 306 105 316Q131 340 234 333L313 332Q362 330 375 318Z',r)
    draw(scene,'M110 319L101 342L122 352L134 329ZM148 332L139 355L158 356L164 332ZM186 333L176 357L195 357L201 333ZM224 332L219 357L238 358L238 332ZM260 333L259 358L273 359L278 332ZM307 331L305 356L321 356L325 331ZM350 328L350 356L372 353L365 324Z',k)
    leaf(scene,87,362,-16,.78,m,g);leaf(scene,412,362,26,.88,g,m)
    blossom(scene,80,330,r,.74)
  }
  function croc(scene){
    draw(scene,'M57 366V209C59 15 453 -5 461 207L462 366Z',m)
    circle(scene,321,148,72,y)
    draw(scene,'M157 133Q152 114 177 116Q208 78 235 116Q269 109 268 135Z',w)
    leaf(scene,101,293,8,1.57,g,m);leaf(scene,92,293,-22,1.2,b,w)
    leaf(scene,404,316,13,1.76,b,w);leaf(scene,401,315,38,1.36,g,m)
    blossom(scene,100,152,r,.92);blossom(scene,425,203,r,.78)
    draw(scene,'M66 364L83 292L61 272L105 270L81 234L120 239L109 198L139 220L144 174L179 215L187 364Z',b)
    draw(scene,'M81 367Q73 275 129 225C125 145 167 131 194 182Q240 132 256 212L354 202C361 176 394 192 388 219L380 243L200 267L339 286Q367 319 194 327L203 367Z',g)
    draw(scene,'M142 218Q138 149 170 171Q192 186 184 216ZM191 214Q206 162 232 184Q249 201 239 215Z',w)
    circle(scene,171,202,10,k);circle(scene,228,202,10,k)
    circle(scene,169,199,3,w);circle(scene,226,199,3,w)
    draw(scene,'M359 211Q369 189 377 211ZM190 251L383 230L374 245L196 269Z',k)
    for(let i=0;i<6;i++)draw(group(scene,'translate('+(223+i*26)+' '+(264-i*3)+')'),'M0 0L8 16L22 -3Z',w)
    circle(scene,155,250,17,r)
    draw(scene,'M117 292L145 317L104 318ZM113 324L135 349L98 345ZM264 231L276 217L288 227ZM296 220L307 232L317 215Z',m)
    draw(scene,'M161 275Q239 278 281 313Q333 274 404 280L402 344H153Z',w)
    draw(scene,'M153 284L279 313L410 278L411 366H152Z',r)
    draw(scene,'M279 313L291 311L289 365L275 367ZM183 312L243 323L242 327L184 317ZM183 327L231 337L230 340L183 332Z',k)
    draw(scene,'M321 338L346 318L341 300L365 313L387 294L382 317L405 330L369 332L350 351L348 332Z',y)
    draw(scene,'M95 365Q88 336 177 324C200 321 195 350 167 354L181 366ZM445 364L388 360Q373 346 390 332L446 334Z',g)
    draw(scene,'M169 335L188 334L183 342ZM159 347L181 344L175 351ZM403 345L389 337L389 344ZM400 355L386 351L391 357Z',k)
    for(const x of [73,420])blossom(scene,x,358,r,.6)
  }
  // Size the publisher's name in the drawing's own units, including detached print artwork.
  function pressName(host,cx,cy,width,height,fill){
    const pen=api.el('canvas').getContext('2d')
    pen.font='900 100px Archivo, Arial, sans-serif'
    const lines=[brandName]
    if(width<5*height&&brandName.length>13){
      const spaces=Array.from(brandName.matchAll(/\s+/gu))
      const split=spaces.sort((a,b)=>Math.abs(a.index-brandName.length/2)-Math.abs(b.index-brandName.length/2))[0]
      if(split)lines.splice(0,1,brandName.slice(0,split.index),brandName.slice(split.index+split[0].length))
    }
    const boxes=lines.map(line=>pen.measureText(line))
    const widths=boxes.map((b,i)=>Math.max(.15,b.width/100-.042*(Array.from(lines[i]).length-1)))
    const rise=Math.max(.73,...boxes.map(b=>(b.actualBoundingBoxAscent||0)/100))
    const fall=Math.max(.22,...boxes.map(b=>(b.actualBoundingBoxDescent||0)/100))
    const step=rise+fall+.045,stack=step*lines.length+.23
    const size=Math.min(height/stack,width*1.14/Math.max(...widths))
    const top=cy-size*stack/2
    lines.forEach((text,i)=>{
      api.svg('text',{x:cx,y:top+size*(.25+rise+step*i),fill,'font-family':'Archivo, Arial, sans-serif',
        'font-size':size,'font-weight':900,'letter-spacing':'-.042em','text-anchor':'middle',
        textLength:Math.min(width,widths[i]*size),lengthAdjust:'spacingAndGlyphs'},host,text)
    })
    const x=cx+Math.min(width,widths[0]*size)/2-size*.23
    api.svg('path',{d:'M0 0C5 -30 30 -37 53 -35C45 -8 27 1 0 0Z M-6 -1C-24 -1 -37 -10 -38 -26C-19 -28 -6 -19 -6 -1Z',
      transform:'translate('+x+' '+(top+.21*size)+') scale('+(.0054*size)+')',fill},host)
  }
  const plates=[tiger,croc].map((illustrate,i)=>{
    const page=api.el('div',{class:'sheet'})
    const scene=v('svg',{viewBox:'0 0 520 640',width:'91mm',height:'112mm',role:'img'},page)
    const title=v('title',{},scene)
    border(scene,i?g:r)
    illustrate(scene)
    const attrs={x:260,'text-anchor':'middle',fill:k,'font-family':'Georgia, serif'}
    v('text',{...attrs,y:423,'font-size':31,'font-weight':600,'letter-spacing':'-.9'},scene,'This book belongs to')
    const name=v('text',{...attrs,y:505,'font-size':84,'font-weight':700,'letter-spacing':'-2'},scene)
    draw(scene,'M81 525Q240 522 438 526L434 529L82 528Z',i?g:r)
    if(brandName===meta.brand)draw(group(scene,'translate(200 547) scale(.172)'),imprint,k,{'fill-rule':'evenodd'})
    else pressName(scene,260,562,139,49,k)
    for(const direction of [1,-1]){
      const twig=group(scene,'translate(260 560) scale('+direction+' 1)')
      draw(twig,'M78 4L121 -3L83 7ZM95 -2Q76 -2 79 -16Q91 -16 95 -2ZM106 4Q109 20 127 10Q123 -1 106 4Z',g)
      blossom(twig,137,-3,r,.58)
    }
    return{scene,page,name,title}
  })
  const pages=api.transition('vellum-dogear',print,plates[0].page,plates[1].page,{paper:w,ink:k,accent:y,duration:p.duration})
  const animals=['Tilda the tiger','Cleo the crocodile']
  let t=0,current=0,url=null
  function describe(){
    const owner=input.value.trim()
    turn.setAttribute('aria-label',animals[current]+(owner?', bookplate for '+owner:', blank bookplate')+'. Turn to '+animals[1-current]+'.')
    plates.forEach(({name,title},i)=>{
      title.textContent=animals[i]+(owner?' • '+owner:'')
      name.textContent=owner
      name.removeAttribute('textLength')
      const measured=name.getComputedTextLength()
      if(measured>377||(!measured&&owner.length>7)){
        name.setAttribute('lengthAdjust','spacingAndGlyphs')
        name.setAttribute('textLength',377)
      }
    })
  }
  function seek(q){
    t=q
    const index=q<.5?0:1
    if(index!==current){current=index;describe()}
    pages.seek(q)
  }
  function flip(){
    const start=t,finish=t<.5?1:0
    api.tween(p.duration*Math.abs(finish-start),v=>{
      seek(start+(finish-start)*v)
      if(v===1)root.dispatchEvent(new CustomEvent('select',{detail:{index:current},bubbles:true,composed:true}))
    })
  }
  api.on(change,'click',flip)
  api.on(turn,'click',flip)
  api.on(input,'input',describe)
  api.on(input,'focus',()=>input.select())
  api.on(save,'click',()=>{
    api.stop();seek(current)
    describe()
    const data=new XMLSerializer().serializeToString(plates[current].scene)
    if(url)URL.revokeObjectURL(url)
    url=URL.createObjectURL(new Blob([data],{type:'image/svg+xml;charset=utf-8'}))
    const stem=Array.from(brandName.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'-')).slice(0,50).join('').replace(/^-|-$/g,'')||'bookplate'
    const download=api.el('a',{href:url,download:stem+(current?'-cleo.svg':'-tilda.svg'),hidden:''},stage)
    download.click()
    download.remove()
  })
  describe();seek(0)
  return{seek,play:()=>api.tween(p.duration,seek),destroy(){if(url)URL.revokeObjectURL(url)}}
}
