// node tests/field/globe.mjs. Also used by the static gallery build.
import assert from 'node:assert/strict';
import {locate,identify,normals,globe} from '../../skills/taste-skill/assets/continuity/globe.mjs';

let checked=0;
for(let longitude=-180;longitude<=180;longitude+=5)
  for(let latitude=-80;latitude<=80;latitude+=5)
    for(const view of [{longitude:30,latitude:34},{},{longitude:-159,latitude:-48}]){
      const p=locate(longitude,latitude,view);
      assert(p.x>=-1e-10&&p.x<=1+1e-10&&p.y>=-1e-10&&p.y<=1+1e-10);
      if(p.depth<.0001)continue;
      const real=identify(p.x,p.y,view);
      assert(Math.abs(real.latitude-latitude)<1e-8);
      assert(Math.abs((real.longitude-longitude+540)%360-180)<1e-8);
      checked++;
    }
assert.equal(identify(0,1),undefined);
assert.throws(()=>identify(.5,.4,{latitude:91}));
assert(locate(180,0).depth<0);
assert.deepEqual(locate(0,0),{x:.5,y:.5,depth:1});
assert(locate(12,5).x>.5&&locate(12,5).y<.5);

// Compare a sampled, level sphere with the analytical radial normal across
// the prime meridian, both polar caps and both sides of the wrap.
const width=48,height=24,samples=new Float32Array(width*height);
const source={width,height,samples,radius:100};
const {data}=normals(source);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const lon=(x+.5)/width*Math.PI*2-Math.PI,lat=Math.PI/2-(y+.5)/height*Math.PI;
  const direction=[Math.sin(lon)*Math.cos(lat),Math.sin(lat),Math.cos(lon)*Math.cos(lat)];
  direction.forEach((v,i)=>assert(Math.abs(v-(data[4*(y*width+x)+i]/127.5-1))<.004));
}
samples[width*12]=5;
const bump=normals(source);
assert(bump.data[(width*13-1)*4]>data[(width*13-1)*4]); // slope across the seam
assert(bump.data[(width*12+1)*4]<data[(width*12+1)*4]);
assert(bump.data[width*11*4+1]>data[width*11*4+1]);
assert(bump.data[width*13*4+1]<data[width*13*4+1]);
assert.throws(()=>normals({...source,offset:-1000}));
assert.throws(()=>normals({...source,width:23}));
assert.throws(()=>normals({...source,radius:NaN}));
assert.throws(()=>normals({...source,samples:[]}));
samples[0]=NaN;
assert.throws(()=>normals(source));
assert.throws(()=>globe(null,{width:3,height:9}));

// An injected canvas checks light direction, v orientation, recreation,
// alpha, invalid input and cleanup even without a browser.
const bytes=new Uint8ClampedArray(128*64*4);
for(let y=0;y<64;y++)for(let x=0;x<128;x++)bytes.set([x+100,y*3,200,255],4*(128*y+x));
let frame;
const context={
  drawImage(){},
  getImageData(){return {data:bytes}},
  createImageData(w,h){return {width:w,data:new Uint8ClampedArray(w*h*4)}},
  putImageData(f){frame=f}
};
const canvas={getContext:t=>t==='2d'?context:null,ownerDocument:{createElement(){return {getContext:()=>context}}}};
const disk=globe(canvas,{width:128,height:64});
assert.equal(disk.backend,'canvas');
const rgb=(x,y,n=2)=>frame.data[(y*frame.width+x)*4+n];
assert.equal(disk.draw({ambient:1},61),true);
assert.equal(rgb(0,0,3),0);
assert.equal(rgb(30,30,3),255);
assert(rgb(12,30,0)<rgb(36,30,0)&&rgb(30,12,1)<rgb(30,36,1));
assert.equal(rgb(30,30),200);
disk.draw({ambient:0,sun:[1,0,0]},61);
assert.equal(rgb(16,30),0);
assert(rgb(47,30)>120);
disk.draw({longitude:180,ambient:1},65);
assert.equal(frame.width,65);
assert(rgb(30,32,0)>215&&rgb(34,32,0)<115);
for(const value of [{sun:[0,0,0]},{latitude:Infinity},{ambient:1.2}])assert.throws(()=>disk.draw(value));
assert.throws(()=>disk.draw({},Infinity));
disk.destroy();disk.destroy();
assert.equal(disk.draw(),false);
console.log('ok -',checked,'visible map positions, terrain gradients, orientation, shadow and cleanup');
