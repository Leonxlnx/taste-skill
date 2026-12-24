// A draw sets one art direction for the site, then changes what its
// subject does. Words are private production notes, never landing copy.
// Columns are compatible sources, name, shared element and an ordered
// edit. A numeral is the minimum number of distinct views required.
// photo / work / film / model / type / ui / data. x = unknown source.
import './help.mjs';
import { hash } from './style-random.mjs';

export const editions=[
  ['pwf2','horizon','the skyline behind a second view','full edge window float match crop split pair trace pull horizon'],
  ['wm','figures','one figure moving between foreground and title','title float turn isolate split edge shadow lift outline mark poster'],
  ['m','flight','one moving object and its cast shadow','shadow turn full bank float window pull lift turntable match dock'],
  ['wm','bench','one part at the same drawing scale','outline mark measure scan isolate rotate explode inspect align fill trace result'],
  ['twdu','field','one piece of type in a field of real symbols','matrix isolate repeat mark invert title split align outline proof print'],
  ['tuw','tileset','a tile taken from the brand mark','mark lift repeat matrix align branch change split isolate dock recap'],
  ['pwf4','archive','one item amongst dated work','grid isolate lift compare stack fan crop strip match wall window contact return'],
  ['mwufp','aperture','a cut through layered views','window edge float full shadow scan reveal crop pull frame align return'],
  ['pwf4','album','one photograph from first glance to print','contact stack crop trace edge split fan compare isolate grid lift frame'],
  ['pwf3','negatives','the same shot from reel to print','strip window pull pair scan crop contact isolate hinge full return'],
  ['pwf4','wall','one print in a hanging system','wall lift crop reveal hinge strip split pair measure trace stack poster frame mark return'],
  ['pwf3','screening','one frame of a moving shot','full crop strip window compare edge pair isolate stack frame poster'],
  ['pwf3','table','the object in a group portrait','fan isolate full edge crop split compare grid lift stack frame poster return'],
  ['pwf3','diptych','one horizon across two frames','pair match split crop pull edge hinge strip isolate frame return'],
  ['pwf2','postcard','the reverse of a picture','poster hinge full window split match crop edge pull pair frame return'],
  ['pwf2','distance','a point in the landscape','full window crop trace edge pair split match pull horizon'],
  ['pwfm','lens','a detail that identifies the work','window full trace crop isolate measure scan edge lift frame return'],
  ['pwfm','facade','openings in one surface','poster reveal window crop trace split measure edge pull full frame'],
  ['pwfm','scale','the subject at three distances','crop pull frame measure trace window scan isolate edge match full'],
  ['pwfm','specimen','one telling feature','isolate lift crop scan measure trace split reveal window frame return'],
  ['pfwt','cutout','a hole cut in type','title window crop edge outline fill offset mark poster frame return'],
  ['pfwt','press','the printed edge of a sheet','poster edge split offset align fill title lift mark pull print'],
  ['mu','assembly','the working parts of one object','isolate turn explode trace crop reveal measure align window dock full return'],
  ['mu','inside','one fixed point inside the subject','crop pull turn split trace explode isolate match measure dock lift frame'],
  ['muw','section','the plane cutting through the subject','frame lift scan reveal split explode isolate measure align turn return'],
  ['m','axis','one moving joint','full turn trace measure lift explode split crop dock frame return'],
  ['mudw','drawing','the same feature from drawing to inspection','outline fill trace measure window scan isolate mark crop split align frame return'],
  ['mudw','proof','a mark attached to the work','full scan mark crop trace measure isolate compare dock frame return'],
  ['mudw','instrument','the reading in the live instrument','measure pull trace isolate window scan match compare full mark dock'],
  ['mudw','surface','layers of the same view','frame lift trace split reveal isolate measure align compare dock return'],
  ['ud','transaction','one record from input to delivery','result rewind enter trace branch inspect change diff resolve recap dock'],
  ['ud','exception','one outlier in a real set','matrix isolate inspect trace rewind enter branch change diff resolve recap dock return'],
  ['ud','revision','one edit and its effects','pair diff isolate enter change inspect compare rewind branch resolve recap'],
  ['ud','console','a control and its output','result isolate enter change trace branch split inspect matrix recap dock'],
  ['ud','history','two states of a single run','trace rewind inspect enter branch diff change resolve compare full recap'],
  ['ud','pipeline','one sample carried between tools','enter trace lift branch inspect split diff change resolve matrix recap dock return'],
  ['tw','typeset','one letter in the name','title isolate outline mark fill offset repeat align poster window return'],
  ['tuwd','repeat','one unit from the logo to the whole field','mark repeat matrix isolate offset split align fill outline window title poster return'],
  ['tw','alphabet','the building blocks of the lettering','outline fill title split isolate measure align repeat mark window poster'],
  ['tuwd','tiles','one shape with a known meaning','matrix mark split lift offset repeat align fill isolate title invert'],
  ['tw','imprint','the distinctive edge of the mark','poster isolate outline repeat offset measure split align fill mark'],
  ['tw','stencil','one interior shape from the title','title outline window repeat mark lift split offset align fill poster'],
  ['txwd','register','a baseline across the site','mark trace isolate offset measure align matrix split fill poster return'],
  ['txuwdm','signal','one unit becoming a pattern','isolate repeat matrix mark split offset align lift outline title invert'],
  ['xwm','markings','one marked detail from draft to approval','outline measure full scan mark crop match reveal trace align compare frame'],
  ['xwm','layers','the silhouette of a hero object','full edge split lift window measure outline align fill isolate return'],
  ['xtpwdmuf','proofsheet','one recognizable silhouette','full isolate outline measure split mark window lift frame poster return'],
  ['xtpwdmuf','window','a frame from the first view to the final choice','frame window trace isolate split edge reveal mark pull full return'],
  ['xtpwdmuf','focus','the edge of the subject','edge pull full window isolate scan mark measure outline frame return'],
  ['xtpwdmuf','signature','one stroke borrowed from the brand','outline mark lift frame full split edge trace window poster']
];

// Prefer a change in evidence to an entrance effect. The short form
// survives in plain text and needs no framework or motion library.
export const changes={
  float:'Track the foreground against a slower background. Keep both in focus.',
  horizon:'Match the opening horizon to the destination.',
  shadow:'Use the cast shadow to establish the distance to the ground.',
  bank:'Follow the natural bank around a bend.',
  turntable:'Set the object down. Change the viewing angle.',
  rotate:'Turn the view to the axis of the drawing.',
  invert:'Exchange figure and ground. Hold the silhouette.',
  proof:'Test the design in use at its smallest size.',
  print:'End on the final impression with the chosen settings.',
  contact:'Arrange the views as a contact sheet. Keep the chosen shot visible.',
  stack:'Gather the views behind the selection in depth.',
  crop:'Go close enough to reveal how it was made.',
  edge:'Continue one edge into the next surface.',
  split:'Part the surface along a real joint. Expose the layer below.',
  fan:'Spread overlapping views around a common corner.',
  compare:'Lock the scale. Change just the chosen variable.',
  isolate:'Pull the chosen part clear while its neighbors make room.',
  grid:'Settle into a bento. Give each view a different job.',
  lift:'Carry the selection in front of the next title.',
  frame:'Fit the subject into the setting where it’s used.',
  strip:'Run a strip through a fixed gate. Land on the relevant frame.',
  window:'Look through a cut in one surface into the next.',
  pull:'Back out until the surroundings explain the scale.',
  pair:'Bring two related views together at a shared edge.',
  scan:'Sweep across the subject to expose what changed.',
  hinge:'Turn at the binding to show the other side.',
  full:'Extend the subject to both edges. Keep its focal point fixed.',
  return:'Rebuild the opening with the visitor’s choice in place.',
  wall:'Hang the work across planes at different depths.',
  reveal:'Withdraw the front layer along its contour.',
  poster:'Frame the work and its name as one full-width composition.',
  match:'Cut to a different view at exactly the same landmark.',
  trace:'Follow one working path to its destination.',
  measure:'Match the detail to a familiar reference at real scale.',
  title:'Set the name between foreground and background.',
  outline:'Reduce the shape to its defining contour.',
  fill:'Let the subject fill that shape from within.',
  offset:'Separate two registered layers to show the difference.',
  mark:'Anchor a mark to the exact feature it explains.',
  turn:'Pivot around the working axis to show a hidden face.',
  explode:'Move the functional layers apart in assembly order.',
  align:'Bring separate pieces onto one shared baseline.',
  dock:'Shrink the chosen result into the next working control.',
  result:'Show a finished result at reading size.',
  rewind:'Rebuild the input that produced this output.',
  enter:'Bring one realistic input into the live workspace.',
  branch:'Follow a choice down one of two visible paths.',
  inspect:'Expand the exact item in place. Keep its origin visible.',
  change:'Edit one value. Let all dependent views respond.',
  diff:'Align both versions and expose only the affected area.',
  resolve:'Fix the cause and replay the same case.',
  recap:'Bring the changed values together in the final summary.',
  matrix:'Rearrange the same units to expose a relationship.',
  repeat:'Build a field from the unit. Make the pattern legible at a distance.'
};

// Filter by media, including single-source and missing-asset briefs.
// Keep the result independent of history. The opening selector compares
// effective seeds instead, so one draw can be replayed in another folder.
export function editionFor(kind,{media,views,pool,image,single,scene,pace}){
  if(kind==='dashboard'||scene==='off'||pace==='calm'||pace==='still')return;
  const code=media?.[0]??(kind==='software'?'u':'x');
  const size=views??(single?1:image?.length??pool??1);
  const ids=[];
  editions.forEach(([set],i)=>{
    if(set.includes(code)&&Number(set.match(/\d/)?.[0]??1)<=size)ids.push(i+1);
  });
  return seed=>ids[hash('site/'+seed)%ids.length];
}

const quiet=/\b(?:quiet|subdued|no effects|restrained|low motion|zurückhaltend\w*|dezent\w*|ruhig\w*)\b/i;

export function expressive({pace,summary=''}){
  return pace==='showcase'||(!pace&&!quiet.test(summary)&&/\b(?:awwwards?|immersive|cinematic|experimental motion|bold motion|scroll story|motion.rich|aufwendig\w* animation\w*|krasse? animation\w*)\b/i.test(summary));
}

export function series(book,options){
  const {pace,summary=''}=options;
  if(book.custom||book.still||!summary&&!pace)return;
  if(!pace&&quiet.test(summary))return;
  const id=editionFor(book.kind,options)?.(book.seed);
  if(!id)return;
  const [ ,name,thread,line]=editions[id-1];
  const show=expressive(options);
  const order=line.split(' ');
  const keys=show?order:[order[0],order[3],order.at(-4),order.at(-1)];
  return {name,thread,show,keys,cues:keys.map(k=>changes[k])};
}
