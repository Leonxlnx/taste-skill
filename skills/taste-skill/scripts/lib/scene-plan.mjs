import './help.mjs';
import { subject } from './journey.mjs';
import { closing } from './closing.mjs';
import { pressFit } from './halftone.mjs';
import { hash, rotation } from './style-random.mjs';

const print=new Set(['publication','output','invitation','specimen','sequence']);
const acts=new Set([...print,'commission','built','distance','contact-sheet','archive','scale','collection-index','reel','collection']);
const choices=['pairing',...Object.keys(closing),'expand','panes','loupe','halftone','fold','cut','wall','ripple'];

export function chooseScene(kind,{scene,story,media,single,pool,image,views,summary}){
  if(scene!==undefined && (!story || !['auto','off',...choices].includes(scene)))
    throw Error('Choose a scene from --help with --story.');
  const active=['portfolio','place','product','site'].includes(kind)&&(!media||['photo','work'].includes(media));
  // A product tour may have real photographs. Keep the software view
  // in charge when the general photo recipe asks for automatic motion.
  if(scene==='auto'&&kind==='software'&&['photo','work'].includes(media))return ()=>undefined;
  if(scene==='off'||scene===undefined&&(!active||!story))return ()=>undefined;
  if(!active)throw Error('Use a scene with artwork or stills on a portfolio, place, product or general site.');
  const n=views??(single?1:image?.length??pool??0);
  if(scene && scene!=='auto'){
    if(n && (scene==='cut'&&n<2 ||scene==='wall'&&n<3))
      throw Error('Cut needs two pictures and wall needs at least three.');
    return ()=>scene;
  }
  const topic=subject(kind,summary);
  const servings=media!=='work'&&n!==1&&['table','taste'].includes(topic)&&
    /\b(dish(?:es)?|food|table|supper|flavou?rs?|meals?|serve|recipes?|lunch|pairings?|olive oil|pasta|sauces?|dining|bistro|ingredients?|speisen?|gerichte?|zutaten?|olivenöl\w*|rezepte?)\b/i.test(summary);
  const close=servings?'pairing':topic==='programme'?'curtain':['room','journey'].includes(topic)?'arch':null;
  const offered=new Set();
  return ({task,id,seed})=>{
    const roll=hash('scene/'+id+'/'+seed);
    const end=close==='arch'&&views>=4&&(roll&1)?'mapfold':close;
    if(end&&!offered.has(end)&&(scene||media&&n)&&
       (hash('end/'+id+'/'+seed)%100)<(scene?44:23)){
      offered.add(end);
      return end;
    }
    const series=n<2?[]:n<3?['cut']:['cut','wall'];
    // Keep unsolicited motion occasional.
    if(!scene&&(!media||!n||!acts.has(task)||(roll&3)||n===1))return;
    const one=['expand','panes','loupe'];
    if(scene&&pressFit(summary))one.push('halftone');
    const fits=!scene?series:n===1?one:[...series,...one];
    const remaining=rotation(fits,offered,!!scene);
    if(!remaining.length)return;
    const pick=remaining[(roll>>>2)%remaining.length];
    offered.add(pick);
    return pick;
  };
}

// Keep travel, terms and admission outside the picture sequence.
export const visual=s=>!/^(Rights|Terms|Access|Getting there|Day|Arrival|Plan|Prices?|Fees|Rates?|Hours|Contact|Booking|Tickets|Location)$/.test(s.label);

export function sceneStep(kind,steps,options){
  const scene=chooseScene(kind,{...options,story:true})(options);
  if(!scene)return;
  if(options.carry)throw Error('Pick one of --scene or --carry.');
  if(scene==='pairing'){
    const target=steps.findIndex(s=>['Serving','Dish'].includes(s.label)&&s.part==='wide');
    const at=target<0?steps.findIndex(s=>['wide','pair','spread','detail','edge'].includes(s.part)):target;
    if(at<0)throw Error('Use a serving suggestion on a page with space for a photo.');
    return {scene,target:at,inset:'Match the pack to a dish. Switch both with the shopping link.'};
  }
  if(Object.hasOwn(closing,scene)){
    if(steps.length<2)throw Error('Use an ending with at least two sections.');
    return {scene,target:steps.length-1,closing:closing[scene]};
  }
  const wide=['wide','edge','spread','detail','pair'];
  const order=scene==='fold'||scene==='ripple'?['spread','detail','wide','edge','pair']:
    scene==='loupe'?['detail','edge',...wide]:
    ['expand','panes','halftone'].includes(scene)?wide:['shelf','wide','spread','pair','edge','detail'];
  const possible=order.flatMap(part=>steps.flatMap((s,i)=>s.part===part&&(options.notes||visual(s))?[i]:[]));
  const protect=i=>(steps[i].bond||0)+(steps[i-1]?.bond||0);
  const connect=options.chapter!=='off'&&!options.notes;
  if(connect)possible.sort((a,b)=>protect(a)-protect(b));
  const free=(i,at)=>i>0&&i!==at&&i<steps.length-1&&visual(steps[i])&&!['work','rows','shelf','finish'].includes(steps[i].part);
  const target=(connect?
    possible.find(at=>steps.some((_,i)=>free(i,at)&&free(i+1,at))):undefined)??possible[0];
  if(target!==undefined){
    const pattern={fold:'gutter',cut:'plate',wall:'sweep',ripple:'strand',panes:'plate',halftone:'sweep',expand:'sweep',loupe:'centerfold'}[scene];
    Object.assign(steps[target],{pattern,part:scene==='fold'?'spread':scene==='loupe'?'detail':'wide'});
    return {scene,target};
  }
  return {scene,target:0};
}
