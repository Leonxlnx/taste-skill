// Independently exercise the shipped grid builder. Browser checks also run
// from tests/assembly.mjs with the same editor and ZIP reader as a whole page.
import assert from 'node:assert/strict';
import { arrangeTiles, renderTiles } from '../skills/taste-skill/scripts/lib/bento-grid.mjs';
import { plan } from '../skills/taste-skill/scripts/story.mjs';
import { pageFiles, patterns } from '../skills/taste-skill/scripts/lib/story-sequence.mjs';
import { storyboard } from '../skills/taste-skill/scripts/lib/story-board.mjs';
import { assemble } from '../skills/taste-skill/scripts/lib/assembly.mjs';

function verify(plan){
  const {rows,kinds}=plan;
  assert(rows.every(r=>r.length===12&&/^[a-h]+$/.test(r)));
  const alphabet='abcdefgh'.slice(0,kinds.length);
  assert.equal([...new Set(rows.join(''))].join(''),alphabet);
  for(const key of alphabet){
    const hits=rows.flatMap((r,y)=>[...r].flatMap((c,x)=>c===key?[[x,y]]:[]));
    const span=i=>Math.max(...hits.map(x=>x[i]))-Math.min(...hits.map(x=>x[i]))+1;
    assert.equal(span(0)*span(1),hits.length);
  }
}
const labels='auto wide short tall square'.split(' ');
for(let n=3;n<=8;n++){
  const kinds=Array(n).fill('auto');
  const even=()=>arrangeTiles(kinds,53,true);
  if(n===5||n===7)assert.throws(even,/even/);
  else{
    const plan=even();
    verify(plan);
    assert(plan.rows.every(row=>[...row.matchAll(/([a-h])\1*/g)].every(m=>m[0].length===12*plan.rows.length/n)));
  }
  const shapes=new Set();
  for(let seed=0;seed<48;seed++){
    const plan=arrangeTiles(kinds,seed);
    verify(plan);
    assert.deepEqual(plan,arrangeTiles(kinds,seed));
    shapes.add(plan.rows.join('/'));
    const mixed=kinds.map((_,i)=>labels[(i+seed)%labels.length]);
    verify(arrangeTiles(mixed,seed*99307));
  }
  assert(shapes.size>=4,'different silhouettes for '+n);
}
for(const bad of [[],['wide','tall'],['tall','short','toString'],Array(9).fill('short')])
  assert.throws(()=>arrangeTiles(bad,5));
const wide=arrangeTiles(['wide','short','short'],97);
assert.equal(wide.rows[0],'a'.repeat(12));
// Six views can alternate a wide context shot with a supporting detail
// instead of forcing the three wide ones into narrow columns.
for(let seed=0;seed<48;seed++){
  const views=['wide','square','square','wide','wide','square'];
  const crop=arrangeTiles(views,seed);
  verify(crop);
  assert.deepEqual(crop.rows,['aaaaaaaabbbb','ccccdddddddd','eeeeeeeeffff']);
  assert.deepEqual(arrangeTiles(views,seed,true).rows,['aaaabbbbcccc','ddddeeeeffff']);
}
const offset=Array.from({length:32},(_,i)=>arrangeTiles(['tall','short','tall','short'],i));
assert(offset.some(plan=>plan.rows.length===3&&plan.rows[0].length===12));
const items=[
  {title:'<News>',value:'Less than 2 min'},
  {title:'A & B',text:'Compare both cuts at the same size.',image:1,alt:'" onload="bad'},
  {title:'Send',text:'Send one selection to the photographer.'}
];
const html=renderTiles(wide,items).html;
assert(!html.includes('<News>')&&!html.includes('onload="'));
assert(html.includes('&#38;')&&html.includes('&#34;')&&html.includes('bento-1.webp'));
const sample=(summary,seed=1,extra={})=>plan('software','instrument',{summary,seed,media:'ui',...extra});
const tile=book=>book.steps.filter(p=>p.tiles);
for(const [summary,n] of [
  ['Client proofing app. Bento grid with five features. PRIVATE-NOTES',5],
  ['App für Fotos. Bento-Raster mit sechs Funktionen.',6],
  ['Scheduling software with a classic 2 × 2 bento grid',4],
  ['Bento box layout for a camera app, 2 by 3',6]
]){
  for(let seed=0;seed<8;seed++){
    const book=sample(summary,seed);
    assert.equal(tile(book).length,1);
    const [item]=tile(book);
    assert(!item.linked&&item!==book.steps[book.target]);
    assert.equal(item.tiles.kinds.length,n);
    if(summary.includes('2 by 3'))assert.equal(item.tiles.rows.length,3);
    const body=pageFiles(book,patterns);
    assert.equal((body.html.match(/<li>/g)||[]).length,n);
    assert(!body.html.includes('PRIVATE-NOTES')&&!body.css.includes('PRIVATE-NOTES'));
  }
}
for(const summary of ['Features with no bento grid','Never use a bento grid','Bento lunch order','Ohne Bento-Raster','Tools without cards','No grids, just features','Two features','No Bento-Raster mit Bildern',
  'Use a list of features','Don’t make a bento grid','App with 3 × 3 bento']){
  for(let seed=0;seed<10;seed++)assert.equal(tile(sample(summary,seed)).length,0,summary);
}
const plain=sample('Demo and features',3), tiled=sample('Demo and features in a bento grid',3);
assert.deepEqual(tiled.steps.filter(s=>!s.tiles),plain.steps);
assert.equal(tiled.steps[tiled.target].label,plain.steps[plain.target].label);
const moving={...tiled,scene:'fan',inset:'Full scene',target:tiled.steps.findIndex(s=>s.tiles)};
const exportGrid=assemble(moving,patterns,{'scene-template.html':'<div>Studio</div>'});
assert.equal((exportGrid.html.match(/<div>Studio<\/div>/g)||[]).length,1);
assert.equal((exportGrid.html.match(/<li>/g)||[]).length,4);
const drawn=new Set();
let count=0;
for(let seed=0;seed<20;seed++)count+=tile(sample('Photo editor features',seed,{drawn})).length;
assert.equal(count,1);
assert.equal(tile(plan('dashboard','roster',{summary:'Bento features',seed:2})).length,0);
console.log('ok - bento fitting, reading order, brief requests, exclusions and batch variety');

export async function inspectTiles(b,display,dimensions,checkZip){
  const book=sample('Editorial tool. Six features in a bento grid.',29,{scene:'off',chapter:'off',surface:'off'});
  const data=assemble(book,patterns);
  await checkZip(b,{'index.html':storyboard(book,{}),'sequence.txt':data.text,'body.css':data.css,'body.html':data.html},[]);
  const fixture={title:'Terminübersicht für diese Woche',text:'Zwei Filme laufen heute in der Originalfassung.'};
  const cards=Array.from({length:6},(_,i)=>i===1?{...fixture,value:'8 250'}:fixture);
  const variants=[arrangeTiles(Array(4).fill('auto'),19,true),tile(book)[0].tiles,wide];
  const surfaces=variants.map((item,i)=>renderTiles(item,cards.slice(0,item.kinds.length),false,false,'test'+i));
  const photos=Array.from({length:4},(_,i)=>({
    title:'Am Set',image:i+1,alt:'Messung',focus:[56,34],depth:[124,53,80,74][i],text:i===1?fixture.text:'Abend.'
  }));
  const meters=photos.map(({title},i)=>({title,value:String(i*5),unit:'min'}));
  const images=renderTiles(variants[0],photos,false,false,'photos');
  const pixel='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"/>');
  images.html=images.html.replace(/bento-\d\.webp/g,pixel);
  const gauges=renderTiles(variants[0],meters,false,true,'values');
  gauges.css=gauges.css.replace('./bento-field.webp',pixel);
  surfaces.push(images,gauges);
  const content='<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;font:1rem/1.45 system-ui}'+surfaces.map(v=>v.css).join('\n')+'</style>'+surfaces.map(v=>v.html).join('\n');
  const tab=await display(b,content,1340);
  try{
    for(const width of [1340,1024,928,927,624,623,390,352,351,320]){
      await tab.call('Emulation.setDeviceMetricsOverride',dimensions(width));
      const result=await tab.evaluate(()=>{
        // The breakpoints apply to the container. A classic scrollbar
        // changes its size. Also exercise both sides at exact CSS widths.
        for(const box of document.querySelectorAll('.ts-bento'))for(const width of
          innerWidth>=1300?[928,927,624,623,352,351,320,0]:[0]){
          box.style.width=width?width+'px':'';
          const available=box.clientWidth;
          if(width&&available!==width)return 'container width';
          const rects=[...box.querySelectorAll('li')].map(li=>li.getBoundingClientRect());
          for(const [i,r] of rects.entries()){
            if(r.left<-.1||r.right>available+.1||r.height<20)return 'extent';
            if(rects.slice(i+1).some(q=>r.bottom>q.top&&q.bottom>r.top&&r.left<q.right&&q.left<r.right))return 'collision';
          }
          const values=box.classList.contains('ts-bento-values');
          const lanes=new Set(rects.map(r=>Math.round(r.left))).size;
          if(available<624&&lanes!==(values&&available>=352?2:1))return 'phone order';
          if(box.classList.contains('ts-bento-photos')){
            const pics=box.querySelectorAll('img');
            if(getComputedStyle(pics[0]).objectPosition!=='56% 34%')return 'crop focus';
            if(available>=624&&lanes!==2)return 'gallery columns';
            if(available<624&&[...pics].some((image,i)=>
              Math.abs(image.clientHeight-available*[1.24,.53,.8,.74][i])>1))return 'phone crop';
            if(available>=624&&Math.abs(pics[0].getBoundingClientRect().bottom-
                pics[1].getBoundingClientRect().bottom)>1)return 'caption alignment';
          }
          if(values&&box.querySelectorAll('small').length!==4)return 'units';
          if(available>=928&&box.classList.contains('ts-bento-test0')&&
             (rects[1].top!==rects[0].top||rects[2].top===rects[1].top))return 'equal pairs';
        }
        return document.documentElement.scrollWidth>innerWidth?'width':'ok';
      });
      assert.equal(result,'ok',width+' '+result);
    }
  }finally{await tab.close()}
  console.log('ok - bento breaks, labels, grid slots and editor download');
}
