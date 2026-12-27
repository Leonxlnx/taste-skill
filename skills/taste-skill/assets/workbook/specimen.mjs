// Pick one way of turning an invented example's own data into its visual.
// Real products, supplied content and the user's chosen subject come first.
// This is a private direction for the example inside the product, never a
// new feature or a change to the design of the surrounding website.
import {hash} from './record.mjs'

const families={
  admission:[
    /\b(sold out|fully booked|showtimes?|ticket sales?|entry tickets?|ticket booking|concert tickets?|box office|last ticket|ausverkauft\w*|ausgebucht\w*|eintrittskart\w*|ticketverkauf\w*)\b/,
    /\b(events?|shows?|seats?|tickets?|bookings?|book|concert\w*|screening\w*|dates?|einlass|konzert\w*|veranstaltung\w*|termin\w*|buch\w*|karten)\b/,
    [
      'Compose the event from a stack of admission slips. The edges show exactly how many are left. An empty stack exposes the date.',
      'Give each available place in the studio its own object from the class. A full class has no spare tools on the bench.',
      'Use a cast of performers in profile to make a programme. Bring the act for the chosen night forward. Keep its booking status attached.',
      'Make a sculptural calendar out of the actual dates. Cut through the day that cannot be booked. Keep its number legible.',
      'Show the venue from the stage. An occupied seat has a silhouette. Let the actual remaining seats describe the room.',
      'Build a small cinema listing from the frames of a short film. Advance one frame per date and show the remaining capacity on its ticket.',
      'Arrange a concertbill around one instrument. Let its strings lead to the performance dates. Mark the unavailable date where its string ends.',
      'Use a print workshop. Give each reservable spot one impression in a limited run. The numbering must agree with the available places.',
      'Frame an evening of theatre around the stage opening. Changing the night changes the set and the availability together.',
      'Compose the invitation out of the actual letters of a reading series. Change the passage with the chosen night. Keep the date and availability together.',
      'Treat the dates like programmes laid on a desk. Open the selected one to its actual timetable and ticket status.',
      'Show a supper club from above. Its remaining places are the empty chairs around a shared table. A sold-out night fills every place.'
    ]
  ],
  delivery:[
    /\b(webhooks?|attempts?|delivery log|replay|retry|retries|wiederhol\w*|zustellung\w*|versuche?)\b/,
    /\b(charge\w*|payments?|dedup\w*|twice|idempoten\w*|duplicates?|doppelt\w*|abbuchung\w*|zahlung\w*)\b/,
    [
      'Show the receiver’s actual ledger. Give the retry a new line in the sender’s history while the posted amount holds still.',
      'Pair the two delivery envelopes by event ID. Bring their contents into register to reveal why a second copy creates no extra charge.',
      'Start on the buyer’s receipt. Open the item on it to see which delivery paid for it and which attempt only checked its status.',
      'Let the signed amount travel through the handlers. Give a missing reply a different appearance from a rejected payment.',
      'Stamp each attempt on its own copy of an order. The order number and amount stay fixed. Only confirmed charges enter the total.',
      'Use the customer’s statement as the main surface. Under a single settled charge open a time ruler of all its attempts.'
    ]
  ],
  reading:[
    /\b(documents?|articles?|reports?|sources?|editions?|programmes?|quellen?|dokument\w*|ausgabe\w*|drucken?)\b/,
    /\b(cites?|evidence|conflict\w*|disagree\w*|contradict\w*|supports?|claim\w*|answers?|beleg\w*|antwort\w*|aussage\w*|widerspr\w*)\b/,
    [
      'Put a disputed detail in the exact place someone would look for it. Let one mark in the document carry through to its claimed meaning.',
      'Read a narrow crop first. Restore the whole page to show whether the words just outside the crop change the answer.',
      'Arrange the documents in reading order. Make the answer out of marked passages and leave unsupported words visibly unclaimed.',
      'Set two pieces of evidence to the same scale. Register them on the noun the question asks about and keep the sources recognizable.',
      'Treat the answer as a margin note. Place each part beside its source and let the reader open the surrounding passage.',
      'Follow one named detail through the source material. Keep the original fragment visible at each point where the interpretation changes.'
    ]
  ],
  responsive:[
    /\b(breakpoints?|viewport\w*|screen widths?|responsive|narrow (?:screen|width)|mobile view|bildschirmbreite\w*|fensterbreite\w*)\b/,
    /\b(fix\w*|layout\w*|wrap\w*|overflows?|resize\w*|clipp\w*|reflow|cut off|umbrechen|abgeschnitten\w*|umbruch\w*)\b/,
    [
      'Use the longest real item on a receipt. Preserve the amount as its name wraps at the problem width.',
      'Use the two names on an event programme. Keep the name and performance time together as the measure changes.',
      'Show a long title against the fixed crop it must respect. Resize down to the first point where text hides a key detail.',
      'Use one itinerary. At the smallest width keep the destination, time and the next action legible together.',
      'Compare short and long translations of the same control at the exact width where one fails.',
      'Work on a row of publication covers. Use the longest actual title to find where the row must lose one column.'
    ]
  ]
}

const supplied=/\b(supplied|provided|fixed artwork|existing (?:copy|content|design|artwork|example|data)|real data|customer data|attached|original files?|vorgegeben\w*|mitgeliefert\w*|kundendaten|echtdaten)\b/
export function specimen(brief,seed){
  if(brief.kind!=='software'||brief.brand||brief.swatch)return
  const head=brief.parts?.[0]
  if(!head?.views||!['ui','work','data'].includes(head.source))return
  const words=head.goal.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[-_/‐‑–—\s]+/g,' ')
  if(supplied.test(words)||supplied.test((brief.offer||'').toLowerCase()))return
  const groups=Object.entries(families).filter(([, [a,b]])=>a.test(words)&&b.test(words))
  if(groups.length!==1)return
  const [[name,[,,ideas]]]=groups
  const index=hash('specimen/'+name+'/'+seed)%ideas.length
  return 'If inventing the subject of a demo, build its art from the interaction. '+ideas[index]+' Skip stock scenery. Preserve supplied details and behavior.'
}
