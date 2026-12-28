// A pair may share a screen. Split out a real visitor decision if the
// subject supports one. Short and custom briefs need no extra structure.
import './help.mjs';
export function question(s,steps,add){
  const has=re=>re.test(s);
  if(has(/ (?:one screen|short page|minimal(?:ist)? page|only \d+ sections|kurze seite|nur \d+ abschnitte) /))return;
  switch(steps[0].label){
    case 'Subject':
      if(has(/ (?:adopt\w*|foster\w*|pflegestelle\w*) /))
        add('Evidence','work','Meet','Pair profiles with visit requirements.');
      else if(has(/ (?:research|studies|monitoring|forschung\w*|studien) /))
        add('Source','wide','Method','Trace one reading to its source.');
      break;
    case 'Purpose':
      if(has(/ (?:weekly|deliver\w*|liefer\w*) /))
        add('Choice','work','Delivery','Check delivery by place and date.');
      else if(has(/ (?:workshops?|classes|kurse?|lessons?|rent|rentals?) /))
        add('Choice','rows','Availability','Compare dates, hours and fees.');
      break;
    case 'Class':
      if(has(/ (?:instructor\w*|teacher\w*|lehr\w*|dozent\w*|workshops?) /))
        add('Lessons','shelf','Tutor','Show work by the teacher. Keep real credits.');
      break;
    case 'Event':
      if(has(/ (?:tickets?|admission|passes|eintritt|karten) /))
        add('Crossing','work','Admission','Match tickets to sets.');
      else if(has(/ (?:stages|bühnen) /))add('Timetable','shelf','Stages','Match a performance to each stage.');
      break;
    case 'House':
      if(has(/ (?:bread|bakery|bakeries|sourdough|brot\w*|bäckerei) /))
        add('Menu','spread','Loaf','Go from crust to slice. Show weight and price.');
      else if(has(/ (?:coffee|café|espresso|kaffee\w*) /))
        add('Menu','pair','Cup','Compare cup sizes at one scale.');
      else add('Menu','spread','Meal','Price a real meal for one.');
      break;
    case 'Stay':
      if(has(/ (?:book\w*|rates?|buchen|anfrag\w*|wegbeschreibung) /))
        add('Dates','wide','Way in','Locate the entrance from the street.');
      break;
    case 'Trip':
      add('Places','edge','Return','Locate the finish. Check return travel.');
      break;
    case 'Bill':
      add('Times','shelf','Cast','Link credited performers to times.');
      break;
    case 'Offer':
      add('Method','spread','Portion','Show verified portions or scale in hand.');
      break;
    case 'Service':
      if(has(/ (?:barber\w*|haircut\w*|salons?|friseur\w*) /))
        add('People','wide','Finish','Show the same cut from behind. Credit the stylist.');
      break;
    case 'Result':
      add('Trial','rows','Contract','Check sample types and units.');
      break;
    case 'Watch':
      add('Notice','wide','Return','Verify recovery with a successful run.');
      break;
    case 'Delay':
      add('Wait','work','Impact','Label a simulation. Change one duration. Update totals only with known dependencies.');
      break;
    case 'Question':
      add('Query','wide','Source view','Open the source at the sentence before this match.');
      break;
    case 'Decision':
      add('Evidence','work','Breakdown','Trace a total to filtered records.');
      break;
    case 'Handoff':
      if(has(/ (?:assign\w*|inbox|reply|comments?|antworten) /))
        add('Destination','wide','Reply','Show who can read the reply.');
      else if(has(/ (?:apis?|sdk|schnittstellen?) /))
        add('Trial','rows','Call','Match the call to the edited sample.');
      break;
    case 'Edition':
      if(has(/ (?:photo\w*|books?|foto\w*|buch\w*|bildband) /))
        add('Project','wide','Selection','Match an original to its printed crop.');
      break;
    case 'Object':
      if(has(/ (?:gift\w*|presents?|geschenk\w*) /))
        add('Contents','wide','Packed','Show exactly what arrives.');
      else if(has(/ (?:made to order|custom\w*|options?|varianten|anfertigung) /))
        add('Construction','pair','Sample','Show the effect of one option.');
      break;
    case 'Practice':
      if(has(/ (?:prototyp\w*|production|factory|fertigung) /))
        add('Decision','pair','Revision','Match prototype to product at one scale.');
      else if(has(/ (?:collections?|fashion|mode|kollektion\w*) /))
        add('First project','wide','Material','Show a seam up close and worn.');
      break;
  }
}
