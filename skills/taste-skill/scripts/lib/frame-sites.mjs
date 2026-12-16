// Compositions for real material. The rows use T for title, C for context,
// N for menu, W for the main work, S for its counterpart and A for action.
// fit lets one wide-screen word expand its column up to that many em.
import './help.mjs';

const single = 'minmax(0, 1fr)';
const equal = 'repeat(2, minmax(0, 1fr))';
const withAction = 'minmax(0,1fr) minmax(min-content,1fr)';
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
    cue:'Align the title to the smaller work. Hang the large one low.',
    level:[5.6,8.5],
    wide:['5fr 1fr 4fr 2fr','N.SS/W.SS/W.TT/W.CC','auto 1fr auto auto'],
    narrow:[flank,'NN/TS/CS/WW','auto 1fr auto auto'],
    order:'NTCSW',
    roles:{ S:'Small complete work', W:'Large complete work with a direct route to its detail' },
    rules:{
      N:vertical+up, T:quiet+down, C:up,
      W:down, S:up+' padding-inline-end: 8%;',
      'W img':hung('min(69svh, 54vw)','left'),
      'S img':hung('min(43svh, 31vw)','right')
    },
    small:{
      N:'flex-direction: row; justify-self: stretch;'+spread,
      T:shortName+face(500,-.016,1.03)+'align-self: center;',
      C:sideTitle+down,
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
    roles:{ W:'A few links in source order. Use aria-current=true on the selected link.' },
    rules:{
      page:'column-gap: var(--space);',
      W:'display: flex; align-items: end; justify-content: center; gap: 1vw;',
      'W > *':'flex: 1; min-inline-size: 0;',
      'W > [aria-current="true"]':'flex: 3;',
      'W img':film+' max-block-size: 56svh; object-fit: contain; object-position: center bottom;',
      T:strong, C:down,
      N:down+' justify-content: end;'
    },
    small:{
      W:'display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 1fr); align-items: center; gap: .45rem .8rem;',
      'W > *':'grid-column: 2; display: grid; align-items: center; min-block-size: 2.75rem;',
      'W > [aria-current="true"]':'grid-row: 1 / span 7; grid-column: 1;',
      'W img':'max-block-size: 12svh; object-position: center;',
      'W > [aria-current="true"] img':'max-block-size: 55svh;',
      N:spread
    }
  },
  showcase: {
    cue:'Keep the whole object visible, including its shadow.',
    level:[4.8,8.1],
    wide:['1fr 1.2fr 1fr','NWC/.W./TWA','auto 1fr auto'],
    narrow:['minmax(min-content,1fr) .75fr 1fr','NCC/WWW/TTT/.AA','auto 1fr auto auto'],
    roles:{W:'Full object or result. Let the surrounds pull away on scroll.'},
    rules:{
      N:vertical+up,C:right+up, T:quiet+down, A:down+right, W:'align-self: center;',
      'W img':hung('78svh')
    },
    small:{
      page:'min-block-size: 87svh;', N:sideMenu, T:sideTitle, A:right+down, 'W img':hung('57svh')
    }
  },
  cameo: {
    cue:'Align the name and action to opposite ends of the miniature.',
    level:[3.1,7.8], order:'NTWAC',
    wide:['1fr 1.1fr 1fr','NNN/.T./.W./.A./CC.','auto 1fr auto 1fr auto'],
    narrow:[single,'N/T/W/A/C','auto 1fr auto 1fr auto'],
    rules:{
      page:'row-gap: 1rem;',T:middle+quiet+down,W:middle+fill,'W img':hung('39svh'),
      N:spread+' align-self: start;', A:up+middle,C:'max-inline-size: 32ch;'
    },
    small:{page:'min-block-size: 90svh;', 'W img':hung('44svh'), C:middle}
  },
  portrait:{
    cue:'Set the name at eye level. Keep the menu near the portrait.',
    fit:6, level:[6.8,8.1],
    wide:['7fr 5fr','WN/WT/WC/WA','1fr auto auto 1fr'],
    narrow:[flank,'NW/TW/CC/AA','auto 1fr auto auto'],
    rules:{
      page:'column-gap: var(--space); padding: 0 var(--space) 0 0;',
      W:'align-self: stretch; display: grid; align-items: center;',
      'W img':hung('100svh'),T:strong,N:up+' padding-top: var(--space);',
      A:'align-self: start; padding-bottom: var(--space);'
    },
    small:{
      page:'padding: var(--space);',N:vertical+'padding-top: 0;',T:shortName+down,
      'W img':hung('64svh','right'), A:'padding-bottom: 0;'
    }
  },
  diptych:{
    cue:'Join the images. Keep the seam between the captions too.',
    level:[5.2,9.7],
    wide:['5fr 7fr','NN/WS/TC','auto 1fr auto'],
    narrow:['5fr 6fr','NN/WS/TT/CC','auto auto auto auto'],
    order:'NTCWS',roles:{W:'First moment',S:'A second moment from the same viewpoint'},
    rules:{
      page:'column-gap: 0;',N:'justify-content: center;',
      W:down,S:down,'W img':hung('61svh','right'),'S img':hung('61svh','left'),
      T:quiet+up+right+' padding-inline-end: 1rem;',C:up+' padding-inline-start: 1rem;'
    },
    small:{page:'padding-inline: 0;',N:'padding-inline: 1.25rem;',T:'justify-self: start; text-align: start; padding: 0 1.25rem;',C:'padding-inline: 1.25rem;'}
  },
  cinema:{
    cue:'Keep playback on the film and its title outside.',
    level:[6.4,11.5],
    wide:['5fr 2fr 3fr','NNN/WWW/TCA','auto 1fr auto'],
    narrow:[equal,'WW/TT/CC/AN','auto auto auto auto'],
    roles:{W:'Wide picture or still with native playback controls'},
    rules:{
      page:'padding-block: 1.5rem;', W:middle+' width: 100%;',
      'W :is(img, video)':film+' max-block-size: 65svh; object-fit: contain;',
      T:down+strong,A:right+down,N:spread,C:down
    },
    small:{
      page:'padding-block-start: 0;',
      W:'margin-inline: calc(-1 * var(--space)); width: auto; justify-self: stretch;',
      'W :is(img, video)':'max-block-size: 55svh;', A:'justify-self: start;',N:vertical+right+'align-items: end;'
    }
  },
  panorama:{
    cue:'Keep the view shallow. Put the action at its far end.',
    level:[6.8,10.7],
    wide:['3fr 1fr 2fr','TNC/WWW/..A','auto 1fr auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    rules:{
      page:'padding-inline: 0;',T:quiet+' padding-left: var(--space);',
      N:vertical+up,C:up+' padding-right: var(--space);',
      A:right+' padding-right: var(--space);',W:bleed,'W img':cover
    },
    small:{N:'flex-direction: row; padding-left: var(--space);',C:'padding-left: var(--space);',W:'min-block-size: 44svh;'}
  },
  library:{
    cue:'Let each name change the work in place.',
    level:[3.8,9.2],
    wide:['5fr 7fr','TN/CS/WS','auto auto 1fr'],
    narrow:[single,'T/C/S/W/N','auto auto auto auto auto'],
    order:'TCWSN',roles:{W:'Large real entry names as links or buttons',S:'Full selected work with a caption'},
    rules:{
      T:quiet,N:'justify-content: end;',C:up,
      W:'display: grid; justify-items: start; gap: .75rem; align-self: center; font-size: clamp(1.5rem, 2.85vw, 4rem); line-height: 1.12; overflow-wrap: anywhere;',
      'S img':hung('71svh')
    },
    small:{'S img':hung('46svh'),N:spread}
  },
  dispatch:{
    cue:'Give each story its own link. Let the lead span two columns.',
    level:[6.2,10.5],
    wide:['8fr 4fr','NN/WS/TS/CS','auto 1fr auto auto'],
    narrow:[equal,'NN/WW/TT/CS','auto auto auto auto'],
    order:'NWTCS',roles:{W:'Lead story with a direct route in',S:'Alternate stories with smaller images and names'},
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
    narrow:['minmax(min-content,65fr) minmax(min-content,35fr)','TN/CN/WW','auto auto 1fr'],
    roles:{W:'Named entries with a link to each work. Change their sizes to explain the order.'},
    rules:{
      page:'column-gap: var(--space);',T:quiet, C:up,N:vertical+down,
      W:'display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: end; gap: 2rem 1rem;',
      'W > :first-child':'grid-row: span 2; grid-column: span 2;',
      'W img':film+' max-block-size: 29svh; object-fit: contain; object-position: left bottom;',
      'W > :first-child img':'max-block-size: 64svh;'
    },
    small:{
      T:sideTitle,N:right+up+sideMenu+'align-items: end;',
      W:'grid-template-columns: 3fr 2fr; align-items: start; gap: 1.25rem 1rem;',
      'W > :first-child':'grid-row: auto; grid-column: auto;',
      'W > :nth-child(even)':'margin-block-start: 31%;',
      'W img':'max-block-size: 38svh;'
    }
  },
  edition:{
    cue:'Align the archive with the foot of the current issue.',
    level:[9.3,12.7],order:'TNCWS',
    wide:['2.5fr 4fr 3fr','TTT/NWS/CWS','auto 1fr auto'],
    narrow:[single,'T/N/W/C/S','auto auto auto auto auto'],
    roles:{W:'Current edition with its real title',S:'Earlier editions in source order'},
    rules:{T:strong,N:vertical+up,W:down,S:down+'display: flex; align-items: end; gap: 1vw;',
      'S > *':'min-inline-size: 0; flex: 1;','S > :first-child':'flex: 2.2;',
      'S img':film,'W img':hung('57svh','right')},
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,'W img':hung('52svh','left'),C:up,S:'gap: .8rem;'}
  },
  pinboard:{
    cue:'Hang one large piece. Approach it from the opposite corner.',
    fit:6, level:[6.4,8.4], order:'NTCWS',
    wide:['4fr 3fr 4fr','NSW/.SW/TSW/CC.','auto 1fr auto auto'],
    narrow:[flank,'NN/TW/CW/SS','auto auto auto auto'],
    roles:{W:'Largest work',S:'Up to five small related pieces, each with a way in'},
    rules:{T:quiet+down,N:vertical+up,W:up,'W img':hung('63svh','right'),
      S:'display: grid; grid-template-columns: 2fr 3fr; align-items: center; gap: 2.5vw;',
      'S > :nth-child(even)':'translate: 0 20%;','S img':hung('17svh')},
    small:{T:shortName,N:'flex-direction: row; justify-self: stretch;'+spread,W:'align-self: center;',S:'grid-template-columns: 1fr 1.3fr 1fr; gap: 5vw; contain: inline-size;',
      'S > :nth-child(even)':'translate: none;',C:sideTitle+up}
  },
  calendar:{
    cue:'Align later times with the next opening.',
    level:[9.3,12.7],order:'NCTWS',
    wide:['3fr 2fr 2fr','C.N/TTT/WWW/SSS','auto 1fr auto auto'],
    narrow:[single,'N/T/C/W/S','auto auto auto auto auto'],
    roles:{W:'Next real date with time, price where relevant and one action',S:'Other available times in reading order'},
    rules:{
      page:'align-content: end;',T:strong+down,C:up,N:vertical+right+' align-items: end;',
      W:rail+' justify-content: space-between; padding-block: 1.2rem; font-size: clamp(1.3rem, 3.2vw, 4.5rem);',
      S:rail+' font-variant-numeric: tabular-nums; align-self: start;'
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,W:'display: grid; justify-content: stretch; gap: .6rem;',S:'display: grid; gap: 1rem;'}
  },
  mosaic:{
    cue:'Continue a contour across the break for the title.',
    level:[8.7,10.6],order:'NWTSC',
    wide:['3fr 5fr 3fr','WWN/TTT/CSS','1.15fr auto 1fr'],
    narrow:[single,'N/W/T/S/C','auto minmax(28svh, 1fr) auto minmax(23svh, .8fr) auto'],
    roles:{W:'First crop with access to the whole work',S:'A related detail or second piece'},
    rules:{
      page:'gap: 0; padding: 0;',T:middle+strong+' padding: 1.25vw var(--space);',
      C:down+' padding: var(--space);',N:right+up+' padding: var(--space);',
      W:bleed,S:bleed,'W :is(img,video)':cover,'S :is(img,video)':cover
    },
    small:{T:'padding: var(--space);',N:'justify-self: stretch;'+spread,W:'min-block-size: 0; margin-right: 14vw;',S:'min-block-size: 0; margin-left: 21vw;'}
  },
  broadside:{
    cue:'Align the menu to the edge of the silhouette.',
    fit:6, level:[11.6,13.2],
    wide:['7fr 3fr','TN/WW/CA','auto 1fr auto'],
    narrow:[equal,'NC/WW/TT/AA','auto 1fr auto auto'],
    roles:{W:'Single cut silhouette or original illustration. Preserve the edge against the ink color.'},
    rules:{
      page:'padding-inline: 0;',T:face(715,-.032,.94)+' padding-left: var(--space);',
      C:'padding-left: var(--space);',N:vertical+up,A:right+' padding-right: var(--space);',
      W:down,'W :is(svg,img)':film+' max-block-size: 47svh; object-fit: contain; object-position: center bottom;'
    },
    small:{
      T:'padding-right: var(--space);', N:'padding-left: var(--space);',
      C:right+up+'padding-inline: 0 var(--space);', A:'padding-left: var(--space);'
    }
  },
  foldout:{
    cue:'Use two real inside pages. Center the name on the fold.',
    level:[4.6,8.4],order:'NTWCA',
    wide:['1fr 2fr 2fr 1fr','.TT./NWW./.CA.','auto 1fr auto'],
    narrow:[withAction,'NN/TT/WW/CA','auto auto 1fr auto'],
    roles:{W:'Two adjacent pages in reading order. Rotate each at its inner edge.',A:'A direct link to the inside'},
    rules:{
      N:vertical,T:middle+quiet,
      W:'display: flex; justify-content: center; align-items: center; perspective: 110vw;',
      'W > *':'min-inline-size: 0; max-inline-size: 50%; transform-origin: right center; transform: rotateY(23deg);',
      'W > :last-child':'transform-origin: left center; transform: rotateY(-23deg);',
      'W > :only-child':'max-inline-size: 100%; transform: none;',
      'W :is(img,svg)':'max-block-size: 61svh; object-fit: contain;',A:right
    },
    small:{page:fittedEdge,N:'flex-direction: row; justify-self: stretch;'+spread,W:'margin-inline: calc(-1 * var(--space)); perspective: 210vw;',
      'W :is(img,svg)':'max-block-size: 49svh;', A:up}
  },
  register:{
    cue:'Show the change where the inks overlap. Keep text clear.',
    level:[8.6,13],order:'TNWCA',
    wide:['2fr 3fr 2fr','TTN/WWW/.CA','auto 1fr auto'],
    narrow:['3fr 2fr','TT/NN/WW/CC/AA','auto auto 1fr auto auto'],
    roles:{W:'Two colored shapes, one per layer. Use a light sheet and a legible combined color.'},
    rules:{
      T:strong,N:down+' justify-content: end;',A:right,
      W:'display: grid; grid-template-columns: repeat(5, 1fr); align-items: center; isolation: isolate;',
      'W > :first-child':'grid-area: 1 / 1 / 2 / 4; justify-self: end;',
      'W > :nth-child(2)':'grid-area: 1 / 3 / 2 / -1; mix-blend-mode: multiply;',
      'W :is(img,svg)':hung('53svh')
    },
    small:{N:'justify-content: start;',A:up,'W :is(img,svg)':hung('46svh')}
  },
  feature:{
    cue:'Match the inset to the page. Protect the subject.',
    level:[9.6,10.6],order:'NTCAW',
    wide:['37fr 45fr 18fr','NWW/CWW/A../TT.','auto minmax(25svh, 1fr) auto auto'],
    narrow:['3fr 2fr','NN/TT/WW/CC/AA','auto auto minmax(48svh, 1fr) auto auto'],
    roles:{W:'Full bleed view with space low on the left',C:'A short introduction or byline'},
    rules:{
      page:'padding: 0; gap: 0; background: var(--paper, Canvas);',
      W:bleed+' grid-row: 1 / -1;', 'W :is(img,video)':cover,
      N:up+' padding: var(--space);',C:down+' padding: var(--space); font-size: clamp(1.1rem, 1.65vw, 2rem);',
      A:'margin-inline: var(--space);',T:quiet+' position: relative; z-index: 1; padding: var(--space); background: var(--paper, Canvas); justify-self: start;'
    },
    small:{N:spread,W:'grid-row: 2 / 4;',T:'padding-top: 0;',C:up+' font-size: 1rem;',A:right+up+' margin-bottom: var(--space);'}
  },
  cutout:{
    cue:'Curve the parts around the type. Leave air at the closest point.',
    level:[6.5,12],order:'NTWCA',
    wide:['2fr 3fr 2fr','..N/WWW/.T./CAA','auto 1fr auto auto'],
    narrow:[single,'N/T/W/C/A','auto auto auto auto auto'],
    roles:{W:'Two or three transparent parts or drawn contours as direct children'},
    rules:{
      N:vertical+right+' align-items: end;',T:quiet+middle,W:'display: flex; align-items: end; justify-content: center; padding-top: 4svh; gap: 2vw;',
      'W > *':'min-inline-size: 0; max-inline-size: 30%;',
      'W > :first-child':'rotate: -12deg;','W > :nth-child(2)':'translate: 0 -12%;','W > :last-child':'rotate: 13deg;',
      'W :is(img,svg)':'max-block-size: 42svh; object-fit: contain;',A:right
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,C:middle,A:middle,
      W:'padding-block: 2rem;', 'W > *':'max-inline-size: 28%;'}
  },
  stencil:{
    cue:'Make one cut count. Keep the words outside it.',
    fit:6, level:[7.2,12.2],order:'NTWCA',
    wide:['3fr 4fr 2fr','NNN/TWW/CWW/AWW','auto 1fr auto 1fr'],
    narrow:[single,'N/W/T/C/A','auto auto auto auto auto'],
    roles:{W:'An original emblem with a useful negative shape. Keep its silhouette clear.'},
    rules:{N:'justify-content: center;',T:strong+down,W:middle+fill,'W :is(img,svg)':hung('70svh'),A:up},
    small:{T:middle,C:middle,A:middle,'W :is(img,svg)':hung('47svh')}
  },
  threshold:{
    cue:'Use a short name. If it wraps, set it horizontally above the opening.',
    // Cap vertical type by viewport height. Keep its one-word measure
    // proportional to the face when a phone turns sideways.
    level:[5.6,9],heightLimit:10,order:'TWNCA',breakpoint:900,
    wide:['auto 1.85fr 1fr','TWC/TWA/.NN','1fr 1fr auto'],
    narrow:['auto 1fr 1fr','TWW/TCC/TAA/NNN','1fr auto auto auto'],
    roles:{W:'View through the real entrance, including its contour', A:'Next step across the threshold'},
    rules:{
      page:'row-gap: 1.25rem;',T:quiet+down+' writing-mode: vertical-rl; transform: rotate(.5turn); max-inline-size: 7em;',
      N:spread,W:down,'W :is(img,svg,video)':film+' max-block-size: 77svh; object-fit: contain; object-position: left bottom;', C:down,A:up
    },
    small:{
      page:'padding-inline-end: 0;',T:up, A:up,
      'W :is(img,svg,video)':'max-block-size: 59svh; object-position: right bottom;',
      C:up+'padding-right: var(--space);', N:'padding-right: var(--space);'
    }
  },
  section:{
    cue:'Keep the name close to the floor of the drawing.',
    level:[6.75,13.5],order:'NWTCA',
    wide:['1fr 4fr 2fr','NWW/TTT/CCA','1fr auto auto'],
    narrow:['3fr 2fr','WW/TT/CN/AA','auto auto auto auto'],
    roles:{W:'Wide section or elevation, with the full outline intact'},
    rules:{
      N:vertical,W:down,'W :is(img,svg)':film+' max-block-size: 67svh; object-fit: contain; object-position: center bottom;',
      T:quiet,A:right
    },
    small:{
      page:'padding-inline: 0;', T:'padding-inline: var(--space);',
      N:right+' align-items: end; padding-right: var(--space);',
      C:'padding-left: var(--space);', A:'justify-self: start; text-align: start; padding-inline: var(--space);'
    }
  },
  terrain:{
    cue:'Place the start and end of the route on a diagonal.',
    level:[5.8,11.2],order:'NTWCA',
    wide:['3fr 2fr 3fr','TTN/WWW/C.A','auto 1fr auto'],
    narrow:[single,'T/C/W/A/N','auto auto auto auto auto'],
    roles:{W:'Route, sections or legible map',C:'A plain way to reach the destination'},
    rules:{T:quiet,N:'justify-content: end;',W:middle+fill,'W :is(img,svg)':hung('53svh'),A:right},
    small:{N:spread,A:right,'W :is(img,svg)':hung('45svh')}
  },
  light:{
    cue:'Aim a shaft from the name to a detail. Keep words clear.',
    fit:6, level:[3.9,10.8],order:'NTWCA',
    wide:['1fr 3.2fr 1.3fr','NWT/.W./CWA','auto 1fr auto'],
    narrow:['3fr 2fr','NN/WW/TT/CC/AA','auto minmax(49svh, 1fr) auto auto auto'],
    roles:{W:'Lit object or room. Adapt the cut to follow the actual light.'},
    rules:{
      page:'background: var(--shade, #121414); color: var(--lit, white); padding-block: 0;',
      T:quiet+up+' padding-top: var(--space);',N:vertical+up+' padding-top: var(--space);',
      W:bleed+' overflow: clip; clip-path: polygon(39% 0, 100% 0, 61% 100%, 0 100%);','W :is(img,video)':cover,
      C:down+' padding-bottom: var(--space);',A:right+down+' margin-bottom: var(--space);'
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,W:'margin-inline: calc(-1 * var(--space)); clip-path: polygon(21% 0, 100% 0, 79% 100%, 0 100%);',
      T:middle+' padding-top: 0;',C:up+' padding-bottom: 0;',A:up}
  },
  courtyard:{
    cue:'Face the views inward. Leave a path between them.',
    fit:6, level:[4.7,10.5],order:'WNTCAS',
    wide:['4fr 3fr 4fr','WNS/WTS/WCS/WAS','auto 1fr auto 1fr'],
    narrow:[single,'W/N/T/C/A/S','auto auto auto auto auto auto'],
    roles:{W:'View in from the left',S:'Complementary view from the right'},
    rules:{
      page:'padding: 0;', W:bleed,S:bleed,'W img':cover,'S img':cover,
      N:'margin-top: var(--space); justify-content: center;',T:middle+quiet+down,C:middle,A:middle+up
    },
    small:{W:'min-block-size: 31svh;',S:'min-block-size: 31svh;',N:'margin-top: 0;',T:'padding-inline: 1rem;',C:'padding-inline: var(--space);'}
  },
  'model-table':{
    cue:'Look straight down. Keep notes at the near edge.',
    level:[4.8,10.4],order:'NTWCA',
    wide:['4fr 3fr 3fr','NNN/WWW/TCA','auto 1fr auto'],
    narrow:[withAction,'NN/WW/TT/CA','auto auto auto auto'],
    roles:{W:'Completed object, working plan or spatial drawing'},
    rules:{N:'justify-content: end;',T:down+quiet,W:middle+fill,'W :is(svg,img,canvas)':hung('69svh'),C:down,A:right+down},
    small:{page:fittedEdge,'W :is(svg,img,canvas)':hung('51svh'),N:spread}
  },
  sightline:{
    cue:'Keep words off the vanishing point.',
    level:[5.2,10.4],order:'NTWCA',
    wide:['4fr 3fr 4fr','..N/TA./C..','1fr auto auto'],
    narrow:[single,'N/W/T/C/A','auto minmax(49svh, 1fr) auto auto auto'],
    roles:{W:'Scene with a real point of convergence. Choose a safe crop and protect the lines of sight.'},
    rules:{
      page:'padding: 0; gap: 0; min-block-size: 100svh;', W:bleed+' z-index: -1;','W img':cover,
      N:vertical+up+right+' align-items: end; padding: var(--space);',
      T:strong+' padding-left: var(--space);',C:'padding: 1rem 0 var(--space) var(--space);',A:middle
    },
    small:{
      page:'gap: .9rem;', T:'padding-inline: var(--space);',C:'padding: 0 var(--space);',
      N:'flex-direction: row; justify-self: stretch; padding-block: 1.2rem 0;'+spread,
      A:'justify-self: start; padding: 0 var(--space) 1.4rem;'
    }
  },
  balance:{
    cue:'Show where the object touches the ground.',
    fit:6, level:[5.6,8.6], order:'NTWCA',
    wide:['3fr 6fr 2fr','.WN/TW./.WA/.C.','auto 1fr auto auto'],
    narrow:['minmax(min-content,2fr) 3fr','NT/WW/CC/AA','auto 1fr auto auto'],
    roles:{W:'Whole object with its contact point and shadow',C:'Size, price or a useful material fact'},
    rules:{
      page:'column-gap: 1.4vw;',N:right+up,T:quiet,A:down, W:down,'W :is(img,svg)':hung('69svh'),C:middle
    },
    small:{T:sideTitle+right, N:vertical+sideMenu,A:middle, 'W :is(img,svg)':hung('50svh')}
  },
  exploded:{
    cue:'Expose the join, even with motion off.',
    level:[6.7,8.2], order:'NTWCA',
    wide:['2fr 3fr 3fr','NNN/WWW/TTC/..A','auto 1fr auto auto'],
    narrow:[flank,'TW/CW/AW/NN','1fr auto 1fr auto'],
    roles:{W:'One complete assembly, or its real components as direct children'},
    rules:{
      T:strong,N:spread,W:'display: flex; align-items: center; justify-content: center; gap: 5vw;',
      'W > *':'min-inline-size: 0;', 'W :is(img,svg)':hung('52svh'),C:down
    },
    small:{T:shortName+down,C:sideTitle+up,A:up,W:'flex-direction: column; gap: 1rem;', 'W :is(img,svg)':hung('29svh')}
  },
  'shelf-life':{
    cue:'Vary the gaps to draw attention to one item.',
    level:[5,9.5], order:'NTWCA',
    wide:['3fr 2fr 3fr','NTT/WWW/CA.','auto 1fr auto'],
    narrow:[single,'N/T/W/C/A','auto auto 1fr auto auto'],
    roles:{W:'The range with the selected item marked aria-current=true. Keep labels and prices in reach.'},
    rules:{
      N:up+' justify-content: center;', T:quiet+right,
      W:down+'display: flex; align-items: end; justify-content: space-evenly; gap: 2vw;',
      'W > *':'min-inline-size: 0; flex: 1;', 'W :is(img,svg)':hung('55svh'),A:middle
    },
    small:{
      T:'justify-self: start; text-align: start;', N:spread,
      W:'flex-wrap: wrap; justify-content: center; gap: .75rem;',
      'W > *':'flex-basis: 3.2rem; max-inline-size: min(45%, 12rem);',
      'W :is(img,svg)':hung('12svh'), 'W > :is(img,svg)':'margin-inline: 0; object-fit: contain;',
      'W > [aria-current="true"]':'order: -1; flex-basis: 100%; max-inline-size: 100%;',
      'W > :is(img,svg)[aria-current="true"]':'max-block-size: 41svh;',
      'W > [aria-current="true"] :is(img,svg)':hung('41svh'),C:middle
    }
  },
  sampler:{
    cue:'Keep the selected sample upright above its options.',
    level:[7.3,11],order:'NTCWSA',
    wide:['1fr 2.4fr 1fr','TTN/C../SWA','auto auto 1fr'],
    narrow:[withAction,'NN/TT/WW/SS/CA','auto auto 1fr auto auto'],
    roles:{W:'Up to four samples, selected last',S:'Named options with visible selection',C:'The actual selected finish, size or variant'},
    rules:{
      page:'padding-bottom: 0;',T:quiet,N:right+up,
      W:down+' display: grid; place-items: end center; padding-top: 4vw; clip-path: inset(-8% -18% 0);',
      'W > *':'grid-area: 1 / 1; transform-origin: 50% 105%; max-inline-size: 35%;',
      'W > :nth-last-child(2)':'rotate: -14deg; translate: -45% 13%;','W > :nth-last-child(3)':'rotate: 19deg; translate: 45% 22%;',
      'W > :nth-last-child(4)':'rotate: -27deg; translate: -36% 34%;',
      'W :is(img,svg)':hung('min(56svh, 32vw)'), 'W > :last-child':'translate: 0 3%;',
      S:down+rail+' flex-direction: column; padding-block: var(--space);',A:down+right+' margin-block: var(--space);'
    },
    small:{page:fittedEdge,N:'justify-self: stretch;'+spread, W:'padding-top: var(--space); clip-path: inset(-8% -1rem 0);',
      'W > *':'max-inline-size: 33%;', 'W :is(img,svg)':'max-block-size: min(39svh, 48vw);',
      S:'flex-direction: row; justify-content: center; padding-block: 0;',C:up, A:up+' margin-top: 0;'}
  },
  pairing:{
    cue:'Give both objects the same floor. Stagger the words.',
    level:[5.4,11.5], order:'NTCWSA',
    wide:[equal,'TN/CS/WS/.A','auto auto 1fr auto'],
    narrow:[equal,'TT/CC/WS/AA/NN','auto auto auto auto auto'],
    roles:{W:'First of two comparable works',S:'Second work shown at the same scale'},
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
    narrow:['2fr 3fr','NN/TT/WC/WA','auto auto auto auto'],
    roles:{T:'One plain sentence with an optional inline word or object',W:'A compact example of the offer'},
    rules:{
      page:'align-content: center;',T:face(490,-.021,1.035),N:vertical+right+' align-items: end;',
      'T :is(img,svg)':'display: inline-block; vertical-align: middle; inline-size: 1.8em; block-size: .83em; object-fit: contain;',
      'W :is(img,svg)':hung('33svh'),A:right,C:down
    },
    small:{N:'flex-direction: row; justify-self: stretch;'+spread,C:down,A:up+'justify-self: start;'}
  },
  playbill:{
    cue:'Group the event details at the foot of the name.',
    level:[12,13.4],order:'CTWAN',
    wide:['auto 3fr 1fr','CTT/CWA/CNN','1fr auto auto'],
    narrow:[single,'C/T/W/A/N','auto auto auto auto auto'],
    roles:{C:'Name of the organizer or venue', T:'Actual event name',W:'Date, place, time and conditions'},
    rules:{
      page:'column-gap: var(--space);',
      C:'writing-mode: vertical-rl; transform: rotate(180deg); max-block-size: 14rem; justify-self: start; font-size: clamp(1.25rem, 2.4vw, 3.8rem);',
      T:face(775,-.032,.945)+down,W:rail+'font-size: clamp(1.15rem, 2vw, 2rem);',A:right,N:spread
    },
    small:{C:'writing-mode: horizontal-tb; transform: none;',A:'justify-self: start;'}
  },
  manifest:{
    cue:'Leave space beside the last line for the action.',
    level:[13.6,13.5],order:'NTCA',
    wide:['4fr 3fr 2fr','..N/TTT/CCA','auto 1fr auto'],
    narrow:[single,'N/T/A/C','auto auto auto auto'],
    roles:{T:'Three to six plain words with a natural break'},
    rules:{
      N:right+' justify-content: end;',T:face(720,-.029,.96),
      'T > span':'display: block;',C:down,A:right+down
    },
    small:{N:'justify-self: stretch;'+spread,T:'line-height: .96;', A:'justify-self: start;'}
  },
  measure:{
    cue:'Keep the unit attached and the condition visible.',
    level:[3.8,9.7],order:'NTWCA',
    wide:['4fr 1fr 3fr','TNN/WWW/C.A','auto 1fr auto'],
    narrow:[single,'N/T/W/C/A','auto auto auto auto auto'],
    roles:{W:'One confirmed measurement and unit. Adjust the scale to the longest honest value.',C:'The condition under which that figure holds'},
    rules:{
      N:right+spread,T:quiet,
      W:face(560,-.024,1.02)+' font-size: clamp(3rem, 15vw, 23rem); font-variant-numeric: tabular-nums; overflow-wrap: anywhere;',
      'W > span':'white-space: nowrap;',A:right
    },
    small:{N:'justify-self: stretch;',W:'font-size: clamp(2.4rem, 17vw, 6rem);',A:'justify-self: start;'}
  },
  script:{
    cue:'Align the example with the last line.',
    level:[3.15,8.35],order:'TNCWA',
    wide:['1fr 3fr 2fr 1fr','.TN./.CW./.A..','auto 1fr auto'],
    narrow:[single,'T/N/C/W/A','auto auto auto auto auto'],
    roles:{C:'One short paragraph in the voice of the maker',W:'A single inline example or clip'},
    rules:{
      page:'min-block-size: min(81svh, 62vw);',T:quiet,N:'justify-content: end;',
      C:down+'font-size: clamp(1.35rem, 2.25vw, 3rem); line-height: 1.2;',W:down,
      'W :is(img,svg,video)':hung('25svh','left')
    },
    small:{N:'justify-content: start;', 'W :is(img,svg,video)':hung('32svh','right')}
  },
  specimen:{
    cue:'Make each line show a different quality.',
    level:[4.5,9.2],order:'NTCWA',
    wide:['3fr 4fr 2fr','NNN/TTC/WWW/..A','auto auto 1fr auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto auto auto'],
    roles:{W:'Direct child specimens in real text, each with a way to select it'},
    rules:{
      N:'justify-content: center;',T:quiet,W:'display: grid; gap: .15em; font-size: clamp(1.6rem, 4vw, 6.5rem); line-height: 1.12; overflow-wrap: anywhere;',
      'W > :first-child':'font-size: 1.8em;',A:right
    },
    small:{W:'font-size: 6.35vw;',N:spread,A:'justify-self: start;'}
  },
  steps:{
    cue:'Indent the second line to meet the sample.',
    level:[9.6,11.6],order:'NTWCA',
    wide:['3fr 4fr 2fr','NN./TTW/.CA','auto 1fr auto'],
    narrow:['1fr 3fr','NN/TT/.W/CC/AA','auto auto auto auto auto'],
    roles:{T:'One heading. Wrap the second phrase in a span.',W:'A small example of the claim'},
    rules:{
      N:spread,T:strong,'T > span':'display: block; padding-inline-start: 31%;',
      'W :is(img,svg)':hung('37svh','right'), A:right,C:up
    },
    small:{'T > span':'padding-inline-start: 13%;',A:'justify-self: start;', W:'justify-self: stretch;','W :is(img,svg)':hung('43svh','right')}
  },
  instrument:{
    cue:'Fit input and result on one surface.',
    level:[6.5,10], order:'NTCWA',
    wide:['4fr 1fr 3fr','TCN/WWW/AAA','auto 1fr auto'],
    narrow:[single,'N/T/C/W/A','auto auto auto 1fr auto'],
    roles:{W:'One complete example. Use an output when tied to a control.',A:'A labeled input and a way to reset it'},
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
    wide:['3fr 5fr','NT/AC/WS','auto auto 1fr'],
    narrow:[single,'T/C/W/S/A/N','auto auto 1fr 1fr auto auto'],
    roles:{W:'Original with a short name',S:'Result with its name. Match scale across the join.',A:'Change the sample'},
    rules:{
      page:'column-gap: 0;',T:quiet+' padding-inline-start: var(--space);',
      N:vertical+down,A:right+down+' margin-inline-end: var(--space);',C:'padding-inline-start: var(--space);',
      W:bleed,S:bleed,'W :is(img,video)':cover+' object-position: right center;',
      'S :is(img,video)':cover+' object-position: left center;'
    },
    small:{
      page:'row-gap: 0;',T:'padding-inline-start: 0;',C:'padding: 1rem 0;',
      W:'min-block-size: 26svh;',S:'min-block-size: 26svh;',
      'W :is(img,video)':'object-position: center bottom;','S :is(img,video)':'object-position: center top;',
      A:'margin: 1rem 0; justify-self: start;',N:'flex-direction: row;'
    }
  },
  track:{
    cue:'Let the visitor pick a frame on the track.',
    level:[4.6,9.3], order:'NTCWAS',
    wide:['2fr 5fr 3fr','NTT/.WC/.WA/SSS','auto 1fr auto auto'],
    narrow:[single,'N/W/T/C/A/S','auto auto auto auto auto auto'],
    roles:{W:'Current frame and text equivalent',S:'A labeled range with steps or adjacent frames',A:'Play, pause or step'},
    rules:{
      T:quiet,N:vertical+up,C:up,A:down,
      'W :is(img,video,svg)':hung('54svh','left'),
      S:'display: grid; align-items: center; gap: .4rem;',
      'S input[type="range"]':'inline-size: 100%; margin: 0;'
    },
    small:{N:'flex-direction: row;',C:'font-size: 1rem;',A:up,'W :is(img,video,svg)':hung('46svh')}
  },
  window:{
    cue:'Attach the tool strip to the output.',
    fit:6, level:[3.7,8.5],order:'NTWAC',
    wide:['1fr 6fr 1fr 3fr','NWA./NWAT/NWAC','1fr auto auto'],
    narrow:[single,'N/W/A/T/C','auto auto auto auto auto'],
    roles:{W:'A real result at useful size',A:'Only the tools for this result',N:'A way back or a list of samples'},
    rules:{
      N:vertical+up,T:quiet,C:down,
      W:'display: grid; align-items: center; align-self: stretch;',
      'W :is(img,video,svg)':hung('78svh'),
      A:'display: flex; gap: .8rem; flex-direction: column; justify-self: center; inline-size: max-content; max-inline-size: min(14rem, 100%);'
    },
    small:{N:'flex-direction: row;',A:'flex-direction: row; flex-wrap: wrap; justify-self: start;', 'W :is(img,video,svg)':hung('50svh')}
  },
  field:{
    cue:'Face the active record across the collection.',
    level:[3.6,8.3],order:'NTWS',
    wide:['2fr 3fr 2fr','TNN/TWW/SWW','auto 1fr auto'],
    narrow:[single,'N/T/S/W','auto auto auto 1fr'],
    roles:{S:'Selected record with a direct route to its detail',W:'Related items. Offer a text route to the same selection.'},
    rules:{
      N:'justify-content: center;', T:quiet+up, S:down,
      W:'display: grid; align-content: center; align-self: stretch;',
      'W :is(img,svg)':hung('73svh')
    },
    small:{N:spread, 'W :is(img,svg)':hung('45svh')}
  },
  viewport:{
    cue:'Attach controls to the foot of the live view.',
    fit:6, level:[3.2,8.1],order:'NTCWA',
    wide:['1fr 4fr 1fr','TCN/.W./.A.','auto 1fr auto'],
    narrow:[single,'N/T/W/A/C','auto auto 1fr auto auto'],
    roles:{W:'Relevant part of the tool at working size',A:'Control for the focused result'},
    rules:{T:quiet+up,C:middle,N:right+up,A:middle, W:'align-self: end;','W :is(img,svg,video)':hung('60svh')},
    small:{C:'justify-self: start; text-align: start;',N:'justify-self: start;',A:'justify-self: stretch;', 'W :is(img,svg,video)':hung('47svh')}
  },
  courier:{
    cue:'Put the action where the delivery lands.',
    level:[6.1,10.4], order:'NTCWSA',
    wide:['3fr 1.8fr 3fr','N../TTS/CWS/..A','auto auto 1fr auto'],
    narrow:['2fr 3fr','NN/TT/CC/WS/AA','auto auto auto auto auto'],
    roles:{W:'Original courier in a pose that shows the handoff',S:'The thing being delivered',A:'Action at the receiving end'},
    rules:{
      T:strong,N:vertical+up,C:up,W:'padding-block-start: 5svh;',S:down,A:right,
      'W :is(img,svg)':hung('29svh','right'),'S :is(img,svg)':hung('60svh','right')
    },
    small:{N:'flex-direction: row;', W:'padding-block-start: 0;', 'W :is(img,svg)':hung('19svh','left'),'S :is(img,svg)':hung('30svh','right')}
  },
  puppet:{
    cue:'Leave room for the hand to settle by the control.',
    level:[5.1,10.2], order:'NTCWA',
    wide:['5fr 3fr 1fr','W.N/WTT/WCC/WAA','1fr auto auto 1fr'],
    narrow:[single,'N/T/C/W/A','auto auto auto auto auto'],
    roles:{W:'Figure in a clear contact pose with all limbs in bounds',A:'Reachable button at the point of contact'},
    rules:{
      N:vertical+up,T:strong,C:up,A:up,W:'align-self: end;',
      'W :is(img,svg)':hung('81svh','right')
    },
    small:{N:'flex-direction: row;', A:middle,'W :is(img,svg)':hung('40svh')}
  },
  imprint:{
    cue:'Align the mark with the tool tip.',
    level:[7.4,10.1], order:'NTWCSA',
    wide:['1fr 4fr 2fr 1fr','NNNN/.TW./.CSS/.A..','auto 1fr auto auto'],
    narrow:['3fr 1fr','NN/TW/SS/CC/AA','auto auto auto auto auto'],
    roles:{T:'One short phrase',W:'A small silhouette of a tool or character',S:'The visible mark or the start of the actual result'},
    rules:{
      T:strong+down,N:spread,W:down,S:up,
      'W :is(img,svg)':hung('23svh','left'),'S :is(img,svg)':hung('28svh','left')
    },
    small:{W:'align-self: center;',S:right+fill,'W :is(img,svg)':hung('14svh'),'S :is(img,svg)':hung('23svh','right')}
  },
  tabletop:{
    cue:'Keep controls below the pieces.',
    level:[4.3,9.1],order:'NTCWA',
    wide:['4fr 1fr 2fr','WWT/WWN/WWC/A..','auto auto 1fr auto'],
    narrow:[single,'T/N/W/A/C','auto auto auto auto auto'],
    roles:{W:'Two or three assembled pieces inside one surface',A:'Move a piece by button as well as by drag'},
    rules:{T:quiet,N:vertical+up,C:down,A:rail, 'W :is(img,svg)':hung('72svh','left')},
    small:{N:'flex-direction: row;','W :is(img,svg)':hung('51svh')}
  },
  stage:{
    cue:'Line up the prop and the title across the stage floor.',
    level:[6.9,10.6], order:'NTWCA',
    wide:['1fr 5fr 2fr','NWW/.TC/.TA','1fr auto auto'],
    narrow:['2fr 3fr','TT/WW/NC/AA','auto 1fr auto auto'],
    roles:{W:'One complete performance pose with the prop visible'},
    rules:{
      T:strong+up,N:up,C:up,W:down,
      'W :is(img,svg,video)':film+' max-block-size: 61svh; object-fit: contain; object-position: center bottom;'
    },
    small:{T:middle,N:vertical,'W :is(img,svg,video)':'max-block-size: 49svh;'}
  },
  peek:{
    cue:'Direct the gaze past the choice toward its result.',
    level:[4.7,9.7],order:'NTCWAS',
    wide:['2fr 3fr 2fr','N.S/.TS/.A./W.C','auto 1fr auto auto'],
    narrow:['minmax(7rem,3fr) 4fr','NS/TT/AA/WC','auto auto auto auto'],
    roles:{W:'Small observer at the edge',S:'Target of the gaze',A:'The action that changes the target'},
    rules:{
      N:vertical+up,T:quiet+middle+down,A:middle,C:right+down,W:down,S:up,
      'W :is(img,svg)':hung('18svh','left'),'S :is(img,svg)':hung('39svh','right')
    },
    small:{N:sideMenu,T:middle,C:down,A:middle,
      'W :is(img,svg)':hung('12svh','left'),'S :is(img,svg)':hung('29svh','left')}
  },
};

// A shared full scene replaces the W area only on wide screens. The foreground
// is still in flow so long words, translation and zoom can all grow the view.
const anchors = {
  'low-left': {
    map:['4fr 1fr 2fr','..N/TT./C.A','1fr auto auto'],
    align:{N:vertical+up+right,T:down,C:down,A:right+down}
  },
  'low-right': {
    map:['2fr 3fr 2fr','..N/.TT/.CA','1fr auto auto'],
    align:{N:up+'justify-content: end;',T:right+down,C:right+down,A:right+down}
  },
  'mid-left': {
    map:['1fr 3fr 2fr','N../TT./CC./AA./...','1fr auto auto auto 1fr'],
    align:{N:vertical+up,T:down+'justify-self: start;',A:up}
  },
  'mid-right': {
    map:['2fr 1fr 3fr','.../..T/..C/..A/..N','1fr auto auto auto 1fr'],
    align:{N:down+right,T:down+right,C:right,A:up+right}
  },
  'high-right': {
    map:['2fr 2fr 1fr','NTT/.CC/..A','auto auto 1fr'],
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
    'low-right':['1fr 2fr','WW/TT/AA/CC/NN',gap+' auto auto auto auto',{
      T:right+'max-inline-size: 78vw; padding-bottom: 0;',C:right,N:spread,W:'margin-left: 9vw;'
    }],
    'mid-left':['66fr 34fr','NN/WW/T./C./../AA','auto 1fr auto auto 1fr auto',{
      W:'grid-row: 2 / 6; margin-left: 23vw;',T:paper+'padding-bottom: 0; justify-self: stretch;',C:paper+'justify-self: stretch;',A:right,
      'W :is(img,svg,video,canvas)':'object-position: 40% 50%;'
    }],
    'mid-right':['34fr 66fr','WW/.T/.C/.A/../NN','1fr auto auto auto .8fr auto',{
      W:'grid-row: 1 / 6; margin-right: 34vw;',T:box+paper,C:box+paper+'padding-block: 0;',A:box+paper,
      'W :is(img,svg,video,canvas)':'object-position: 60% 50%;'
    }],
    'high-right':['1fr 1fr 2fr','.TT/.CC/WWW/NNA',top,{
      W:'grid-row: 1 / 4;',T:paper+box,C:paper+box+'padding-top: 0;',N:vertical+'padding-right: 0;',A:right+'padding-left: .5rem;'
    }],
    'low-center':[single,'N/W/T/C/A','auto '+gap+' auto auto auto',{
      W:'margin-inline: var(--space);',T:center,C:center+'padding-block: 0;',A:center
    }],
    'high-center':['1fr 1fr','TT/CC/WW/NA',top,{
      T:center,C:center+'padding-top: 0;',A:right+'padding-left: .5rem;',N:vertical+'padding-right: 0;'
    }],
    'high-left':['2fr minmax(min-content,1fr)','TN/CN/WW/AA',top,{
      T:'padding: var(--space) .55rem 0 var(--space); justify-self: stretch;',N:vertical+right+'align-items: end; padding-left: 0; overflow-wrap: break-word; max-inline-size: 41vw; box-sizing: border-box;',W:'margin-right: var(--space);',A:right
    }]
  }[position];
  const [cols,areas,rows,patch]=phone;
  const phoneSize=position.endsWith('center')?size:position.startsWith('mid')?8.2:position==='high-left'?8.9:9.6;
  const small={
    page:paper+ink+'padding: 0; gap: 0; min-block-size: 94svh;',
    N:reset+'flex-direction: row; align-items: center; justify-self: stretch;'+spread+edge,
    T:reset+edge+'overflow-wrap: break-word; box-sizing: border-box; max-inline-size: 92vw;',C:reset+edge,A:reset+edge,
    W:'margin: 0; min-block-size: 0; z-index: -1;'
  };
  for(const [k,v]of Object.entries(patch))small[k]=(small[k]||'')+v;
  return {
    cue,level:[wide,phoneSize],wide:map,narrow:[cols,areas,rows],
    order:areas.indexOf('N')<areas.indexOf('A')?'NTCWA':'TCWAN',
    roles:{W:'Full scene with alternative text. No interactive children. Set the crop at both sizes.'},
    rules:{
      page:'min-block-size: 100svh;',
      ...align,T:(id==='macro'?quiet:strong)+align.T,
      W:bleed+' margin: calc(-1 * var(--space)); z-index: -1;',
      'W :is(img,svg,video,canvas)':cover
    },
    small
  };
}
