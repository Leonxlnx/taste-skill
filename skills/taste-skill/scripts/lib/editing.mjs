// Authoring tools. Distinguish making something from reviewing analytics
// about it or shopping for an instrument. Return library text only.
import './help.mjs';
import { artwork } from './artwork.mjs';

export function editing(s){
  if(/ (?:api|analytics|monitor\w*|stock|deliveries|warehouse|manufactur\w*|hire|rent|inventory|reports?|dashboard|billing|unterricht|shop|lager|auswertung|bestell\w*) /.test(s))return;
  const sound=/ (?:drum (?:kits?|machines?|loops?|patterns?|sequencers?)|step sequencers?|beats?|beat ?makers?|rhythms?|samplers?|drumcomputer|schlagzeug|schlagzeugbeats?|rhythm(?:en|us)) /.test(s)&&
    / (?:tempo|bpm|swing|pads?|snare|hi hats?|takt\w*|pattern\w*|sequenc\w*|steps?|schritte?) /.test(s)&&
    / (?:program\w*|creat\w*|tap|toggl\w*|mak(?:e|ing)|sav\w*|loops?|looping|compos\w*|edit\w*|bauen|erstell\w*|speicher\w*|einspiel\w*|setz\w*) /.test(s);
  const proof=/ (?:proofing|photos?|photo\w*|pictures?|images?|fotograf\w*|foto\w*|bilder\w*|bildauswahl|kundengalerie) /.test(s)&&
    / (?:client\w*|proofing|kund(?:e|in)\w*) /.test(s)&&
    / (?:picks?|favou?rites?|selections?|shortlist\w*|select|auswahl\w*|bildauswahl|markier\w*|favoriten) /.test(s);
  const paid=/ (?:pricing|prices?|plans|fees?|free tier|subscriptions?|per month|preis\w*|tarif\w*|abo|abos) /.test(s);
  const compare=paid?'rows|Plans|Put a real limit by the action it affects. Show what changes on the next plan.':
    'detail|Return|Explain where to find the work again. Keep storage limits here.';
  if(!sound&&!proof)return artwork(s,compare);
  return sound?{
    id:'canvas',hits:['rhythm'],key:'rhythm',
    idea:'Play a pattern. Let a beginner change one note.',
    test:'Start on request. Check the first beat across repeats. Stop all sound on pause.',
    path:[
      'Follow an edit through a bar. Keep time and state across views.',
      ['123456','312456','451236','231456','345126'],'12 45',
      'open|Instrument|Let the first tap make a sound and light the matching part.',
      'shelf|Patterns|Distinguish examples by what people will hear. Keep their edits safe.',
      'detail|Timing|Isolate one change. Hold playback position while comparing.',
      'work|Parts|Let the listener pick out a single sound.',
      'spread|Pace|Connect a time control to the spacing or movement of the notes.',
      'wide|Bar|Carry the actual notes into a larger view of the result.',
      compare,
      'finish|Keep|Leave with the edited pattern. Let its cover or shape remember the notes.'
    ]
  }:{
    id:'handoff',hits:['proofing'],key:'selection',
    idea:'Open one real set. Let the client choose and the photographer see what arrived.',
    test:'Compare two frames, keep one, then check its filename on the other side.',
    path:[
      'Follow one choice from the client to the photographer.',
      ['123456','312456','451236','412356','231456'],'12 45',
      'open|Set|Let a client try one real set.',
      'work|Selection|Compare two frames at the same scale. Keep the chosen filename.',
      'detail|Inspection|Take a detail back to its exact place in the frame.',
      'shelf|Shortlist|Filter the set. Keep a way back after removing the last pick.',
      'spread|Client|Show exactly which frames will go back.',
      'wide|Photographer|Find the chosen files. Check notes or older versions where supported.',
      compare,
      'finish|Review|Continue the same selection in the full review.'
    ]
  };
}
