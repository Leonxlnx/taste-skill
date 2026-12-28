// Run node tests/swatches.mjs. Resolve local image decodes in a chosen order,
// including requests from a selection that's no longer current.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { setImmediate as tick } from 'node:timers/promises';

const read = file => readFileSync(new URL('../skills/taste-skill/assets/motion/'+file,import.meta.url),'utf8');
const src = read('motion.js');
const block = src.slice(src.indexOf('const photoLoads ='),src.indexOf('/* ---------------------------------------------------------------- open now'));
assert.match(block,/async function swapPhoto/);
assert.match(read('deck.html'),/role="alert" data-m-swatch-error hidden/);
const picker = new Script(block+'\nswapPhoto');
for(const animated of [false,true]){
  const queue=[];
  let overlay;
  class Picture {
    constructor(){
      this.style={};
      this.ready=Promise.withResolvers();
      queue.push(this);
    }
    decode(){return this.ready.promise}
    remove(){if(overlay===this)overlay=null}
    setAttribute(){}
    animate(){
      const job=this.flight=Promise.withResolvers();
      return {finished:job.promise,cancel:()=>job.reject(new Error('cancelled'))};
    }
  }
  const choose=picker.runInNewContext({
    Image:Picture,time:()=>180,ease:()=>'linear',
    reduced:()=>!animated,getComputedStyle:()=>({position:'static'})
  });
  const box={style:{position:''},append:image=>{overlay=image}};
  const photo={
    isConnected:true,parentElement:box,naturalWidth:300,offsetWidth:260,src:'a',alt:'A',srcset:'a 1x',
    removeAttribute(key){delete this[key]},getAttribute(key){return this[key]}
  };
  const error={hidden:true};
  const group={
    contains:button=>buttons.includes(button),
    querySelector:()=>error,querySelectorAll:()=>buttons,
    setAttribute(key,v){this[key]=v},removeAttribute(key){delete this[key]}
  };
  const buttons=['a','b','c'].map((src,i)=>({
    dataset:{src,alt:src.toUpperCase()},'aria-pressed':String(!i),
    closest:()=>group,setAttribute(key,v){this[key]=v}
  }));
  function check(name, failed=false){
    assert.equal(photo.src,name);
    assert.equal(photo.alt,name.toUpperCase());
    assert.deepEqual(buttons.filter(b=>b['aria-pressed']==='true').map(b=>b.dataset.src),[name]);
    assert.equal(group['aria-busy'],undefined);
    assert.equal(error.hidden,!failed);
    assert(!overlay);
    assert.equal(box.style.position,'');
  }
  const pick=i=>choose(photo,buttons[i],group);
  const a=pick(1);
  assert.equal(group['aria-busy'],'true');
  await pick(0);
  check('a');
  queue.shift().ready.resolve();
  await a;
  check('a');
  const stale=pick(1);
  const last=pick(2);
  queue[1].ready.resolve();
  await tick();
  if(animated){
    assert.equal(photo.src,'a');
    assert.equal(overlay,queue[1]);
    overlay.flight.resolve();
  }
  await last;
  check('c');
  queue.shift().ready.reject(new Error('late'));
  queue.shift();
  await stale;
  check('c');
  const bad=pick(0);
  queue.shift().ready.reject(new Error('unavailable'));
  await bad;
  check('c',true);
  if(animated){
    const interrupted=pick(1);
    queue.shift().ready.resolve();
    await tick();
    assert(overlay);
    await pick(2);
    await interrupted;
    check('c');
  }
  const removed=pick(0);
  photo.isConnected=false;
  queue.shift().ready.resolve();
  await removed;
  check('c');
  assert.equal(queue.length,0);
}
console.log('ok - late decodes, return during a fade, failed photos, removed photos, selection and alt text');
