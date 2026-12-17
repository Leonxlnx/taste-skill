// Fitted paper objects can use different amounts of the page from a
// screenshot, film or real comparison. Apply these plans before measuring
// type and menu. Never crop an actual product to make room for a control.
import './help.mjs';

const left='justify-self: start; text-align: start;';
const spread='justify-content: space-between;';
const single='minmax(0, 1fr)';
const plans={
  viewport:{
    cue:'Hold the name, purpose and action together above the movement.',
    fit:0,level:[7.5,11.4],
    wide:['1fr 8fr 1fr','NNN/.T./.C./.A./WWW','auto auto auto auto 1fr'],
    rules:{N:spread,W:'align-self: center;','W img':'max-block-size: 45svh;'},
    small:{page:'min-block-size: min(94svh,178vw);',T:'',C:'',A:'','W img':'max-block-size: 44svh;'}
  },
  instrument:{
    level:[6.6,12.7],
    narrow:[single,'N/T/C/A/W','auto auto auto auto 1fr'],
    rules:{
      page:'column-gap: clamp(2rem,5vw,6rem);',
      N:'align-self: start; flex-flow: column; justify-self: start; align-items: start;',
      W:'display: grid; align-content: center; align-self: stretch;'
    },
    small:{
      page:'min-block-size: min(94svh,192vw);',
      W:'min-block-size: 0;',N:'flex-flow: row wrap; justify-self: stretch; align-items: center; '+spread
    }
  },
  window:{
    level:[5.25,10.6],fit:0,
    narrow:[single,'N/W/T/C/A','auto 1fr auto auto auto'],
    rules:{A:left,'W img':'max-block-size: min(80svh,54vw);'},
    small:{page:'min-block-size: min(92svh,192vw);','W img':'max-block-size: 53svh;'}
  },
  showcase:{
    level:[7,12.2],
    wide:['2fr 3fr','NN/TW/CW/CA','auto 1fr auto auto'],
    rules:{page:'column-gap: 3vw;',A:'justify-self: center; text-align: center;', 'W img':'max-block-size: 66svh; margin-inline: auto;'},
    small:{A:left,T:'margin-block-start: .1em;'}
  },
  afterimage:{
    cue:'Pair a small ink study with the full result.',
    level:[5.6,12],
    wide:['4fr 6fr','NS/WS/TS/CS/AS','auto 1fr auto auto auto'],
    narrow:[single,'T/C/A/W/S/N','auto auto auto 1fr 1fr auto'],
    rules:{
      page:'column-gap: 3vw;',T:'line-height: 1.05;',C:'',A:left,
      'W img':'object-fit: contain; object-position: center bottom;',
      'S img':'object-fit: contain; object-position: center;'
    },
    small:{
      page:'min-block-size: min(94svh,208vw);',C:'',A:left,N:spread,
      W:'min-block-size: 24svh;',S:'min-block-size: 24svh;',
      'W img':'object-position: center;','S img':'object-position: center;'
    }
  },
  track:{
    cue:'Let a close view of the same motion run off the edge.',
    level:[6.6,10.8],
    wide:['1fr 1.25fr','NW/.W/TW/CW/AW/SS','auto 1fr auto auto auto auto'],
    narrow:[single,'N/W/T/C/A/S','auto 1fr auto auto auto auto'],
    rules:{
      page:'column-gap: 3vw; row-gap: clamp(.85rem,1.55vw,2rem);',
      N:'align-self: start; max-inline-size: fit-content;',
      'W img':'margin-inline: auto; max-block-size: 62svh;',
      S:'display: grid; position: relative; overflow: clip; grid-template-columns: minmax(0,1fr); place-items: center; margin: 1.25rem calc(-1 * var(--space)) calc(-1 * var(--space));',
      'S img':'inline-size: 100%;'
    },
    small:{
      page:'min-block-size: min(92svh,180vw);',N:'max-inline-size: none; '+spread,
      'W img':'max-block-size: 42svh;',
      'S img':'inline-size: max(100%,680px); max-inline-size: none;'
    }
  }
};

export function layout(id,base){
  const plan=plans[id];
  if(!plan)return base;
  return {...base,tall:0,...plan,rules:{...base.rules,...plan.rules},small:{...base.small,...plan.small}};
}
