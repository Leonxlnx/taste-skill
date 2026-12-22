// A pair may share a screen. Split out a real visitor decision if the
// subject supports one. Short and custom briefs need no extra structure.
import './help.mjs';
export function question(s,steps,add){
  const has=re=>re.test(s);
  if(has(/ (?:one screen|short page|minimal(?:ist)? page|only \d+ sections|kurze seite|nur \d+ abschnitte) /))return;
  switch(steps[0].label){
    case 'Subject':
      if(has(/ (?:adopt\w*|foster\w*|pflegestelle\w*) /))
        add('Evidence','work','Meet','Open one current profile. Keep the actual contact or visit requirements with it.');
      else if(has(/ (?:research|studies|monitoring|forschung\w*|studien) /))
        add('Source','wide','Method','Follow one measurement from collection to publication. Show any gaps.');
      break;
    case 'Purpose':
      if(has(/ (?:weekly|deliver\w*|liefer\w*) /))
        add('Choice','work','Delivery','Check a service area or date with real delivery terms.');
      else if(has(/ (?:workshops?|classes|kurse?|lessons?|rent|rentals?) /))
        add('Choice','rows','Availability','Group real options by time, commitment and fee. State what is unknown.');
      break;
    case 'Event':
      if(has(/ (?:tickets?|admission|passes|eintritt|karten) /))
        add('Crossing','work','Admission','Match a chosen set to the pass that covers it. Give the door price only if known.');
      break;
    case 'House':
      if(has(/ (?:bread|bakery|bakeries|sourdough|brot\w*|bäckerei) /))
        add('Menu','spread','Loaf','Cut from the crust to an actual slice. Keep weight and price with the loaf.');
      else if(has(/ (?:coffee|café|espresso|kaffee\w*) /))
        add('Menu','pair','Cup','Compare available servings in one view. Give the real sizes.');
      break;
    case 'Service':
      if(has(/ (?:barber\w*|haircut\w*|salons?|friseur\w*) /))
        add('People','wide','Finish','See the same cut from behind. Keep the stylist with the work.');
      break;
    case 'Result':
      add('Trial','rows','Contract','Check the required inputs against the working sample. Show actual types and units.');
      break;
    case 'Watch':
      add('Notice','wide','Return','Pick out the next successful run. Show how to verify it. Invent no automatic resolution.');
      break;
    case 'Delay':
      add('Wait','work','Impact','Label the simulation. Change one duration. Show a new total only if you know which steps wait for others.');
      break;
    case 'Question':
      add('Query','wide','Source view','Open the actual record at this match. Check what precedes the excerpt.');
      break;
    case 'Decision':
      add('Evidence','work','Breakdown','Trace one total to the records behind it. Keep filters and units.');
      break;
    case 'Handoff':
      if(has(/ (?:assign\w*|inbox|reply|comments?|antworten) /))
        add('Destination','wide','Reply','Show the return path. Check which participants can see the reply.');
      break;
    case 'Edition':
      if(has(/ (?:photo\w*|books?|foto\w*|buch\w*) /))
        add('Project','wide','Selection','Open one photograph outside the book. Match its edges to the printed crop.');
      break;
    case 'Object':
      if(has(/ (?:gift\w*|presents?|geschenk\w*) /))
        add('Contents','wide','Packed','Show exactly what arrives. Identify wrapping only if supplied.');
      else if(has(/ (?:made to order|custom\w*|options?|varianten|anfertigung) /))
        add('Construction','pair','Sample','Check the visible effect of one option. Identify the version shown.');
      break;
    case 'Practice':
      if(has(/ (?:prototyp\w*|production|factory|fertigung) /))
        add('Decision','pair','Revision','Match a prototype to the finished work at the same scale.');
      else if(has(/ (?:collections?|fashion|mode|kollektion\w*) /))
        add('First project','wide','Material','Take a surface or seam to actual size. Show how it sits on the body.');
      break;
  }
}
