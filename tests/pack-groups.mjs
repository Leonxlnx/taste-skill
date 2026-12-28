// Check independently against the files on disk. A member can only
// replace a named import by a reference to the same module's new owner,
// or omit an import whose bindings are already present in this file.
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { smallerText } from '../tools/pack-text.mjs';
import { groups, units, shared, groupScripts } from '../tools/pack-groups.mjs';

const folders=new Map(),home=new Map();
for(const group of groups){
  const files=group.map(f=>'scripts/lib/'+f);
  for(const name of files){
    assert.match(name,/^scripts\/lib\/[a-z-]+\.mjs$/);
    assert(!home.has(name));
    home.set(name,files.at(-1));
  }
  folders.set(files.at(-1),files);
}

export function originals(archive,read){
  const out=new Map();
  for(const [file,text]of archive){
    const members=folders.get(file)??[file];
    const statements=new Set();
    const lines=text.split('\n');
    let at=0;
    for(const src of members){
      assert(!out.has(src),src+' duplicated');
      if(folders.has(file))assert.equal(lines[at++],'// '+src.slice('scripts/lib/'.length));
      const body=read(src).split('\n');
      const part=lines.slice(at,at+body.length);
      at+=body.length;
      for(const [i,line]of body.entries()){
        const match=line.match(/^import \{([\w ,]+)\} from '(\.\/(?:lib\/)?)([a-z-]+\.mjs)';$/);
        if(!match)continue;
        const [,names,dir,child]=match;
        const target='scripts/lib/'+child;
        const dest=home.get(target);
        if(!dest&&!statements.has(line)){
          statements.add(line);
          continue;
        }
        const external=dest?line.replace(child+"';",dest.split('/').at(-1)+"';"):line;
        const local=dest===file;
        if(local){
          assert(out.has(target),src+' precedes '+child);
          for(const symbol of names.split(',').map(s=>s.trim())){
            assert.match(symbol,/^\w+$/);
            assert.match(out.get(target),new RegExp('^export (?:async )?(?:function|const|let|class) '+symbol+'\\b','m'),symbol+' in '+child);
          }
        }
        assert.equal(dir,src.startsWith('scripts/lib/')?'./':'./lib/',src);
        assert.equal(part[i],local||statements.has(external)?'':external,src+' line '+(i+1));
        statements.add(external);
        part[i]=line;
      }
      out.set(src,part.join('\n'));
    }
    assert.equal(at,lines.length,file+' has unaccounted lines');
  }
  for(const name of home.keys())assert(out.has(name),name+' missing');
  return out;
}

// Charge each shared member at the full standalone cost, with both ZIP
// headers. Add savings back to the historical budgets so they cannot
// absorb extra bytes that the new grouping saved. Check the real total
// separately. All other entries use their actual size on disk.
export function chargeUnits(sizes,modules,read,name){
  const ungrouped=originals(modules,read);
  groupScripts(ungrouped,units);
  let savings=0;
  for(const row of shared){
    const files=row.map(file=>'scripts/lib/'+file);
    const owner=files.at(-1);
    const installed=sizes.get(owner);
    assert(installed>0,owner+' missing');
    sizes.delete(owner);
    let sum=0;
    for(const file of files){
      assert(!sizes.has(file),file+' duplicated');
      const raw=Buffer.from(ungrouped.get(file));
      const stream=smallerText(raw,deflateRawSync(raw,{level:9}));
      const cost=76+2*Buffer.byteLength(name+'/'+file)+stream.length;
      sizes.set(file,cost);
      sum+=cost;
    }
    assert(installed<sum,owner+' does not save space');
    savings+=sum-installed;
  }
  return savings;
}
