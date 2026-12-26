import assert from 'node:assert/strict';
import { rollPlan, registeredRoll } from '../skills/taste-skill/assets/continuity/roll.mjs';

const base={image:[2400,2400],pivot:[1060,1255],viewport:[610,480],anchor:[.35,.2]};
for(const patch of [
  {image:[0,1]},{pivot:[0,1300]},{pivot:[1200,2401]},{anchor:[.3,1.3]},
  {viewport:[0,800]},{angle:92},{angle:0},{angle:NaN}
]) assert.throws(()=>rollPlan({...base,...patch}),RangeError);

let checks=0;
for(const image of [[1200,900],[905,1599],[1440,1440]]){
  const [iw,ih]=image;
  for(const viewport of [[320,550],[1360,460],[768,1024],[390,460]]){
    const [w,h]=viewport;
    for(const pivot of [[iw*.5,ih*.5],[iw*.7,ih*.21],[iw*.15,ih*.7]]){
      const [u,v]=pivot;
      for(const anchor of [[.5,.5],[.4,.74],[0,1],[.64,0]])for(const angle of [-90,-63,-.25,37,90]){
        const plan=rollPlan({image,pivot,anchor,angle,viewport});
        assert.throws(()=>plan.at(NaN),TypeError);
        assert.deepEqual(plan.at(-.12),plan.at(0));
        assert.deepEqual(plan.at(1.2),plan.at(1));
        assert(Math.abs(plan.at(1).scale-plan.end)<1e-10);
        assert(Math.abs(plan.at(0).scale-plan.start)<1e-10);
        for(let i=0;i<=60;i++){
          const {angle:a,scale}=plan.at(i/60);
          const c=Math.cos(a),s=Math.sin(a);
          assert(scale>0 && Number.isFinite(scale));
          for(const x of [-plan.x,w-plan.x])for(const y of [-plan.y,h-plan.y]){
            const sx=u+(x*c+y*s)/scale,sy=v+(y*c-x*s)/scale;
            assert(sx>0 && sy>0 && sx<iw && sy<ih,'Blank photograph corner');
            checks++;
          }
        }
      }
    }
  }
}

assert.throws(()=>registeredRoll({querySelector:()=>null},{}),/plate/);
console.log('ok -',checks,'interior corners across rotations, phone and wide layouts');
