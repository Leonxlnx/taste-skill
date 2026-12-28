export const meta={
  id:'route-drafting',title:'Route drafting',kind:'text',
  tags:['custom alphabet','monoline','rail','lettering'],
  use:'Route three parallel strokes into a short uppercase name in an original geometric alphabet.',
  interaction:'Scrub to trace the routes or replay to pull them into alignment.',
  ratio:1.9,
  defaults:{text:'ROUTE',paper:'#f4f3e8',ink:'#152a1c',accent:'#f03314',font:'Space Grotesk, Arial, sans-serif',duration:2380}
}

// Each glyph has its own advance and one or more continuous pen strokes.
// The first point doubles as a connection to a track outside the lockup.
const letters={
  A:[78,'M0 100L39 0L78 100','M13 68H65'],
  B:[69,'M0 100V0H38C75 0 75 49 38 49H0','M38 49C79 49 79 100 38 100H0'],
  C:[71,'M69 30C68 -12 0 -12 0 34V66C0 112 68 112 69 70'],
  D:[71,'M0 100V0H27Q71 0 71 43V57Q71 100 27 100H0'],
  E:[65,'M65 0H0V100H65','M0 49H56'],
  F:[64,'M0 100V0H64','M0 49H55'],
  G:[72,'M71 29C69 -12 0 -12 0 36V65C0 112 71 112 71 70V54H38'],
  H:[70,'M0 100V0','M70 0V100','M0 49H70'],
  I:[4,'M2 0V100'],
  J:[57,'M57 0V71C57 110 0 110 0 71'],
  K:[70,'M0 100V0','M70 0L0 61','M29 36L70 100'],
  L:[60,'M0 0V100H60'],
  M:[90,'M0 100V0L45 75L90 0V100'],
  N:[73,'M0 100V0L73 100V0'],
  O:[74,'M37 0C60 0 74 14 74 36V64C74 86 60 100 37 100C14 100 0 86 0 64V36C0 14 14 0 37 0'],
  P:[67,'M0 100V0H36C78 0 78 57 36 57H0'],
  Q:[78,'M37 0C60 0 74 14 74 36V64C74 86 60 100 37 100C14 100 0 86 0 64V36C0 14 14 0 37 0','M42 67L79 105'],
  R:[70,'M0 100V0H37C77 0 77 54 37 54H0','M34 54L70 100'],
  S:[68,'M66 26C65 -12 2 -6 2 24C2 60 68 40 68 75C68 109 1 109 0 72'],
  T:[72,'M0 0H72','M36 0V100'],
  U:[70,'M0 0V66C0 112 70 112 70 66V0'],
  V:[76,'M0 0L38 100L76 0'],
  W:[110,'M0 0L26 100L55 24L84 100L110 0'],
  X:[72,'M0 0L72 100','M72 0L0 100'],
  Y:[74,'M0 0L37 53L74 0','M37 53V100'],
  Z:[68,'M0 0H68L0 100H68'],
  '0':[67,'M34 0C51 0 67 11 67 35V65C67 112 0 112 0 65V35C0 11 16 0 34 0','M8 84L59 16'],
  '1':[31,'M0 19L31 0V100'],
  '2':[65,'M0 31C0 -10 65 -10 65 27C65 53 0 73 0 100H65'],
  '3':[66,'M0 26C0 -9 63 -9 63 23Q63 49 31 49H20','M31 49C77 49 77 100 33 100Q0 100 0 72'],
  '4':[71,'M56 100V0L0 69H71'],
  '5':[65,'M63 0H6L4 48C29 32 65 38 65 70C65 110 3 109 0 74'],
  '6':[65,'M61 21C52 -13 0 -7 0 41V68C0 111 65 111 65 68C65 27 0 27 0 68'],
  '7':[63,'M0 0H63L15 100'],
  '8':[66,'M33 48C74 48 74 0 33 0C-8 0 -8 48 33 48C77 48 77 100 33 100C-11 100 -11 48 33 48'],
  '9':[65,'M4 79C13 113 65 107 65 59V32C65 -11 0 -11 0 32C0 73 65 73 65 32'],
  '-':[45,'M0 51H45'],'.':[5,'M2 87V104'],'/':[47,'M0 105L47 -5'],' ':[29],
  '+':[59,'M0 51H59','M30 21V81'],'·':[5,'M2 42V59'],':':[5,'M2 23V40','M2 78V95'],
  '!':[5,'M2 0V68','M2 87V104'],'?':[60,'M0 28C0 -10 60 -10 60 24C60 46 30 43 30 68','M30 87V104'],
  '&':[77,'M76 101L16 34C-7 6 46 -14 46 18C46 42 0 42 0 74C0 112 66 112 73 43'],
  ',':[9,'M9 87L0 116'],"'":[9,'M9 0L0 29'],'—':[90,'M0 51H90'],'–':[62,'M0 51H62'],
  '(':[26,'M26 -9C-8 9 -8 91 26 109'],')':[26,'M0 -9C34 9 34 91 0 109'],
  '=':[63,'M0 35H63','M0 68H63'],'×':[48,'M0 27L48 75','M48 27L0 75'],
  Ø:[74,'M37 0C60 0 74 14 74 36V64C74 86 60 100 37 100C14 100 0 86 0 64V36C0 14 14 0 37 0','M-3 104L77 -4']
}

const marks={
  '\u0300':['M-14 -47L9 -22'],'\u0301':['M14 -47L-9 -22'],
  '\u0302':['M-21 -23L0 -43L21 -23'],'\u030c':['M-21 -43L0 -23L21 -43'],
  '\u0303':['M-27 -25C-7 -50 7 -10 27 -35'],'\u0304':['M-24 -29H24'],
  '\u0308':['M-16 -40V-23','M16 -40V-23'],'\u0327':['M4 106L9 123Q10 137 -14 137'],
  '\u030a':['M0 -53C20 -53 20 -24 0 -24C-20 -24 -20 -53 0 -53']
}

export function mount(root,p,api){
  const text=String(p.text??'').trim()||meta.defaults.text
  const word=Array.from(text.toUpperCase().replace(/[‘’]/g,"'").normalize('NFC'))
  const glyphs=word.map(char=>{
    const [base,...accents]=Array.from(char.normalize('NFD'))
    if(!letters[base]||accents.some(a=>!marks[a]))return null
    const [width,...body]=letters[base]
    return {width,body,above:accents.some(a=>a!=='\u0327'),below:accents.includes('\u0327'),marks:accents.flatMap(a=>marks[a])}
  })
  const svg=api.svg('svg',{role:'img','aria-label':text,fill:'none','stroke-linejoin':'round'},root)
  api.css('svg{position:absolute;inset:5%;width:90%;height:90%;overflow:visible}text{font-family:var(--font);font-weight:700;font-size:100px;white-space:pre}')
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  const routes=[]
  const layers=[19,10.8,5].map((weight,i)=>api.svg('g',{'stroke-width':weight,stroke:[p.ink,p.paper,p.accent][i]},svg))
  const fallback=word.length>40||glyphs.includes(null)||p.font!==meta.defaults.font
  const width=fallback?Math.max(65,word.length*61):glyphs.reduce((n,g)=>n+g.width+32,-32)
  const top=!fallback&&glyphs.some(g=>g.above)?-69:-23
  const bottom=!fallback&&glyphs.some(g=>g.below)?155:123
  svg.setAttribute('viewBox','-16 '+top+' '+(width+32)+' '+(bottom-top))
  let native
  if(fallback){
    native=layers.map(layer=>api.svg('text',{x:0,y:85,textLength:width,lengthAdjust:'spacingAndGlyphs'},layer,text))
  }else{
    let offset=0
    for(let i=0;i<word.length;i++){
      const {width:w,body,marks}=glyphs[i]
      for(const stroke of body.concat(marks)){
        const transform='translate('+(offset+(marks.includes(stroke)?w/2:0))+' 0)'
        const track=api.svg('path',{d:stroke,transform},layers[0])
        const ink=track.getTotalLength()
        const start=track.getPointAtLength(0),near=track.getPointAtLength(.7)
        const length=Math.hypot(start.x-near.x,start.y-near.y)||1
        const dx=(start.x-near.x)/length,dy=(start.y-near.y)/length
        // A curved turnout joins the track to the exact tangent of its glyph.
        const jog=(routes.length%2===0?1:-1)*(26+11*(i%3))
        const u=start.x+dx*54-dy*jog,v=start.y+dy*54+dx*jog
        const distance=Math.max(230,width)
        const lead='M'+(u+dx*distance)+' '+(v+dy*distance)+'L'+u+' '+v+
          'Q'+(start.x+dx*19)+' '+(start.y+dy*19)+' '+start.x+' '+start.y
        const d=lead+stroke.replace(/^M-?[0-9]+ -?[0-9]+/,'')
        track.setAttribute('d',d)
        const total=track.getTotalLength()
        const paths=[track,...layers.slice(1).map(layer=>api.svg('path',{d,transform},layer))]
        routes.push({paths,total,lead:total-ink,ink,delay:.19*i/Math.max(1,word.length-1)+.035*(routes.length%3)})
      }
      offset+=w+32
    }
  }
  function seek(progress){
    const t=clamp(progress)
    if(native){
      const close=ease((t-.615)/.29)
      for(let i=0;i<3;i++){
        const u=ease((t-.06*i)/.63)
        native[i].setAttribute('stroke-dasharray',(5+225*u)+' '+(47*(1-u)))
        native[i].setAttribute('stroke-dashoffset',(1-u)*(i===1?-163:142))
        native[i].setAttribute('stroke-width',[8,4.7,2.1][i]*(1-close))
        native[i].setAttribute('fill',!i&&t>.72?p.ink:'none')
      }
      return
    }
    for(const route of routes){
      const {paths,total,lead,ink,delay}=route
      const u=clamp((t-delay+.1)/.75)
      const nose=lead*ease(u/.45)+ink*ease((u-.302)/.501)
      const tail=lead*ease((u-.176)/.818)
      for(let i=0;i<paths.length;i++){
        const tip=nose-i*8*(1-ease((u-.556)/.32))
        paths[i].setAttribute('stroke-dasharray',Math.max(0,tip-tail)+' '+(total+1))
        paths[i].setAttribute('stroke-dashoffset',-tail)
      }
    }
  }
  seek(api.reduced?1:.677)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
