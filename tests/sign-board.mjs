// node tests/sign-board.mjs [--no-browser]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { alphabet } from '../skills/taste-skill/scripts/lib/sign-glyphs.mjs';
import { signMaker } from '../skills/taste-skill/scripts/lib/sign-draw.mjs';
import { signTools } from '../skills/taste-skill/scripts/lib/sign-source.mjs';
import { signMotion } from '../skills/taste-skill/scripts/lib/sign-motion.mjs';
import { signBoard } from '../skills/taste-skill/scripts/lib/sign-board.mjs';
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs';
import { bundle } from '../skills/taste-skill/scripts/lib/style-export.mjs';
import { pictureLab } from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const tools=signTools(signMaker(alphabet),paintTools(),signMotion);
const initial={name:'Haus August',cut:'arch',motion:true};
function inspect(options){
  const html=signBoard(options);
  assert.equal(html,signBoard(options));
  const scripts=[...html.matchAll(/<script>([\s\S]+?)<\/script>/g)];
  assert.equal(scripts.length,1);
  assert.equal((html.match(/<script/g)||[]).length,1);
  const digest=createHash('sha256').update(scripts[0][1]).digest('base64');
  assert(html.includes("default-src 'none'; script-src 'sha256-"+digest+"'"));
  assert.doesNotMatch(html,/<script src|@import|<iframe|onload=|fetch\(|new Function|eval\(/i);
  assert.equal((html.match(/name="cut"/g)||[]).length,tools.cuts.length);
  return html;
}

async function editor({call,evaluate:ev},html){
  const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:width<600,deviceScaleFactor:1});
  await size(1360);
  const {frameTree}=await call('Page.getFrameTree');
  await call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const start=await ev(()=>{
    const el=id=>document.getElementById(id);
    const set=(id,value)=>{
      const e=el(id);
      e.value=value;
      e.dispatchEvent(new Event('input',{bubbles:true}));
    };
    const choose=(key,value)=>document.querySelector('[name="'+key+'"][value="'+value+'"]').click();
    window.test={el,set,choose};
    const created=new Map(),create=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{
      const url=create(blob);
      created.set(url,blob);
      return url;
    };
    HTMLAnchorElement.prototype.click=function(){if(this.download)test.saved=created.get(this.href)};
    return [el('name').value,el('save').disabled,el('join').hidden,el('issue').textContent];
  });
  assert.deepEqual(start,[initial.name,false,false,'']);
  async function check(options){
    const files=tools.design(options).files;
    const target=Buffer.from(await bundle(files).arrayBuffer());
    const download=await ev(async()=>{
      test.saved=null;
      test.el('save').click();
      if(test.saved)return Array.from(new Uint8Array(await test.saved.arrayBuffer()));
    });
    assert(download,'save the current cut');
    assert(Buffer.from(download).equals(target),'same files as the command line');
  }
  await check(initial);
  await ev(()=>{
    const {el,set,choose}=test;
    choose('cut','block');set('name','Halb Acht');set('layout','stack');
    el('upright').click();
    el('edge').open=true;
    const stops=[...el('draw').querySelectorAll('input')];
    [76,117,131,117,76].forEach((value,i)=>{
      stops[i].value=value;
      stops[i].dispatchEvent(new Event('input',{bubbles:true}));
    });
  });
  const curved={name:'Halb Acht',layout:'stack',cut:'block',upright:true,motion:true};
  await check({...curved,profile:'76,117,131,117,76'});
  assert.equal(await ev(()=>test.el('heights').textContent),'76, 117, 131, 117, 76');
  await ev(()=>test.el('straight').click());
  await check(curved);
  const pos=await ev(()=>{
    const {x,y,width}=test.el('draw').getBoundingClientRect();
    return {x:x+width*.1,y:y+14,end:x+width*.9};
  });
  const mouse=(type,x,y,buttons)=>call('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons,clickCount:1});
  await mouse('mousePressed',pos.x,pos.y,1);
  await mouse('mouseMoved',pos.end,pos.y+86,1);
  await mouse('mouseReleased',pos.end,pos.y+86,0);
  assert.equal(await ev(()=>test.el('heights').textContent),'144, 126, 108, 90, 72');
  await check({...curved,profile:'144,126,108,90,72'});
  await ev(()=>test.el('reset').click());
  await check(initial);
  assert(await ev(()=>{
    const {set,el}=test;
    set('name','Name</script>');
    test.saved=null;
    el('save').click();
    return el('issue').textContent&&el('save').disabled&&!test.saved&&!el('preview').children.length;
  }));
  const state={name:'Häuser & Höfe',cut:'block',layout:'2',align:'left',space:-2};
  assert(await ev(label=>{
    const {set,el,choose}=test;
    set('name',label);choose('cut','block');choose('align','left');
    el('motion').click();set('space',-2);set('layout','2');
    return el('join').hidden&&!el('save').disabled&&
      document.querySelector('#preview .ts-sign-name').textContent===label&&
      ![...el('layout').options].some(o=>o.value==='1,2');
  },state.name));
  await check(state);
  await ev(()=>test.el('swap').click());
  await check({...state,ink:'#ffea4e',paper:'#132f26'});
  assert(await ev(()=>{
    const {el,set}=test;
    set('paperHex','f0A');
    set('space',1);
    return !el('colorIssue').hidden&&el('save').disabled&&el('swap').disabled;
  }));
  assert(await ev(()=>{
    const {el,set}=test;
    set('inkHex','#222255');set('paperHex','22225f');
    return el('ratio').classList.contains('warn')&&el('colorIssue').hidden;
  }));
  await check({...state,space:1,ink:'#222255',paper:'#22225f'});
  assert(await ev(()=>{
    const {set,el}=test;
    el('reset').click();set('width',96);
    return el('preview').clientWidth===96&&!el('fallback').hidden&&!el('fit').disabled;
  }));
  await ev(()=>{test.el('fit').click();test.el('link').click()});
  await check({...initial,separate:true});
  await ev(()=>test.el('reset').click());
  await check(initial);

  await ev(()=>{test.choose('cut','stamp');test.set('name','Büro Größe')});
  await check({...initial,cut:'stamp',name:'Büro Größe'});
  await ev(()=>test.set('name','Licht und blauer Himmel'));
  await ev(()=>test.el('edge').open=true);
  for(const z of [100,200])for(const w of [320,390,575,900,930,1280,1536]){
    await size(w);
    const bad=await ev(async z=>{
      const {el}=test;
      document.documentElement.style.fontSize=z+'%';
      for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r));
      const problems=[];
      if(document.documentElement.scrollWidth>innerWidth)problems.push('overflow');
      if(Math.abs(el('preview').clientWidth-parseInt(el('pixels').textContent))>1)problems.push('width');
      const thumbs=[...document.querySelectorAll('.sample svg')].filter(s=>s.clientWidth);
      if(thumbs.length!==4||thumbs.some(s=>{
        const {width,height}=s.viewBox.baseVal;
        return Math.min(s.clientWidth/width,s.clientHeight/height)*100<13;
      }))problems.push('small sample');
      const targets=[...document.querySelectorAll('input,button,select,summary')].filter(e=>e.clientWidth&&!e.closest('[hidden]'));
      const rect=e=>(e.closest('.choice,.switch,.positions label')||e).getBoundingClientRect();
      for(const [i,a]of targets.entries())for(const b of targets.slice(i+1)){
        const x=rect(a),y=rect(b);
        if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>2&&Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>2)
          problems.push([a.id||a.value,b.id||b.value]);
      }
      return problems;
    },z);
    assert.deepEqual(bad,[],w+' px at '+z+'%');
  }
  console.log('ok - edit, reset, invalid states, text fallback, preview widths and byte-exact wordmark exports');
}

const html=inspect(initial);
assert(inspect({name:'Café & Öl',cut:'loop'}).includes('Café \\u0026 Öl'));
assert(!inspect({name:'A</script>B',cut:'loop'}).includes('A</script>B'));
console.log('ok - deterministic offline editor with a matching script digest');
if(!process.argv.includes('--no-browser'))await pictureLab(tab=>editor(tab,html));
