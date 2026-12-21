#!/usr/bin/env node
// photos.mjs search for an interior design studio (2.5.4, Studio Vale: its searches came back with an IKEA store, a
// cocktail bar, an apartment hotel and a woman at home). No network: Commons is a stub (globalThis.fetch, loaded with
// node --import before photos.mjs runs). It checks:
//  1. an interior studio's own search words are rooms; --trade studio with a plan brief naming an interior design
//     studio asks for rooms too; a yoga studio, a restaurant and a hotel keep their words;
//  2. the query for a room of a home leaves out people and other businesses, a restaurant's query does not;
//  3. a result whose title or categories name a shop, a bar, a hotel or a person is dropped, a plain room is kept;
//  4. when nothing fitting comes back, search names a type-led section, never a drawn stand-in (house rule 6);
//  5. a CC BY or CC BY-SA file is never kept: search keeps CC0 and the public domain only.
//   node tests/photos-search.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT = process.env.PHOTOS_MJS || fileURLToPath(new URL('../skills/taste-skill/scripts/photos.mjs', import.meta.url));
const P = await import(pathToFileURL(SCRIPT).href);
const ROOMS = ['living room interior', 'kitchen interior', 'bedroom interior', 'dining room interior'];

// 1. the words
assert.equal(typeof P.termsFor, 'function', 'photos.mjs exports termsFor');
assert.deepEqual(P.termsFor('interior design studio'), ROOMS);
assert.deepEqual(P.termsFor('yoga studio')[0], 'yoga studio');
assert.deepEqual(P.termsFor('restaurant interior')[0], 'restaurant kitchen');
assert.deepEqual(P.termsFor('hotel')[0], 'hotel facade');
// 2. the query
assert.match(P.searchText('living room interior', ''), / -people\b.* -restaurant\b.* -shop\b/);
assert.match(P.searchText('kitchen interior', 'interior design studio'), / -woman\b/);
assert.doesNotMatch(P.searchText('restaurant kitchen', 'restaurant'), / -restaurant\b/);
assert.doesNotMatch(P.searchText('hotel bedroom', 'hotel'), / -hotel\b/);
// 3. the filter, on what Studio Vale's searches returned
for (const [t, c] of [['IKEA store, Interior design, Living room, Rostov-on-Don, Russia', ''], ['Interior of a house showing a kitchen and a woman seated in a living room (1564058)', ''],
  ['Aleksandra Vailokaitienė (née Jurašaitytė) in her apartment at Vienybės Square 8, Kaunas, 1930s. Lithuania', ''], ['Interior of apartment hotel in Kotka', ''],
  ['Interior entrance to the Campbell Apartment, September 2025', 'Bars in Manhattan|Grand Central Terminal']]) assert(P.offRoom(t, c), `"${t}" is not a room of a home`);
for (const t of ['Living Room Mid-City New Orleans', 'Kitchen of 1940s apartment at Nordiska museet', 'White kitchen with dark blue tiling', 'Rotterdam Cube House living room',
  'Cozy modern bedroom with plush pillows and elegant drapes in bright daylight', 'Interieur, woonkamer met inbouw servieskast, vitrinekast en betegelde wand - Rouveen - 20330241 - RCE']) assert(!P.offRoom(t, 'Living rooms in the Netherlands|Kitchens'), `"${t}" is a room`);

// 4. the command, against a stub of Commons
const tmp = fs.mkdtempSync(path.join(process.env.TASTE_SKILL_TMP || os.tmpdir(), 'photos-search-'));
const STUB = path.join(tmp, 'stub.mjs');
fs.writeFileSync(STUB, `import fs from 'node:fs';
const pages = JSON.parse(fs.readFileSync(process.env.STUB_PAGES, 'utf8'));
globalThis.fetch = async (u) => {
  const url = new URL(u), params = url.searchParams;
  const title=params.get('titles');
  if(url.hostname!=='commons.wikimedia.org' || url.pathname!=='/w/api.php' || (title && params.has('generator'))) throw Error('unexpected lookup');
  const category=params.get('gcmtitle');
  if (category && (params.get('generator')!=='categorymembers'||params.get('gcmtype')!=='file'||
      params.get('gcmlimit')!=='50'||params.has('titles')||params.has('gsrsearch')))throw Error('wrong series lookup');
  fs.appendFileSync(process.env.STUB_LOG, (title||category||params.get('gsrsearch')) + '\\n');
  return new Response(JSON.stringify(Array.isArray(pages) ? { query: { pages } } : pages), { status: 200, headers: { 'content-type': 'application/json' } }); };
`);
let id = 1000;
const page = (title, cats = '', licence = 'CC0') => ({ pageid: ++id, index: id, title: 'File:' + title + '.jpg', imageinfo: [{ url: `https://upload.wikimedia.org/wikipedia/commons/a/ab/F${id}.jpg`,
  descriptionurl: `https://commons.wikimedia.org/wiki/File:F${id}.jpg`, width: 3000, height: 2000, mime: 'image/jpeg',
  extmetadata: { LicenseShortName: { value: licence }, LicenseUrl: { value: licence === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : 'https://creativecommons.org/licenses/by/4.0' }, Artist: { value: 'A. Photographer' }, ObjectName: { value: title }, Categories: { value: cats } } }] });
function search(pages, args) {
  const dir = fs.mkdtempSync(path.join(tmp, 'p-'));
  fs.mkdirSync(path.join(dir, '.taste-skill'));
  fs.writeFileSync(path.join(dir, '.taste-skill', 'plan.json'), JSON.stringify({ trade: 'studio', brief: 'Site for Studio Vale, an interior design studio in Amsterdam run by two designers.' }));
  fs.writeFileSync(path.join(dir, 'pages.json'), JSON.stringify(pages));
  const env = { ...process.env, STUB_PAGES: path.join(dir, 'pages.json'), STUB_LOG: path.join(dir, 'log.txt') }; env.TASTE_SKILL_RECENT = 'off';
  const r = spawnSync(process.execPath, ['--import', pathToFileURL(STUB).href, SCRIPT, 'search', ...args, '--out', dir], { encoding: 'utf8', env, timeout: 60000 });
  return { dir, out: r.stdout + r.stderr, log: fs.existsSync(env.STUB_LOG) ? fs.readFileSync(env.STUB_LOG, 'utf8').trim().split('\n') : [], found: fs.existsSync(path.join(dir, '.taste-skill', 'found.json')) };
}
const unfit = [page('IKEA store, Interior design, Living room, Rostov-on-Don, Russia'), page('Interior of a house showing a kitchen and a woman seated in a living room'),
  page('Interior entrance to the Campbell Apartment, September 2025', 'Bars in Manhattan|Grand Central Terminal')];
let r = search(unfit, ['--trade', 'studio']);
assert.deepEqual(r.log.map((q) => q.split(' filetype:')[0]), ROOMS, '--trade studio with an interior studio brief searches rooms\n' + r.out);
assert(r.log.every((q) => / -people\b/.test(q)), 'every room query leaves out people\n' + r.log.join('\n'));
assert(!r.found, 'nothing unfitting is kept in found.json\n' + r.out);
assert.match(r.out, /type-led/, 'nothing fits: a type-led section is named\n' + r.out);
assert.doesNotMatch(r.out, /photo-stand-in\.html|drawn stand-in/, 'nothing fits: never a drawn stand-in\n' + r.out);
r = search([...unfit, page('Living Room Mid-City New Orleans', 'Living rooms in Louisiana')], ['living room interior']);
assert(r.found && /Living Room Mid-City/.test(r.out) && !/IKEA|Campbell|woman seated/.test(r.out), 'the room is kept, the shop, the bar and the woman are not\n' + r.out);
assert.doesNotMatch(r.out, /type-led/, 'a fitting room: no type-led line\n' + r.out);
// 5. the licence: the same room under CC BY or CC BY-SA is not kept
r = search([page('Living Room Mid-City New Orleans', 'Living rooms in Louisiana', 'CC BY 4.0'), page('Kitchen of 1940s apartment at Nordiska museet', 'Kitchens', 'CC BY-SA 4.0')], ['living room interior']);
assert(!r.found && !/Mid-City|Nordiska/.test(r.out), 'a CC BY or CC BY-SA file is never kept\n' + r.out);
// No candidate and no search are different outcomes. In particular,
// a 200 response can still mean the search service is overloaded.
const busy={error:{code:'cirrussearch-too-busy-error',info:'Untrusted body'}};
r=search(busy,['ferry at night']);
assert.match(r.out,/not searched: .*Commons busy/);
assert.match(r.out,/search --file/);
assert.doesNotMatch(r.out,/nothing fits|Untrusted body/i);
assert(!r.found);
for(const reply of [busy,{errors:[{code:'unrecognised',text:'Untrusted body'}]},{query:{pages:'invalid'}}]){
  const json=JSON.parse(search(reply,['living room interior','--json']).out);
  assert.equal(json.failed.length,1);
  assert(!json.drawn && !json.photos.length && !JSON.stringify(json).includes('Untrusted body'));
}
assert.deepEqual(JSON.parse(search({batchcomplete:true},['ferry','--json']).out).failed,[]);
function named(name,taken,artist='A. Photographer') {
  const item=page(name),ii=item.imageinfo[0],file=name.replaceAll(' ','_')+'.jpg';
  item.ns=6;
  ii.descriptionurl='https://commons.wikimedia.org/wiki/File:'+file;
  ii.url='https://upload.wikimedia.org/wikipedia/commons/a/ab/'+encodeURIComponent(file)+'?utm_source=commons';
  ii.extmetadata.Artist.value=artist;
  if(taken)ii.extmetadata.DateTimeOriginal={value:taken};
  return item;
}
const sign=named('Old station sign, east side');
r=search([sign],['--file','File:Old_station_sign,_east_side.jpg','--json']);
assert.deepEqual(r.log,[sign.title]);
assert.equal(JSON.parse(r.out).photos[0].id,'f'+sign.pageid);
assert(r.found && !search([sign],['station']).found);
assert.match(search([sign],['--file',sign.title]).out,new RegExp('fetch f'+sign.pageid+' --out'));
for(const other of ['photo.jpg','Old station sign, west side.jpg'])
  assert(!search([sign],['--file',other]).found);
for(const rejected of ['../other.jpg','File:Other.jpg|File:Second.jpg','https://commons.wikimedia.org/wiki/File:Other.jpg','Other.png','File:Other.jpg?x','A'.repeat(241)+'.jpg']){
  r=search([sign],['--file',rejected]);
  assert(!r.found && !r.log.length && /public Commons JPEG title/.test(r.out));
}
for(const rejected of [page('Shop logo'),page('Article','', 'CC BY 4.0'),page('Poster sign'),page('Map')])
  assert(!search([rejected],['--file',rejected.title]).found);
for(const change of [{mime:'image/svg+xml'},{width:100},{height:null},{url:'https://example.com/other.jpg'},
    {url:'https://upload.wikimedia.org/other.jpg'},
    {url:'https://upload.wikimedia.org/wikipedia/commons/a/ab/Other.jpg'},
    {descriptionurl:'https://commons.wikimedia.org/wiki/File:Other.jpg'},
    {descriptionurl:'https://example.com'},{extmetadata:{...sign.imageinfo[0].extmetadata,Restrictions:{value:'trademark'}}}]){
  const altered={...sign,imageinfo:[{...sign.imageinfo[0],...change}]};
  assert(!search([altered],['--file',altered.title]).found);
}
// An ordinary search still avoids near duplicates. An explicitly requested
// category can contain two different views of the same place with numbered names.
const series=['--series','Category:Harbour_walk','--json'];
const early=named('North stair landing 1','2024-06-08 09:00:00');
const middle=named('North stair landing 2','2024-06-08T10:00:00.002Z');
const last=named('North stair landing 3','2024-06-08T23:12:34-04:00');
const spaced=[middle,early,last];
assert.equal(JSON.parse(search(spaced,['North stair','--json']).out).photos.length,1);
const result=search(spaced,series);
assert.deepEqual(result.log,['Category:Harbour walk']);
const take=JSON.parse(result.out);
assert.deepEqual(take.failed,[]);
assert.deepEqual(take.photos.map(p=>p.taken),['2024-06-08 09:00:00','2024-06-08 10:00:00','2024-06-08 23:12:34']);
assert(take.photos.every(p=>p.standIn&&!p.url.includes('?')&&p.source==='commons'));
assert.deepEqual(JSON.parse(fs.readFileSync(path.join(result.dir,'.taste-skill','found.json'),'utf8')).photos,take.photos);
const tight=search([...spaced,middle],[...series,'--count','2']);
assert.deepEqual(JSON.parse(tight.out).photos.map(p=>p.id),[early,last].map(p=>'f'+p.pageid));
assert.match(search(spaced,series.slice(0,2)).out,new RegExp('fetch f'+early.pageid+',f'+middle.pageid+',f'+last.pageid));
const different=named('North stair landing 4','2024-06-08','Another photographer');
const later=named('North stair landing 5','2024-06-09');
const noShoot=[early,different,later,named('North stair landing 6'),named('Opening over the quay','2024-06-08','Unknown'),
  named('Tide','2024-06-08','Unknown'),named('Hull','2024-02-31'),named('Lantern','2024-02-31')];
assert(!search(noShoot,series).found);
const both=[...noShoot,...spaced,named('View east','2024-06-09')];
assert.deepEqual(JSON.parse(search(both,series).out).photos.map(p=>p.id),take.photos.map(p=>p.id));
for(const invalid of [
  ['--series'],['--series','Category:'],['--series','https://commons.wikimedia.org/wiki/Category:Film'],
  ['--series','Quay|Bridge'],['--series','Quay','words'],[...series,'--series','Pier'],
  [...series,'--file',early.title],[...series,'--count','1'],[...series,'--count','51']]){
  const r=search(spaced,invalid);
  assert(!r.found && !r.log.length,JSON.stringify(invalid));
}
for(const change of [{mime:'image/png'},{width:800},{height:1e6},{url:early.imageinfo[0].url},
  {descriptionurl:'https://example.com'},{extmetadata:{...middle.imageinfo[0].extmetadata,LicenseShortName:{value:'CC BY 4.0'}}},
  {extmetadata:{...middle.imageinfo[0].extmetadata,Restrictions:{value:'trademark'}}}]){
  const altered={...middle,imageinfo:[{...middle.imageinfo[0],...change}]};
  assert(!search([early,altered],series).found);
}
assert(!search([early,{...middle,ns:14}],series).found);
assert(!search([early,{...middle,pageid:300.25}],series).found);
assert(!search([early,middle],[...series,'--orientation','portrait']).found);
assert.equal(JSON.parse(search(busy,series).out).failed.length,1);
console.log('ok - one category request, consistent credit and capture date, independent filters and honest empty sets');

// An explicit full-width photograph remains lazy. Give it a large rendition
// and a full-width fallback while leaving ordinary inline images alone.
// Only URLs, candidate sizes and markup are under test here. The fake bytes
// have a JPEG signature. tests/photos-webp.mjs covers actual conversion.
const photoStub=path.join(tmp,'photos.mjs');
fs.writeFileSync(photoStub,`import fs from 'node:fs';
globalThis.fetch=async u=>{
  const url=new URL(u);
  if(url.hostname!=='upload.wikimedia.org')throw Error('unexpected download');
  const w=url.pathname.match(/\\/(\\d+)px-/)?.[1];
  fs.appendFileSync(process.env.STUB_LOG,w+'\\n');
  if(w==='1920'&&process.env.STUB_MISSING==='yes')return new Response('',{status:404});
  return new Response(new Uint8Array([255,216,255,217]),{headers:{'content-type':'image/jpeg'}});
};
`);
function downloadSign(big,missing=false){
  const {dir}=search([sign],['--file',sign.title]);
  const id='f'+sign.pageid,log=path.join(dir,'requests.txt');
  const env={...process.env,TASTE_SKILL_RECENT:'off',STUB_LOG:log,STUB_MISSING:missing?'yes':'no'};
  const r=spawnSync(process.execPath,['--import',pathToFileURL(photoStub).href,SCRIPT,'fetch',id,
    '--no-grade','--out',dir,...(big?['--big',id]:[])],{encoding:'utf8',env,timeout:60000});
  assert.equal(r.status,0,r.stdout+r.stderr);
  const widths=fs.readFileSync(log,'utf8').trim().split('\n').map(Number);
  assert.deepEqual(widths,big?[500,960,1280,1920]:[500,960,1280]);
  const tag=r.stdout.match(/<img [^>]+>/)?.[0];
  assert(tag&&tag.includes('loading="lazy"')&&!tag.includes('fetchpriority'),r.stdout);
  assert.equal(tag.includes('1920w'),big&&!missing);
  assert(tag.includes('1280w'));
  assert(tag.includes(big?'sizes="auto, 100vw"':'50vw"'));
  if(missing)assert.match(r.stdout+r.stderr,/1920.*1280/);
}
downloadSign(true);
downloadSign(false);
downloadSign(true,true);
fs.rmSync(tmp, { recursive: true, force: true });
console.log('ok - direct Commons JPEG titles, rights and subject checks, API failures distinct from empty results');
console.log('ok - photos.mjs search: an interior studio asks for rooms, drops shops, bars, hotels and people, keeps CC0 and public-domain files only, and names a type-led section when nothing fits');
