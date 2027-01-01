// node tests/mount.mjs [--no-browser]
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mount,mountInset,matrix} from '../skills/taste-skill/scripts/mount.mjs';
import {pictureLab} from '../skills/taste-skill/scripts/lib/style-picture.mjs';

const file=fileURLToPath(new URL('../skills/taste-skill/scripts/mount.mjs',import.meta.url));
const args=['hall','800x500','360x540','92,41,231,69,223,399,98,422'];
const [key,photo,art,panel]=args;
const banner='352.4,109.8,595,168,569,265,366,438';
const css=mount(...args,banner);
assert(css.includes('perspective(')&&css.includes('data-face="2"'));
assert(!/javascript|url\(|@import|<script|Infinity|NaN/.test(css));
assert.equal(mount(...args,banner),css);
const ok=spawnSync(process.execPath,[file,...args,banner],{encoding:'utf8'});
assert.equal(ok.status,0,ok.stderr);
assert.equal(ok.stdout.trim(),css);
for(const name of [undefined,3,['a'],'', 'xx\nx','_no','2','prefix]{}','a'.repeat(32),'x"{}/*']){
  assert.throws(()=>mount(name,photo,art,panel),/mount\.mjs/);
}
for(const size of [undefined, ['1x2'],'10x0','123456x20','05x5','8X5','01','8e2x50','1.2x2','10x5 ;}/**/']){
  assert.throws(()=>mount(key,size,art,panel),/mount\.mjs/);
  assert.throws(()=>mount(key,photo,size,panel),/mount\.mjs/);
}
assert.throws(()=>mount(key,photo,art));
assert.throws(()=>mount(key,photo,art,...Array(33).fill(panel)));
for(const corners of [undefined,[panel],'-2,2,99,2,94,12,10,12','1,2,3','0,0,800,0,800,501,0,500',
  '0,0,801,0,800,500,0,500','0,0,500,0,500,0,0,500','0,0,800,500,800,0,0,500',
  '0,0,50,0,25,25,0,50','0,0,50,0,7,5,0,50','0,0,0,1,1,1,1,0',
  '0,0,1,0,800,500,0,500','0,0,0.2,0,0.2,0.2,0,0.2','99,4,NaN,3,200,40,4,40',
  '1e2,2,300,1,301,81,12,85','0,1,10,1,10,5,0,5);{}','0,1,10,1,10,5,0,5,3']){
  assert.throws(()=>mount(...args,corners),/mount\.mjs/);
}
const bad=spawnSync(process.execPath,[file,...args,'0,0'],{encoding:'utf8'});
assert.equal(bad.status,1);
assert.equal(bad.stdout,'');

// A 2D fallback belongs to lettering only. Every projected corner must
// stay in the measured convex face, including when a second face is skipped.
function checkInset(face) {
  const fallback=mountInset(key,photo,art,face);
  const numbers=/ matrix\(([^)]+)\)/.exec(fallback);
  if(!numbers)return false;
  const [a,b,c,d,e,f]=numbers[1].split(',').map(Number);
  assert(a*d-b*c>0);
  const v=face.split(',').map(Number);
  for(const [w,h] of [[0,0],[360,0],[360,540],[0,540]]) {
    const x=e+a*w+c*h,y=f+b*w+d*h;
    for(let i=0;i<8;i+=2){
      const cross=(v[(i+2)%8]-v[i])*(y-v[i+1])-(v[(i+3)%8]-v[i+1])*(x-v[i]);
      assert(cross>0,face+' escaped at '+x+','+y);
    }
  }
  return true;
}
assert(!css.includes(' matrix('));
assert(checkInset(panel));
assert(checkInset('0,0,800,0,800,500,0,500'));
assert(!checkInset('20,20,780,20,420,460,380,460'));
assert.throws(()=>mountInset(...args,'0,0'),/mount\.mjs/);
const flatCSS=mountInset(...args,banner);
assert(flatCSS.includes('perspective('));
const withInset=spawnSync(process.execPath,[file,'--inset',...args,banner],{encoding:'utf8'});
assert.equal(withInset.status,0,withInset.stderr);
assert.equal(withInset.stdout.trim(),flatCSS);
for(let n=0;n<128;n++){
  assert(checkInset([n,10,740,n,(750-n/3).toFixed(2),470,n/2,450].join(',')));
}

// Position the four corners exactly. The centre of the printed design is the
// intersection of the photographed diagonals, not the average of their ends.
function project(points){
  const m=matrix(photo,art,points),p=points.split(',').map(Number);
  const corners=[0,2,4,6].map(i=>[p[i],p[i+1]]);
  const actual=[[0,0],[360,0],[360,540],[0,540],[180,270]].map(([x,y])=>{
    const d=m[3]*x+m[7]*y+m[15];
    assert(d>0);
    return [0,1].map(k=>(m[k]*x+m[k+4]*y+m[k+12])/d);
  });
  for(const [i,[x,y]] of corners.entries())assert(Math.hypot(actual[i][0]-x,actual[i][1]-y)<1e-8);
  const [u,v]=actual[4];
  for(let i=0;i<2;i++){
    const [x,y]=corners[i],[a,b]=corners[i+2];
    assert(Math.abs((x-u)*(b-v)-(y-v)*(a-u))<1e-6);
  }
  return actual;
}
const checks=[panel,banner,'0,0,800,0,800,500,0,500','0,199,800,0,797,500,12,347'].map(project);
for(let n=1;n<190;n++){
  project([n/3|0,n,800-n,3,n+560,500-(n%90),n%71,500-n].join(','));
}
if(!process.argv.includes('--no-browser'))await pictureLab(async tab=>{
  const {frameTree}=await tab.call('Page.getFrameTree');
  const sheet=(i)=>'<div aria-hidden="true" inert data-face="'+i+'"><i></i><i style="left:100%"></i>'+
    '<i style="top:100%;left:100%"></i><i style="top:100%"></i><i style="top:50%;left:50%"></i></div>';
  const html='<!doctype html><style>'+css+'i{position:absolute;top:0;left:0}</style>'+
    '<main data-ts-mount="hall"><img alt="" width="800" height="500" '+
    'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%22500%22%3E%3C/svg%3E">'+
    sheet(1)+sheet(2)+'</main>';
  await tab.call('Page.setDocumentContent',{frameId:frameTree.frame.id,html});
  const result=await tab.evaluate(target=>{
    const scene=document.querySelector('main');
    let error=0,n=0;
    for(const z of [1,1.25,2])for(const w of [120,320,399.25,846,1450,2700]){
      document.body.style.zoom=z;
      document.body.style.width=w+'px';
      const r=scene.firstElementChild.getBoundingClientRect();
      Array.from(scene.querySelectorAll('div')).forEach((face,i)=>{
        if(getComputedStyle(face).pointerEvents!=='none')throw Error('Interactive face');
        Array.from(face.children).forEach((node,j)=>{
          const c=node.getBoundingClientRect(),[x,y]=target[i][j];
          error=Math.max(error,Math.hypot(c.x-r.x-r.width*x/800,c.y-r.y-r.height*y/500)/z);n++;
        });
      });
    }
    const style=document.querySelector('style');
    style.textContent=style.textContent.replace('(-webkit-transform-3d)','(unknown-feature)');
    return [n,error,!!scene.firstElementChild.offsetHeight,Array.from(scene.querySelectorAll('div')).every(el=>!el.offsetHeight)];
  },checks.slice(0,2));
  assert.equal(result[0],180);
  assert(result[1]<.3,'projection error over .3px: '+result[1]);
  assert.deepEqual(result.slice(2),[true,true]);
});
console.log('ok - plane fit, bounds, orientation, CSS output and '+checks.length+' exact projection cases'+
  (process.argv.includes('--no-browser')?'':', including zoom and the plain photo fallback'));
