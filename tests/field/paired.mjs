// Check and recount local measurements. No requests to the recorded sites.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isIP } from 'node:net';

const data=readFileSync(new URL('./paired.tsv',import.meta.url),'utf8').trimEnd().split(/\r?\n/);
const labels={
  source:['awwwards','cssda','hoverstates','prior','direct'],
  opening:['type','scene','frame','object','quiet','index','cluster','draw','tool'],
  later:['spread','switch','hold','scale','read','repeat','unknown'],
  phone:['same','stack','move','crop','reduce','replace']
};
const columns=['words','heading_px','spacing_em','leading','weight','menu_px','menu_em'];
const views=['wide','narrow'];
const measurements=views.flatMap(view=>columns.map(c=>view+'_'+c));
const keys=['page',...Object.keys(labels),...measurements,'observation'];
assert.deepEqual(data.shift().split('\t'),keys);
const hosts=new Set(),notes=new Set();
const sites=data.map(line=>{
  const parts=line.split('\t');
  assert.equal(parts.length,keys.length,line);
  const item=Object.fromEntries(keys.map((k,i)=>[k,parts[i]]));
  const {page,observation}=item,url=new URL(page);
  assert.equal(url.protocol,'https:');
  assert(!url.search&&!url.hash&&!url.username&&!url.password&&!url.port);
  const host=url.hostname.replace(/^www\./,'');
  assert(host.includes('.')&&!isIP(host));
  assert(!hosts.has(host),host);
  hosts.add(host);
  for(const [k,list] of Object.entries(labels))assert(list.includes(item[k]),page+' '+k);
  for(const key of measurements){
    const value=item[key];
    assert.match(value,/^(?:-|(?:-?\d+)(?:\.\d{1,4})?)$/);
    item[key]=value==='-'?null:Number(value);
  }
  for(const view of views){
    const val=k=>item[view+'_'+k];
    assert(Number.isInteger(val('words'))&&val('words')>=0);
    for(const k of ['heading_px','menu_px','leading','weight'])if(val(k)!=null)assert(val(k)>0,page+' '+k);
    assert.equal(val('heading_px')==null,val('spacing_em')==null);
    assert.equal(val('heading_px')==null,val('weight')==null);
    assert.equal(val('menu_px')==null,val('menu_em')==null);
    for(const k of ['spacing_em','menu_em'])assert(Math.abs(val(k)??0)<1,page+' '+k);
  }
  const words=observation.split(/\s+/);
  assert(words.length>=10&&words.length<=22,page);
  assert(!notes.has(observation));
  assert(!/[<>;:]|https?|^[=+@-]/.test(observation),page);
  notes.add(observation);
  return item;
});
assert.equal(hosts.size,598);
console.log(sites.length+' distinct hosts with two recorded openings');
for(const [k,list] of Object.entries(labels)){
  const counts=list.map(id=>[id,sites.filter(x=>x[k]===id).length]).sort((a,b)=>b[1]-a[1]);
  console.log(k,counts.map(([id,n])=>id+' '+n).join(', '));
}

const sorted=a=>a.filter(Number.isFinite).sort((a,b)=>a-b);
function quantile(a,p) {
  const x=p*(a.length-1),i=Math.floor(x);
  return a[i]+(x-i)*(a[Math.ceil(x)]-a[i]);
}
const pretty=x=>Number(x.toFixed(4));
function describe(key,a) {
  const values=sorted(a);
  console.log(key,values.length,[.25,.5,.75].map(p=>pretty(quantile(values,p))).join(' / '));
}
console.log('Available readings per field, then lower quartile, median and upper quartile');
for(const field of measurements)describe(field,sites.map(r=>r[field]));
const both=sites.filter(r=>r.wide_heading_px&&r.narrow_heading_px);
describe('Narrow to wide heading size per pair',both.map(r=>r.narrow_heading_px/r.wide_heading_px));
for(const view of views){
  const tracked=sites.filter(r=>r[view+'_heading_px']>=30);
  const compare=tracked.filter(r=>r[view+'_spacing_em']<=-.04);
  const compact=compare.filter(r=>r[view+'_leading']!=null&&r[view+'_leading']<=1);
  console.log(view,tracked.length+' headings at least 30px, '+compare.length+' at or below -0.04em, '+compact.length+' of those with known line-height at or below 1');
}
console.log('Stack by opening, with all other phone changes together');
for(const id of labels.opening){
  const subset=sites.filter(x=>x.opening===id);
  console.log(id,subset.filter(x=>x.phone==='stack').length,'of',subset.length);
}
