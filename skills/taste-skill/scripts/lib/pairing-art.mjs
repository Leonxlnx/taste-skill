// Original drawings for the offline scene study. Only the rim is used on the site.
import './help.mjs';

const image=(w,h,content)=>'data:image/svg+xml;base64,'+Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+content+'</svg>').toString('base64');

export function rim(seed){
  const marks=[
    'M242 29q3 -10 9 -3t10 -3M267 29h.8',
    'M242 36q1 -16 17 -16Q258 34 242 36Z',
    'M240 21l8 13 9 -13 8 13',
    'M243 30q6 -15 12 -6t-7 8M263 29h.5',
    'M242 19l4 16M251 19l4 17M260 20l4 15'
  ];
  const d=marks[(seed>>>5)%marks.length];
  const stroke='<g fill="none" stroke="black" stroke-linecap="round" stroke-linejoin="round">';
  const band=Array.from({length:36},(_,i)=>
    '<path transform="rotate('+10*i+' 250 250)" stroke-width="'+(2.6+i%3*.45)+'" d="'+d+'"/>');
  return image(500,500,stroke+
    '<path stroke-width="2.8" d="M250 11 C382 11 488 118 488 251 S382 489 250 489 S11 381 11 249 S118 10 251 11Z"/>'+
    '<path stroke-width="2.1" d="M250 43 C362 42 457 134 457 250 S366 456 250 456 S42 365 43 249 S137 44 252 43Z"/>'+
    band.join('')+'</g>');
}

export function lunch(index){
  const citrus=!!index;
  const bits=['<path d="M0 0h400v400H0z" fill="'+(citrus?'#f7be6d':'#d39b66')+'"/>'];
  const gold=citrus?'#ff8b21':'#d33413';
  for(let i=0;i<17;i++){
    const a=2.4*i,r=Math.sqrt(i)*51,x=200+Math.cos(a)*r,y=200+Math.sin(a)*r;
    bits.push('<g transform="translate('+x+' '+y+') rotate('+i*23+') scale('+(1-i%4*.061)+')">'+
      '<ellipse cx="0" cy="6" rx="72" ry="69" fill="#723021" opacity=".34"/>'+
      '<ellipse rx="72" ry="70" fill="'+(citrus?'#fff5cd':'#bd2714')+'"/>'+
      '<circle r="65" fill="'+gold+'"/>');
    for(let n=0;n<9;n++){
      const fill=citrus?(n%2?'#e3421c':'#f96b1c'):(n%2?'#fe401d':'#e62b14');
      bits.push('<g transform="rotate('+40*n+')"><path d="M-1 -5L-19 -54Q0 -65 19 -54L4 -6Q2 -3 -1 -5Z" fill="'+fill+'"/>'+
        '<path d="M-4 -15Q-7 -59 -3 -53L4 -16" opacity=".28" fill="#fff5c3"/>'+
        '<ellipse cy="-36" cx="8" rx="2.5" ry="5" fill="#ffe393"/></g>');
    }
    bits.push('</g>');
  }
  for(let i=0;i<24;i++){
    const x=(i*71)%385,y=(i*171)%390;
    bits.push('<g transform="translate('+x+' '+y+') rotate('+i*99+')">'+
      '<path d="M0 0Q-30 -37 8 -58Q34 -19 0 0" fill="'+(i%2?'#27562a':'#74872e')+'"/>'+
      '<path d="M0 1L7 -49" stroke="#afbc4f" stroke-width="2"/></g>');
  }
  const label=citrus?'#f29a64':'#ffd93a';
  const jar='<path fill="#54552a" d="M58 6H122V79C122 104 167 105 167 159V455Q167 474 139 474H41Q13 474 13 455V159C13 105 58 104 58 79Z"/>'+
    '<path d="M53 3Q89 0 127 3V50H53Z" fill="#202c1c"/>'+
    '<path d="M58 7H122M55 41H125" stroke="#bea76e" stroke-width="4"/>'+
    '<path d="M13 163Q90 155 167 163V404Q90 412 13 404Z" fill="'+label+'"/>'+
    '<path d="M48 281Q70 196 133 212Q116 297 48 281M64 334Q77 274 137 277Q121 350 64 334" fill="#2c3c22"/>'+
    '<path d="M69 51V91C69 114 28 120 28 159V451Q28 460 38 460" fill="none" stroke-width="11" stroke="white" opacity=".19"/>'+
    '<path d="M145 145V445M153 153V448" stroke="#23210d" stroke-width="6" opacity=".2"/>';
  return [image(400,400,bits.join('')),image(180,480,jar)];
}
