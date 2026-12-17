// The art uses one coordinate system. Every joint carries its own pivot.
// The five keys after rest are notice, contact, lift, settle and hold.
import './help.mjs';

export const path=(fill,d,stroke,width)=>({fill,d,...(stroke!==undefined&&{stroke,width})});
export const line=(stroke,width,d)=>path(null,d,stroke,width);
export const oval=(fill,x,y,rx,ry=rx)=>({fill,x,y,rx,ry});
export const joint=(key,x,y,tracks,...parts)=>({key,x,y,tracks,parts:parts.flat()});
export const keys=['x','y','r','sx','sy','alpha'];
export const stops=[0,9,16,29,37,44];

export function rig(art) {
  const groups=[];
  function walk(part) {
    if(!part.key)return;
    const {key,x,y,tracks}=part;
    if(!/^[a-z][A-Za-z0-9]+$/.test(key)||groups.some(g=>g.key===key))throw Error('Check joint '+key);
    const channels=Object.keys(tracks);
    if(channels.some(k=>!keys.includes(k)))throw Error('Unknown motion property.');
    if(![x,y].every(Number.isFinite)||!part.parts.length)throw Error('Missing pivot or art.');
    const values=channels.map(k=>{
      const row=tracks[k];
      const first=['sx','sy','alpha'].includes(k)?1:0;
      const values=row.length===5?[first,...row]:row;
      if(values.length!==6||!values.every(Number.isFinite))throw Error('Check motion keys for '+key+'.'+k);
      return values;
    });
    groups.push({key,x,y,channels,values});
    part.parts.forEach(walk);
  }
  art.parts.forEach(walk);
  return {groups,stops:art.frames||stops};
}

// Accept data only. Custom files cannot add HTML, attributes, URLs or JS.
// The same check runs before import in a tab and on the command line.
export function checkArt(art,contour) {
  function check(condition,reason) {
    if(!condition)throw Error(reason||'Check the drawing format.');
  }
  const exact=(obj,fields)=>check(!!obj&&typeof obj==='object'&&!Array.isArray(obj)&&
    Object.keys(obj).every(k=>fields.includes(k)));
  const num=(v,max=8192,min=-max)=>Number.isFinite(v)&&v>=min&&v<=max;
  exact(art,['name','id','colors','width','height','parts','frames']);
  check(typeof art.id==='string'&&/^[a-z][a-z0-9-]{1,39}$/.test(art.id)&&!/^(?:con|nul|aux|prn|com\d|lpt\d)$/i.test(art.id),
    'Use a short lowercase drawing ID.');
  check(typeof art.name==='string'&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} -]{0,39}$/u.test(art.name),'Check the drawing name.');
  check([art.width,art.height].every(n=>Number.isInteger(n)&&n>=64&&n<=2048)&&
    Math.max(art.width,art.height)<=3*Math.min(art.width,art.height),'Use a viewBox from 64 to 2048 per side and at most 3 to 1.');
  if('frames' in art)check(Array.isArray(art.frames)&&art.frames.length===6&&
    art.frames.every((n,i,a)=>Number.isInteger(n)&&n<=180&&(i===0?n===0:n>a[i-1])),
    'Use six increasing frame numbers from zero to at most 180.');
  const palette=art.colors;
  check(Array.isArray(palette)&&palette.length>=2&&palette.length<=12&&
    palette.every(c=>typeof c==='string'&&/^#[a-f0-9]{6}$/i.test(c)),'Give two to twelve hex colors.');
  let count=0,joints=0,length=0;
  const color=i=>Number.isInteger(i)&&i>=0&&i<palette.length;
  const point=s=>num(s.x)&&num(s.y);
  function layer(parts,depth){
    check(Array.isArray(parts)&&parts.length&&depth<=8,'Use up to eight levels of visible art.');
    for(const s of parts){
      check(++count<=240&&s&&typeof s==='object','Use up to 240 shapes and joints.');
      if('key' in s) {
        exact(s,['key','x','y','parts','tracks']);
        check(++joints<=40&&point(s)&&typeof s.key==='string'&&s.key.length<=32&&/^[a-z][a-zA-Z0-9]+$/.test(s.key),
          'Use up to 40 named joints with a pivot.');
        exact(s.tracks,keys);
        check(Object.keys(s.tracks).length>0,'Give each joint a motion track.');
        for(const [k,row] of Object.entries(s.tracks)){
          const max={x:8192,y:8192,r:540,sx:4,sy:4,alpha:1}[k];
          check(Array.isArray(row)&&[5,6].includes(row.length)&&row.every(n=>num(n,max,k==='alpha'?0:-max)),
            'Check the five or six numbers in each track.');
        }
        layer(s.parts,depth+1);
      }else if('d' in s){
        exact(s,['d','fill','stroke','width']);
        check(typeof s.d==='string'&&s.d.length>0&&s.d.length<=4096&&
          /^[MLCQZ0-9., -]+$/.test(s.d)&&(length+=s.d.length)<=38000,'Use compact M, L, C, Q and Z paths.');
        contour(s.d,0,0);
        const stroke=color(s.stroke)&&num(s.width,128,.01);
        check((stroke||(!('stroke' in s)&&!('width' in s)))&&
          (color(s.fill)||(stroke&&s.fill===null)),'Check the fill, outline and thickness.');
      }else{
        exact(s,['fill','x','y','rx','ry']);
        check(point(s)&&color(s.fill)&&num(s.rx,4096,.01)&&num(s.ry,4096,.01),'Check the ellipse.');
      }
    }
  }
  layer(art.parts,1);
  check(joints>0,'Give the drawing one or more moving parts.');
  rig(art);
  return art;
}
