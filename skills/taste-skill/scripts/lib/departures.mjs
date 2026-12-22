// A ticket implies a choice of services, not an agency enquiry.
// A destination near a station or a model train is not a carrier.
import './help.mjs';
import { arrange } from './journey.mjs';

export function departures(s,seed,drawn){
  if(!/ (?:ferr(?:y|ies)|trains?|rail service|buses|bus|coaches|sleeper|nightjets?|(?:nacht|reise|schnell)?z[uü]ge?|fähren?|fernbus\w*|schiffsverbindung\w*) /.test(s)||
    !/ (?:tickets?|booking|reserv\w*|fares?|timetable|departures?|board(?:ing)?|routes?|fahrplan\w*|abfahrten?|fahrkarten?|buchen) /.test(s)||
    / (?:model\w*|train (?:a|your|the)|courses?|hotels?|museums?|gallery|festivals?|events?|cinemas?|tours?|terminal design|blog|reviews?|schools?|kurse?|museen|\w*kino\w*|spielplan|anreise mit|(?:by|near the) (?:train|bus) station) /.test(s))return;
  return arrange('transit',[
    'Follow one departure to its arrival. Keep the date through midnight.',
    ['1234567','5123467','6512347'],'12 34',
    'open|Service|Name both ends. Link to departures.',
    'wide|Boarding|Find the right entrance in an actual view. Keep the stop name.',
    'detail|On board|Show what a passenger can bring or use there.',
    'spread|Journey|Keep distance or time visible along one route. Use real stops.',
    'edge|Arrival|Match the last stop to the way out.',
    'rows|Stops|Line up departures and arrivals. Include the day and transfers.',
    'pair|Fare|Show what a ticket covers. Compare only published options.',
    'work|Trip|Change date, direction or group. Update the journey and total.',
    'finish|Ticket|Confirm stops and times with the fare and booking link.'
  ],seed,drawn);
}
