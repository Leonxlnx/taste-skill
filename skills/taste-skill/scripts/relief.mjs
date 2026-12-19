#!/usr/bin/env node
/*
  Relief for 2–4 places. Node 22+, offline.
    node <skill>/scripts/relief.mjs --example
    node <skill>/scripts/relief.mjs area.json [--json]
  Local JSON up to 12 MiB. Points are [longitude, latitude].
    {"bounds":[10,44,11,45],"points":[[10.2,44.7],[10.8,44.3]]}
  Bounds west, south, east, north (degrees). Aspect 0.76–2.65.
  Add "heights" as a grid in metres, 4–2048 samples per side.
  Row 0 is north. Column 0 is west. Values at or below 0 become water.
  Without heights supply up to four local SRTM tiles next to the JSON, e.g.
  N44E010.hgt or N44E010.hgt.gz, 1201 or 3601 signed 16-bit samples per side.
  Use authorised public data. Include credits.
  Output under .taste-skill/relief. Preview index.html. Adapt section.html.
  Exaggerated heights. Never use for navigation.
*/
import './lib/help.mjs';
import { parseArgs } from 'node:util';
import { writeNew } from './lib/files.mjs';
import { reserve } from './lib/style-folders.mjs';
import { reliefFiles } from './lib/relief-view.mjs';

// Bake light and shallow water once. No DEM parsing on the site.
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { resolve, relative, dirname, isAbsolute, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';

function source(file,limit){
  const outside=s=>!s||s==='..'||s.startsWith('..'+sep)||isAbsolute(s);
  if(!file||/^[/\\]{2}/.test(file)||/[\x00-\x1f\x7f]/.test(file)||file.includes('://'))throw Error('Use a project file.');
  const path=resolve(file),rel=relative('.',path);
  if(outside(rel)||/[:\\]/.test(rel.split(sep).join('/')))throw Error('Use a file inside this project.');
  const st=lstatSync(path,{throwIfNoEntry:false});
  if(!st?.isFile()||outside(relative(realpathSync('.'),realpathSync(path))))throw Error('Check the local elevation files.');
  if(!st.size||st.size>limit)throw Error('Check the elevation file size.');
  return readFileSync(path);
}

// SRTM HGT, west to east, first row north. File names refer to the SW corner.
function terrain(dir,west,south,east,north){
  const tiles=new Map();
  const id=(x,y)=>(y<0?'S':'N')+String(Math.abs(y)).padStart(2,'0')+
    (x<0?'W':'E')+String(Math.abs(x)).padStart(3,'0');
  if((Math.ceil(east)-Math.floor(west))*(Math.ceil(north)-Math.floor(south))>4)
    throw Error('Use a smaller area. At most four 1-degree tiles.');
  for(let y=Math.floor(south);y<north;y++)for(let x=Math.floor(west);x<east;x++){
    const name=id(x,y)+'.hgt';
    const file=resolve(dir,name);
    const cap=3601*3601*2;
    let data;
    if(lstatSync(file,{throwIfNoEntry:false}))data=source(file,cap);
    else{
      if(!lstatSync(file+'.gz',{throwIfNoEntry:false}))throw Error('Missing local tile '+name+' or '+name+'.gz.');
      const bytes=source(file+'.gz',cap+65536);
      try{data=gunzipSync(bytes,{maxOutputLength:cap})}catch{throw Error('Check '+name+'.gz.')}
    }
    const side=Math.sqrt(data.length/2);
    if(side!==1201&&side!==3601)throw Error('Use 1201 or 3601 samples per side in '+name+'.');
    tiles.set(id(x,y),{data,side});
  }
  return (lon,lat)=>{
    lon=Math.max(west,Math.min(east,lon));lat=Math.max(south,Math.min(north,lat));
    const x=Math.min(Math.floor(lon),Math.ceil(east)-1),y=Math.min(Math.floor(lat),Math.ceil(north)-1);
    const {side,data}=tiles.get(id(x,y));
    const i=Math.round((lon-x)*(side-1)),j=Math.round((y+1-lat)*(side-1));
    const z=data.readInt16BE((i+j*side)*2);
    if(z< -12000||z>10000)throw Error('Use a complete tile in metres without voids.');
    return z;
  };
}

function fromGrid(rows){
  const width=rows?.[0]?.length;
  if(!Array.isArray(rows)||rows.length<4||rows.length>2048||!width||width<4||width>2048||
    !rows.every(row=>Array.isArray(row)&&row.length===width&&row.every(h=>Number.isFinite(h)&&h>=-12000&&h<=10000)))
    throw Error('Use equal, numeric height rows from north to south, 4–2048 values per side.');
  const mix=(a,b,t)=>a+(b-a)*t;
  return (u,v)=>{
    const x=u*(width-1),y=v*(rows.length-1);
    const i=Math.min(width-2,Math.floor(x)),j=Math.min(rows.length-2,Math.floor(y));
    return mix(mix(rows[j][i],rows[j][i+1],x-i),mix(rows[j+1][i],rows[j+1][i+1],x-i),y-j);
  };
}

function area(file){
  if(!/\.json$/i.test(file))throw Error('Use a local JSON file.');
  const bytes=source(file,12*1024*1024);
  let input;
  try{input=JSON.parse(bytes.toString('utf8'))}catch{throw Error('Use valid UTF-8 JSON.')}
  const {bounds,points,heights}=input??{};
  const numbers=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
  const bad=()=>Error('Use a local rectangle [west, south, east, north] in degrees.');
  if(!numbers(bounds,4))throw bad();
  const [west,south,east,north]=bounds,dx=east-west,dy=north-south;
  if(west< -180||east>180||south< -85||north>85||dx<.001||dy<.001||dx>4||dy>4)throw bad();
  const aspect=dx*Math.cos((north+south)*Math.PI/360)/dy;
  if(aspect<.76||aspect>2.65)throw Error('Use an area between 0.76 and 2.65 times as wide as it is tall.');
  if(!Array.isArray(points)||points.length<2||points.length>4||
    points.some(p=>!numbers(p,2)||p[0]<west||p[0]>east||p[1]<south||p[1]>north))
    throw Error('Place two to four [longitude, latitude] points inside these bounds.');
  const stops=points.map(([lon,lat])=>[(lon-west)/dx,(north-lat)/dy]);
  if(heights!==undefined)return {stops,aspect,get:fromGrid(heights)};
  const read=terrain(dirname(resolve(file)),...bounds);
  return {stops,aspect,get:(u,v)=>read(west+dx*u,north-dy*v)};
}

// Fictional example.
function model(){
  const {sin,cos,hypot,max,exp,abs}=Math;
  const get=(u,v)=>{
    const x=(u-.5)*1.79,z=v-.5,a=x+.09*sin(z*12),b=z+.09*sin(x*5);
    const hill=(s,t,w,d)=>exp(-(((x-s)/w)**2+((b-t)/d)**2));
    let f=.56*hill(-.46,0,.26,.23)+.71*hill(.038,.02,.28,.18)+.4*hill(.5,.022,.21,.115);
    f-=.09+.22*hypot(a*.6,b);
    let p=x*12,q=z*14,amount=.24;
    for(let i=0;i<6;i++){
      const n=sin(p+cos(q*.92))*cos(q+sin(p*.81));
      f-=amount*(abs(n)-.35);
      [p,q]=[(p-q*.8)*1.69,(q+p*.8)*1.69];
      amount*=.47;
    }
    return max(0,f*1400);
  };
  return {aspect:1.79,stops:[[.246,.58],[.512,.47],[.792,.43]],get};
}

function reliefData(file){
  const {stops,aspect,get}=file?area(file):model();
  const w=Math.min(560,Math.round(410*aspect)),h=Math.round((w-1)/aspect)+1;
  const heights=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/(w-1),v=y/(h-1),a=.27/(w-1),b=.27/(h-1);
    const sample=(p,q)=>Math.max(0,get(Math.max(0,Math.min(1,p)),Math.max(0,Math.min(1,q))));
    const m=(sample(u-a,v-b)+sample(u+a,v-b)+sample(u-a,v+b)+sample(u+a,v+b))*.25;
    heights[y*w+x]=m<.05?0:m;
  }
  const {strength,shade}=bake(heights,w,h,aspect);
  const points=stops.map(([u,v])=>{
    const i=Math.round(u*(w-1)),j=Math.round(v*(h-1));
    const z=shade[(i+j*w)*4];
    return [(u-.5)*aspect,z/255*strength,v-.5].map(x=>Number(x.toFixed(7)));
  });
  return {w,h,aspect:Number(aspect.toFixed(7)),strength,points,samples:Buffer.from(shade).toString('base64')};
}

function bake(height,w,h,aspect,strength=.19){
  const maximum=height.reduce((high,y)=>Math.max(high,y),0);
  if(!(maximum>0))throw Error('Choose a view with land above sea level.');
  const size=w*h;
  const step=1/(h-1),hill=new Float32Array(size),coast=new Float32Array(size);
  for(let i=0;i<size;i++){
    hill[i]=Math.max(0,height[i])/maximum*strength;
    if(hill[i]===0)coast[i]=1e4;
  }
  // Distance from the coast.
  for(let run=0;run<2;run++)for(let j=0;j<size;j++){
    const i=run?size-1-j:j,x=i%w,k=run?-1:1;
    if(!coast[i])continue;
    const left=k===1?x>0:x<w-1;
    const right=k===1?x<w-1:x>0;
    if(left)coast[i]=Math.min(coast[i],coast[i-k]+1);
    if(i-k*w>=0&&i-k*w<size)coast[i]=Math.min(coast[i],coast[i-k*w]+1,
        left?coast[i-k*(w+1)]+1.414:1e4,right?coast[i-k*(w-1)]+1.414:1e4);
  }
  const shade=new Uint8ClampedArray(size*4);
  const get=(x,y)=>hill[Math.max(0,Math.min(w-1,x))+Math.max(0,Math.min(h-1,y))*w];
  const distances=[];
  for(let d=1;d<strength/step*1.6;d=d*1.115+.55)distances.push([Math.round(d*.82),Math.round(d*.57),d*step]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=x+y*w,v=hill[i];
    const nx=(get(x-1,y)-get(x+1,y))*.5/step, nz=(get(x,y-1)-get(x,y+1))*.5/step;
    const light=(.72-nx*.82-nz*.57)/Math.sqrt(1.5184*(1+nx*nx+nz*nz));
    let horizon=-1;
    for(const [u,q,d] of distances){
      if(x<u||y<q)break;
      horizon=Math.max(horizon,(hill[i-q*w-u]-v)/d);
    }
    const visible=Math.min(1,Math.max(0,(.86-horizon)*4.5));
    let sky=0;
    if(v>0)for(let k=2;k<42;k*=3){
      const b=get(x-k,y)+get(x+k,y)+get(x,y-k)+get(x,y+k)-4*v;
      sky+=Math.min(.5,Math.max(-.45,b/(4*k*step)));
    }
    const k=i*4;
    shade[k]=v>0?Math.max(1,Math.round(v*255/strength)):0;
    shade[k+1]=255*(.28+(.65*Math.max(light,0)+.07)*visible-.1*sky);
    shade[k+2]=v>0?0:255*Math.min(1,coast[i]*step*7);
    shade[k+3]=255*visible;
  }
  return {strength,shade};
}


try{
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    json:{type:'boolean'},example:{type:'boolean'}
  }});
  if(positionals.length!==(values.example?0:1)||(!values.example&&!positionals[0]))
    throw Error('Use one local area.json file or --example.');
  const data=reliefData(positionals[0]);
  const files=reliefFiles(data,values.example);
  const folder=reserve('.taste-skill/relief');
  for(const [name,source] of Object.entries(files))writeNew(folder+'/'+name,source);
  if(values.json)console.log(JSON.stringify({format:'taste-relief/1',folder,points:data.points.length,example:!!values.example}));
  else{
    console.log('Preview '+folder+'/index.html. Adapt section.html. See use.txt.');
    if(values.example)console.log('This example is fictional. Use real local heights for real places.');
  }
}catch(error){
  console.error('relief: '+(error.code?.startsWith('ERR_PARSE_ARGS')?'Check the flags in --help.':error.message));
  process.exitCode=1;
}
