// A single opening picture is not evidence that the site is about paper.
// Treat an explicit request separately from incidental suggestions.
import './help.mjs';
import { subject } from './journey.mjs';
import { hash } from './style-random.mjs';

const print=new Set(['publication','output','invitation','specimen','sequence']);
const acts=new Set([...print,'commission','built','distance','contact-sheet','archive','scale','collection-index','reel','collection']);
const choices=['pairing','arch','curtain','expand','panes','loupe','fold','cut','wall','ripple'];

export function chooseScene(kind,{scene,story,media,single,pool,image,views,summary}){
  if(scene!==undefined && (!story || !['auto','off',...choices].includes(scene)))
    throw Error('Choose a scene from --help with --story.');
  const active=['portfolio','place','product','site'].includes(kind)&&(!media||['photo','work'].includes(media));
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
    if(close&&!offered.has(close)&&(scene||media&&n)&&
       (hash('end/'+id+'/'+seed)%100)<(scene?44:23)){
      offered.add(close);
      return close;
    }
    const paper=topic!=='edition'&&media==='work'&&print.has(task);
    const series=n<2?[]:n<3?['cut']:['cut','wall'];
    // Keep unsolicited motion occasional. Explicit auto can draw from
    // different camera moves even when given only one local subject.
    if(!scene&&(!media||!n||!acts.has(task)||(roll&3)||n===1&&!paper))return;
    if(paper)series.push('fold');
    const one=paper?['expand','fold','panes','loupe']:['expand','panes','loupe'];
    const fits=!scene||paper&&n>1?series:n===1?one:[...series,...one];
    let remaining=fits.filter(f=>!offered.has(f));
    if(!remaining.length){
      if(!scene)return;
      offered.clear();
      remaining=fits;
    }
    const pick=remaining[(roll>>>2)%remaining.length];
    offered.add(pick);
    return pick;
  };
}

// A visual sequence never takes the place of a booking form or checkout.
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
  if(scene==='arch'||scene==='curtain'){
    if(steps.length<2)throw Error('Use an ending with at least two sections.');
    return {scene,target:steps.length-1,closing:scene==='arch'?
      'Open onto the view. Take its color into the footer.':
      'Part the curtain. Connect the chosen title to its action.'};
  }
  const wide=['wide','edge','spread','detail','pair'];
  const order=scene==='fold'||scene==='ripple'?['spread','detail','wide','edge','pair']:
    scene==='loupe'?['detail','edge',...wide]:
    scene==='expand'||scene==='panes'?wide:['shelf','wide','spread','pair','edge','detail'];
  // Keep a connected run for the rest of the story whenever one fits.
  const possible=order.flatMap(part=>steps.flatMap((s,i)=>s.part===part?[i]:[]));
  const protect=i=>['Spread','Page','Highlight','Moment'].includes(steps[i].label);
  if(options.chapter!=='off'&&!options.notes)possible.sort((a,b)=>protect(a)-protect(b));
  const free=(i,at)=>i>0&&i!==at&&i<steps.length-1&&!['work','rows','finish'].includes(steps[i].part);
  const target=(options.chapter!=='off'&&!options.notes?
    possible.find(at=>steps.some((_,i)=>free(i,at)&&free(i+1,at))):undefined)??possible[0];
  if(target!==undefined){
    const pattern={fold:'gutter',cut:'plate',wall:'sweep',ripple:'strand',panes:'plate',expand:'sweep',loupe:'centerfold'}[scene];
    Object.assign(steps[target],{pattern,part:scene==='fold'?'spread':scene==='loupe'?'detail':'wide'});
    return {scene,target};
  }
  return {scene,target:0};
}
