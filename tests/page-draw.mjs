// The style test supplies an isolated CLI runner and a temporary history.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {pageDraw} from '../skills/taste-skill/scripts/lib/page-draw.mjs';

export function verifyPageDraws({run,base,root,cache,read,secret}){
  const flags={story:true,media:'photo',scene:'auto',views:6,from:'auto'};
  const draw=extra=>pageDraw('place','hotel by the lake with rooms and dates',{...flags,...extra});
  const mode=process.env.TASTE_SKILL_RECENT;
  try{
    process.env.TASTE_SKILL_RECENT='off';
    assert(!draw().judge);
    delete process.env.TASTE_SKILL_RECENT;
    for(const options of [{seed:0},{seed:11},{count:2},{fresh:true}])assert(!draw(options).judge);
    assert(!pageDraw('dashboard','Tasks',{story:true}).judge);
    const trial=prior=>draw().judge('threshold','threshold',prior);
    const first=trial([]),previous=first.record(114);
    assert(!first.choose);
    const second=trial([{page:previous}]);
    const picks=Array.from({length:24},(_,i)=>[114+i]);
    const [seed]=second.choose(picks);
    assert.deepEqual(previous,second.record(114));
    assert.notEqual(seed,114);
    assert.notEqual(second.record(seed)[0],previous[0]);
    assert.deepEqual(second.choose(picks),[seed]);

    // Given equally good openings, prefer a repeated small layout to
    // using the exact same festival poster concept twice in a row.
    const music=pageDraw('site','Independent festival with two stages and a personal timetable',{story:true});
    const judge=prior=>music.judge('horizon','live-date',prior);
    const group=judge([]);
    const poster=picks.map(([n])=>group.record(n));
    const a=poster[0],k=poster.findIndex(p=>p[3]!==a[3]&&p[4]!==a[4]&&p[4]);
    assert(k>0);
    const previousPoster=[0,0,0,a[3],poster[k][4],0];
    const next=judge([{page:previousPoster}]);
    assert.deepEqual(next.choose([picks[0],picks[k]]),picks[k]);
  }finally{
    if(mode===undefined)delete process.env.TASTE_SKILL_RECENT;
    else process.env.TASTE_SKILL_RECENT=mode;
  }
  const opts=['--story','--type','--scene','auto','--views','6','--json'];
  function story(extra){
    return JSON.parse(run([...base,...opts,...extra])).picks[0];
  }
  // Stale or foreign page fields never enter a new record.
  const dirty=JSON.parse(read());
  dirty.sites.at(-1).page=[secret,2,3,4,5,6];
  writeFileSync(cache,JSON.stringify(dirty));
  story(['--from','auto']);
  const chosen=story(['--from','auto']);
  const before=read();
  assert(before.length<4096&&!before.includes(secret)&&!before.includes(root));
  const recent=JSON.parse(before).sites.slice(-2);
  assert(recent.every(i=>i.page.length===6&&i.page.every(v=>Number.isInteger(v)&&v>=0&&v<=65535)));
  const replay=story(['--from',chosen.id,'--seed',String(chosen.seed),...(chosen.position?['--at',chosen.position]:[])]);
  const file=(p,name)=>readFileSync(join(root,p.story.folder,name),'utf8');
  assert.equal(chosen.story.ending,replay.story.ending);
  assert(chosen.story.ending);
  for(const name of ['body.css','body.html','sequence.txt'])assert.equal(file(chosen,name),file(replay,name),name);
  story(['--fresh','--from','auto']);
  assert.equal(read(),before);
  console.log('ok - project history stores only page layout IDs, respects opt-outs and replays the chosen page');
}
