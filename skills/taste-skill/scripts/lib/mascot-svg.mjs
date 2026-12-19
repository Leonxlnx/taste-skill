// Joint coordinates are in viewBox units. Serialize a complete static pose
// even when JS is unavailable. No links, images, fonts or external code.
import './help.mjs';
import { rig } from './mascot-rig.mjs';

export function pose(group,index,amount=0) {
  const values={x:0,y:0,sx:1,sy:1,r:0,alpha:1};
  group.channels.forEach((key,i)=>{
    const seq=group.values[i],a=seq[index],b=seq[index+1]??a;
    values[key]=a+(b-a)*amount;
  });
  const {x,y,sx,sy,r,alpha}=values;
  const round=v=>Math.round(v*10000)/10000;
  return {alpha:round(alpha),transform:
    `translate(${round(group.x+x)} ${round(group.y+y)}) rotate(${round(r)}) scale(${round(sx)} ${round(sy)}) translate(${-group.x} ${-group.y})`};
}

export function draw(art,index=0) {
  if(!Number.isInteger(index)||index<0||index>=6)throw Error('Use an existing pose.');
  const {width,height,colors,parts}=art;
  const {groups}=rig(art);
  function paint(index) {
    if(index===null)return 'none';
    const value=colors[index];
    if(!/^#[0-9a-f]{6}$/i.test(value))throw Error('Use six-digit hex colors.');
    return value;
  }
  function body(item) {
    if(item.key){
      const {alpha,transform}=pose(groups.find(g=>g.key===item.key),index);
      return `<g data-joint="${item.key}" transform="${transform}" opacity="${alpha}">
${item.parts.map(body).join('\n')}
</g>`;
    }
    const {d,fill,stroke,width,x,y,rx,ry}=item;
    const edge=stroke===undefined?'':` stroke="${paint(stroke)}" stroke-width="${width}"`;
    const outline=d?`path d="${d}"`:`ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`;
    return `<${outline} fill="${paint(fill)}"${edge}/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">
${parts.map(body).join('\n')}
</svg>`;
}
