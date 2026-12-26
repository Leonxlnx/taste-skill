// Original drawings in the local preview. The template contains no stock art.
import './help.mjs';

export function preview(day,i,side=0){
  const [sky,light,hill,land,sea,shade,ink]=day?
    ['427eb2','ffe8ba','839899','1a4c55','5599a5','0b4950','142938']:
    [['171935','ed755b','573345','232033','292136','212236','0b1124'],
     ['475484','ffb484','985956','534461','8b5575','343053','18142c'],
     ['130b25','a44b55','552a4b','281c38','2d1f39','1c162b','110f24'],
     ['1f335d','deb395','6c6482','212f4f','63607f','1e3453','1c1d32']][i];
  const grad=(id,a,b)=>'<linearGradient id="'+id+'" x2="0" y2="100%"><stop stop-color="#'+a+'"/><stop offset="1" stop-color="#'+b+'"/></linearGradient>';
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(c.startsWith('url')?c:'#'+c)+'"/>';
  const path=(d,c)=>'<path d="'+d+'" fill="#'+c+'"/>';
  let art='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs>'+grad('a',sky,light)+grad('b',sea,shade)+'</defs>'+
    rect(0,0,1600,790,'url(#a)')+'<circle cx="'+(day?914:706)+'" cy="366" r="'+(day?67:123)+'" fill="#ffefc0"/>'+
    path('M0 180L130 290 304 245 428 374 548 319 694 477 820 464 892 520 1072 357 1151 387 1410 189 1600 241V712H0Z',hill)+
    path('M0 244L128 389 200 406 521 517 692 549 980 566 1223 427 1311 402 1326 302 1432 338 1600 200V682H0Z',land)+
    rect(0,625,1600,375,'url(#b)');
  let seed=861+i;
  const r=n=>Math.floor((seed=Math.imul(seed,1664525)+1013904223>>>0)*n/4294967296);
  if(day||i%2===1){
    for(let n=0;n<200;n++)art+=rect(r(1600),627+r(370),r(100)+4,1+r(4),n%3?'ffffff40':ink+'55');
    for(let n=0;n<41;n++)art+=rect(892+r(80),627+r(262),r(93)+5,1+r(6),'ffeebd88');
    if(day)art+=(side?'<g transform="translate('+(side>0?370:-345)+')">':'')+path('M780 390L781 671H835Z M772 435L767 671H708Z','fffee9')+
      path('M691 679H842L827 692H715Z M775 383H779V682H775Z',ink)+
      path('M705 695H830L821 706H727ZM722 711H814L762 715Z',shade)+(side?'</g>':'');
    else art+=path('M435 689H1046L998 743H520Z M523 603H964V690H523Z M601 567H919V620H601Z M710 493H741V602H710Z',ink)+
      Array.from({length:11},(_,n)=>rect(572+n*32,626,23,19,n===4?light:'ffe5b1')).join('')+
      Array.from({length:15},(_,n)=>rect(505+r(425),748+r(150),55+r(115),2+r(8),ink+'92')).join('');
  }else{
    for(let n=0;n<42;n++){
      const x=n*41,y=392+r(185);
      art+=rect(x,y,48,655-y,land);
      for(let j=0;j<6;j++)if(r(9)>4)art+=rect(x+15,y+12+j*24,9,10,'ffc273');
    }
    for(let n=0;n<7;n++)art+=rect(n*240,888,174,12,'ffc790');
    art+=path('M491 545Q491 505 521 505H995Q1034 505 1042 550L1062 708H491Z',i?'6a5d95':'a82b32')+
      rect(485,681,585,51,ink)+rect(515,630,550,13,light)+
      Array.from({length:9},(_,n)=>rect(517+n*56,540,48,73,n===5?land:'ffdf9a')).join('')+
      '<g fill="#'+ink+'"><circle cx="595" cy="721" r="52"/><circle cx="939" cy="721" r="52"/></g>'+
      path('M1075 683L1550 824H1159Z','fff38955');
  }
  return 'data:image/svg+xml;base64,'+Buffer.from(art+'</svg>').toString('base64');
}
