// node tests/field/cast.mjs
// Compare each raster with its original type including accents, punctuation,
// wide and narrow masters. Count independent regions at half coverage.
import assert from 'node:assert/strict';
import { pictureLab } from '../../skills/taste-skill/scripts/lib/style-picture.mjs';
import { surface,imprint } from '../../skills/taste-skill/scripts/lib/cast-shape.mjs';
import { castFonts,castTools } from '../../skills/taste-skill/scripts/lib/cast-source.mjs';

const fonts=castFonts(),tool=castTools();
const words=[
  'ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏ','ÑÒÓÔÕÖÙÚÛÜÝY','àáâãäåçèéêëìíîï','ñòóôõöùúûüýÿ','Aeiij!?,.;:—&%',
  'TÜR','Über','Käse & Öl','Fußball','Äther','Björk','élève','naïve','Südtirol','München',
  'pâté','bâtir','fête','3€','Ï','Wärmepumpen','atelier','room.','Ö.','Ü!',"L'ÎLE",'Bloom!',
  'Wörter','2026','A/B','“Paper”','It’s me','..NET','büro','Zürich','Café','Hôtel','fi','Ä!','Üü','A—Z'
];

function components({alpha,w}) {
  const seen=new Uint8Array(alpha.length),q=new Int32Array(alpha.length),areas=[];
  for(let i=0;i<seen.length;i++) {
    if(alpha[i]<.5||seen[i])continue;
    let p=0,t=0;
    seen[i]=1;
    q[t++]=i;
    while(p<t) {
      const j=q[p++];
      for(const base of [j-w,j,j+w])for(let k=base-1;k<=base+1;k++) {
        if(!seen[k]&&alpha[k]>=.5) { q[t++]=k; seen[k]=1; }
      }
    }
    if(t>1)areas.push(t);
  }
  return areas.sort((a,b)=>a-b);
}

let trials=0,least=1;
await pictureLab(async({call,evaluate})=>{
  await call('Runtime.evaluate',{expression:'globalThis.imprint='+imprint+
    ';globalThis.surface=('+surface+')();globalThis.components='+components+';true'});
  for(const name of Object.keys(tool.cuts)) {
    const font=fonts[tool.cuts[name][0]].font;
    for(const width of [720,1230])for(const weight of (name==='poster'?[400]:[580,undefined])) {
      const o=tool.recipe('test',{material:'lacquer',face:name,width,weight,round:100});
      const result=await evaluate(async({o,words,font})=>{
        const variationSettings='"wght" '+o.weight+(o.stretch?', "wdth" '+o.stretch:'');
        const bytes=Uint8Array.from(atob(font),c=>c.charCodeAt(0));
        const f=await new FontFace('Form',bytes,{weight:String(o.weight),variationSettings}).load();
        document.fonts.add(f);
        const arr=[];
        for(const title of words) {
          const a=components(imprint({...o,title,round:0},'Form',surface.blur));
          const b=components(imprint({...o,title},'Form',surface.blur));
          const ratio=a.reduce((n,x,i)=>Math.min(n,(b[i]||0)/x),1);
          arr.push({title,original:a.length,round:b.length,ratio});
        }
        document.fonts.delete(f);
        return arr;
      },{o,words,font});
      for(const {title,original,round,ratio} of result) {
        const sample=[name,o.weight,width,title].join(' ');
        assert(original>0,sample);
        assert.equal(round,original,sample);
        least=Math.min(ratio,least);
        assert(ratio>=.75,sample+' lost a small detail');
        trials++;
      }
    }
  }
});
console.log('ok -',trials,'rounded words compared with the original, smallest region ratio',least.toFixed(3));
