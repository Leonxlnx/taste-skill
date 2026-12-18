// A single opening picture is not evidence that the site is about paper.
// Treat an explicit request separately from incidental suggestions.
import './help.mjs';
import { hash } from './style-random.mjs';

const print=new Set(['publication','output','invitation','specimen','sequence']);
const acts=new Set([...print,'commission','built','distance','contact-sheet','archive','scale','collection-index','reel','collection']);
const choices=['expand','panes','loupe','fold','cut','wall','ripple'];

export function chooseScene(kind,{scene,story,media,single,pool,image}){
  if(scene!==undefined && (!story || !['auto','off',...choices].includes(scene)))
    throw Error('Choose a scene from --help with --story.');
  const active=['portfolio','place','product','site'].includes(kind)&&(!media||['photo','work'].includes(media));
  if(scene==='off'||scene===undefined&&(!active||!story))return ()=>undefined;
  if(!active)throw Error('Use a scene with artwork or stills on a portfolio, place, product or general site.');
  const n=single?1:image?.length??pool??0;
  if(scene && scene!=='auto'){
    if(n && (scene==='cut'&&n<2 ||scene==='wall'&&n<3))
      throw Error('Cut needs two pictures and wall needs at least three.');
    return ()=>scene;
  }
  const offered=new Set();
  return ({task,id,seed})=>{
    const roll=hash('scene/'+id+'/'+seed);
    const paper=media==='work'&&print.has(task);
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
  const wide=['wide','edge','spread','detail','pair'];
  const order=scene==='fold'||scene==='ripple'?['spread','detail','wide','edge','pair']:
    scene==='loupe'?['detail','edge',...wide]:
    scene==='expand'||scene==='panes'?wide:['shelf','wide','spread','pair','edge','detail'];
  for(const part of order){
    const target=steps.findIndex(s=>s.part===part);
    if(target===-1)continue;
    const pattern={fold:'gutter',cut:'plate',wall:'sweep',ripple:'strand',panes:'plate',expand:'sweep',loupe:'centerfold'}[scene];
    Object.assign(steps[target],{pattern,part:scene==='fold'?'spread':scene==='loupe'?'detail':'wide'});
    return {scene,target};
  }
  return {scene,target:0};
}
