// A scallop in a painted toy theatre. The front rim stays in place.
// The ribs share a hinge, the pearl and the two pupils have different timing.
import './help.mjs';
import { path as p, line as l, oval as e, joint as g } from './mascot-rig.mjs';

export function shell(){
  const ink=0,sea=1,foam=2,apricot=3,red=4,white=5;
  function reflected(d){
    let x=false;
    const flip=n=>{x=!x;return x?String(600-Number(n)):n;};
    return d.replace(/\d+(?:\.\d+)?/g,flip);
  }
  const both=(...pieces)=>[...pieces,...pieces.map(a=>({...a,d:reflected(a.d)}))];
  const ridge='M75 275 Q36 226 70 203 Q47 149 108 142 Q108 83 180 95 Q198 44 260 65 Q300 18 340 65 Q402 44 420 95 Q492 83 492 142 Q553 149 530 203 Q564 226 525 275 Q329 385 75 275 Z';
  const low='M94 284 Q74 341 137 346 Q143 393 212 384 Q240 429 300 402 Q360 429 388 384 Q457 393 463 346 Q526 341 506 284 Q338 327 94 284 Z';
  const bubble=(name,x,y,r,left)=>g(name,x,y,{
    y:[18,24,10,-8,-24,0],x:[0,0,0,left?-8:8,left?-10:10,0],
    alpha:[0,0,0,1,.6,0],sy:[.1,.1,.1,1,.8,.1],sx:[.1,.1,.1,1,.8,.1]},
    e(sea,x,y,r),e(white,x-r/4,y-r/4,r*.58));
  return {
    id:'shell',name:'Scallop',width:600,height:460,
    frames:[0,11,18,34,41,49],
    colors:['#13345b','#048784','#87dfc7','#ffcf98','#ed563a','#fffbea'],
    parts:[
      g('lid',300,292,{sy:[.56,.69,.40,1.06,.96,1],sx:[.97,.99,.95,1.04,.99,1]},
        p(ink,ridge,ink,11),p(sea,ridge),
        ...both(
          p(foam,'M261 64 Q203 52 183 97 Q194 143 301 296 Q264 178 261 64 Z'),
          p(foam,'M110 144 Q56 146 71 203 Q124 224 279 284 Q169 209 110 144 Z'),
          p(foam,'M63 230 Q59 249 78 271 L201 280 Z'),
          p(ink,'M261 64 Q240 78 250 97 Q261 221 301 299 Q278 231 273 132 Q270 48 298 47 Q278 47 261 64 Z'),
          p(ink,'M180 96 Q163 106 197 163 L291 285 Q211 123 180 96 Z'),
          p(ink,'M108 143 Q106 164 152 199 L275 282 Q167 190 108 143 Z'),
          p(ink,'M70 203 Q82 231 257 279 Q109 221 70 203 Z'),
          p(white,'M203 93 Q213 73 230 76 L236 102 Q220 100 216 114 Z'),
          p(white,'M98 161 L118 183 L103 194 L81 178 Q85 163 98 161 Z'),
          l(foam,6,'M144 116 Q146 123 157 133'),
          l(foam,6,'M176 154 L193 180')
        ),
        p(foam,'M300 78 L310 126 L300 184 L290 126 Z'),
        e(white,300,65,6)
      ),
      g('bowl',300,283,{sy:[1.08,.81,1.03,1,1],sx:[1,1,1,1,1]},
        e(ink,300,276,243,76),e(sea,300,278,229,64),e(ink,300,284,218,49),
        e(foam,126,259,7),e(foam,461,258,6)
      ),
      g('pearl',300,286,{y:[43,24,83,-25,4,-4],sx:[.98,.97,1.13,.93,1.04,1],sy:[.96,.97,.74,1.09,.97,1],r:[0,5,-4,3,-7,4]},
        p(apricot,'M298 128 C424 128 421 311 310 317 C182 324 167 140 298 128 Z',ink,7),
        p(white,'M304 129 C398 133 401 271 306 288 C193 313 171 124 304 129 Z'),
        g('gaze',300,226,{x:[8,-2,-12,7,5],y:[-4,9,-3,4,0],sy:[1.05,.11,.95,1.04,1]},
          e(ink,267,220,12,22),e(ink,331,220,12,22),
          e(white,271,211,4),e(white,335,211,4)
        ),
        e(red,241,245,14,7),e(red,354,245,14,7),
        l(ink,5,'M288 249 Q297 260 308 249')
      ),
      p(ink,low,ink,11),p(sea,low),
      ...both(
        p(foam,'M143 322 Q134 376 213 380 Q243 342 283 312 Z'),
        p(ink,'M143 320 Q155 345 293 315 Q198 359 149 339 Z'),
        p(ink,'M212 384 Q222 346 285 316 Q235 348 221 382 Z'),
        p(ink,'M137 346 L143 314 L159 319 L145 353 Z'),
        l(white,6,'M162 347 L178 351'),
        l(white,6,'M187 356 L190 356')
      ),
      p(ink,'M57 276 C98 313 504 313 543 276 C535 356 65 356 57 276 Z'),
      p(foam,'M70 291 C120 319 480 319 530 291 C480 342 120 342 70 291 Z'),
      g('clasp',300,326,{sy:[1.1,.68,1.12,.97,1],r:[5,-7,13,-6,0]},
        p(red,'M300 296 C266 264 234 306 256 329 L300 364 L344 329 C366 306 334 264 300 296 Z',ink,7),
        l(apricot,7,'M263 308 Q265 300 276 300')
      ),
      bubble('spray',66,104,17,true),bubble('foam',522,76,15,false),bubble('droplet',560,129,9,false)
    ]
  };
}
