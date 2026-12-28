export const meta={
  id:'frame-shift-cover',title:'The light issue',kind:'layout',brand:'Frame Shift',role:'opening',
  parts:['off-axis-sitter','forward-cinema'],ratio:1.58,
  tags:['photography','annual','portrait','optical','lettering'],
  use:'Introduce a photography annual with two interchangeable cover sitters and a six-image film of the inside plates.',
  interaction:'Move over the cover or tap to assemble a portrait. Swipe or press Left and Right for the other sitter. Press the double F to play or pause the issue film.',
  defaults:{brandName:'Frame Shift',paper:'#d1dce5',ink:'#10161c',accent:'#ff401c',font:'Archivo, Arial, sans-serif',
    line:'A photography annual',film:'Six plates',subjects:['James Lynch','Adeline Ravoux'],credits:['Jack Delano, 1942','Vincent van Gogh, 1890'],
    images:['@people/0','@art/0','@people/3','@people/2','@studio/8','@coast/0'],duration:4850}
}

export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  api.css(`
    .cover{position:absolute;inset:0;isolation:isolate}
    .sitter,.reel,.imprint,.word{position:absolute}
    .sitter{top:-3%;left:50%;width:min(78cqw,116cqh);height:106%;transform:translateX(-50%);filter:grayscale(1) contrast(1.12) sepia(.22) hue-rotate(155deg)}
    .word{pointer-events:none;display:block;fill:var(--accent);height:min(26%,20cqw);width:55%;overflow:visible}
    .first{left:3.3%;top:4.85%}
    .last{right:3.3%;bottom:4.85%}
    .reel{width:min(17%,27cqh);height:min(15cqw,22%);right:6.25%;top:21%;transform:rotate(5deg)}
    .imprint{left:4.6%;bottom:18%;width:21%;overflow-wrap:anywhere}
    h2,p{margin:0}
    h2{font-size:min(3.14cqw,4.6cqh);letter-spacing:-.062em;line-height:.98;font-weight:710;text-wrap:balance}
    .subject,.credit{font:450 min(2.03cqw,3.04cqh)/1.07 "Newsreader",Georgia,serif;letter-spacing:-.035em}
    .subject{margin-top:3.2cqh}
    h2,.subject,.credit{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;padding:.055em 0}
    h2{-webkit-line-clamp:3}
    @container(aspect-ratio < 6/5){
      .sitter{width:93%;height:90%;top:4%}
      .word{height:20%;width:62%}
      .imprint{bottom:8%;width:25%}
      .reel{width:22%;height:18%;top:7%;right:5%}
    }
    @container(aspect-ratio < 9/10){
      .sitter{width:111%;height:67%;top:7.8%}
      .word{width:92%;height:min(16.5cqh,32cqw)}
      .first{top:3.5%;left:4%}
      .last{bottom:19.2%;right:4%}
      .imprint{bottom:3.25%;left:5.25%;width:57%;height:13%;display:flex;flex-direction:column;justify-content:center}
      h2{font-size:min(5.15cqw,3.26cqh);-webkit-line-clamp:2}
      .subject,.credit{font-size:min(4.5cqw,2.7cqh);-webkit-line-clamp:1}
      .subject{margin-top:1.35cqh}
      .reel{width:min(31%,19cqh);height:min(25cqw,13%);top:auto;bottom:3.4%;right:5.5%;transform:rotate(3deg)}
    }
  `)
  const cover=api.el('section',{class:'cover','aria-label':brandName},root)
  const host=api.el('div',{class:'sitter'},cover)
  const sources=p.images.filter(Boolean)
  const pictures=sources.length?Array.from({length:6},(_,i)=>sources[i%sources.length]):[]
  const sitter=api.part('off-axis-sitter',host,{paper:'transparent',ink:p.ink,accent:p.paper,images:pictures.slice(0,2),duration:p.duration})
  // Caps share a steep stress and slit counters. Wide M and narrow I balance the two lines.
  const glyphs={
    F:[80,'M0 0H80V23H34V42H72V65H34V120H0Z'],
    R:[91,'M0 0H49Q88 0 88 32V39Q88 61 66 64L66 65Q86 68 86 90V100Q86 115 91 120H54Q51 114 51 98V86Q51 75 40 75H35V120H0ZM35 21V53H41Q53 53 53 42V31Q53 21 41 21Z'],
    A:[97,'M18 0H78L97 120H61L59 100H36L34 120H0ZM38 77H56L48 16H46Z'],
    M:[117,'M0 0H49L58 64H60L69 0H117V120H86V52L75 120H42L31 52V120H0Z'],
    E:[81,'M0 0H81V23H35V45H74V68H35V97H81V120H0Z'],
    S:[91,'M89 38H55V31Q55 19 45 19Q36 19 36 28Q36 36 49 42L66 50Q91 62 91 84Q91 121 45 121Q0 121 0 84V78H35V86Q35 101 46 101Q56 101 56 91Q56 82 43 75L25 66Q1 54 1 33Q1 -1 46 -1Q89 -1 89 32Z'],
    H:[91,'M0 0H35V44H56V0H91V120H56V69H35V120H0Z'],
    I:[36,'M0 0H36V120H0Z'],
    T:[95,'M0 0H95V25H65V120H30V25H0Z']
  }
  function lettering(word,cl){
    const svg=api.svg('svg',{class:'word '+cl,preserveAspectRatio:'none','aria-hidden':true},cover)
    const line=api.svg('g',{transform:'translate(18 0) skewX(-8.5)','fill-rule':'evenodd'},svg)
    let x=0
    const paths=Array.from(word,ch=>{
      const [width,d]=glyphs[ch],at=x
      const path=api.svg('path',{d,transform:'translate('+x+' 0)'},line)
      x+=width+3.4
      return {path,at}
    })
    svg.setAttribute('viewBox','0 -1 '+(x+14.6)+' 122')
    return paths
  }
  // Match the slant of the cut lettering without imposing its nine-letter alphabet.
  function typeset(word,cl){
    if(!word)return []
    const svg=api.svg('svg',{class:'word '+cl,preserveAspectRatio:'none','aria-hidden':true,viewBox:'0 -8 490 145'},cover)
    const line=api.svg('g',{transform:'translate(20 0) skewX(-8.5)'},svg)
    const text=api.svg('text',{'font-family':p.font,'font-size':155,'font-weight':900,'letter-spacing':-5,
      stroke:'var(--accent)','stroke-width':2,'stroke-linejoin':'round'},line)
    text.style.whiteSpace='pre'
    const run=Array.from(word,ch=>({path:api.svg('tspan',{y:117},text,ch),at:117}))
    function fit(){
      const width=text.getComputedTextLength?.()||run.length*98
      const scale=Math.min(1.13,454/width)
      const x=cl==='last'?454-width*scale:0
      text.setAttribute('transform','translate('+x+' 0) scale('+scale+' 1)')
    }
    fit()
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fit()})
    return run
  }
  const custom=brandName!==meta.brand
  function masthead(){
    if(!custom)return [lettering('FRAME','first'),lettering('SHIFT','last')]
    const letters=Array.from(brandName.normalize().toUpperCase()),mid=Math.ceil(letters.length/2)
    const space=letters.reduce((at,c,i)=>/\s/.test(c)&&Math.abs(i-mid)<Math.abs(at-mid)?i:at,-1)
    const cut=space>0?space:letters.length>8?mid:letters.length
    return [typeset(letters.slice(0,cut).join('').trim(),'first'),typeset(letters.slice(cut).join('').trim(),'last')]
  }
  const [first,last]=masthead()
  const imprint=api.el('div',{class:'imprint'},cover)
  api.el('h2',{},imprint,p.line)
  const caption=api.el('div',{'aria-live':'polite'},imprint)
  const subject=api.el('p',{class:'subject'},caption),credit=api.el('p',{class:'credit'},caption)
  function label(i){
    subject.textContent=p.subjects?.[i]??''
    credit.textContent=p.credits?.[i]??''
  }
  label(0)
  api.on(host,'select',e=>label(e.detail.index))
  const filmHost=api.el('div',{class:'reel'},cover)
  const film=api.part('forward-cinema',filmHost,{title:p.film,images:pictures.slice(5).concat(pictures.slice(0,5)),ink:'#f7fbff',accent:p.accent,paper:p.ink,font:p.font,duration:p.duration})
  function register(t){
    for(const [j,row] of [first,last].entries())row.forEach(({path,at},i)=>{
      const offset=11*Math.sin(t*Math.PI)**2*Math.sin((3*t+i*.32+j)*Math.PI)
      if(custom)path.setAttribute('y',at+offset)
      else path.setAttribute('transform','translate('+at+' '+offset+')')
    })
  }
  function seek(t){sitter.seek(t);film.seek(t);label(Number(t>.55));register(t)}
  function interrupt(){api.stop();register(0)}
  api.on(cover,'pointerdown',interrupt,true)
  api.on(cover,'keydown',interrupt,true)
  return {seek,play(){sitter.play();film.play();api.tween(p.duration,register)}}
}
