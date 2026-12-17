// An original scene for the editor only. The site export carries no artwork.
// The lantern at (756,176) is the same registration point in every view.
import './help.mjs';

export const crossing='M339 632 C481 674 716 626 616 582 S378 549 449 519 Q474 502 588 495';

export function coast(mode='day') {
  const night=mode!=='day';
  const [ink,shade,slate,mist,paper,gold,red,rust,rock,leaf]=night?
    ['#050f26','#0a2141','#32507b','#547696','#a6bde1','#ffe498','#c63b30','#761c2c','#143554','#16495b']:
    ['#112833','#174957','#548688','#98b9ad','#fff2c8','#ffca68','#fa4b2d','#ad3025','#336875','#4e8980'];
  const wrap=body=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A sailboat and a lighthouse at ${night?'night':'sunset'}" width="1200" height="800" viewBox="0 0 1200 800">${body}</svg>`;
  const path=(d,c,more='')=>`<path fill="${c}" d="${d}"${more}/>`;
  const group=(body,t)=>`<g transform="${t}">${body}</g>`;
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const graduate=(id,a,b,across=false)=>`<linearGradient id="${id}"${across?'':' x2="0" y2="1"'}><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const sun=night?'#ffe9b0':'#ff5d30';
  const beam=`<defs>
    <linearGradient id="beam"><stop stop-color="#ffe390" stop-opacity=".04"/><stop offset=".58" stop-color="#ffd169" stop-opacity=".35"/><stop offset="1" stop-color="#fffab4" stop-opacity=".95"/></linearGradient>
    <radialGradient id="aura"><stop stop-color="#ffffc2"/><stop offset=".24" stop-color="#ffde6e" stop-opacity=".61"/><stop offset="1" stop-color="#ffae24" stop-opacity="0"/></radialGradient>
    </defs>`+
    path('M756 171 0 247V549L756 181Z','url(#beam)')+path('M756 176 0 363V383Z','url(#beam)')+
    circle(756,176,100,'url(#aura)')+circle(756,176,10,'#fffed8');
  if(mode==='beam')return wrap(beam);
  let seed=127;
  const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const defs=`<defs>${
    graduate('sky',night?'#07122d':'#7ec0bf',night?'#3c6891':'#fff0c1')+
    graduate('sea',night?'#47799d':'#93cebe',night?'#0c254f':'#197180')+
    graduate('wall',night?'#a7c7da':'#fffae4',night?'#436087':'#eed6a5',true)
  }<radialGradient id="glimmer"><stop stop-color="#fff5a5" stop-opacity=".64"/><stop offset="1" stop-color="#ffdd70" stop-opacity="0"/></radialGradient></defs>`;
  // A low ridge cuts across the sun. Keep the span under the lamp clear.
  const sky=path('M0 0H1200V484H0Z','url(#sky)')+(night?
    repeat(73,()=>circle(Math.round(random()*1200),Math.round(random()*341),random()>.84?1.9:.9,paper))+
    path('M247 99a41 41 0 1 0 58 52 43 43 0 0 1-58-52',sun):
    circle(283,325,113,sun))+
    '<g opacity="'+(night?.13:.7)+'">'+
    path('M0 226Q37 218 88 224L48 228 253 235 146 236 77 233 0 239ZM391 285Q490 280 543 286L694 294H541ZM868 298 935 290 995 292 1200 264V273L1090 287 1055 287 1131 292ZM0 354Q142 347 303 357L134 362 0 359ZM141 377 252 371H438L359 375Z',paper)+'</g>'+
    path('M0 331 72 352 139 381 200 388 219 407 307 421 377 404 395 406 426 388 463 378 491 389 558 415 630 424 758 391 1011 346 1200 298V477H0Z',mist)+
    path('M0 381 99 401 143 426 296 442 331 457H0ZM428 472 461 447 506 438 539 418 610 394 650 387 704 382 718 390 1200 316V487H410Z',slate)+
    path('M0 444H188L245 451H106ZM195 457H502L489 462Z',paper,' opacity=".5"');
  const sea=path('M0 466H1200V800H0Z','url(#sea)')+
    path('M0 466H1200V470H0Z',paper,' opacity=".45"')+
    path('M0 503Q138 504 249 496L104 509 0 512ZM0 540Q151 529 347 536L206 541 120 557H0ZM313 556Q517 524 692 528L959 640 1200 702V800H0V713L204 682 86 658 372 639 546 580 444 573Z',shade,' opacity=".33"')+
    path('M0 406 48 416 85 439 155 450 175 467 230 472 193 478 76 475 0 488Z',rock)+
    path('M0 427 30 447 60 445 84 461 138 469 26 475 0 486Z',shade)+
    path('M25 484 224 477 238 479 166 480 185 484ZM56 490H153L127 492Z',paper)+
    '<g opacity="'+(night?.6:.95)+'">'+
    repeat(112,()=>{
      const u=random(),y=472+Math.round(203*u*u),len=Math.round(4+random()*(10+u*50));
      const x=Math.round(276-len/2+(random()-.5)*(69+u*165));
      return path(`M${x} ${y}l${len} -1 -4 ${1+Math.floor(u*3)}Z`,random()>.3?(night?paper:'#fff4bb'):sun);
    })+'</g>'+
    repeat(67,()=>{
      const y=474+Math.round(random()*275),x=Math.floor(random()*811),w=Math.ceil(random()*(y-418)/3);
      return path(`M${x} ${y}l${w} -2 -6 3Z`,random()<.58?paper:slate,' opacity=".58"');
    });

  const tree=(x,y,h)=>{
    const climb='M0-102-11-67-6-69-18-46-11-48-23-21-13-24-25-3-2-8-2 0H2V-10L22-6 15-24 23-22 8-53 15-50 6-74 9-71Z';
    return group(path(climb,ink)+path('M0-102-11-67-6-69-18-46-11-48-23-21-13-24-25-3-6-13-1-26-9-24 0-51-7-48-2-67Z',shade),`translate(${x} ${y}) scale(${h/100})`);
  };
  const grove=Array.from({length:14},(_,i)=>tree(931+i*23,428-8*i,52+Math.round(random()*111))).join('');
  const ledge=path('M535 552 543 515 590 495 602 464 635 459 675 426 732 436 809 409 902 426 1012 359 1108 313 1200 315V800H990L836 657 682 607Z',rock)+
    path('M518 563 542 514 598 495 605 463 676 436 793 441 824 421 957 429 882 466 835 455 772 492 690 477 678 488 708 521 665 519 619 561Z',leaf)+
    path('M579 504 634 481 673 477 615 501 566 558 543 548ZM598 455 675 427 769 432 740 444 688 433Z',paper,' opacity=".66"')+
    path('M504 557 564 531 630 513 660 481 645 538 716 532 741 488 841 446 814 507 931 486 993 401 1119 325 1200 295V800L1057 715 929 675 869 622 670 586 626 568Z',shade)+
    path('M531 561 586 543 637 514 595 563ZM687 525 714 484 758 461 742 491 725 526ZM802 511 822 462 926 438 897 487 865 500 841 547 862 475ZM960 505 1042 360 1129 327 1008 461 1012 437Z',rock)+
    path('M612 564 713 537 739 550 771 527 778 500 815 483 803 548 859 518 895 506 942 441 942 506 1077 421 1051 501 1156 362 1200 357V800H1123L926 654 886 623 722 583Z',ink)+
    path('M522 555 586 565 685 554 644 564 753 577 698 576 839 601 604 574 465 565Z',paper)+
    path('M678 427 769 410 877 405 991 371 1069 303 1200 285V310L1028 371 991 412 865 450 787 430Z',leaf);
  const house=path('M797 367 830 330 862 368V422L799 427Z','url(#wall)')+
    path('M862 359 942 367V413L862 422Z',slate)+path('M789 374 830 324 914 325 952 369 865 373 830 337 797 376Z',rust)+
    path('M824 330 831 323 916 321 917 327 831 330 864 370Z',red)+
    path('M880 336V305H893V336Z',ink)+path('M880 305H885V336H880Z',paper)+
    path('M817 427V387H835V423Z',shade)+path('M813 385H839V389H813Z',ink)+
    path('M870 382H882V399H870ZM894 381H906V397H894ZM918 379H930V395H918Z',night?gold:ink)+
    path('M819 363H827V371H819Z',night?gold:ink)+path('M870 390H883M895 389H906M918 387H930M876 381V400M900 381V398M924 379V397','none',' stroke="'+shade+'" stroke-width="1.8"')+
    path('M870 367 904 330 908 330 874 367ZM892 366 914 344 916 347 896 366Z',red,' opacity=".65"')+
    (night?path('M815 422 807 431H849L834 422Z',gold,' opacity=".56"'):'')+
    path('M776 433 842 422 854 418 836 427 872 427 810 434Z',paper)+
    path('M775 432 836 421 943 410 993 423 852 423Z',shade);
  // Light from the left. The lantern and balcony overhang the tapered wall.
  const tower=path('M702 438H808L874 430 792 419Z',shade)+
    path('M730 210 712 434Q756 447 800 434L782 210Z','url(#wall)')+
    path('M773 213 783 438 800 434 782 211Z',slate)+
    path('M730 213H782L787 280Q756 285 725 280ZM721 341Q755 347 792 341L797 394Q756 402 716 394Z',red)+
    path('M771 213H782L787 280 776 281ZM778 343 792 341 797 394 781 396Z',rust)+
    path('M713 430 730 233 735 230 721 430Z',gold,' opacity=".24"')+
    path('M738 439V407Q748 391 758 407V440Z',ink)+path('M740 439V408Q743 400 747 403V439Z',shade)+
    path('M743 367V349H752V367ZM744 318V299H753V318ZM746 264V246H755V264Z',night?gold:ink)+
    path('M741 366H756V369H741ZM742 317H757V320H742ZM744 263H759V266H744Z',slate)+
    path('M742 348H752L747 353H745V365H742ZM743 298H753L748 303H746V316H743ZM745 245H755L750 249H748V262H745Z',rust)+
    path('M730 420H739V422H730ZM729 424H736V426H729ZM761 273H771V275H761ZM766 269H773V271H766Z',slate,' opacity=".58"')+
    path('M705 434Q754 444 806 433V443Q760 451 705 443Z',ink)+
    path('M710 428Q751 438 803 427V434Q752 444 710 434Z',slate)+
    path('M714 198H798L779 225H734Z',ink)+path('M735 225H782L784 234 734 230Z',rust)+
    path('M729 197V147H783V197Z',ink)+path('M734 190V154H778V190Z',night?gold:slate)+
    path('M749 157H760V185H749Z',ink)+
    path('M735 187V154H748V187ZM762 187V154H777L767 187Z',paper,' opacity=".68"')+
    path('M746 191V151H750V191ZM762 192V150H766V193Z',ink)+
    path('M723 147Q730 129 752 122L754 105H758L761 122Q784 129 789 147Z',red)+
    path('M757 123Q784 130 789 147H773Q771 131 757 123Z',rust)+
    path('M720 146H792V153H720ZM708 195H804V202H708Z',ink)+
    path('M715 199V181H797V199M727 196V182M785 196V182','none',' stroke="'+ink+'" stroke-width="3"')+
    path('M727 145Q734 130 752 126 738 132 735 145ZM752 145Q752 134 755 128V145Z',gold,' opacity=".7"')+
    path('M729 212H754L733 216ZM785 207H791L783 217Z',shade)+
    path('M724 203 752 204 731 208 737 222ZM709 196H737V198H709Z',slate)+
    path('M711 189H801M714 195V177M798 195V177M741 196V183M769 195V183','none',' stroke="'+ink+'" stroke-width="1.8"')+
    path('M743 185H770L761 188H742ZM721 148H765V149H721Z',mist)+
    path('M753 187L751 166 755 162 762 165V187Z',gold)+
    path('M752 167H761M752 171H761M752 175H761M752 179H761M752 183H761','none',' stroke="'+paper+'" stroke-width="2"')+
    (night?[254,309,358].map((y,i)=>circle(750-i,y,34,'url(#glimmer)')).join(''):'')+
    circle(756,108,4,ink)+(night?circle(756,176,7,'#ffffcb'):'');

  const sail=path('M221 623 431 615 414 625 549 629 331 638 353 644 292 641 318 633Z',shade)+
    path('M337 616 318 432 321 431 342 610Z',ink)+
    path('M317 461 258 600Q278 590 328 591Z',paper)+
    path('M317 462 310 568 282 592 327 592Z',mist)+
    path('M331 467Q384 494 416 587L344 594Z',red)+
    path('M331 467Q350 502 391 574L344 594Z',rust)+
    path('M338 544 387 527Q393 535 398 545L340 562Z',paper)+
    path('M320 434 272 439 285 446 321 451Z',red)+
    path('M280 610 310 595 357 592 382 608Z',paper)+
    path('M299 604 310 598 322 598V603ZM325 597 340 596V602L327 603Z',ink)+
    path('M321 454 251 601M331 467 432 597M320 444 331 467M329 467 336 463','none',' stroke="'+shade+'" stroke-width="1.3"')+
    path('M249 600Q339 615 437 595L410 624Q334 634 274 623Z',ink)+
    path('M250 600Q339 614 436 595L431 601Q344 618 256 606Z',night?gold:paper)+
    path('M265 607Q340 621 426 604L421 607Q343 625 270 611Z',red)+
    path('M277 615 296 617 282 618Z',slate)+circle(405,615,2,slate)+circle(396,617,2,slate)+
    path('M333 477 381 562 346 574ZM330 465 347 472 410 573Z',gold,' opacity=".18"')+
    path('M313 486 307 531 279 577Z',gold,' opacity=".42"')+
    path('M149 620Q189 616 224 623L191 620 201 624ZM219 640 329 643 342 647 267 650 274 646Z',paper)+
    path('M152 626Q228 617 294 630L281 633 319 638 226 631 265 631ZM394 629 418 618 444 613 433 615 442 617 463 615 428 628 495 627 470 635Z',paper)+
    (night?circle(398,596,4,gold):'');
  const gull=(x,y,k)=>group(path('M-42-10Q-9-11 0 2 14-17 42-16 14-10 1 11-12-5-42-10Z',night?mist:ink),`translate(${x} ${y}) scale(${k})`);
  const birds=night?'':gull(510,145,.76)+gull(580,171,.42)+gull(440,198,.34);
  const swell=path('M0 675Q179 722 348 683 532 631 649 673 859 737 988 649L1200 800H0Z',shade)+
    path('M0 655Q126 693 280 689L123 704 227 706 0 722ZM346 696Q484 632 682 682L570 674 609 688 540 680 449 687 507 675 467 676ZM461 733Q567 724 745 693L669 714 785 707 623 733Z',leaf)+
    path('M0 693Q149 731 408 703L333 718 361 721Q468 705 546 695L424 721 458 724Q262 788 0 777ZM688 737 830 705 796 710 945 656 890 702 1061 694 1200 786V800H0V768L75 787 159 790Q318 760 423 791Z',ink)+
    path('M0 648Q66 681 251 685L143 696 199 697 148 701 109 694 60 694 95 690 0 667ZM314 690Q470 644 558 663L494 664 533 666 486 669 500 665 449 669 378 686 391 679ZM426 734 542 718 494 731 554 730 417 748 471 735ZM608 740 704 723 693 735 739 727 600 755Z',paper)+
    path('M842 698 895 613 971 569 1033 583 1113 525 1200 494V800H708Z',rock)+
    path('M808 711 865 668 962 647 993 602 1021 603 967 704 860 723 897 701ZM1040 631 1135 535 1119 593 1200 556V800H664L750 766 883 747 957 719Z',ink)+
    path('M990 678 1065 619 1039 663 1068 669 908 751ZM1080 727 1200 642V733L1123 753 1158 728ZM314 800Q476 777 579 770L516 787 612 783 541 800Z',shade)+
    path('M752 690 798 663 822 665 838 649 841 662 877 643 864 655 914 630 884 673 790 699 819 681ZM950 579 1022 593 1084 544 1100 541 1044 593 1039 586 1020 610Z',paper);
  const ripples=path('M264 648L328 651 340 657H296ZM370 643H409L402 646H382ZM391 651H409L394 653ZM318 668L353 664 345 667Z',red,' opacity=".7"')+
    path('M124 545 167 544 158 550 138 549 148 547ZM418 576 446 573 467 577 447 577 453 576ZM538 553 569 549 577 554 582 551 621 566 554 559Z',paper)+
    (night?path('M26 491H129L88 494 77 492 54 495ZM88 498H167L137 499 118 501ZM52 517 136 512 125 515ZM110 523 141 519 148 523Z',gold,' opacity=".7"'):'');
  const turf=path('M861 425 913 423 946 408 952 418 996 403 985 414 1044 401 974 427 981 421 921 439 929 431 895 439 919 428Z',shade)+
    path('M643 459 657 451 651 445 661 451 664 441 671 448 676 437 676 448 703 443 683 450 700 451Z',ink);
  return wrap(defs+sky+sea+grove+ledge+house+tower+turf+(mode==='night'?beam:'')+birds+sail+ripples+swell);
}
