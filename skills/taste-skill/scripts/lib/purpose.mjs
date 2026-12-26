// Keep the opening, movement and ending about the visitor's activity.
// A place may be the subject of a photograph.
import './help.mjs';
import { route } from './story-routes.mjs';
import { situation } from './situation.mjs';
import { rollout } from './rollout.mjs';
import { editing } from './editing.mjs';

export function purpose(kind,s){
  if(!['site','place','software'].includes(kind))return;
  const has=re=>re.test(s);
  if(kind==='software'){
    if(has(/ (?:lessons?|teachers?|course platform|tutors?|unterricht|lehrer\w*|lektionen) /)&&
       has(/ (?:practice|practise|exercises?|teaches|students learn|üben|übungen) /)&&
       !has(/ (?:manage\w*|grading|invoices?|school admin|billing|api|search|verwaltung) /))return {
      id:'first-result',hits:['lesson'],lesson:true,
      idea:'Try part of a real lesson.',
      test:'Repeat it and find the next exercise.'
    };
    return rollout(s)||editing(s)||situation(kind,s);
  }
  if(kind==='site'){
    const study=situation(kind,s);
    if(study)return study;
  }
  if(has(/ (?:software|directory|listings|for hire|design studio|verzeichnis) /))return;
  if(has(/ (?:photo(?:graphic)? essays?|(?:photo|picture) stor(?:y|ies)|foto(?:essay|reportage|strecke)\w*|fotografische\w* (?:essays?|reportagen?|serien?)) /)&&
     !has(/ (?:book (?:a|the|your)|order now|buy|tickets?|shop|commissions?|eintritt|buchen|bestellen|kaufen) /))return {
    id:kind==='place'?'local':'reading', hits:['photo essay'],
    idea:'Let a second photograph answer the first.',
    test:'Read the pictures without captions. Check credits.',key:'essay',
    path:[
      'Follow one detail through the photographs.',
      ['1234567','3124567','4512367'],'12 45',
      'open|Title|Lead with one frame and the title.',
      'wide|Scene|Locate the subject.',
      'detail|Trace|Find a recurring detail.',
      'spread|Witness|Show who was there or what they left.',
      'wide|Action|Look for a change.',
      'edge|After|Stay in the same place.',
      'pair|Echo|Match shapes across frames.',
      'wide|Last frame|Return to the first question.',
      'finish|Credits|Group sources and dates. Link to the sequence.'
    ]
  };
  if(has(/ (?:radio (?:stations?|shows?)|community radio|radiosender|internetradio) /)&&
    has(/ (?:now|replay|on air|listen|schedule|streams?|archive|past shows?|programme?|hören|sendung\w*|programm) /))return {
    id:kind==='place'?'calendar':'audio', hits:['radio'],
    idea:'Start with one show at its time.',
    test:'Find a past show. Keep sound off until play.',key:'station',
    path:[
      'Keep the chosen show on a day change.',
      ['1234567','4123567','5123467'],'23 56',
      'open|Station|Name station and programme. Only claim live with a feed.',
      'rows|Schedule|Group by day. Show time zone.',
      'wide|Show|Give one programme the floor.',
      'detail|Host|Meet the person behind the microphone.',
      'work|Listen|Play or replay on request. Keep position. Offer a text alternative.',
      'spread|Studio|Go behind a recording if there is material.',
      'edge|Clip|Find the exact moment in the show.',
      'shelf|Archive|Browse by name or date.',
      has(/ (?:host (?:one|an? show)|pitch|apply|submit|contribute|join|mitmachen) /)?
        'finish|Propose|Explain who can pitch a show and how.':
        'finish|Return|Find when to listen again.'
    ]
  };
  if(has(/ (?:coworking|co working|workspace hire|office space|day desks?|(?:meeting|team|conference|rehearsal|training) rooms?|besprechungsr[aä]um\w*|arbeitsplätze) /)&&
    has(/ (?:reserv\w*|book\w*|hour\w*|day pass\w*|rates?|buchen|stunde\w*|mieten) /)&&
    !has(/ (?:hotels?|inns?|guest ?houses?|hostels?|overnight|bedrooms?|stay|sleep|gästehaus|übernacht\w*) /))return {
    id:kind==='place'?'threshold':'service', hits:['workspace'],
    idea:'Show what fits and how to reserve it.',
    test:'Check capacity and hourly cost.',visit:true
  };
  if(has(/ (?:launch part(?:y|ies)|open (?:days?|studios?|house)|eröffnungs(?:feier|fest|party)|tag der offenen tür) /)&&
    has(/ (?:schedule|tickets?|attend|programme?|entry|admission|eintritt|programm|zeitplan) /))return {
    id:kind==='place'?'calendar':'live-date',hits:['event'],
    idea:'Show why to come, when and where.',
    test:'Find time and entry terms together.'
  };
}

export function outline(kind,s,seed,drawn,arrange){
  const job=purpose(kind,s);
  if(!job)return;
  if(job.path)return arrange(job.key,job.path,seed,drawn);
  const steps=job.visit?route('place','threshold'):route('site',job.lesson?'learning':'live-date');
  function add(before,part,label,proof){
    const i=steps.findIndex(row=>row.label===before);
    steps.splice(i,0,{part,label,proof});
  }
  if(job.visit){
    add('Timing','work','Space','Match group and time to capacity and rates.');
    steps.at(-1).proof='Confirm space, time and booking link.';
  }else if(job.lesson){
    add('Path','work','Routine','Find where to resume on a practice day.');
  }else{
    add('Selection','wide','Entry','Show fees or donation terms. Use real rates.');
    steps.find(row=>row.label==='Highlight').proof='Give a reason to come at one time.';
  }
  // Steps in a lesson stay in order. A visitor can enter through
  // a finished exercise, a correction or the course outline.
  const [key,orders,pairs]=job.visit?['space',['1234567','3124567','5123647'],'12']:
    job.lesson?['practice',['1234567','7123456','4123567'],'12 45']:
    ['occasion',['1234567','2314567','3124657'],'31 45'];
  return arrange(key,[job.idea,orders,pairs,...steps.map(p=>[p.part,p.label,p.proof].join('|'))],seed,drawn);
}
