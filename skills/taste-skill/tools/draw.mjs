// Drawings in one hand from the page palette: scenes that fill the viewport, surveyed maps, patterns from the client's
// mark, objects in a technical style. Rules: references/drawing.md.
//   node tools/draw.mjs list
//   node tools/draw.mjs make <kind> --preset <name> (--from index.html | --palette <id> | --colours "#bg,#ink,#accent") [--seed n] [--ratio wide|tall] --out assets/<name>.svg
//        [--sun deg (where the light comes from, 300 upper left) --sun-height deg (5-80)] [--surface paper]
// A .css --out for a mark pattern writes one tile as a background class.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readPalette} from './cli.mjs';
import {writeFile} from '../scripts/lib/files.mjs';
import * as scene from './lib/draw/scene.js';
import * as map from './lib/draw/map.js';
import * as mark from './lib/draw/mark.js';
import * as object from './lib/draw/objects.js';

export const kinds={scene,map,mark,object};
const [cmd,kind,...rest]=process.argv.slice(2);
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    if(!cmd||cmd==='list'||cmd==='--help'){
      console.log(Object.entries(kinds).map(([k,m])=>k+': '+m.presets.join(', ')+'\n  '+m.about).join('\n'));
    }else if(cmd==='make'){
      const m=kinds[kind]; if(!m)throw Error('Unknown kind '+kind+'. Kinds: '+Object.keys(kinds).join(', '));
      const o={}; for(let i=0;i<rest.length;i++){if(!rest[i].startsWith('--'))throw Error('Unexpected '+rest[i]); o[rest[i].slice(2)]=rest[i+1]&&!rest[i+1].startsWith('--')?rest[++i]:'true';}
      if(o.preset&&!m.presets.includes(o.preset))throw Error('Unknown '+kind+' preset '+o.preset+'. Presets: '+m.presets.join(', '));
      if(o.ratio&&!['wide','tall'].includes(o.ratio))throw Error('Choose --ratio wide or tall.');
      const r=m.generate({...o,seed:Number(o.seed??1),size:o.size?Number(o.size):undefined,palette:readPalette(o)});
      // --surface paper: the drawing is printed on the grounds kit's paper (assets/grounds, the one grain of the kit):
      // marked here, multiplied over the paper ground by grounds.css; the drawing itself stays flat tones
      if(o.surface&&o.surface!=='true'){if(o.surface!=='paper')throw Error('Choose --surface paper.'); r.svg=r.svg.replace('<svg ','<svg data-draw-surface="paper" ');}
      let out=r.svg;
      if(o.out?.toLowerCase().endsWith('.css')){
        if(!r.tile)throw Error('Only the mark patterns field and mirror export a CSS tile.');
        const [,w,h]=r.tile.match(/width="([\d.]+)" height="([\d.]+)"/);
        out=`.draw-mark-${o.preset??'field'}{background:url("data:image/svg+xml,${encodeURIComponent(r.tile).replace(/'/g,'%27')}") 0 0/${w}px ${h}px repeat}\n`;
      }
      if(o.out){writeFile(o.out,out);console.log('Wrote '+o.out+' ('+out.length+' bytes)');}
      else process.stdout.write(out);
    }else throw Error('Use list or make <kind>.');
  }catch(e){console.error(e.message);process.exit(1);}
}
