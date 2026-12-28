import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleDemos, reviewDemos } from '../skills/taste-skill/scripts/lib/look-demo.mjs';

// Tiny geometry fixtures. No browser, image decoding, network, or external data.
const bounds = (width=349,height=218,left=20,top=988) =>
  ({width,height,left,top,right:left+width,bottom:top+height});
function page({width=390,scrollY=0}={}) {
  const images=[], roots=[];
  const doc = {
    documentElement: { scrollHeight:6653 }, images,
    querySelectorAll: () => roots,
    createRange: () => ({
      setStart(n) { this.node=n; }, setEnd() {},
      getClientRects() { return [this.node.box]; }
    }),
    createTreeWalker(el) {
      let i=0;
      return { nextNode: () => el.text?.[i++] };
    }
  };
  const win = {document:doc,innerWidth:width,innerHeight:844,scrollY,getComputedStyle:el=>el.css};
  function el(localName,attrs={},parentElement=doc.body,r=bounds(),css={}) {
    const obj = {
      localName, attrs, parentElement,
      css:{opacity:'1',fontSize:'16px',overflowX:'visible',overflowY:'visible',
        objectFit:'fill',objectPosition:'50% 50%',...css},
      offsetWidth:r.width,offsetHeight:r.height,clientWidth:r.width,clientHeight:r.height,
      clientTop:0,clientLeft:0,
      getBoundingClientRect:()=>r, getAttribute:k=>attrs[k]??null,
      checkVisibility:()=>!attrs.invisible,querySelector:()=>null,
      closest(sel) {
        for(let p=this; p; p=p.parentElement) {
          if (sel.includes('[aria-hidden') && p.attrs['aria-hidden']==='true') return p;
          if (sel.split(',').includes(p.localName)) return p;
        }
        return null;
      }
    };
    if (localName!=='img') roots.push(obj);
    return obj;
  }
  doc.body=el('body',{},null,bounds(width,6653,0,-scrollY));
  const section=el('section',{},doc.body,bounds(width,1000,0,800-scrollY));
  function image({parent=section,r=bounds(),css={},attrs={},file='ui.webp',nw=1440,nh=900,...extra}={}) {
    const img=el('img',{alt:'Desktop app screenshot',...attrs},parent,r,css);
    Object.assign(img,{naturalWidth:nw,naturalHeight:nh,complete:true,currentSrc:'https://local.invalid/'+file,...extra});
    images.push(img);
    return img;
  }
  function dom({parent=section,name='app-demo',scale=1,sizes=Array(6).fill(16),r=bounds()}={}) {
    const demo=el('div',{class:name},parent,r);
    demo.text=sizes.map((size,i)=>{
      const b=bounds(140*scale,(size+2)*scale,r.left+5,r.top+i*22*scale+3);
      const p=el('span',{},demo,b,{fontSize:size+'px'});
      p.offsetHeight=size+2;
      return {parentElement:p,data:'Private text',length:12,box:b};
    });
    return demo;
  }
  const sample=(kind='software')=>sampleDemos(kind,win);
  return {el,section,image,dom,sample,review:kind=>reviewDemos(width,sample(kind))};
}
const flagged = p => assert.equal(p.review()[0]?.code,'demo-scale');
const clear = p => assert.deepEqual(p.review(),[]);

test('Zoom button, inactive slides and 2x bitmap. Use page Y even below the fold',()=>{
  const p=page({scrollY:726});
  const parent=p.el('button',{class:'screenshot','aria-label':'Enlarge Plan screenshot'},
    p.section,bounds(349,218,20,262),{overflowX:'hidden',overflowY:'hidden'});
  const args={parent,nw:2880,nh:1800,r:bounds(349,218,20,262),css:{objectFit:'cover'},
    file:'shot-design.webp',attrs:{alt:'New chat with Design selected for a website brief.'}};
  p.image(args);
  p.image({...args,attrs:{'aria-hidden':'true'}});
  p.image({...args,css:{opacity:'0'}});
  const rows=p.sample();
  assert.equal(rows.length,1);
  assert.equal(rows[0].y,988);
  assert.equal(rows[0].painted,349);
  assert.equal(p.review()[0].level,'review');
  assert.equal(p.review()[0].where,'scroll 988px');
  assert.doesNotMatch(JSON.stringify([p.review(),rows]),/Design|chat|webp|local.invalid|shot-design/);
});

test('Generic 1440 capture and distinct split-chat proof are reviewable',()=>{
  const p=page();
  p.image();
  p.image({attrs:{alt:'A focus check in split chat panes.'},file:'shot-split.webp',nw:2880,nh:1800});
  assert.equal(p.sample().length,2);
  assert.equal(p.review().length,1);
  assert.equal(p.review('site').length,1);
  assert.deepEqual(p.review('dashboard'),[]);
  assert.deepEqual(reviewDemos(1440,p.sample()),[]);
  assert.deepEqual(reviewDemos(600,p.sample()),[]);
  assert.equal(reviewDemos(320,p.sample()).length,1);
});

test('Skip common false positives and invisible assets',()=>{
  for(const image of [
    {attrs:{alt:'A misty rainforest'},file:'flock.jpg'},
    {attrs:{alt:'Film screening'},file:'shot-poster.jpg'},
    {attrs:{alt:'Photo of a car dashboard'}},
    {attrs:{alt:'Two musicians chat outdoors'},file:'tour.jpg'},
    {attrs:{alt:'A hand thrown mug',class:'product-preview'},file:'ceramics.webp'},
    {attrs:{alt:'App screenshot poster illustration'}},
    {attrs:{alt:'Editor logo'}},
    {attrs:{alt:''},file:'screenshot.webp'},
    {attrs:{'aria-hidden':'true'}},
    {attrs:{invisible:true}},
    {complete:false},{nw:0},{nw:1170,nh:2532},
    {r:bounds(110,69)}, {r:bounds(349,218,400)},
    {css:{clipPath:'inset(0px 80% 0px 0px)'}}, {css:{clipPath:'inset(50%)'}},
    {r:bounds(349,218,0,-270),css:{position:'fixed'}},
  ]) {const p=page();p.image(image);clear(p);}
  const p=page();
  for (const name of ['screen','dashboard','editor','chat','product-preview']) {
    p.image({attrs:{alt:'Scarlet macaws in flight'},file:'forest.webp',parent:p.el('div',{class:name})});
  }
  clear(p);
});

test('Density metadata changes the interpretation without double correcting srcset',()=>{
  for (const [image,expect] of [
    [{nw:1170,nh:732,file:'dashboard@3x.webp'},false],
    [{nw:1280,nh:720,r:bounds(349,196)},true],
    [{nw:1440,nh:900,file:'dashboard@2x.webp',srcset:'dashboard@2x.webp 2x'},true],
    [{nw:390,nh:244,file:'dashboard@2x.webp',srcset:'dashboard@2x.webp 2x'},false],
    [{nw:780,nh:488,file:'dashboard.webp'},false],
    [{nw:2880,nh:1800,file:'dashboard@2x.webp'},true],
    [{nw:2880,nh:1800,file:'dashboard@4x.webp',r:bounds(460,288,0)},false]
  ]) {const p=page();p.image(image);assert.equal(Boolean(p.review().length),expect,JSON.stringify(image));}
});

test('Use painted size rather than a masked rectangle',()=>{
  let p=page();
  p.image({r:bounds(349,700),css:{objectFit:'cover'}});
  assert.equal(p.sample()[0].painted,1120);
  clear(p);
  p=page();
  p.image({r:bounds(349,700),css:{objectFit:'contain'}});
  assert.equal(p.sample()[0].painted,349);
  flagged(p);
  p=page();
  p.image({css:{objectFit:'none'}});
  clear(p);
  p=page();
  const mask=p.el('div',{},p.section,bounds(),{overflowX:'hidden',overflowY:'hidden'});
  p.image({parent:mask,r:bounds(1440,900,-350)});
  clear(p);
  p=page();
  p.image({css:{objectFit:'scale-down',objectPosition:'500px 50%'}});
  assert.equal(p.sample().length,0);
});

test('Account for content box, transform and clipping through an ancestor',()=>{
  const p=page();
  const img=p.image({r:bounds(365,230),css:{paddingLeft:'30px',paddingRight:'30px',objectFit:'cover'}});
  Object.assign(img,{offsetWidth:1460,offsetHeight:920,clientWidth:1456,clientHeight:872,clientLeft:2,clientTop:24});
  assert.equal(p.sample()[0].painted,349);
  flagged(p);
  const clipped=page();
  clipped.image({parent:clipped.el('div',{},clipped.section,bounds(96,218),{overflowX:'clip'})});
  clear(clipped);
});

test('A visible equivalent close crop can support the same overview',()=>{
  for(const [extra,expect] of [
    [{},false],
    [{file:'another-feature.webp'},true],
    [{attrs:{'aria-hidden':'true'}},true],
    [{r:bounds(1440,900,450,1250)},true],
    [{r:bounds(349,218,20,1250)},true],
    [{r:bounds(1440,900,0,4050)},true]
  ]) {
    const p=page();
    p.image();
    p.image({r:bounds(1440,900,0,1250),...extra});
    assert.equal(Boolean(p.review().length),expect);
  }
});

test('Retina overview, adjacent same-source close crop and invisible masks',()=>{
  const p=page();
  p.image({nw:2880,nh:1800});
  const mask=p.el('div',{},p.section,bounds(349,235,20,1270),{overflowX:'hidden',overflowY:'hidden'});
  p.image({parent:mask,r:bounds(1440,900,-220,1260),nw:2880,nh:1800});
  clear(p);
  mask.css.opacity='0';
  flagged(p);
});

test('Paired detail must be legible and share an explicit group',()=>{
  const p=page();
  const parent=p.el('figure',{},p.section);
  p.image({parent,attrs:{alt:'App screenshot overview'}});
  p.dom({parent,name:'app-demo detail',r:bounds(349,230,20,1290)});
  clear(p);
  const q=page();
  q.image({attrs:{alt:'App screenshot overview'}});
  q.dom({name:'app-demo detail'});
  flagged(q);
});

test('Rendered labels after nested scaling, tiny typography and normal controls',()=>{
  const p=page();
  p.dom({scale:.3});
  assert.match(p.review()[0].what,/near 5px/);
  assert.doesNotMatch(JSON.stringify(p.sample()),/Private/);
  const q=page();
  q.dom({sizes:[8,8,7,8,8,15]});
  flagged(q);
  for (const args of [
    {sizes:[8,8,16,16,14,12]},
    {sizes:[8,8,8]},
    {scale:.25,name:'article'},
    {scale:.25,name:'demo-illustration'},
    {scale:.25,r:bounds(349,218,490,900)}
  ]) {const good=page();good.dom(args);clear(good);}
});

test('A named German capture can also be detected on a general site',()=>{
  const p=page();
  p.image({attrs:{alt:'Bildschirmfoto der Anmeldung'}});
  assert.equal(p.review('site')[0].code,'demo-scale');
  assert.deepEqual(p.review('dashboard'),[]);
});
