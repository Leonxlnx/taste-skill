// Run with node tests/field/focus.mjs
import assert from 'node:assert/strict';
import {frameSubject} from '../../skills/taste-skill/assets/continuity/focus.mjs';

const near=(a,b)=>{assert.equal(a.length,b.length);assert(a.every((n,i)=>Math.abs(n-b[i])<1e-8))};
const f={x:200,y:-80,width:400,height:400};
const center=[[.45,.25,.55,.75]];
const labels=[{x:350,y:60,width:100,height:170}];
const result=(areas,options)=>frameSubject(f,2,areas,options);
near(result(center).position,[.5,.5]);
near(result(center,{avoid:labels,gap:10}).position,[.25,.5]);
near(result(center,{avoid:labels,gap:10,prefer:[.7,.5]}).position,[.75,.5]);
assert.equal(result(center,{avoid:labels,gap:10,padding:62}),null);
near(result(center,{avoid:labels,gap:10,padding:[0,60,0,60]}).position,[.25,.5]);
assert.equal(result([[0,0,1,1]]),null);
assert.equal(result([[.01,.01,.1,.2],[.86,.86,.98,.98]]),null);
assert.equal(frameSubject(f,1,center,{avoid:labels}),null);
assert.equal(frameSubject(f,1,center,{avoid:[{...labels[0],height:0}]}).css,'50% 50%');
assert.equal(frameSubject({...f,width:0},1,center),null);
assert.equal(frameSubject(f,1,[[0,0,1,1]]).css,'50% 50%');
near(frameSubject(f,.5,[[.25,.45,.75,.55]],{gap:10,
  avoid:[{x:200,y:70,width:400,height:100}],prefer:[.4,.66]}).position,[.4,.75]);
for(const areas of [[],[[-1,0,.2,.4]],[[0,0,NaN,1]],[[0,0,0,1]],new Array(3)])assert.throws(()=>result(areas),RangeError);
for(const o of [{padding:[3,2]}, {padding:-1}, {gap:Infinity}, {prefer:[0,-.2]}, {avoid:[{width:3}]}])assert.throws(()=>result(center,o),RangeError);

let state=53135;
const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296};
let fit=0,recompose=0;
for(let i=0;i<3200;i++){
  const w=Math.round(230+random()*1400),h=Math.round(140+random()*820);
  const x=random()*920-450,y=random()*1530-760;
  const aspect=.33+random()*3.2;
  const gap=random()*24;
  const p=Array.from({length:4},()=>random()*15);
  const prefer=[random(),random()];
  const areas=Array.from({length:1+(i%3)},()=>{
    const l=random()*.86,t=random()*.84;
    return [l,t,l+.04+random()*.1,t+.04+random()*.12];
  });
  const avoid=Array.from({length:i%5},()=>({
    x:x+w*(random()*1.25-.35),y:y+h*(random()*1.2-.3),
    width:w*(.08+random()*.45),height:h*(.08+random()*.55)
  }));
  const r=frameSubject({x,y,width:w,height:h},aspect,areas,{avoid,gap,prefer,padding:p});
  const sw=Math.max(w,h*aspect),sh=sw/aspect;
  const epsilon=1e-6;
  function works([px,py]){
    const ax=x+(w-sw)*px,ay=y+(h-sh)*py;
    for(const [a,b,c,d]of areas){
      const l=ax+a*sw,t=ay+b*sh,right=ax+c*sw,end=ay+d*sh;
      if(l<x+p[3]-epsilon||right>x+w-p[1]+epsilon||t<y+p[0]-epsilon||end>y+h-p[2]+epsilon)return false;
      for(const q of avoid)if(l<q.x+q.width+gap-epsilon&&right>q.x-gap+epsilon&&
        t<q.y+q.height+gap-epsilon&&end>q.y-gap+epsilon)return false;
    }
    return true;
  }
  if(r){
    fit++;
    assert(r.position.every(n=>n>=0&&n<=1));
    assert(works(r.position));
    assert(works(r.css.split(' ').map(value=>parseFloat(value)/100)));
  }else recompose++;
  const axis=(sw-w)>(sh-h)?0:1;
  for(let n=0;n<=128;n++){
    const choice=[...prefer];choice[axis]=n/128;
    if(!works(choice))continue;
    assert(r);
    assert(Math.abs(r.position[axis]-prefer[axis])<=Math.abs(choice[axis]-prefer[axis])+epsilon);
  }
  if(works(prefer)){
    assert(r);
    assert(Math.abs(r.position[axis]-prefer[axis])<epsilon);
  }
}
assert(Math.min(fit,recompose)>800);
console.log('ok -',fit,'subject placements and',recompose,'cases requiring a new composition');
