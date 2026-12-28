// Private research prompts for story draws in the full installation.
// No web requests or copied material. A page may change. The questions
// remain usable offline and do not prescribe its color, type or imagery.
import './help.mjs';
import { hash } from './style-random.mjs';
import { productionCase } from '../../assets/identity/subject.mjs';
import { assign } from '../../assets/identity/direction.mjs';
import { workshop } from './workshop.mjs';
import { studio, pair, firstProof } from '../../assets/identity/studio.mjs';

// Sector, visual relationship, page, spatial question, continuity question.
export const studies=[
  ['place','scene','https://ankrahebergement.ca/','How does an inset view keep the room in context?','Follow the plant shape from the opening into the photo crop.'],
  ['place','type','https://www.havenconstructions.com.au/','Compare the width of the name with the width of a single room.','Follow a building from a long view to its joints and back to the name.'],
  ['place','scene','https://www.250broadway.com/','Where do the large numerals sit relative to the windows?','Trace the address from the skyline through the floor plans to the visit.'],
  ['place','editorial','https://www.bluefrontshibaura.com/lp/bfs-lounge-ship/','How much space does a side view need next to a plan?','Trace the change from the open water to a place on board.'],
  ['place','scene','https://baantepabkk.com/','Where can type sit in a photograph of hands at work?','Follow an ingredient from the dish back to the garden.'],
  ['place','catalog','https://premium-barbershop.ca/','How does scale change from haircut to portrait to price?','Find the shortest path from a haircut to the person who could do it.'],
  ['place','editorial','https://gibraltarlighthouse.com/','What holds the foreground together against the sea?','Compare the landmark in the main view with its role near contact.'],
  ['place','scene','https://www.town.fukui-wakasa.lg.jp/section/iju-teiju/','Compare the depth of a photo strip with the scale of a local map.','Trace the coastline from the opening into the practical information.'],
  ['object','catalog','https://www.simplychocolate.dk/','Which details are big enough to identify a bar before reading?','Follow a wrapper from a single flavour into a box of several.'],
  ['object','scene','https://selvafragrances.com/','Find an image where the setting frames a much smaller object.','Which detail stays legible when the scenes narrow to a row of choices?'],
  ['object','instrument','https://electronicmaterialsoffice.com/','Compare the sizes of a key, a word and the whole keyboard.','Trace one component from the full product to the specifications.'],
  ['object','editorial','https://www.duten.com/en/','How much room does a material detail get next to the text?','Look for a repeated edge between product, finish and installation.'],
  ['object','instrument','https://tonal.com/','Where does a very narrow product sit on a wide page?','Follow the change from an isolated object to a person using it.'],
  ['object','instrument','https://vaonis.com/pages/product/atlas','Find the biggest useful close-up of the instrument.','Compare the first view of the hardware with the last point of choice.'],
  ['object','scene','https://madegood.space/','How does the house keep its weight with the walls open?','Trace one room from the cutaway to a real interior.'],
  ['object','type','https://pangrampangram.com/','When does the sample replace a product image?','Compare the same design as a word, two letters and work in use.'],
  ['culture','type','https://fineacts.co/','Compare one very large noun with the work directly beside it.','Trace the change from an individual work to collective impact.'],
  ['culture','catalog','https://www.csarts.pt/en','Find the repeating edge in the programme and project indexes.','Which details survive the switch from a programme to student work?'],
  ['culture','catalog','https://mathaf.org.qa/en/encyclopedia/','How does a dense index establish a clear first entry?','Look at how the index narrows down to a single definition.'],
  ['culture','editorial','https://pedagogiaparma.it/en/','Compare the scale of a personal note with the photos beside it.','What makes a sequence of different spreads read as one book?'],
  ['culture','type','https://about.nike.com/en','Where does a short line leave room for a person in motion?','Follow a single editorial feature into the story archive.'],
  ['culture','scene','https://offsite.attio.com/','What holds the pictures together across a wide expanse of white?','Find a jump from a small photo to its full setting.'],
  ['culture','type','https://www.landofride.com/','Where does a place name meet the horizon without hiding it?','Follow the change in scale from one location to the list of trips.'],
  ['culture','editorial','https://www.billionoysterproject.org/','How do you read a large count and a field photo together?','Trace the link from the scale of the project to a local action.'],
  ['studio','type','https://www.baseline.agency/','Find the alignment that survives a switch of background.','Trace a project through the index, case details and the closing mark.'],
  ['studio','catalog','https://labs.griflan.com/','What makes projects at different depths read as one collection?','Which parts of a distant item stay recognisable when it comes forward?'],
  ['studio','type','https://hept.tokyo/','What makes a single shape and a line of type balance?','Find the moment a solid shape breaks into parts. What stays fixed?'],
  ['studio','catalog','https://www.studyhall.design/','How does a tiny preview hold its place in a wide field?','Which alignment carries a visitor from project pictures to the index?'],
  ['studio','scene','https://www.studio-merge.com/','Where does a title touch a crop without losing a letter?','Find the cut from a close material view to the people at work.'],
  ['studio','type','https://griflan.com/','How does a repeated ink colour group unlike type sizes?','Compare the service names, work index and contact area.'],
  ['studio','editorial','https://arcord.studio/en/','Compare a compact device with the much larger lettering behind it.','What holds a project together as the frame recedes into process views?'],
  ['studio','catalog','https://lorenzi.world/','Which previews remain readable as the collection opens out?','Find a change from one small tile to a whole room.'],
  ['systems','instrument','https://booleansequence.niceunderground.xyz/','Find the smallest symbol that still affects the whole composition.','Trace a character from a line of type into an entire pattern.'],
  ['systems','evidence','https://timbrik.com/t/average-house-size-by-year/','Which marks anchor the address when the view changes scale?','Track one year from the model to the graph below.'],
  ['systems','evidence','https://neverjustabuilding.org/','Find the change in density between a map and a single value.','Follow one claim from the global view to a comparison and its source.'],
  ['systems','evidence','https://www.morethanequal.com/','Compare the space occupied by one helmet and three numbers.','How does a group statistic lead into the people it describes?'],
  ['systems','evidence','https://www.marble-imaging.de/','Where can you read the date without losing the subject?','Compare the scale of the instrument with the scale of its field of view.'],
  ['systems','instrument','https://beevrac.fr/','Find one shape that organises both cutouts and lettering.','Track the cord from the first photograph to the weighing process.'],
  ['systems','evidence','https://www.contentarchitecture.dev/','How much of a line can act as texture and still carry meaning?','Trace a keyboard character from the opening to the page boundaries.'],
  ['systems','instrument','https://north.cloud/','How do you read a stack of parts and the small labels beside it?','Track one layer from a silhouette into an exploded view.'],
  ['tools','instrument','https://www.firstchair.app/','What does a single screen need beside it to show where it belongs?','Follow a photo from a phone into the collection it belongs to.'],
  ['tools','instrument','https://womp.com/','How many different scales can one model occupy in a single view?','Compare a finished object with its appearance in the editor.'],
  ['tools','type','https://jitter.video/','Where is there space for changing copy without shifting the controls?','Find the cut from a plain workspace to a finished clip.'],
  ['tools','instrument','https://tldraw.dev/','How is the useful part of a drawing kept close to the code?','Follow one example from an empty surface to a usable result.'],
  ['tools','catalog','https://shapefest.com/','Which size difference makes two grids feel distinct?','Follow a single material from the full set to the preview of a part.'],
  ['tools','editorial','https://www.gitbook.com/','What makes an excerpt read as a real page in less space?','Compare the content as an author would see it with the published view.'],
  ['tools','editorial','https://polypane.app/','Where do the edges of the device previews line up?','How does the same page stay recognisable at several widths?'],
  ['tools','instrument','https://liveblocks.io/','Which small areas are isolated from the rest of the interface?','Follow one action from the working surface into the setup example.'],
  ['data','evidence','https://cal.com/','Which parts of a calendar can go quiet around an open slot?','Track the date before and after the visitor makes a choice.'],
  ['data','evidence','https://reapi.ai/','Where is the first exception easy to spot in a dense table?','Find an identifier that connects a single result and the whole list.'],
  ['data','evidence','https://www.inngest.com/','Which values stay close to the event that caused them?','Trace the path from an event to the run that handled it.'],
  ['data','evidence','https://www.sanity.io/','Where does one editable value sit relative to its preview?','Follow the relationship between the edit, its source and the reader.'],
  ['data','evidence','https://www.mux.com/','How small can a player get before the controls crowd the picture?','Follow one clip from a picture to playback and its measurements.'],
  ['data','evidence','https://www.tinybird.co/','Compare one prominent quantity with the full set of results.','Track one field from the query to the chart it supplies.'],
  ['data','evidence','https://clerk.com/','Which fields make the form recognisable at a glance?','Compare the small form with how it sits in the complete workspace.'],
  ['data','evidence','https://www.svix.com/','Which columns remain readable beside a detailed payload?','Follow one event from a delivery list into its content.'],
  ['studio','scene','https://www.infinity9.com/','Can the first picture set the scale of the whole page?','Give the final scene something new to show in the same world.'],
  ['object','evidence','https://gross-zerkleinerer.de/','What is the smallest detail that still identifies the whole machine?','Go from a close view to actual use, then show what fits around it.'],
  ['place','scene','https://www.akrich-savary-avocats.com/','Which side of the room can hold a changing line without a panel?','Keep the view in place as the question changes. Reuse its darkest tone at contact.'],
  ['tools','instrument','https://almosthuman.tech/','Can a real group of results introduce the product before any description?','Use the same examples to explain the process. Change the ground at that turn.'],
  ['object','scene','https://sailracing.com/de-de','How much space does the garment need beside its surroundings?','Keep the light from the outdoor scene on the construction detail.'],
  ['tools','evidence','https://www.centerseat.ai/','What can the customer verify in a single product view?','Set up the question before the working example. Let the result end the explanation.'],
  ['culture','scene','https://ente.com/rewind/','Which part of the illustration can extend past its own scene?','Use a shared contour to cross a change in colour without changing medium.'],
  ['culture','type','https://aim.obys.agency/','Which shapes in the name are already present in the work?','Keep that proportion when a title gives way to one complete work.'],
  ['studio','editorial','https://proartfilms.co/','What could pass behind the type while the person stays in front?','Move through the work and give the name an equally large role at the close.'],
  ['studio','type','https://jozue.fr/','How can the title and selected project use the same space?','Compare the identifying detail at the start with the one that signs the page.'],
  ['studio','catalog','https://www.chetwoods.com/','Which edges of the composition stay fixed across unlike projects?','Carry the meaning of each colour from overview to individual work.'],
  ['object','instrument','https://snapa.sites.uprock.pro/','How does the scale of a product change when one control takes the lead?','Follow the device into use. Carry the housing colour into the companion view.'],
  ['place','editorial','https://dcspaces.co.uk/','Can two photographs share a direction of light even at different sizes?','Try changing distance instead of changing the palette between rooms.'],
  ['place','catalog','https://www.terakawaoffice.com/en/','Which still deserves a whole wall, and which two make sense together?','Move from one complete project to smaller choices at the same scale.'],
  ['studio','scene','https://www.aaronbrimhall.com/','What reference point survives a wide crop and a much closer view?','Keep a single accent on controls as the photographs change in scale.'],
  ['culture','editorial','https://intraprenoer.de/en/','What gives the drawings and portraits a similar outline?','Let that outline return in a contact action the visitor can use.'],
  ['studio','scene','https://pre-stealth.com/','Where can the prompt sit without covering the important part of the scene?','Let one setting carry a change of time. Keep fine details clear of the form.'],
  ['tools','instrument','https://beamy.xyz/','What becomes easier to see when one layer moves away from the others?','Let the selected layer identify the result after the view comes back together.'],
  ['place','editorial','https://structureengineering.com.au/','Where can the surface itself explain what a technical service does?','Use the same structural detail at reading distance behind a short invitation.'],
  ['object','type','https://baarro.com/','Which useful diagram shares a shape with the name?','Give open space a purpose when the visitor asks for the next detail.'],
  ['tools','type','https://indx.co/','Which distinctive feature stays visible when the result gets smaller?','Connect a selection in one view to its precise effect in the next.'],
  ['studio','catalog','https://randolphscottbell.com/','How does the work show which service a visitor needs?','Open the relevant example before asking someone to choose a service.'],
  ['culture','evidence','https://altamedfoundation.org/','Can you see how far the current project has come?','Relate the specific need to the next event and the way to take part.'],
  ['place','scene','https://citadelgroup.org/','Which detail of the location is worth seeing up close?','Let one place establish scale, supply evidence and return for directions.'],
  ["culture","catalog","https://inkfishnyc.com/","Can a moving image and its title share a single selectable area?","Go from choosing a work to one scene, then offer a related work at the same scale."],
  ["tools","scene","https://terminal-industries.com/","What piece of equipment tells you who the product is for?","Follow the same job from the physical setting into a decision in the product."],
  ["studio","type","https://grids03.obys.agency/","Which part of the name is wide enough to set the margins for the images?","Keep one gap recognizable even when the subject and background switch places."],
  ["place","editorial","https://azimuteresidencial.com.br/","What can a visitor learn from the walk between two spaces?","Show how light changes from the outside to an interior and back into the garden."],
  ["object","evidence","https://relevovinco.com/","How little contrast can a real surface carry and still reveal what it is made of?","Start with a finished detail. Show the tool that made it and the result in use."],
  ["tools","instrument","https://www.kerny.io/","How much of a product can be left out while the result is still clear?","Carry one value from its context into the next question. Keep the controls nearby."],
  ["studio","scene","https://mindmarket.com/","Where does an area of color become a shape someone can recognize?","Let the original edge reveal the first real project. Pick up its color at the close."],
  ["culture","editorial","https://alexandracapitanescu.com/en","Which changes in light separate the artist from the audience?","Let work made by the audience lead back to the date and place of the next event."],
  ["object","catalog","https://www.idealworks.com/en","What needs to be in the frame to make a product's scale clear?","Change from a single tool to a whole room. Keep one point of comparison in view."],
  ["place","scene","https://www.bcgbuildingdesign.com.au/","How much of the room does one opening in the facade explain?","Use the same window to place the visitor outside, then inside."],
  ["studio","editorial","https://endcap.design/","Can one picture explain what is being offered before a list of services?","Return to the first location at a new distance for the contact area."],
  ["tools","instrument","https://superlist.craftedbygc.com/","Which objects can the visitor arrange with a single action?","Bring separate results together at the point where they can be used."],
  ["object","scene","https://nualt.fr/","How does one small part make the scale of the larger system legible?","Expand a working part and let its proportions guide the final set of links."],
  ["studio","type","https://velourproductions.com/","Which pieces of a project can sit directly against the weight of the name?","Move the images into a selection. Use the same width for the next action."],
  ["place","evidence","https://www.miljofyrtarn.no/","Can you keep the horizon stable while explaining changes in a place?","Keep distance and light consistent while moving between different jobs."],
  ["studio","catalog","https://www.paragonproductions.co/","How can the title frame the width of the films?","Let an object from production carry the final mark at the same scale."],
  ["culture","evidence","https://fundaacps.org/","Which choice is easiest to explain with one real example?","Connect a specific piece of work with a way for someone to take part."],
  ["place","editorial","https://www.streathersdaynessmith.co.uk/","Do staff and place belong in the same kind of light?","Let the surroundings lead to someone who can answer the next question."],
];

const topics={
  request:['tools','data'], tool:['tools'], review:['tools','studio'],
  table:['place'], work:['studio'], visit:['place'], object:['object'],
  print:['object'], show:['culture'], listen:['tools','culture']
};
const byKind={software:['tools','data'],portfolio:['studio'],place:['place'],product:['object']};
const fit={
  photo:['editorial','scene'], work:['catalog','editorial'], film:['scene','editorial'],
  model:['instrument','scene'], type:['type','editorial'],
  data:['evidence','catalog'], ui:['instrument','catalog','evidence']
};

export function research(pick,{pace,media}={}){
  // A product task may replace the usual numbered detail entirely.
  const [subject,n=1+hash(pick.seed+'/study')%6]=(pick.detail?.id||'').split('-');
  const omit=new Set([...(topics[subject]||[]),...(byKind[pick.kind]||[])]);
  const choose=(set,salt)=>set[hash(pick.seed+'/study/'+salt)%set.length];
  const desk=pick.kind==='dashboard';
  let first,second;
  if(desk){
    // Use real working surfaces and data hierarchies. Keep campaign
    // transitions and dramatic art direction off operational screens.
    first=choose(studies.filter(([group])=>group==='data'),'records');
    second=choose(studies.filter(([group,role])=>group==='tools'&&['instrument','editorial','catalog'].includes(role)),'use');
  }else{
    // Six recent action IDs already survive replay and history. Give each
    // a disjoint shelf. This keeps the same reference pair on exact replays
    // without saving search terms, project names or domains to disk.
    const options=studies.filter(([group])=>!omit.has(group));
    const shelf=options.filter((_,i)=>i%6===Number(n)-1);
    const nearest=shelf.filter(([,role])=>fit[media]?.includes(role));
    first=choose(nearest.length>1&&hash(pick.seed+'/fit')%3?nearest:shelf,'space');
    const other=shelf.filter(([group,role])=>group!==first[0]&&role!==first[1]);
    const emphasis=pace==='showcase'?['scene','instrument','type']:
      pace==='calm'||pace==='still'?['catalog','editorial','evidence']:[];
    const focused=other.filter(([,role])=>emphasis.includes(role));
    second=choose(focused.length>1?focused:other,'connection');
  }
  return 'Layout  '+first[2]+'  '+first[3]+'\nSequence  '+second[2]+'  '+second[4];
}

// An open graphic brief may already have fallback inks. Match the first
// scaffold to one of the three proofs before creating either set of files.
export function light(pick,options) {
  const d=pick.detail;
  if (!d?.color||d.proof) return;
  const trial=assign({...pick,detail:{...d,color:undefined}},options);
  if (!trial?.studio) return;
  const proof=firstProof(trial.studio);
  const {base}=pair(studio(trial.studio)[proof]);
  const {paper,ink,action:mark}=base;
  pick.detail={...d,proof,color:{paper,ink,mark,next:mark,other:paper}};
}

export function annotate(pick,options,sample=false){
  pick.research=research(pick,options);
  const study=assign(pick,options);
  const focus=productionCase(pick,options,sample);
  if(focus?.sample)pick.sample=focus.sample;
  if(focus&&study&&pick.kind!=='software')study.production=focus.shot;
  if(study){
    const plan=study.production?
      'Adapt the shot to the available work. '+study.production+
      (pick.kind==='software'&&options.media==='ui'?
        ' Outside the UI, enlarge a working detail or leave clear space. Keep scenery inside its source.':
        ' Keep the decisive frame legible at rest.')+' The brief wins.':
      study.move;
    pick.direction=plan+(study.studio?
      '\nNo brand colors or pictures? Run identity.mjs words.json --studio '+study.studio+
      ' with just copy. Use its start.css in place of starter type. Its type and colors match '+firstProof(study.studio)+'.':'');
  }
  const tool=workshop(pick,options);
  if(tool)pick.tool=tool;
}

export { bindings } from '../../assets/continuity/chapter.mjs';

export { pages } from '../../assets/sequence/pages.mjs';
