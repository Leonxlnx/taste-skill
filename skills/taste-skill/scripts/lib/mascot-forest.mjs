// A nocturnal silk moth. Each forewing turns about its own shoulder.
// Negative scale carries the far half of the design without duplicating paths.
import './help.mjs';
import { path as p, line as l, oval as e, joint as g } from './mascot-rig.mjs';

export function moth(){
  const ink=0,paper=1,honey=2,night=3;
  function half(left) {
    const sign=left?1:-1,s=left?'Left':'Right';
    const flip=row=>row.map(v=>v*sign);
    const fringe=Array.from({length:8},(_,i)=>{
      const x=312-9*i,y=120-10*i;
      return l(ink,3.8,`M${x+3} ${y+4} Q${x-8} ${y+1} ${x-18} ${y-2}`);
    });
    const tail=g('lower'+s,330,215,{
      sx:flip([.54,.72,.44,.95,1.05,1]),sy:[.78,.86,.81,.94,1.01,1],
      r:flip([-16,-13,-22,5,-4,0])},
      p(ink,'M328 194 Q324 275 282 318 Q301 408 235 434 Q257 400 231 345 C181 373 125 311 141 255 Q87 276 91 206 Z'),
      p(paper,'M314 237 C288 289 276 302 260 316 L269 300 L249 320 L254 305 C179 382 130 271 164 233 Z'),
      p(night,'M291 245 C279 315 184 354 160 264 L185 257 L201 280 L198 254 Z'),
      p(honey,'M206 260 L243 245 L233 303 Q207 298 206 260 Z'),
      l(ink,5,'M213 271 Q213 298 195 324'),
      l(ink,5,'M275 256 L248 319'),
      l(paper,3,'M250 335 Q275 355 254 408'),
      e(paper,237,321,4.2),e(paper,184,314,3.3),e(paper,263,301,4.1)
    );
    const upper=g('upper'+s,330,202,{
      sx:flip([.51,.64,.41,1.02,.92,1]),sy:[.81,.94,.75,1,1.03,1],
      r:flip([-58,-42,-71,5,-6,0])},
      p(ink,'M328 202 C258 145 179 56 41 59 Q29 67 52 102 L47 101 L58 115 L51 113 Q59 150 85 168 L77 168 Q130 219 165 205 Q151 221 123 217 Q135 261 207 255 L198 266 Q272 261 329 232 Z'),
      p(paper,'M302 197 C229 134 172 76 60 69 C107 82 182 109 217 162 L198 151 Q211 161 219 194 Q205 177 191 172 Q215 213 169 221 Q182 238 220 234 L212 243 Q258 236 302 215 Z'),
      p(night,'M279 195 Q248 164 186 122 L214 160 L209 159 L229 200 Q229 221 208 226 Q255 221 279 195 Z'),
      p(paper,'M69 91 C133 102 173 121 184 171 Q184 206 145 201 Q87 191 69 91 Z'),
      p(honey,'M84 114 Q101 104 153 126 L165 136 L99 146 Z'),
      p(ink,'M105 118 Q125 110 147 125 C184 141 184 190 145 193 C114 197 84 150 105 118 Z'),
      p(honey,'M139 127 C136 163 154 173 169 165 Q161 192 137 183 C109 177 104 138 139 127 Z'),
      p(ink,'M49 73 L167 127 Q98 88 49 73 Z'),
      l(ink,5,'M217 231 Q241 204 257 175'),
      l(ink,4,'M268 238 L287 192'),
      l(paper,4,'M183 245 L165 234'),
      l(honey,4,'M294 228 L308 213'),
      e(paper,164,159,4),e(honey,91,157,4),e(honey,178,211,4.5),
      e(paper,226,250,3.2),e(paper,237,248,3.1),e(paper,249,245,2.7)
    );
    const antenna=g('plume'+s,330,172,{
      sx:flip([1,1,1,1,1,1]),r:flip([0,8,-14,18,-7,4])},
      p(ink,'M327 172 Q314 66 221 45 Q286 82 327 172 Z'),
      fringe,
      l(ink,4,'M316 128 Q269 88 225 48')
    );
    return [tail,upper,antenna];
  }
  const a=half(true),b=half(false);
  return {
    id:'moth',name:'Night moth',width:660,height:466,
    frames:[0,10,20,43,50,59],
    colors:['#191928','#fff5dc','#f9b72a','#42425b'],
    parts:[
      g('flight',330,214,{y:[-4,9,-9,4,0]},
        a[0],b[0],
        g('abdomen',330,218,{sy:[1.05,.96,1.07,.945,1]},
          p(ink,'M307 226 Q304 302 330 383 Q356 302 353 226 Z'),
          ...Array.from({length:6},(_,i)=>{
            const w=17-i*1.6,y=260+i*16;
            return p(i===2?honey:paper,`M${330-w} ${y} Q330 ${y+6} ${330+w} ${y} Q330 ${y+18} ${330-w} ${y} Z`);
          })
        ),
        a[1],b[1],a[2],b[2],
        p(ink,'M309 170 L298 161 L305 182 L295 179 Q303 206 300 232 L307 223 L308 248 L316 238 L329 264 L342 238 L352 248 L353 223 L360 232 Q358 206 365 179 L355 182 L362 161 L351 170 Q327 127 309 170 Z'),
        e(honey,330,177,10,15),e(ink,330,170,7,9),
        l(paper,4,'M311 189 L321 224'),l(paper,4,'M349 189 L339 224'),
        e(paper,330,238,3.5)
      )
    ]
  };
}
