export const meta={
  id:'bow-wow-supper',title:'The wharf supper cloth',brand:'Bow Wow!',kind:'layout',role:'feature',
  parts:['potluck-porcelain'],ratio:1.55,tags:['supper','printmaking','recipes','family fair'],
  use:'Pass around the six simple recipes that neighbours are bringing to the long table at Bow Wharf.',
  interaction:'Touch a neighbour’s place or use the arrow keys to print their recipe on the red tea towel.',
  defaults:{
    brandName:'Bow Wow!',
    paper:'#164335',ink:'#192e29',accent:'#f8da68',font:'Fraunces, Georgia, serif',
    cloth:'#a51f36',linen:'#ee745b',stock:'#fff7dd',ceramic:'#193eae',
    event:'Bow Wow! supper',when:'4 pm at Bow Wharf',
    guests:['Lola','Sam','Ivy','Oli','Uma','Pip'],
    dishes:['Berry punch','Minty pea dip','Lemon fizz','Tomato toast','Cucumber salad','Apple yoghurt'],
    recipes:[
      'Crush six strawberries in a jug. Pour in a glass of apple juice and a glass of sparkling water. Add ice.',
      'Mash a cup of cooked peas with six mint leaves, a spoonful of olive oil and a squeeze of lemon.',
      'Squeeze a lemon into a jug. Stir in two spoonfuls of honey and two glasses of sparkling water.',
      'Rub a ripe tomato over two slices of toast. Drizzle with olive oil and tear a few basil leaves on top.',
      'Peel a cucumber into long ribbons. Toss with two spoonfuls of yoghurt, chopped dill and a little lemon.',
      'Grate an apple into a bowl of plain yoghurt. Swirl in a pinch of cinnamon and scatter oats on top.'
    ],duration:4400
  }
}
export function mount(root,p,api){
  const brandName=String(p.brandName??'').trim()||meta.brand
  const {paper,ink,accent,stock,ceramic,linen,cloth}=p
  for(const key of ['cloth','stock'])root.style.setProperty('--'+key,p[key])
  api.css(`
    .meal{position:absolute;inset:0;isolation:isolate;
      background:repeating-linear-gradient(45deg,transparent 0 2.2cqmin,#0001 2.2cqmin 2.5cqmin),var(--paper)}
    .cloth{position:absolute;left:-1%;top:-5%;width:39%;height:111%;color:var(--stock);transform:rotate(-2.2deg);
      background:repeating-linear-gradient(90deg,transparent 0 .45cqmin,#fff1 .45cqmin .5cqmin),var(--cloth);
      box-shadow:1cqmin 0 2cqmin #00120044}
    .cloth:before,.cloth:after{content:'';position:absolute;top:0;bottom:0;right:4.7%;width:2.5%;
      border-inline:.27cqmin solid var(--stock);background:repeating-linear-gradient(0deg,#fff3 0 .2cqmin,transparent .2cqmin .61cqmin),
      linear-gradient(90deg,transparent 0 25%,var(--stock) 25% 75%,transparent 75%);opacity:.89}
    .cloth:after{right:1.7%;width:1%;background:transparent;border-inline-width:.16cqmin}
    .place{position:absolute;right:-1.6%;top:0;width:67.5%;height:100%;filter:drop-shadow(.4cqmin 1.7cqmin 1cqmin #00160666)}
    .table{position:absolute;inset:0;clip-path:ellipse(45% 46%)}
    .towel{position:absolute;left:2.3%;top:4%;bottom:4%;width:31%;color:var(--stock);
      text-align:center;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3.2cqh}
    .loom{display:flex;flex-direction:column;align-items:center;width:100%;gap:1cqh}
    .letter{width:100%;height:min(9.3cqw,14cqh);overflow:visible}
    .food{width:89%;height:min(19cqw,31cqh);overflow:visible}
    .read{display:flex;flex-direction:column;align-items:center;gap:3.6cqh;width:93%}
    .recipe,.instruction{margin:0;text-wrap:pretty;letter-spacing:-.025em;font:530 min(1.86cqw,3.3cqh)/1.24 'DM Sans',system-ui,sans-serif}
    .instruction{max-width:95%;font-weight:780;font-size:min(1.52cqw,2.77cqh);color:var(--accent);text-wrap:balance}
    .stem{width:35%;height:2.75cqh;display:block;margin-bottom:-2cqh}
    @container(max-aspect-ratio:6/5){
      .place{right:-2.1%;height:90%;top:5%}.recipe{font-size:2.22cqw}.instruction{font-size:1.9cqw}
    }
    @container(max-aspect-ratio:1/1){
      .place{left:6%;top:-.5%;width:88%;height:61%}
      .cloth{top:57.5%;left:-6%;width:112%;height:52%;transform:rotate(1.6deg)}
      .cloth:before,.cloth:after{inset:4% 0 auto;width:100%;height:2.5%;border-inline:0;border-block:.25cqmin solid var(--stock);
        background:linear-gradient(transparent 25%,var(--stock) 25% 75%,transparent 75%)}
      .cloth:after{top:2%;height:.5%;background:transparent}
      .towel{inset:62% 4% 1.5%;width:auto;flex-direction:row;gap:4cqw}
      .loom{width:39%;gap:0}.letter{height:min(14cqw,10cqh)}.food{height:min(31cqw,22cqh);width:100%}
      .read{width:57%;gap:2.4cqh;align-items:flex-start;text-align:left}
      .recipe{font-size:min(3.9cqw,2.7cqh);line-height:1.21}.instruction{font-size:min(3.75cqw,2.5cqh)}.stem{display:none}
    }
    @container(max-aspect-ratio:2/3){
      .place{left:-3%;width:106%;height:58%;top:0}.table{clip-path:ellipse(45.5% 46%)}
      .cloth{top:56%}.towel{top:61%;bottom:3%}
      .recipe{font-size:min(4.22cqw,2.45cqh)}.instruction{font-size:min(4.1cqw,2.4cqh)}
      .letter{height:17cqw}.food{height:35cqw}
    }
  `)
  const meal=api.el('div',{class:'meal'},root)
  api.el('div',{class:'cloth','aria-hidden':true},meal)
  const host=api.el('div',{class:'table'},api.el('div',{class:'place'},meal))
  const table=api.part('potluck-porcelain',host,{paper,ink,accent,china:stock,glaze:ceramic,linen,font:p.font,
    guests:p.guests,dishes:p.dishes,duration:p.duration*.41})
  const towel=api.el('div',{class:'towel'},meal)
  const loom=api.el('div',{class:'loom'},towel)
  const event=p.event===meta.defaults.event?brandName+p.event.slice(meta.brand.length):p.event
  const letter=api.svg('svg',{class:'letter',viewBox:'0 0 380 116',role:'img','aria-label':event+' · '+p.when},loom)
  const mark=(g,d,fill,attrs)=>api.svg('path',{d,fill,...attrs},g)
  const oval=(g,cx,cy,rx,ry,fill,angle=0)=>api.svg('ellipse',{cx,cy,rx,ry,fill,transform:'rotate('+angle+' '+cx+' '+cy+')'},g)
  // Two ink passes on the cloth. Each line is a separate piece of typesetting.
  const title=api.svg('text',{x:190,y:58,fill:stock,'text-anchor':'middle','font-size':48,'font-weight':730,
    textLength:355,lengthAdjust:'spacingAndGlyphs',transform:'rotate(-3 190 51)'},letter,event)
  if(event!==p.event){
    // Keep the second ink pass free for the time, even with a two-line event.
    const fitEvent=()=>{
      title.removeAttribute('textLength')
      title.setAttribute('font-size',48)
      title.textContent=event
      const length=title.getComputedTextLength()
      if(length>465){
        const words=event.split(/\s+/)
        const gap=j=>Math.abs(words.slice(0,j).join(' ').length-words.slice(j).join(' ').length)
        let cut=1
        for(let i=2;i<words.length;i++)if(gap(i)<gap(cut))cut=i
        title.replaceChildren()
        title.setAttribute('font-size',34)
        const rows=[words.slice(0,cut),words.slice(cut)]
        rows.forEach((row,i)=>{
          const line=api.svg('tspan',{x:190,y:i?63:29,lengthAdjust:'spacingAndGlyphs'},title,row.join(' ')+(i?'':' '))
          if(line.getComputedTextLength()>355)line.setAttribute('textLength',355)
        })
      }else if(!length||length>355)title.setAttribute('textLength',355)
    }
    api.resize(fitEvent)
    root.ownerDocument.fonts?.ready.then(()=>{if(!api.signal.aborted)fitEvent()})
  }
  api.svg('text',{x:190,y:103,fill:accent,'font-family':'DM Sans, sans-serif','text-anchor':'middle',
    'font-size':36,'font-weight':770,textLength:335,lengthAdjust:'spacingAndGlyphs',transform:'rotate(-3 190 89)'},letter,p.when)
  const food=api.svg('svg',{class:'food',viewBox:'0 0 300 236','aria-hidden':true},loom)
  const press=api.svg('g',{},food)
  const red='#ff6045',peach='#ffb6a1',green='#a1cc56',jade='#177664'
  function leaf(g,x,y,angle,s,fill=green){
    const sprig=api.svg('g',{transform:'translate('+x+' '+y+') rotate('+angle+') scale('+s+')'},g)
    mark(sprig,'M0 0Q-8 -55 65 -52Q70 -1 0 0Z',fill)
    mark(sprig,'M3 -2Q35 -38 54 -44Q25 -21 3 -2Z',ink)
    mark(sprig,'M19 -17L22 -37L23 -21L45 -22Z',ink)
  }
  function berry(g,x,y,a,s){
    const b=api.svg('g',{transform:'translate('+x+' '+y+') rotate('+a+') scale('+s+')'},g)
    mark(b,'M0 4C-32 -19 -90 8 -67 67Q-42 130 0 145Q42 132 66 66C92 4 25 -17 0 4Z',red)
    mark(b,'M-63 66Q-34 124 55 42Q37 114 0 142Q-34 121 -63 66Z',peach)
    for(const [x,y,a] of [[-43,34,-27],[-3,33,12],[43,34,32],[-24,58,-16],[23,58,14],[-40,78,-16],[1,84,12],[37,81,22],[-13,108,2],[13,105,-9]]){
      oval(b,x,y,3.9,8,ink,a)
    }
    mark(b,'M-7 0L-14 -34H2L5 -5L46 -22L30 1L58 17L11 12L4 33L-12 13L-52 23L-33 3L-48 -20Z',green)
  }
  const stamps=[
    g=>{
      leaf(g,126,60,-52,.68);leaf(g,136,68,31,.94,jade)
      berry(g,212,80,-31,.82);berry(g,107,69,18,1.04)
    },
    g=>{
      leaf(g,104,121,-103,1.29);leaf(g,107,117,-32,1.1);leaf(g,107,116,16,1.3,jade)
      mark(g,'M21 176Q49 95 138 104Q224 114 273 48Q273 220 21 176Z',green)
      mark(g,'M22 176Q159 150 260 79Q200 195 22 176Z',jade)
      ;[[76,145,22],[133,136,27],[192,119,25],[233,88,17]].forEach(([x,y,r])=>{
        oval(g,x,y,r,r,accent);oval(g,x-5,y-7,r*.48,r*.36,stock,-37)
      })
    },
    g=>{
      leaf(g,148,65,-109,1.1);leaf(g,158,71,16,.91)
      mark(g,'M51 111Q44 65 113 53Q172 41 216 85Q253 117 232 166L239 194L209 192Q134 238 73 175L40 160Z',accent)
      mark(g,'M72 103Q85 61 138 70Q81 85 77 120Z',stock)
      oval(g,197,158,72,65,stock,17)
      for(let j=0;j<8;j++)mark(g,'M202 158L248 138Q256 153 249 174Z',accent,{transform:'rotate('+j*45+' 197 158)'})
    },
    g=>{
      leaf(g,129,86,-82,1);leaf(g,158,90,-18,1.2,jade)
      mark(g,'M147 75C32 9 -3 173 85 204Q131 228 154 207C227 241 309 110 223 73Q175 58 147 75Z',red)
      mark(g,'M55 140Q84 213 157 186Q209 207 260 132Q246 211 162 210Q76 224 55 140Z',peach)
      mark(g,'M145 83L126 31L139 27L155 76L212 54L171 85L216 101L152 95L130 128L129 99L79 87Z',green)
      oval(g,76,108,9,21,stock,37)
    },
    g=>{
      mark(g,'M45 113Q86 59 241 36Q280 51 257 104Q172 186 64 193Q21 170 45 113Z',jade)
      mark(g,'M61 133Q82 72 247 47Q99 96 61 133M49 148Q164 116 251 69Q182 133 49 148Z',green)
      for(const [x,y] of [[100,144],[195,160]]){
        oval(g,x,y,61,65,green,28);oval(g,x,y,53,55,stock,28)
        for(let i=0;i<8;i++){
          const a=Math.PI*i/4
          oval(g,x+Math.sin(a)*21,y+Math.cos(a)*21,4,11,jade,-i*45)
        }
      }
    },
    g=>{
      leaf(g,150,71,-94,1.16)
      mark(g,'M144 99Q144 47 184 16L193 25Q158 43 159 99Z',ink)
      mark(g,'M151 79C69 23 0 119 89 211Q112 233 149 212C224 266 297 102 221 74Q194 60 151 79Z',peach)
      mark(g,'M48 143Q83 220 141 194Q215 215 252 137Q207 247 149 212Q77 252 48 143Z',red)
      oval(g,93,100,10,26,stock,57)
      oval(g,172,137,6,14,ink,-24);oval(g,198,135,6,14,ink,22)
    }
  ].map(draw=>{const g=api.svg('g',{},press);draw(g);return g})
  const read=api.el('div',{class:'read'},towel)
  const recipe=api.el('p',{class:'recipe','aria-live':'polite'},read)
  const stem=api.svg('svg',{class:'stem',viewBox:'0 0 184 32','aria-hidden':true},read)
  for(const side of [0,1])mark(stem,'M9 29Q39 9 86 13Q45 13 9 29M38 17Q21 5 15 7Q18 19 38 17M47 13Q36 -1 27 3Q31 13 47 13M49 18Q38 31 25 29Q29 19 49 18M67 13Q61 2 47 1Q49 11 67 13Z',stock,{transform:side?'translate(184 0) scale(-1 1)':null})
  mark(stem,'M92 3L100 15L92 27L84 15Z',accent)
  api.el('p',{class:'instruction'},read,'Tap a plate for its recipe.')
  let active=-1
  function select(index){
    if(index===active)return
    active=index
    recipe.textContent=p.recipes[index]||meta.defaults.recipes[index%6]
    stamps.forEach((g,i)=>g.style.display=i===index%6?'':'none')
  }
  function roll(a){
    const offset=a-Math.round(a)
    press.setAttribute('transform','translate('+(offset*-32)+' '+(-36*offset**2)+') rotate('+(offset*56)+' 150 119)')
    recipe.style.transform='translateY('+(-.26*offset)+'em)'
    recipe.style.opacity=1-.9*Math.abs(offset)
  }
  api.on(host,'select',e=>{
    const target=e.detail.index,old=active
    api.tween(.17*p.duration,t=>{
      select(t<.5?old:target)
      roll(t*t*(3-2*t))
    })
  })
  function seek(t){
    table.seek(t)
    const v=Math.min(3,(p.guests.length||6)-1)*t*t*(3-2*t)
    select(Math.round(v))
    roll(v)
  }
  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
