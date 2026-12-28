export const meta = {
  id:'tangelo-roar-aloud',title:'Roar along with Tilda',brand:'Tangelo',kind:'layout',role:'opening',
  parts:['tiger-diction'],tags:['picture books','read aloud','linocut','publisher'],
  use:'Introduce a picture book press with a tiger who leads a five-vowel warm-up.',
  interaction:'Tap a vowel or move between letters with the arrow keys. Read the new line in Tilda’s voice.',
  ratio:1.6,
  defaults:{brandName:'Tangelo',
    paper:'#2442a3',ink:'#fffae4',accent:'#ff603c',font:'Fraunces, Georgia, serif',
    headline:'Picture books for big voices.',cue:'Tap a vowel and roar along with Tilda.',
    voices:['Aaa! Tilda opens wide.','Eee! A mouse on the stairs!','Iii! An icy paw in the pond.','Ooo! A moon as round as pie.','Uuu! A long, low rumble.'],
    duration:4200
  }
}

// Drawn as one block, with the counters and the nicks cut out of the same sheet.
const tangelo = 'M2 19L103 16L100 52L79 53L83 143L37 146L39 55L5 59Z M151 55L152 44L193 47L190 145L151 144L152 134C131 160 89 144 89 99C89 55 124 30 151 55Z M152 93C152 65 124 68 125 96C126 127 154 123 152 93Z M203 47L241 45L241 58C257 35 301 37 301 80L303 143L262 146L263 89C264 69 242 70 242 90L243 144L205 145Z M375 54L376 44L416 46L413 138C411 190 363 207 312 180L323 151C354 166 381 166 375 132C350 156 311 137 311 99C309 49 351 31 375 54Z M375 93C376 66 347 68 348 95C348 122 375 119 375 93Z M465 107C469 125 494 120 506 110L524 132C491 161 425 150 425 98C425 26 535 24 526 101Z M463 86L491 82C490 61 465 65 463 86Z M532 15L574 11L571 145L535 146Z M582 93C582 25 688 27 690 95C692 162 583 166 582 93Z M649 96C650 66 619 65 621 97C623 129 651 123 649 96Z M636 38C641 8 666 1 689 3C681 30 663 39 636 38Z M630 37C612 37 599 28 598 12C617 10 630 19 630 37Z'

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .overture{position:absolute;inset:0;--blueblack:#191a2b;--yellow:#fae354;--mint:#98dbc3;--tiger:min(100cqw,130cqh)}
    h1,h2,p{margin:0}
    .roar{position:absolute;bottom:0;left:0;width:var(--tiger);height:calc(var(--tiger)*.5699)}
    h1{position:absolute;left:51.8%;top:4.2%;width:min(79cqw,117cqh);transform:translateX(-50%) rotate(-2deg);pointer-events:none}
    h1 svg{display:block;width:100%;height:auto;overflow:visible}
    .invitation{position:absolute;text-align:center;bottom:7.7%;right:7.7%;width:52%;pointer-events:none}
    h2{font-size:min(3.75cqw,5.75cqh);line-height:1.01;font-weight:720;letter-spacing:-.035em;text-wrap:balance;overflow-wrap:anywhere}
    p{font:650 min(1.58cqw,2.52cqh)/1.28 'DM Sans',system-ui,sans-serif;letter-spacing:-.02em;color:var(--yellow);margin-top:1.7cqh;text-wrap:balance}
    .stem,.reed,.bird{position:absolute;display:block;pointer-events:none;overflow:visible}
    .stem{width:min(12%,18cqh);top:0;left:0}
    .reed{width:min(12%,18cqh);right:-1%;bottom:-1%}
    .bird{width:min(10.3%,16cqh);right:3.7%;top:32%}
    @container (min-aspect-ratio: 17/10){
      h1{left:49%;top:4%;width:min(76cqw,119cqh)}
      .invitation{right:11%;width:48%}
      .bird{right:8%;top:38%;width:22cqh}
      .reed{width:24cqh}
    }
    @container (max-aspect-ratio: 4/3){
      h1{width:85%;left:51%;top:4%}
      .invitation{right:5%;bottom:6%;width:53%}
      p{font-size:1.98cqw}
      .stem{width:9%}
      .bird{width:10%;top:34%;right:5%}
    }
    @container (max-aspect-ratio: 107/100){
      h1{width:89%;top:4%}
      .bird,.stem{display:none}
      .invitation{width:84%;left:8%;bottom:auto;top:calc(50cqh - 12cqw);transform:translateY(-50%)}
      h2{font-size:5.6cqw}
      p{font-size:2.6cqw;margin-top:1.3cqh}
      .reed{width:17%}
    }
    @container (max-aspect-ratio: 63/100){
      .roar{width:100%;height:min(64%,136.4cqw)}
      h1{width:91%;top:6.7%;left:50%}
      .invitation{top:calc(49cqh - 34cqw);left:6.5%;width:87%;transform:translateY(-50%)}
      h2{font-size:8.7cqw;line-height:1.02;max-width:15ch;margin:auto}
      p{font-size:4cqw;margin:2.3cqh auto 0;width:83%}
      .reed{display:none}
      .bird{display:block;top:auto;bottom:min(42%,89cqw);width:21%;right:auto;left:9%;transform:scaleX(-1) rotate(7deg)}
    }
    @container (max-aspect-ratio: 63/100) and (min-aspect-ratio: 56/100){
      .invitation{top:31%}
      h1{top:4.7%}
      h2{font-size:7.4cqw}
      p{font-size:3.7cqw;margin-top:1.5cqh}
      .bird{width:16%}
    }
  `)
  const stage=api.el('section',{class:'overture','aria-label':brandName+' picture books'},root)
  const art=api.el('div',{class:'roar'},stage)
  const tiger=api.part('tiger-diction',art,{paper:p.paper,ink:'#191a2b',accent:p.accent,font:p.font,duration:p.duration,tongue:'#fc8091'})
  const svg=(host,viewBox,cls)=>api.svg('svg',{viewBox,class:cls,'aria-hidden':true},host)
  const cut=(g,d,fill)=>api.svg('path',{d,fill},g)
  const group=(g,transform)=>api.svg('g',{transform},g)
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
  const word=svg(api.el('h1',{'aria-label':brandName},stage),'0 0 693 196')
  if(brandName===meta.brand){
    const logo=cut(word,tangelo,'currentColor')
    logo.setAttribute('fill-rule','evenodd')
    cut(word,'M9 29L33 23L18 29ZM49 132L45 114L49 123ZM100 96Q100 69 122 61Q107 72 100 96ZM223 52L232 50L219 54ZM319 99L320 85L323 80ZM361 184L386 177L380 181ZM512 79L515 91L512 89ZM547 21L565 17L561 20ZM587 99Q586 73 606 61Q591 75 587 99ZM645 32L671 14L661 23Z','var(--paper)').setAttribute('opacity','.8')
  }else pressName(word,346.5,98,663,184,'currentColor')
  const copy=api.el('div',{class:'invitation'},stage)
  const head=api.el('h2',{},copy,p.headline)
  const line=api.el('p',{'aria-live':'polite'},copy,p.cue)
  if(String(p.headline).length>32)head.style.fontSize='min(7.5cqw,4.6cqh)'
  const black='var(--blueblack)',cream='currentColor',yellow='var(--yellow)',mint='var(--mint)',red='var(--accent)'
  const stem=svg(stage,'0 0 160 204','stem')
  const reed=svg(stage,'0 0 164 280','reed')
  const branch=(host,transform)=>{
    const leaf=group(host,transform)
    cut(leaf,'M0 0Q-43 -54 14 -100Q48 -36 0 0Z',mint)
    cut(leaf,'M-2 0L10 -84L7 -47L23 -66L6 -39L4 -11ZM3 -25L-12 -60L4 -37Z',black)
  }
  cut(stem,'M-21 -10Q23 77 103 113Q37 66 -2 -12Z',black)
  branch(stem,'translate(66 90) rotate(4) scale(.71)')
  branch(stem,'translate(44 71) rotate(-118) scale(.86)')
  branch(stem,'translate(20 46) rotate(20) scale(.92)')
  const bloom=(host,transform)=>{
    const flower=group(host,transform)
    cut(flower,'M-38 -19Q-54 -3 -28 6Q-39 33 -13 26Q-1 48 13 23Q44 32 32 4Q51 -14 22 -21Q21 -45 -3 -27Q-27 -44 -26 -20Z',red)
    cut(flower,'M-15 0C-17 -21 19 -19 16 1C16 20 -14 20 -15 0Z',yellow)
    cut(flower,'M-10 -1L-5 -7L-6 0ZM2 8L4 2L8 4ZM4 -5L8 -10L8 -3Z',black)
    return flower
  }
  const blossom=bloom(stem,'translate(105 112)')
  cut(reed,'M134 300Q145 197 84 103Q130 204 117 296Z',black)
  branch(reed,'translate(126 210) rotate(-48) scale(1.31)')
  branch(reed,'translate(125 200) rotate(32) scale(1.54)')
  branch(reed,'translate(130 259) rotate(68) scale(1.4)')
  branch(reed,'translate(120 245) rotate(-76) scale(1.12)')
  bloom(reed,'translate(87 103) rotate(11) scale(1.16)')
  const flight=svg(stage,'0 0 164 117','bird')
  const bird=group(flight)
  cut(bird,'M52 59L88 43L151 38L126 60L155 76L96 71Q61 107 34 66Z',yellow)
  cut(bird,'M31 63Q18 20 60 24Q86 24 94 58Q90 89 46 83Z',cream)
  cut(bird,'M34 50L2 65L37 62ZM89 61L143 68L109 64Z',red)
  api.svg('circle',{cx:48,cy:45,r:6,fill:black},bird)
  cut(bird,'M60 66L72 97L83 99L77 102L65 100L58 70ZM78 67L96 89L109 90L99 94L91 93L75 73Z',black)
  const wing=group(bird)
  cut(wing,'M73 64Q66 25 106 4L104 16L121 5L114 23L131 15Q113 57 73 64Z',mint)
  cut(wing,'M86 46L101 19L94 36L113 18L100 35L114 30L86 50Z',black)
  cut(flight,'M20 49L2 43L6 36ZM20 77L3 90L0 83Z',yellow)
  const sentences=Array.isArray(p.voices)?p.voices:[]
  function sing(index,energy){
    const phrase=index<0?p.cue:sentences[index]||meta.defaults.voices[index]||p.cue
    if(line.textContent!==phrase)line.textContent=phrase
    wing.setAttribute('transform','rotate('+(energy*48)+' 75 62)')
    bird.setAttribute('transform','translate(0 '+(-9*energy)+')')
    blossom.setAttribute('transform','translate(105 112) rotate('+(-22*energy)+')')
    word.style.transform='translateY('+(-1.4*energy)+'%)'
  }
  api.on(art,'select',e=>{
    const index=e.detail?.index
    if(!Number.isInteger(index))return
    api.tween(560,t=>sing(index,Math.sin(t*Math.PI)*(1-t*.23)))
  })
  const seek=t=>{
    tiger.seek(t)
    sing(t===0?-1:Math.min(4,Math.floor(t*5)),Math.sin(5*Math.PI*t)**2)
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
