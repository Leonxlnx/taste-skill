// An accordion on wheels. Bellows extend by the exact displacement of
// the front axle. The wheel's arc length equals the distance it travels.
import './help.mjs';
import { path as p, line as l, oval as e, joint as g } from './mascot-rig.mjs';

export function bellows(){
  const ink=0,lime=1,ivory=2,red=3,gold=4,leaf=5;
  const travel=[8,-34,153,119,130],length=144,radius=49;
  function wheel(x){
    return [
      e(ink,x,270,radius),e(ivory,x,270,37),e(red,x,270,32),
      p(gold,`M${x-6} 241 Q${x} 238 ${x+6} 241 L${x+4} 258 L${x-4} 258 Z`),
      p(gold,`M${x-4} 281 L${x+5} 281 L${x+11} 298 L${x-10} 298 Z`),
      e(ink,x,270,14),e(ivory,x,270,7),e(ivory,x-22,270,4),e(ivory,x+22,270,4)
    ];
  }
  const folds=Array.from({length:8},(_,i)=>{
    const x=254+i*18;
    return [
      p(ink,`M${x} 144 L${x+9} 129 L${x+18} 144 L${x+18} 239 L${x+9} 254 L${x} 239 Z`),
      p(i%2?gold:ivory,`M${x+2} 147 L${x+8} 137 L${x+8} 246 L${x+2} 236 Z`),
      p(red,`M${x+11} 142 L${x+16} 151 L${x+16} 233 L${x+11} 242 Z`)
    ];
  }).flat();
  return {
    id:'bellows',name:'Concertina',width:830,height:366,
    frames:[0,8,14,24,31,37],
    colors:['#151c1c','#b9dd45','#fff7db','#f35132','#ffc62b','#087568'],
    parts:[
      g('tail',190,214,{r:[6,19,-14,9,1]},
        p(leaf,'M181 242 L108 212 L92 180 L64 179 L59 153 L36 144 L45 129 L26 107 L42 84 L91 141 L186 171 Z',ink,5),
        p(lime,'M211 259 C97 266 13 187 38 66 Q72 169 178 170 L221 240 Z',ink,6),
        l(ink,5,'M81 224 L96 204'),
        l(ink,5,'M62 205 L77 189'),
        l(ink,5,'M49 183 L60 172')
      ),
      g('folds',254,190,{sx:travel.map(n=>1+n/length),sy:[1.02,1.08,.94,1.04,1]},folds),
      p(leaf,'M142 164 L155 131 L178 148 L211 103 L232 143 L263 117 L258 181 Z',ink,6),
      p(lime,'M265 148 L266 245 Q217 277 151 257 C106 242 114 136 187 142 Z',ink,6),
      p(gold,'M251 138 L272 138 L272 251 L251 251 Z',ink,6),
      l(ink,4,'M260 184 L260 206'),
      e(leaf,172,171,8),e(leaf,191,185,5),e(leaf,208,169,10),
      ...wheel(208),
      g('front',440,270,{x:travel},
        p(leaf,'M392 151 L419 136 L600 204 Q587 269 499 274 L390 250 Z',ink,6),
        p(ink,'M429 218 Q558 204 637 196 Q595 251 504 250 L447 237 Z'),
        p(red,'M508 233 Q552 208 578 232 Q559 248 506 247 Z'),
        p(lime,'M451 228 C507 249 583 255 633 208 Q634 274 499 274 L451 252 Z',ink,6),
        p(gold,'M386 136 L407 136 L407 250 L386 250 Z',ink,6),
        l(ink,4,'M396 178 L396 206'),
        g('snout',434,202,{r:[-5,4,-18,-9,-12],y:[0,1,-1,0,0]},
          p(leaf,'M441 148 Q419 80 466 77 Q497 74 499 128 Z',ink,6),
          p(ivory,'M461 183 L478 221 L494 201 L510 228 L534 204 L554 229 L579 201 L601 224 L623 196 L625 164 Z',ink,5),
          p(lime,'M414 208 L414 155 Q414 119 450 111 Q509 84 536 146 Q584 153 624 136 Q658 133 649 170 Q631 214 520 203 Q467 196 414 208 Z',ink,7),
          g('eye',475,129,{sy:[1.13,.14,1.15,.88,1],x:[3,-5,4,-1,0]},
            e(ink,475,124,38,41),e(ivory,475,124,32,35),
            e(ink,489,125,14,24),e(ivory,493,116,4)
          ),
          e(leaf,443,179,8),e(leaf,459,175,4),
          e(ink,620,157,11,7),e(ink,633,146,4),
          l(ink,5,'M561 163 Q584 165 594 159')
        ),
        g('roller',443,270,{r:travel.map(n=>180*n/(Math.PI*radius))},wheel(443))
      )
    ]
  };
}
