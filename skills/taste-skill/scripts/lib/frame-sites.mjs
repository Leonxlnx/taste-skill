// Compositions for real material. The rows use T for title, C for context,
// N for menu, W for the main work, S for its counterpart and A for action.
// fit lets one wide-screen word expand its column up to that many em.
import './help.mjs';

const single = 'minmax(0, 1fr)';
const equal = 'repeat(2, minmax(0, 1fr))';
const fittedEdge = '--space: clamp(.75rem, 50vw - 9.4rem, max(1.25rem, 3.8vw)); column-gap: .55rem;';
const flank = 'minmax(min-content,4fr) 6fr';
// Let a name take the space it needs up to a short measure. Leave room
// for the portrait or sample even if the longest word is wider.
const sideMenu = 'overflow-wrap: break-word; max-inline-size: 32vw;';
const sideTitle = 'overflow-wrap: break-word; max-inline-size: 56vw;';
const shortName = 'overflow-wrap: break-word; inline-size: max-content; max-inline-size: min(6.75em,56vw);';
const face = (weight,spacing,leading=.98) => 'font-weight: '+weight+'; letter-spacing: '+spacing+'em; line-height: '+leading+';';
const quiet = face(415,-.013,1.05), strong = face(635,-.024,.99);
const down = 'align-self: end;', up = 'align-self: start;', right = 'justify-self: end; text-align: end;';
const middle = 'justify-self: center; text-align: center;';
const vertical = 'flex-direction: column; align-items: start; justify-self: start;';
const spread = 'justify-content: space-between;';
const bleed = 'align-self: stretch; position: relative; min-block-size: 15rem;';
const cover = 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover;';
const hung = (size,edge='center') => 'inline-size: auto; block-size: auto; max-block-size: '+size+
  '; margin-inline: '+({center:'auto',left:'0 auto',right:'auto 0'}[edge])+';';
const fill = 'inline-size: 100%;';
const film = 'inline-size: 100%; block-size: auto;';
const rail = 'display: flex; flex-wrap: wrap; align-items: baseline; gap: 1rem 2rem;';

export const siteFrames = {
  salon: {
    portrait:true,
    cue:'Align the title to the smaller work. Hang the large one low.',
    level:[5.6,8.5],
    wide:['5fr 1fr 4fr 2fr','N.SS/W.SS/W.TT/W.CC','auto 1fr auto auto'],
    narrow:[flank,'NN/TS/CS/WW','auto 1fr auto auto'],
    order:'NTCSW',
    roles:{ S:'Small complete work', W:'Whole work with detail link' },
    rules:{
      N:vertical+up, T:quiet+down, C:up,
      W:down, S:up+' padding-inline-end: 8%;',
      'W img':hung('min(69svh, 54vw)','left'),
      'S img':hung('min(43svh, 31vw)','right')
    },
    small:{
      N:'flex-direction: row; justify-self: stretch;'+spread,
      T:shortName+face(500,-.016,1.03)+down,
      C:sideTitle+up,
      S:'padding-inline-end: 0; align-self: center;',
      'S img':hung('34svh','right'),
      'W img':hung('62svh','left')
    }
  },
  proofs: {
    cue:'Lift the chosen work by its top edge. Keep every base aligned.',
    fit:6, level:[7.6,10.4],
    wide:['5fr 2fr 3fr','WWW/TCN','1fr auto'],
    narrow:['1fr','W/T/C/N','auto auto auto auto'],
    order:'TCWN',
    roles:{ W:'Links in order. Set aria-current=true on the selection.' },
    rules:{
      page:'column-gap: var(--space);',
      W:'display: flex; align-items: end; justify-content: center; gap: 1vw;',
      'W > *':'flex: 1; min-inline-size: 0;',
      'W > [aria-current="true"]':'flex: 3;',
      'W img':film+' max-block-size: 56svh; object-fit: contain; object-position: center bottom;',
      T:strong+down+right, C:down,
      N:vertical+down+right+' align-items: end;'
    },
    small:{
      W:'display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 1fr); align-items: center; gap: .45rem .8rem;',
      'W > *':'grid-column: 2; display: grid; align-items: center; min-block-size: 2.75rem;',
      'W > [aria-current="true"]':'grid-row: 1 / span 7; grid-column: 1;',
      'W img':'max-block-size: 12svh; object-position: center;',
      'W > [aria-current="true"] img':'max-block-size: 55svh;',
      T:'justify-self: start; text-align: start;',N:'flex-direction: row; align-items: center; justify-self: stretch;'+spread
    }
  },
  showcase: {
    cue:'Keep the whole object visible, including its shadow.',
    fit:6, level:[5.7,12.2],
    wide:['1fr 1.7fr .8fr','NNN/TW./CWA','auto 1fr auto'],
    narrow:['minmax(min-content,1fr) .75fr 1fr','NNN/WWW/TTT/CCC/AAA','auto 1fr auto auto auto'],
    roles:{W:'Whole result. Move its surroundings on scroll.'},
    rules:{
      N:spread+up,C:up, T:quiet+down, A:down+right, W:'align-self: center;',
      'W img':hung('78svh')
    },
    small:{
      A:right+down, 'W img':hung('57svh')
    }
  },
  cameo: {
    cue:'Align the name and action to opposite ends of the miniature.',
    level:[5.6,10.6], order:'NTCWA',
    wide:['1fr fit-content(43vw) 1fr','NNN/.T./.C./.W./.A.','auto 1fr auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto 1fr auto auto 1fr'],
    rules:{
      page:'row-gap: 1rem;',T:quiet+down,W:middle+fill,'W img':hung('min(54svh,48vw)'),
      N:spread+up, A:up+right,C:'max-inline-size: 32ch;'
    },
    small:{C:middle,'W img':hung('50svh')}
  },
  portrait:{
    cue:'Set the name at eye level. Bleed one edge.',
    fit:6, level:[7.4,14],
    wide:['7fr 5fr','WN/WT/WC/WA','1fr auto auto 1fr'],
    narrow:['minmax(0,1fr) fit-content(32vw)','WN/TT/CC/AA','1fr auto auto auto'],
    roles:{W:'Keep the eyes in view. For an uncropped image add data-whole to img.'},
    rules:{
      page:'column-gap: var(--space); padding: 0 var(--space) 0 0;',
      W:bleed+' display: grid; align-items: center;',
      'W img:not([data-whole])':cover, 'W img[data-whole]':hung('100svh'),
      T:strong,N:up+' padding-top: var(--space);',A:up+' padding-bottom: var(--space);'
    },
    small:{
      page:'padding: var(--space);',N:vertical+sideMenu+' justify-self: end; padding-top: 0;',
      W:'margin: calc(-1 * var(--space)) 0 0 calc(-1 * var(--space)); min-block-size: min(54svh,102vw);',
      'W img[data-whole]':hung('64svh','left'), T:right,C:right,A:right+' padding-bottom: 0;'
    }
  },
  diptych:{
    cue:'Align the words with the image seam.',
    level:[5.2,9.7],
    wide:['5fr 7fr','NN/WS/TC','auto 1fr auto'],
    narrow:['5fr 6fr','NN/WS/TT/CC','auto 1fr auto auto'],
    order:'NTCWS',roles:{W:'First moment',S:'Next moment, same viewpoint'},
    rules:{
      page:'column-gap: 0;',N:'justify-content: center;',
      W:'align-self: center;',S:'align-self: center;','W img':hung('61svh','right'),'S img':hung('61svh','left'),
      T:quiet+up+right+' padding-inline-end: 1rem;',C:up+' padding-inline-start: 1rem;'
    },
    small:{page:'padding-inline: 0;',N:'padding-inline: 1.25rem;',T:'justify-self: start; text-align: start; padding: 0 1.25rem;',C:'padding-inline: 1.25rem;'}
  },
  cinema:{
    cue:'Keep playback on the film and its title outside.',
    level:[6.4,11.5],
    wide:['5fr 2fr 3fr','NNN/WWW/TCA','auto 1fr auto'],
    narrow:[single,'W/T/C/A/N','auto auto auto auto auto'],
    roles:{W:'Wide still or native player'},
    rules:{
      page:'padding-block: 1.5rem;', W:middle+' width: 100%;',
      'W :is(img, video)':film+' max-block-size: 62svh; object-fit: contain;',
      T:down+strong+right,A:right+down,N:spread,C:down
    },
    small:{
      page:'padding-block-start: 0;', T:'justify-self: start; text-align: start;',
      W:'margin-inline: calc(-1 * var(--space)); width: auto; justify-self: stretch;',
      'W :is(img, video)':'max-block-size: 55svh;', A:'justify-self: start;',N:spread
    }
  },
  panorama:{
    cue:'Keep the view shallow. Put the action at its far end.',
    level:[6.8,10.7],
    wide:['3fr 1.5fr 2.5fr','TTN/CCN/WWW/..A','auto auto 1fr auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    rules:{
      page:'padding-inline: 0;',T:quiet+' padding-left: var(--space);',
      N:up+'justify-content: end; padding-right: var(--space);',C:up+'padding-left: var(--space);',
      A:right+' padding-right: var(--space);',W:bleed,'W img':cover
    },
    small:{N:spread+'padding-left: var(--space);',T:'padding-right: var(--space);',C:'padding-right: var(--space);',A:'padding-left: var(--space);',W:'min-block-size: 44svh;'}
  },
  library:{
    cue:'One work first. List choices on scroll.',
    level:[6.05,10.8],
    wide:['5fr 7fr','NW/TW/CW/AW','1fr auto auto auto'],
    narrow:[single,'T/C/W/A/N','auto auto auto auto auto'],
    order:'NTCWA',roles:{A:'Link to collection',W:'Featured work'},
    rules:{
      T:strong,N:up,C:up,
      A:'font-size: clamp(1.2rem, 1.75vw, 2rem); max-inline-size: 100%; min-inline-size: 0; overflow-wrap: anywhere;',
      'W img':hung('79svh')
    },
    small:{'W img':hung('46svh'),N:spread}
  },
  dispatch:{
    cue:'Link stories. Let the lead span two columns.',
    level:[6.2,10.5],
    wide:['8fr 4fr','NN/WS/TS/CS','auto 1fr auto auto'],
    narrow:[equal,'NN/WW/TT/CS','auto auto auto auto'],
    order:'NWTCS',roles:{W:'Linked lead story',S:'Smaller stories with images and names'},
    rules:{
      page:'column-gap: var(--space); align-items: start;',
      T:strong,N:'justify-content: center;',
      'W img':hung('53svh','left'),
      S:'display: grid; gap: 1.35rem;','S img':hung('21svh','left')
    },
    small:{S:'gap: 1.25rem;', 'S img':hung('22svh','right')}
  },
  catalogue:{
    cue:'Order by the work itself. Identify the set in the margin.',
    fit:6, level:[3.65,8.4],
    wide:['3fr 9fr','TW/CW/NW','auto 1fr auto'],
    narrow:[single,'N/T/C/W','auto auto auto 1fr'],
    roles:{W:'Named links to each work. Use size to show order.'},
    rules:{
      page:'column-gap: var(--space);',T:quiet, C:up,N:vertical+down,
      W:'display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 2rem 1rem;',
      'W > :first-child':'grid-row: span 2; grid-column: span 2;',
      'W img':film+' max-block-size: 29svh; object-fit: contain; object-position: left bottom;',
      'W > :first-child img':'max-block-size: 64svh;'
    },
    small:{
      N:'flex-direction: row; justify-self: stretch;'+spread,
      W:'grid-template-columns: 3fr 2fr; align-items: start; gap: 1.25rem 1rem;',
      'W > :first-child':'grid-row: auto; grid-column: auto;',
      'W > :nth-child(even)':'margin-block-start: 31%;',
      'W img':'max-block-size: 38svh;'
    }
  },
  edition:{
    cue:'Align the archive with the foot of the current issue.',
    level:[9.3,12.7],order:'TCNWS',
    wide:['2.5fr 4fr 3fr','TTT/CWS/NWS/...','auto auto 1fr .4fr'],
    narrow:[single,'T/C/N/W/S','auto auto auto auto auto'],
    roles:{W:'Current issue and title',S:'Past issues in order'},
    rules:{T:strong,N:vertical+down,W:down,S:down+'display: flex; align-items: end; gap: 1vw;',
      'S > *':'min-inline-size: 0; flex: 1;','S > :first-child':'flex: 2.2;',
      'S img':film,'W img':hung('57svh','right')},
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,'W img':hung('52svh','left'),C:up,S:'gap: .8rem;'}
  },
  pinboard:{
    cue:'Hang one large piece. Approach it from the opposite corner.',
    fit:6, level:[8.6,14.4], order:'NTCWS',
    wide:['2.7fr 3.15fr 5fr','NSW/.SW/TTW/CC.','auto 1fr auto auto'],
    narrow:[single,'N/T/C/W/S','auto auto auto auto auto'],
    roles:{W:'Largest work',S:'Up to five linked miniatures'},
    rules:{T:quiet+down,N:vertical+up,W:up,'W img':hung('76svh','right'),
      S:'display: grid; grid-template-columns: 2fr 3fr; align-items: center; gap: 1.25rem;',
      'S > :nth-child(even)':'translate: 0 20%;','S img':hung('17svh')},
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,
      W:'margin-inline-end: calc(-1 * var(--space)); margin-block-start: 4vw;',
      S:'grid-template-columns: 1.75fr 1fr 1fr; gap: 5vw; contain: inline-size;',
      'S > :nth-child(even)':'translate: none;'}
  },
  calendar:{
    cue:'Align later times with the next opening.',
    level:[9.3,12.7],order:'NTCWS',
    wide:['3fr 2fr 2fr','..N/TTT/CC./WWW/SSS/...','auto 1fr 1fr auto auto .45fr'],
    narrow:[single,'N/T/C/W/S/.','auto 1fr 1fr auto auto .45fr'],
    roles:{W:'Next date, time, price if any and one action',S:'Other times in order'},
    rules:{
      T:strong+down,C:up,N:vertical+right+' align-items: end;',
      W:rail+' justify-content: space-between; padding-block: 1rem; font-size: clamp(1.7rem, 3.6vw, 4.5rem);',
      S:rail+' font-size: clamp(1.125rem,1.6vw,1.5rem); font-variant-numeric: tabular-nums; align-self: start;'
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,W:'display: grid; justify-content: stretch; gap: .6rem;',S:'display: grid; gap: 1rem;'}
  },
  mosaic:{
    cue:'Continue a contour across the break for the title.',
    level:[8.7,10.6],order:'NWTCS',
    wide:['3fr 5fr 3fr','WWN/TTT/CSS','1.15fr auto 1fr'],
    narrow:[single,'N/W/T/C/S','auto minmax(28svh, 1fr) auto auto minmax(23svh, .8fr)'],
    roles:{W:'Crop with full view link',S:'Related detail or second piece'},
    rules:{
      page:'gap: 0; padding: 0;',T:middle+strong+' padding: 1.25vw var(--space);',
      C:up+' padding: var(--space);',N:right+up+' padding: var(--space); flex-direction: column; align-items: end;',
      W:bleed,S:bleed,'W :is(img,video)':cover,'S :is(img,video)':cover
    },
    small:{T:'padding: var(--space);',C:middle+' padding-top: 0;',N:'justify-self: stretch; flex-direction: row; align-items: center;'+spread,W:'min-block-size: 0; margin-right: 14vw;',S:'min-block-size: 0; margin-left: 21vw;'}
  },
  broadside:{
    cue:'Align the menu to the edge of the silhouette.',
    breakpoint:900,fit:6, level:[10.7,13.2],
    wide:['7fr 3fr','TN/CA/WW','auto auto 1fr'],
    narrow:[equal,'NN/WW/TT/CC/AA','auto 1fr auto auto auto'],
    roles:{W:'One original silhouette. Keep its edge clear against the ink.'},
    rules:{
      page:'padding-inline: 0;',T:face(715,-.032,.94)+' padding-left: var(--space);',
      C:'padding-left: var(--space);',N:vertical+up,A:right+' padding-right: var(--space);',
      W:down,'W :is(svg,img)':film+' max-block-size: 47svh; object-fit: contain; object-position: center bottom;'
    },
    small:{
      T:'padding-right: var(--space);', N:'padding-inline: var(--space); flex-direction: row; justify-self: stretch;'+spread,
      C:up+'padding-right: var(--space);', A:'padding-left: var(--space);'
    }
  },
  foldout:{
    cue:'Center the name on the fold. For linked prints, link paper.css and defer paper.js.',
    level:[4.6,8.4],order:'NTCWA',
    wide:['minmax(min-content,.86fr) 2fr 2fr','.TT/.CC/.AA/NWW','auto auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    roles:{W:'Wrap 2–12 links in <taste-paper>. One img per link with alt, width and height. For one wide image use <taste-paper panels="auto"> with one link.',A:'Link to the inside'},
    rules:{
      N:vertical,T:middle+quiet,C:middle,
      W:'display: flex; justify-content: center; align-items: center; perspective: 110vw;',
      'W > *':'min-inline-size: 0; max-inline-size: 50%; transform-origin: right center; transform: rotateY(23deg);',
      'W > :last-child':'transform-origin: left center; transform: rotateY(-23deg);',
      'W > :only-child':'max-inline-size: 100%; transform: none;',
      'W :is(img,svg)':'max-block-size: 61svh; object-fit: contain;',A:middle
    },
    small:{page:fittedEdge,N:'flex-direction: row; justify-self: stretch;'+spread,W:'margin-inline: calc(-1 * var(--space)); perspective: 210vw;',
      'W :is(img,svg)':'max-block-size: 49svh;', C:middle, A:middle}
  },
  register:{
    cue:'Show the overlap. For plates try ink.mjs.',
    level:[8.6,13],order:'TCNWA',
    wide:['2fr 3fr 2fr','TTN/.CN/WWW/..A','auto auto 1fr auto'],
    narrow:['3fr 2fr','TT/CC/NN/WW/AA','auto auto auto 1fr auto'],
    roles:{W:'Two layers, or ink.html alone with ink.css.'},
    rules:{
      T:strong,N:down+' justify-content: end;',A:right,
      W:'display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; isolation: isolate;',
      'W > :first-child':'grid-area: 1 / 1 / 2 / 4; justify-self: end;',
      'W > :nth-child(2)':'grid-area: 1 / 3 / 2 / -1; mix-blend-mode: multiply;',
      'W > .ts-ink:only-child':'grid-column: 1 / -1; justify-self: center; inline-size: min(100%, 53svh * var(--ts-print-ratio,1));',
      'W :is(img,svg):not(.ts-ink *)':hung('53svh')
    },
    small:{N:'justify-content: start;',A:up,'W :is(img,svg):not(.ts-ink *)':hung('46svh')}
  },
  feature:{
    cue:'Match the inset to the page. Protect the subject.',
    level:[9.6,10.6],order:'NTCAW',
    wide:['37fr 45fr 18fr','NWW/CWW/A../TT.','auto minmax(25svh, 1fr) auto auto'],
    narrow:['3fr 2fr','NN/WW/TT/CC/AA','auto minmax(48svh, 1fr) auto auto auto'],
    roles:{W:'Full bleed. Leave room at lower left.',C:'Short lead or byline'},
    rules:{
      page:'padding: 0; gap: 0; background: var(--paper, Canvas);',
      W:bleed+' grid-row: 1 / -1;', 'W :is(img,video)':cover,
      N:up+' padding: var(--space);',C:down+' padding: var(--space); font-size: clamp(1.125rem, 1.65vw, 2rem);',
      A:'margin-inline: var(--space);',T:quiet+' position: relative; z-index: 1; padding: var(--space); background: var(--paper, Canvas); justify-self: start;'
    },
    small:{N:spread,W:'grid-row: 2 / 4;',T:'padding-top: 0;',C:up+' padding-top: 0; font-size: 1.125rem;',A:right+up+' margin-bottom: var(--space);'}
  },
  cutout:{
    cue:'Curve the parts around the type. Leave air at the closest point.',
    level:[6.5,12],order:'NTWCA',
    wide:['2fr 3fr 2fr','..N/WWW/.T./.CA','auto 1fr auto auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    roles:{W:'Two or three transparent parts or drawn contours as direct children'},
    rules:{
      N:vertical+right+' align-items: end;',T:quiet+middle,C:middle,W:'display: flex; align-items: end; justify-content: center; padding-top: 4svh; gap: 2vw;',
      'W > *':'min-inline-size: 0; max-inline-size: 30%;',
      'W > :first-child':'rotate: -12deg;','W > :nth-child(2)':'translate: 0 -12%;','W > :last-child':'rotate: 13deg;',
      'W :is(img,svg)':'max-block-size: 35svh; object-fit: contain;',A:right
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,C:middle,A:middle,
      W:'padding-block: 2rem;', 'W > *':'max-inline-size: 28%;'}
  },
  stencil:{
    cue:'Make one cut count. Keep the words outside it.',
    fit:6, level:[7.2,12.2],order:'NTWCA',
    wide:['3fr 4fr 2fr','NNN/TWW/CWW/AWW','auto 1fr auto 1fr'],
    narrow:[single,'N/W/T/C/A','auto auto auto auto auto'],
    roles:{W:'Original emblem with readable negative space'},
    rules:{N:'justify-content: center;',T:strong+down,W:middle+fill,'W :is(img,svg)':hung('70svh'),A:up},
    small:{T:middle,C:middle,A:middle,'W :is(img,svg)':hung('47svh')}
  },
  threshold:{
    portrait:true,
    cue:'Use a short name. If it wraps, set it horizontally above the opening.',
    // Cap vertical type by viewport height. Keep its one-word measure
    // proportional to the face when a phone turns sideways.
    level:[5.6,9],heightLimit:10,order:'TWNCA',breakpoint:900,
    wide:['auto 1fr 1.85fr','TCW/TAW/.NN','1fr 1fr auto'],
    narrow:['auto 1fr 1fr','TCC/TWW/AAA/NNN','auto 1fr auto auto'],
    roles:{W:'Keep the entrance in view. For an uncropped image on phones add data-whole to img.', A:'Step inside'},
    rules:{
      page:'row-gap: 1.25rem;',T:quiet+down+' writing-mode: vertical-rl; transform: rotate(.5turn); max-inline-size: 7em;',
      N:spread,W:down,'W :is(img,svg,video)':film+' max-block-size: 77svh; object-fit: contain; object-position: left bottom;', C:down,A:up
    },
    small:{
      page:'padding-inline-end: 0;',T:up, A:up+'padding-right: var(--space);',
      'W :is(img,svg,video)':'max-block-size: 59svh; object-position: right bottom;',
      'W img:not([data-whole])':'block-size: min(58svh,121vw); object-fit: cover; object-position: center;',
      C:up+'padding-right: var(--space);', N:'padding-right: var(--space);'
    }
  },
  section:{
    cue:'Fit the name under the drawing. Save detailed labels for the closer view.',
    tall:60,heightLimit:9.5,level:[6.75,13.5],order:'NWTCA',
    wide:['1fr 4fr 2fr','NWW/TTT/CCA','1fr auto auto'],
    narrow:['3fr 2fr','WW/TT/CN/AA','auto auto auto auto'],
    roles:{W:'Wide section or elevation, with the full outline intact'},
    rules:{
      N:vertical,W:down,'W :is(img,svg)':film+' max-block-size: 67svh; object-fit: contain; object-position: center bottom;',
      T:quiet,A:right
    },
    small:{
      page:'padding-inline: 0;', T:'padding-inline: var(--space);','W :is(img,svg)':'max-block-size: 53svh;',
      N:right+' align-items: end; padding-right: var(--space);',
      C:'padding-left: var(--space);', A:'justify-self: start; text-align: start; padding-inline: var(--space);'
    }
  },
  terrain:{
    cue:'Run the route diagonally.',
    tall:56,level:[5.8,11.2],order:'NTWCA',
    wide:['3fr 2fr 3fr','TTN/CCA/WWW','auto auto 1fr'],
    narrow:[single,'T/C/W/A/N','auto auto 1fr auto auto'],
    roles:{W:'One path. Label stops below the fold.'},
    rules:{T:quiet,N:'justify-content: end;',W:middle+fill,'W :is(img,svg)':hung('53svh'),A:right},
    small:{N:spread,A:right,'W :is(img,svg)':hung('45svh')}
  },
  light:{
    cue:'Aim a shaft from the name to a detail. Keep words clear.',
    fit:6, level:[5.5,12.3],order:'NTWCA',
    wide:['1fr 3.2fr 1.3fr','NWT/.WC/.WA','auto auto 1fr'],
    narrow:['3fr 2fr','NN/WW/TT/CC/AA','auto minmax(49svh, 1fr) auto auto auto'],
    roles:{W:'Lit object or room. Cut along the light.'},
    rules:{
      page:'background: var(--shade, #121414); color: var(--lit, white); padding-block: 0;',
      T:quiet+up+' padding-top: var(--space);',N:vertical+up+' padding-top: var(--space);',
      W:bleed+' overflow: clip; clip-path: polygon(12% 0, 100% 0, 73% 100%, 0 100%);','W :is(img,video)':cover,
      C:up,A:up+' margin-bottom: var(--space);'
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,W:'margin-inline: calc(-1 * var(--space)); clip-path: polygon(10% 0, 100% 0, 80% 100%, 0 100%);',
      T:middle+' padding-top: 0;',C:middle,A:middle}
  },
  courtyard:{
    cue:'Face the views inward. Leave a path between them.',
    fit:6, level:[4.7,10.5],order:'WNTCAS',
    wide:['4fr 3fr 4fr','WNS/WTS/WCS/WAS','auto 1fr auto 1fr'],
    narrow:[single,'W/N/T/C/A/S','auto auto auto auto auto auto'],
    roles:{W:'View in from the left',S:'Matching view from the right'},
    rules:{
      page:'padding: 0;', W:bleed,S:bleed,'W img':cover,'S img':cover,
      N:'margin-top: var(--space); justify-content: center;',T:middle+quiet+down,C:middle,A:middle+up
    },
    small:{W:'min-block-size: 31svh;',S:'min-block-size: 31svh;',N:'margin-top: 0; padding-inline: var(--space);',T:'padding-inline: 1rem;',C:'padding-inline: var(--space);',A:'padding-inline: var(--space);'}
  },
  'model-table':{
    cue:'Look straight down. Keep notes at the near edge.',
    tall:61,level:[4.8,10.4],order:'NTWCA',
    wide:['4fr 3fr 3fr','NNN/WWW/TCA','auto 1fr auto'],
    narrow:[single,'N/W/T/C/A','auto auto auto auto auto'],
    roles:{W:'Object or plan from above'},
    rules:{N:'justify-content: end;',T:down+quiet,W:middle+fill,'W :is(svg,img,canvas)':hung('69svh'),C:down,A:right+down},
    small:{page:fittedEdge,'W :is(svg,img,canvas)':hung('51svh'),N:spread}
  },
  sightline:{
    cue:'Keep words off the vanishing point.',
    level:[5.2,10.4],order:'NTWCA',
    wide:['4fr 3fr 4fr','..N/TA./C..','1fr auto auto'],
    narrow:[single,'N/W/T/C/A','auto minmax(49svh, 1fr) auto auto auto'],
    roles:{W:'Perspective view. Preserve sight lines in the crop.'},
    rules:{
      page:'padding: 0; gap: 0;', W:bleed+' z-index: -1;','W img':cover,
      N:vertical+up+right+' align-items: end; padding: var(--space) min(var(--space),3vw);',
      T:strong+' padding-left: var(--space);',C:'padding: 1rem 0 var(--space) var(--space);',A:middle
    },
    small:{
      page:'gap: .9rem; background: var(--paper,Canvas); color: var(--ink,CanvasText);', T:'padding-inline: var(--space);',C:'padding: 0 var(--space);',
      N:'flex-direction: row; justify-self: stretch; padding-block: 1.2rem 0;'+spread,
      A:'justify-self: start; padding: 0 var(--space) 1.4rem;'
    }
  },
  balance:{
    portrait:true,
    cue:'Ground the object.',
    fit:6, level:[5.6,8.6], order:'TCWAN',
    wide:['3fr 6fr 2fr','.WN/TW./CWA','auto 1fr auto'],
    narrow:[single,'T/C/W/A/N','auto auto 1fr auto auto'],
    roles:{W:'Object with contact shadow'},
    rules:{
      page:'column-gap: 1.4vw;',N:right+up,T:quiet+down,A:down, W:down,'W :is(img,svg)':hung('69svh'),C:up
    },
    small:{T:right,N:'justify-self: stretch;'+spread,C:right+'max-inline-size: 30ch;',A:middle, 'W :is(img,svg)':hung('50svh')}
  },
  exploded:{
    cue:'Expose the join, even with motion off.',
    level:[6.7,8.2], order:'NTWCA',
    wide:['2fr 3fr 3fr','NNN/WWW/TTC/..A','auto 1fr auto auto'],
    narrow:[flank,'TW/CW/AW/NN','1fr auto 1fr auto'],
    roles:{W:'Assembly or parts as direct children'},
    rules:{
      T:strong+right,N:spread,W:'display: flex; align-items: center; justify-content: center; gap: 5vw;',
      'W > *':'min-inline-size: 0;', 'W :is(img,svg)':hung('52svh'),C:down
    },
    small:{T:shortName+down+' justify-self: start; text-align: start;',C:sideTitle+up,A:up,W:'flex-direction: column; gap: 1rem;', 'W :is(img,svg)':hung('29svh')}
  },
  'shelf-life':{
    cue:'Vary the gaps to draw attention to one item.',
    level:[5,9.5], order:'NTWCA',breakpoint:1024,
    wide:['3fr 2fr 3fr','NTT/.CC/WWW/..A','auto auto 1fr auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    roles:{W:'One lineup. Mark the lead aria-current=true.'},
    rules:{
      N:up+' justify-content: center;', T:quiet+right,C:right,
      W:'display: flex; align-items: end; justify-content: space-evenly; gap: 2vw;',
      'W > [aria-current="true"]':'flex-grow: 2;',
      'W > *':'min-inline-size: 0; flex: 1;', 'W :is(img,svg)':hung('55svh'),A:middle
    },
    small:{
      T:'justify-self: start; text-align: start;', N:spread,
      W:'flex-wrap: wrap; justify-content: center; gap: .75rem;',
      'W > *':'flex-basis: 3.2rem; max-inline-size: min(45%, 12rem);',
      'W :is(img,svg)':hung('12svh'), 'W > :is(img,svg)':'margin-inline: 0; object-fit: contain;',
      'W > [aria-current="true"]':'order: -1; flex-basis: 100%; max-inline-size: 100%;',
      'W > :is(img,svg)[aria-current="true"]':'max-block-size: 38svh;',
      'W > [aria-current="true"] :is(img,svg)':hung('38svh'),C:'justify-self: start; text-align: start;'
    }
  },
  sampler:{
    cue:'Load fan.js for taste-fan. Put the initial choice last.',
    level:[7.3,11],order:'NTCWSA',
    wide:['1fr 3.2fr 1fr','TTN/CC./SWA','auto auto 1fr'],
    narrow:[single,'N/T/C/W/S/A','auto auto auto 1fr auto auto'],
    roles:{W:'2–5 images. Read fanchange event.detail.index.',S:'One named thumbnail button per print, in order'},
    rules:{
      T:quiet,N:right+up,
      W:'display: grid; grid-template-columns: minmax(0,1fr); container-type: inline-size; place-items: center; padding-block: 3vw;',
      'W > *':'grid-area: 1 / 1; max-inline-size: 69%; z-index: 0; transform: var(--ts-at, var(--ts-slot,none));',
      'W > :nth-last-child(2)':'--ts-slot: translate(-15cqi,-7%) rotate(-12deg) scale(.83);',
      'W > :nth-last-child(3)':'--ts-slot: translate(15cqi,-7%) rotate(12deg) scale(.83);',
      'W > :nth-last-child(4)':'--ts-slot: translate(-24cqi,-10%) rotate(-24deg) scale(.63);',
      'W > :nth-last-child(5)':'--ts-slot: translate(24cqi,-10%) rotate(24deg) scale(.63);',
      'W :is(img,svg)':hung('min(56svh, 36vw)'),
      S:rail+' flex-direction: column; gap: .75rem;',A:down+right,
      'S :is(button[aria-pressed="true"]:not(:focus-visible),img[aria-current="true"])':'outline: 2px solid; outline-offset: 3px;'
    },
    small:{page:fittedEdge,W:'padding-block: 9vw;',N:'justify-self: stretch;'+spread,
      'W :is(img,svg)':'max-block-size: min(45svh, 73vw);',
      S:'flex-direction: row; justify-content: center;',C:up, A:up}
  },
  pairing:{
    portrait:true,
    cue:'Give both objects the same floor. Stagger the words.',
    level:[5.4,11.5], order:'NTCWSA',
    wide:['1fr 1fr','TN/CS/WS/.A','auto auto 1fr auto'],
    narrow:[equal,'TT/CC/WS/AA/NN','auto auto auto auto auto'],
    roles:{W:'First work',S:'Second work at the same scale'},
    rules:{
      T:quiet,N:right,C:up,W:down,S:down,'W :is(img,svg)':hung('47svh','right'),
      'S :is(img,svg)':hung('59svh','left')
    },
    small:{N:'justify-self: stretch;'+spread,T:middle,C:middle,A:middle,'W :is(img,svg)':hung('41svh','right'),'S :is(img,svg)':hung('41svh','left')}
  },
  sentence:{
    cue:'Place the example where a speaker would pause.',
    level:[8.6,12.1],order:'NTWCA',
    wide:['2fr 5fr 2fr','..N/TTT/CWA','auto auto 1fr'],
    narrow:['minmax(min-content,4fr) minmax(0,1.3fr)','NN/TW/CC/AA','auto 1fr auto .84fr'],
    roles:{T:'Plain sentence with optional inline object',W:'Small example'},
    rules:{
      page:'align-content: center;',T:face(490,-.021,1.035),N:vertical+right+' align-items: end;',
      'T :is(img,svg)':'display: inline-block; vertical-align: middle; inline-size: 1.8em; block-size: .83em; object-fit: contain;',
      'W :is(img,svg)':hung('33svh'),A:right,C:up
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,T:down+'min-inline-size: auto; overflow-wrap: break-word; max-inline-size: 74vw;',W:down,C:up,A:up+'justify-self: start;'}
  },
  playbill:{
    cue:'Group the event details at the foot of the name.',
    level:[12,13.4],order:'CTWAN',
    wide:['auto 3fr 1fr','CTT/CWA/CNN','1fr auto auto'],
    narrow:[single,'C/T/W/A/N','auto auto auto auto auto'],
    roles:{C:'Organizer or venue', T:'Event name',W:'Date, place, time and conditions'},
    rules:{
      page:'column-gap: var(--space);',
      C:'writing-mode: vertical-rl; transform: rotate(180deg); max-block-size: 14rem; justify-self: start; font-size: clamp(1.25rem, 2.4vw, 3.8rem);',
      T:face(775,-.032,.945)+down,W:rail+'font-size: clamp(1.15rem, 2vw, 2rem);',A:right,N:spread
    },
    small:{C:'writing-mode: horizontal-tb; transform: none;',A:'justify-self: start;'}
  },
  manifest:{
    portrait:true,
    cue:'Leave space beside the last line for the action.',
    level:[13.6,13.5],order:'NTCA',
    wide:['4fr 3fr 2fr','..N/TTT/CCA/...','auto 1fr auto .48fr'],
    narrow:[single,'N/T/C/A','auto 1fr auto 1fr'],
    roles:{T:'Three to six words with a natural break'},
    rules:{
      N:right+' justify-content: end;',T:face(720,-.029,.96)+down,
      'T > span':'display: block;',C:down,A:right+down
    },
    small:{N:'justify-self: stretch;'+spread,T:'line-height: .96;', A:'justify-self: start; align-self: center;'}
  },
  measure:{
    portrait:true,
    cue:'Keep the unit attached and the condition visible.',
    tall:50,level:[3.8,9.7],order:'NTWCA',
    wide:['1fr 3fr 2fr 1fr','TTNN/WWWW/.CA./....','auto 1fr auto .6fr'],
    narrow:[single,'N/T/W/C/A','auto 1fr auto auto 1fr'],
    roles:{W:'Measured value and unit. Fit the longest value.',C:'Conditions for that value'},
    rules:{
      N:right+spread,T:quiet,C:right,
      W:'text-align: center;'+down+face(560,-.024,1.02)+' font-size: clamp(3rem, 15vw, 23rem); font-variant-numeric: tabular-nums; overflow-wrap: anywhere;',
      'W > span':'white-space: nowrap;','W img':hung('56svh')
    },
    small:{N:'justify-self: stretch;',C:middle,W:'font-size: clamp(2.4rem, 21vw, 8rem);',A:middle}
  },
  script:{
    portrait:true,
    cue:'Give the work room beneath the last line.',
    level:[6.5,11],order:'NTCWA',
    wide:['.55fr 2.8fr 2.6fr 1fr','NNNN/TTT./.CWW/.AWW','auto 1fr auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto 1fr auto auto 1fr'],
    roles:{C:'One specific sentence if needed',W:'Sample or clip'},
    rules:{
      T:quiet+down,N:up,
      C:up+'max-inline-size: 30ch;',A:up,W:up,
      'W :is(img,svg,video)':hung('42svh','left')
    },
    small:{N:spread,C:up,'W :is(img,svg,video)':hung('46svh','right')}
  },
  specimen:{
    portrait:true,
    cue:'Make each line show a different quality.',
    level:[4.5,9.2],order:'NTCWA',
    wide:['3fr 4fr 2fr','NNN/TTA/CC./WWW','auto auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    roles:{W:'Selectable text samples as direct children'},
    rules:{
      N:'justify-content: center;',T:quiet,W:'display: grid; gap: .15em; font-size: clamp(1.6rem, 4vw, 6.5rem); line-height: 1.12; overflow-wrap: anywhere;',
      'W > :first-child':'font-size: 1.8em;',A:right
    },
    small:{W:'font-size: 6.35vw;',N:spread,A:'justify-self: start;'}
  },
  steps:{
    portrait:true,
    cue:'Indent the second line to meet the sample.',
    level:[9.6,11.6],order:'NTWCA',
    wide:['3fr 4fr 2fr','NN./TTW/.CA','auto 1fr auto'],
    narrow:['1fr 3fr','NN/TT/CC/.W/AA','auto auto auto auto auto'],
    roles:{T:'Wrap the second phrase in a span.',W:'Small example'},
    rules:{
      N:spread,T:strong+down,'T > span':'display: block; padding-inline-start: 31%;',
      'W :is(img,svg)':hung('37svh','right'), A:right,C:up
    },
    small:{'T > span':'padding-inline-start: 13%;',A:'justify-self: start;', W:'justify-self: stretch;','W :is(img,svg)':hung('43svh','right')}
  },
  instrument:{
    cue:'Show one result. Group inputs below.',
    tall:55,level:[6.5,10], order:'NTCWA',
    wide:['4fr 1fr 3fr','NTT/NCC/.AA/WWW','auto auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    short:['6fr 5fr','TN/CA/WW','auto auto 1fr'],
    roles:{W:'One visible outcome',A:'Link to demo'},
    rules:{
      T:strong, C:up,N:up+'justify-content: end;',
      W:'display: grid; align-content: end; align-self: stretch;',
      'W :is(img,svg,video)':'inline-size: 100%; max-block-size: 55svh; object-fit: contain; object-position: center bottom;',
      A:rail+' justify-self: stretch; '+spread
    },
    small:{C:'max-inline-size: 28ch;',W:'min-block-size: 34svh;',N:'justify-content: start;'}
  },
  afterimage:{
    cue:'Align the name with the seam between source and result.',
    level:[5.5,10.6], order:'NTCWAS',
    wide:['3fr 3.2fr 1.8fr','NTT/NCA/WSS','auto auto 1fr'],
    narrow:[single,'T/C/A/W/S/N','auto auto auto 1fr 1fr auto'],
    roles:{W:'Named original',S:'Named result at matching scale',A:'Change the sample'},
    rules:{
      page:'column-gap: 0;',T:quiet+' padding-inline-start: var(--space);',
      N:up,A:right+' margin-inline-start: .85rem;',C:'padding-inline-start: var(--space);',
      W:bleed,S:bleed,'W :is(img,video)':cover+' object-position: right center;',
      'S :is(img,video)':cover+' object-position: left center;'
    },
    small:{
      page:'row-gap: 0;',T:'padding-inline-start: 0;',C:'padding: 1rem 0;',
      W:'min-block-size: 26svh;',S:'min-block-size: 26svh;',
      'W :is(img,video)':'object-position: center bottom;','S :is(img,video)':'object-position: center top;',
      A:'margin: 0 0 1rem; justify-self: start;',N:'flex-direction: row; margin-top: 1rem;'
    }
  },
  track:{
    cue:'Set one frame in motion.',
    tall:46,level:[4.6,9.3], order:'NTCWAS',
    wide:['5fr 2fr 3fr','TNN/C../WWA/SSS','auto auto 1fr auto'],
    narrow:[single,'N/W/T/C/A/S','auto auto auto auto auto auto'],
    short:['5fr 6fr','WT/WC/WN/WA/SS','auto auto 1fr auto auto'],
    roles:{W:'Frame and text alternative',S:'Filmstrip',A:'Play or pause'},
    rules:{
      T:quiet,N:up+'justify-content: end;',C:up,A:down,
      'W :is(img,video,svg)':hung('54svh','left'),
      S:'display: grid; align-items: center; gap: .4rem;',
      'S input[type="range"]':'inline-size: 100%; margin: 0;'
    },
    small:{N:spread,A:up,'W :is(img,video,svg)':hung('46svh')}
  },
  window:{
    cue:'Lead with the result.',
    tall:54,fit:6, level:[3.7,8.5],order:'NTWAC',
    wide:['6fr 4fr','WN/W./WT/WC/WA','auto 1fr auto auto auto'],
    narrow:[single,'N/W/T/C/A','auto auto auto auto auto'],
    short:['5fr 6fr','TW/CW/NW/AW','auto auto 1fr auto'],shortArt:82,
    roles:{W:'Result at working size',A:'Link to tool'},
    rules:{
      N:up+spread,T:quiet,C:down,
      W:'display: grid; align-items: center; align-self: stretch;',
      'W :is(img,video,svg)':hung('78svh'),
      A:rail
    },
    small:{'W :is(img,video,svg)':hung('50svh')}
  },
  field:{
    cue:'Face the active record across the collection.',
    level:[3.6,8.3],order:'NTWS',
    wide:['2fr 3fr 2fr','TNN/TWW/SWW','auto 1fr auto'],
    narrow:[single,'N/T/S/W','auto auto auto 1fr'],
    roles:{S:'Selected record and detail link',W:'Related items. Let readers select by name too.'},
    rules:{
      N:'justify-content: center;', T:quiet+up, S:down,
      W:'display: grid; align-content: center; align-self: stretch;',
      'W :is(img,svg)':hung('73svh')
    },
    small:{N:spread, 'W :is(img,svg)':hung('45svh')}
  },
  viewport:{
    cue:'Center one detail.',
    fit:6, level:[3.2,8.1],order:'NTCWA',
    wide:['1fr 4fr 1fr','NNN/.T./.C./.W./.A.','auto auto auto 1fr auto'],
    narrow:[single,'N/T/C/A/W','auto auto auto auto 1fr'],
    roles:{W:'One detail',A:'Link to demo'},
    rules:{T:quiet+middle,C:middle,N:'justify-content: center;',A:middle, W:'align-self: end;','W :is(img,svg,video)':hung('51svh')},
    small:{T:'justify-self: start; text-align: start;',C:'justify-self: start; text-align: start;',N:'flex-direction: row;',A:'justify-self: stretch;', 'W :is(img,svg,video)':hung('47svh')}
  },
  courier:{
    cue:'Put the action where the delivery lands.',
    level:[6.1,10.4], order:'NTCWSA',
    wide:['3fr 1.8fr 3fr','N../TTS/CWS/..A','auto auto 1fr auto'],
    narrow:['2fr 3fr 3fr','NNN/TTT/CCC/WW./.SS/AAA','auto auto auto auto auto auto'],
    roles:{W:'Original courier at handoff',S:'Item or sample',A:'Action at destination'},
    rules:{
      T:strong,N:vertical+up,C:up,W:'padding-block-start: 5svh;',S:down,A:right,
      'W :is(img,svg)':hung('29svh','right'),'S :is(img,svg)':hung('60svh','right')
    },
    small:{N:'flex-direction: row;'+spread, W:'padding-block-start: 0;', 'W :is(img,svg)':hung('28svh','left'),'S :is(img,svg)':hung('31svh','right')}
  },
  puppet:{
    portrait:true,
    cue:'Leave room for the hand to settle by the control.',
    level:[5.1,10.2], order:'NTCWA',
    wide:['5fr 3fr 1fr','W.N/WTT/WCC/WAA','1fr auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto auto auto auto auto'],
    roles:{W:'Contact pose. Fit all limbs.',A:'Reachable button near contact'},
    rules:{
      N:vertical+up,T:strong,C:up,A:up,W:'align-self: end;',
      'W :is(img,svg)':hung('81svh','right')
    },
    small:{N:'flex-direction: row;', A:middle,'W :is(img,svg)':hung('40svh')}
  },
  imprint:{
    portrait:true,
    cue:'Align the mark with the tool tip.',
    level:[7.4,10.1], order:'NTWCSA',
    wide:['1fr 4fr 2fr 1fr','NNNN/.TW./.CSS/.A..','auto 1fr auto auto'],
    narrow:['3fr 1fr','NN/TW/CC/SS/AA','auto auto auto auto auto'],
    roles:{T:'One short phrase',W:'Tool or character silhouette',S:'Mark or initial result'},
    rules:{
      T:strong+down,N:spread,W:down,S:up,C:up,
      'W :is(img,svg)':hung('23svh','left'),'S :is(img,svg)':hung('28svh','left')
    },
    small:{W:'align-self: center;',S:right+fill,'W :is(img,svg)':hung('14svh'),'S :is(img,svg)':hung('23svh','right')}
  },
  tabletop:{
    cue:'Leave room below the pieces.',
    level:[4.3,9.1],order:'NTCWA',
    wide:['4fr 1fr 2fr','WWT/WWC/WWN/A..','auto auto 1fr auto'],
    narrow:[single,'T/C/N/W/A','auto auto auto auto auto'],
    roles:{W:'Two or three pieces on one surface',A:'Support both buttons and drag'},
    rules:{T:quiet,N:vertical+down,C:up,A:rail, 'W :is(img,svg)':hung('72svh','left')},
    small:{N:'flex-direction: row;','W :is(img,svg)':hung('51svh')}
  },
  stage:{
    cue:'Line up the prop and the title across the stage floor.',
    tall:53,level:[6.9,10.6], order:'NTWCA',
    wide:['1fr 5fr 2fr','NNN/.WW/.TC/.TA','auto 1fr auto auto'],
    narrow:[single,'T/C/W/A/N','auto auto 1fr auto auto'],
    roles:{W:'Whole pose with prop visible'},
    rules:{
      T:strong+up,N:up+spread,C:up,W:down,
      'W :is(img,svg,video)':film+' max-block-size: 61svh; object-fit: contain; object-position: center bottom;'
    },
    small:{T:middle,C:middle,N:spread,A:middle,'W :is(img,svg,video)':'max-block-size: 49svh;'}
  },
  peek:{
    portrait:true,
    cue:'Direct the gaze past the choice toward its result.',
    breakpoint:900,level:[4.7,9.7],order:'NTCWAS',
    wide:['2fr 3fr 2fr','N.S/.TS/.C./W.A','auto 1fr auto auto'],
    narrow:['minmax(0,1fr) 3fr','NN/SS/TT/WC/AA','auto auto auto auto auto'],
    roles:{W:'Small observer at the edge',S:'Target of the gaze',A:'Action on target'},
    rules:{
      N:vertical+up,T:quiet+middle+down,A:middle,C:middle+up,W:down,S:up,
      'W :is(img,svg)':hung('18svh','left'),'S :is(img,svg)':hung('39svh','right')
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,T:middle,C:middle,A:middle,S:fill,
      'W :is(img,svg)':hung('19svh','left'),'S :is(img,svg)':hung('39svh','right')}
  },
};

// A shared full scene replaces the W area only on wide screens. The foreground
// is still in flow so long words, translation and zoom can all grow the view.
const anchors = {
  'low-left': {
    map:['4fr 1fr 2fr','NNN/TT./C.A','1fr auto auto'],
    align:{N:up+'justify-content: end;',T:down,C:down,A:right+down}
  },
  'low-right': {
    map:['2fr 3fr 2fr','..N/.TT/.CA','1fr auto auto'],
    align:{N:up+'justify-content: end;',T:right+down,C:right+down,A:right+down}
  },
  'mid-left': {
    map:['1fr 3fr 2fr','NNN/TT./CC./AA./...','1fr auto auto auto 1fr'],
    align:{N:up,T:down+'justify-self: start;',A:up}
  },
  'mid-right': {
    map:['2fr 1fr 3fr','.../..T/..C/..A/..N','1fr auto auto auto 1fr'],
    align:{N:down+right,T:down+right,C:right,A:up+right}
  },
  'high-right': {
    map:['2fr 2fr 1fr','NTT/.CC/.AA','auto auto 1fr'],
    align:{N:vertical+up,T:right+up,C:right+up,A:right+down}
  },
  'low-center': {
    map:['1fr 4fr 1fr','NNN/.T./.C./.A.','1fr auto auto auto'],
    align:{N:spread+up,T:middle+down,C:middle,A:middle}
  },
  'high-center': {
    map:['1fr 4fr 1fr','NT./.C./.A.','auto auto 1fr'],
    align:{N:up,T:middle+up,C:middle,A:middle+down}
  },
  'high-left': {
    map:['4fr 1fr 2fr','NNN/TT./C../..A','auto auto auto 1fr'],
    align:{N:'justify-content: center;',T:up,C:up,A:right+down}
  }
};

// Keep the anchor at phone width. Place text on adjacent paper. Check the
// crop at the inside edge where the scene continues under the text.
const scenes = {
  horizon:['Keep the skyline unbroken. Check text contrast and keep the subject clear of any inset.',7.4,11.3],
  macro:['Keep one junction in the crop. Put the words in clear space, off the texture.',5.3,9.3],
  spectrum:['Find a flat stop for the words. Turn the field on phones. Test contrast throughout.',6,10.8],
  habitat:['Keep the subject and discovery together. Reserve a clearing. Keep links outside the drawing.',5.6,9.8]
};

export function scene(position,id) {
  const {map,align}=anchors[position], [cue,wide,size]=scenes[id];
  const edge='padding: var(--space);', paper='background: var(--paper, Canvas);', ink='color: var(--ink, CanvasText);';
  const reset='justify-self: start; text-align: start; align-self: start;';
  const box='justify-self: stretch; text-align: end;';
  const center=middle+' align-self: center;';
  const gap='minmax(37svh, 1fr)', top='auto auto '+gap+' auto';
  const phone={
    'low-left':['2fr 1fr','NN/WW/TT/CC/AA','auto '+gap+' auto auto auto',{
      W:'grid-row: 2 / 4;',T:paper+'max-inline-size: 78vw; padding-bottom: 0;',A:right
    }],
    'low-right':['1fr 2fr','WW/TT/CC/AA/NN',gap+' auto auto auto auto',{
      T:right+'max-inline-size: 78vw; padding-bottom: 0;',C:right,A:right,N:spread,W:'margin-left: 9vw;'
    }],
    'mid-left':['66fr 34fr','NN/WW/T./C./../AA','auto 1fr auto auto 1fr auto',{
      W:'grid-row: 2 / 6; margin-left: 23vw;',T:paper+'padding-bottom: 0; justify-self: stretch;',C:paper+'justify-self: stretch;',A:right,
      'W :is(img,svg,video,canvas)':'object-position: 40% 50%;'
    }],
    'mid-right':['34fr 66fr','WW/.T/.C/../AA/NN','1fr auto auto .8fr auto auto',{
      W:'grid-row: 1 / 5; margin-right: 34vw;',T:box+paper,C:box+paper+'padding-block: 0;',A:box+paper,
      'W :is(img,svg,video,canvas)':'object-position: 60% 50%;'
    }],
    'high-right':['1fr 1fr 2fr','.TT/.CC/WWW/AAA/NNN',top+' auto',{
      W:'grid-row: 1 / 4;',T:paper+box,C:paper+box+'padding-top: 0;',A:right,N:'padding-top: 0;'
    }],
    'low-center':[single,'N/W/T/C/A','auto '+gap+' auto auto auto',{
      W:'margin-inline: var(--space);',T:center,C:center+'padding-block: 0;',A:center
    }],
    'high-center':[single,'T/C/W/A/N',top+' auto',{
      T:center,C:center+'padding-top: 0;',A:center,N:'padding-top: 0;'
    }],
    'high-left':[single,'N/T/C/A/W','auto auto auto auto '+gap,{
      T:'padding-block: 0;',C:'padding-block: 1rem 0;',W:'margin-right: var(--space);'
    }]
  }[position];
  const [cols,areas,rows,patch]=phone;
  const phoneSize=position.endsWith('center')?size:position.startsWith('mid')?8.2:9.6;
  const small={
    page:paper+ink+'padding: 0; gap: 0;',
    N:reset+'flex-direction: row; align-items: center; justify-self: stretch;'+spread+edge,
    T:reset+edge+'overflow-wrap: break-word; box-sizing: border-box; max-inline-size: 92vw;',C:reset+edge,A:reset+edge,
    W:'margin: 0; min-block-size: 0; z-index: -1;'
  };
  for(const [k,v]of Object.entries(patch))small[k]=(small[k]||'')+v;
  return {
    cue,level:[wide,phoneSize],wide:map,narrow:[cols,areas,rows],
    order:areas.indexOf('N')<areas.indexOf('A')?'NTCWA':'TCWAN',
    roles:{W:'Scene with alt text. No controls. Fit both crops.'},
    rules:{
      ...align,T:(id==='macro'?quiet:strong)+align.T,
      W:bleed+' margin: calc(-1 * var(--space)); z-index: -1;',
      'W :is(img,svg,video,canvas)':cover
    },
    small
  };
}
