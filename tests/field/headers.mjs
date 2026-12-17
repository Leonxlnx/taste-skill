// Public headers and their actions at native size, enlarged text and narrow landscape.
// node tests/field/headers.mjs (local Chromium only, no project needed)
import assert from 'node:assert/strict';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { purpose } from '../../skills/taste-skill/scripts/lib/button-fit.mjs';
import { frame } from '../../skills/taste-skill/scripts/lib/frame-engine.mjs';
import { styles, canPlace, positions } from '../../skills/taste-skill/scripts/lib/style-catalogue.mjs';
import { fontFiles } from '../../skills/taste-skill/scripts/lib/lettering-files.mjs';
import { typeTrial } from '../../skills/taste-skill/scripts/lib/style-type.mjs';
import { routes, menuCSS } from '../../skills/taste-skill/scripts/lib/navigation.mjs';
import { withDisplay } from '../../skills/taste-skill/scripts/lib/lettering.mjs';
import { openingWords } from '../../skills/taste-skill/scripts/lib/words-fit.mjs';

const pages=[
  ...styles.filter(row=>!row.kinds.includes('dashboard')&&!canPlace(row)).map(s=>[s.id]),
  ...Object.keys(positions).map(p=>['horizon',p])
];
const trials=[
  ['en','Daybreak','Find slow requests','Open a trace','How it works','Pricing'],
  ['de','Haus August','Drei Gästezimmer','Zimmer ansehen','Zimmer','Im Haus','Anreise','Kontakt'],
  ['de','Schönbrunner Musikverein','Platz am Klavier','Tickets auswählen','Wochenprogramm','Anfahrt und Parken','Veranstaltungsort','Spieltermine'],
  ['de','Vier Typen','Druck mit zwei Farben','Druckvorlage laden','Preise','Bestellung','Kontakt']
];
const fonts=[0,1,2,3].map(i=>typeTrial('place','photo','Stay',i));
const roles=[undefined,'poster','rounded','contrast','wide','geometric','condensed'];
const designs=pages.map(([id,pos],i)=>{
  const type=withDisplay(fonts[i%4],roles[i%roles.length]);
  return { id,pos,type };
});
const rules=designs.flatMap(({type})=>fontFiles(type)['font.css'].match(/@font-face\s*{[^}]*}/g));
const base=[...new Set(rules)].join('\n');

function markup([lang,brand,title,action,...labels],scale) {
  const links=labels.map((t,i)=>'<a href="#x"'+(i===labels.length-1?' data-ts-keep':'')+'>'+t+'</a>').join('');
  const header='<style>html{font-size:'+scale+'%;scrollbar-width:none}body{margin:0;font:1rem/1.35 system-ui}'+base+'</style>';
  // Use one shadow root per frame so anchors sharing an ID do not share CSS.
  const entries=designs.map(({id,pos,type})=>{
    const {css,fragment,span}=frame(id,pos,type,purpose(action)||'iris');
    const name=span?'<span>'+action+'</span>':action;
    const html=openingWords(fragment,{lang,title,brand,context:'An example',action})
      .replace('</nav>',links+'</nav>').replace(/<div class="action">.*?<\/div>/,'<div class="action"><a href="#x" class="ts-button">'+name+'</a></div>');
    return '<div><template shadowrootmode="open"><style>'+menuCSS+css+'</style>'+html+'</template></div>';
  });
  const js='for(const host of document.querySelectorAll("body>div"))('+routes+')(host.shadowRoot.querySelector("nav"));';
  return '<!doctype html><meta charset="utf-8">'+header+'<body>'+entries.join('')+
    '<script>'+js+'</script>';
}
async function inspect(){
  await document.fonts.ready;
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const right=document.documentElement.clientWidth;
  return Array.from(document.querySelectorAll('body>div'),host=>{
    const section=host.shadowRoot.querySelector('section');
    const nav=section.querySelector('nav'), title=section.querySelector('h1').getBoundingClientRect();
    const visible=[...nav.querySelectorAll('[data-ts-home],a,button')].filter(e=>e.offsetWidth);
    if(!nav.querySelector('.ts-fold'))return 'navigation script unavailable';
    if(right<=360&&nav.querySelectorAll('a').length>3&&!nav.querySelector('button').offsetWidth)return 'crowded links';
    if(!visible[0]?.hasAttribute('data-ts-home')||visible.length<2)return 'lost home or destination';
    if(section.scrollWidth>right+1)return 'page overflows';
    const button=section.querySelector('.ts-button');
    if(button){
      if(button.offsetHeight<44||button.offsetWidth<44)return 'missed target';
      const text=(button.firstElementChild||button).firstChild;
      for(const token of text.data.matchAll(/\S+/gu)){
        const word=document.createRange();
        word.setStart(text,token.index);
        word.setEnd(text,token.index+token[0].length);
        if(word.getBoundingClientRect().height>parseFloat(getComputedStyle(button).lineHeight)*1.35)
          return 'split button label';
      }
      visible.push(button);
    }
    const rem=parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const [i,a] of visible.entries()) {
      const r=a.getBoundingClientRect();
      if(r.left< -1||r.right>right+1)return 'off page';
      if(parseFloat(getComputedStyle(a).fontSize)<(a===button?rem:16))return 'reduced type';
      const other=[title,...visible.slice(i+1).map(x=>x.getBoundingClientRect())];
      if(other.some(b=>Math.min(r.bottom,b.bottom)>Math.max(r.top,b.top)+1 &&
        Math.min(r.right,b.right)>Math.max(r.left,b.left)+1))return 'collision';
    }
    return '';
  });
}

await pictureLab(async({call,evaluate})=>{
  const {frameTree}=await call('Page.getFrameTree');
  let cases=0;
  const errors=[];
  for(const sample of trials)for(const scale of [100,125,200]){
    await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html:markup(sample,scale)});
    for(const width of [320,360,390,430,600,760,761,820,1024,1440]){
      const height=width===600?390:850;
      await call('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});
      const result=await evaluate(inspect);
      assert.equal(result.length,pages.length);
      cases+=result.length;
      result.forEach((issue,i)=>{if(issue)errors.push([sample[1],pages[i],scale,width,issue])});
    }
  }
  assert.equal(errors.length,0,JSON.stringify(errors.slice(0,6)));
  console.log('ok - '+cases+' header checks with a name, links, primary actions and text zoom');
});
