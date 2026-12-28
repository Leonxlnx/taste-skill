// Optional, build-time DEFLATE candidate for the small distribution.
// Use up to two dynamic blocks (RFC 1951 §3.2). No reader or runtime dependency.
// For each byte choose the cheapest suffix, then price the next pass with
// the actual code lengths. Accept a stream only after a zlib round trip.
import { inflateRawSync } from 'node:zlib';

const lengthBase=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
const lengthCode=new Uint16Array(259);
for(let i=0;i<lengthBase.length;i++)lengthCode.fill(257+i,lengthBase[i]);
const lengthBits=i=>i===285?0:Math.max(0,((i-257)>>2)-1);
const distanceCode=new Uint8Array(32769),distanceBase=[];
const distanceBits=i=>Math.max(0,(i>>1)-1);
for(let i=0,d=1;i<30;i++){
  distanceBase.push(d);
  distanceCode.fill(i,d);
  d+=1<<distanceBits(i);
}

// Merge a sorted leaf queue and an initially empty branch queue. If a
// skewed distribution runs over the bit limit, flatten the weights and retry.
function tree(counts,limit){
  const leaves=[];
  for(let i=0;i<counts.length;i++)if(counts[i])leaves.push({id:i,weight:counts[i]});
  // A file with no back-references still needs a distance alphabet.
  if(!leaves.length)leaves.push({id:0,weight:1});
  if(leaves.length===1)leaves.push({id:leaves[0].id===0?1:0,weight:1});
  leaves.sort((a,b)=>a.weight-b.weight);
  for(;;){
    let a=0,b=0;
    const branches=[],widths=new Uint8Array(counts.length);
    const pop=()=>b===branches.length||a<leaves.length&&leaves[a].weight<=branches[b].weight?leaves[a++]:branches[b++];
    for(let i=1;i<leaves.length;i++){
      const left=pop(),right=pop();
      branches.push({left,right,weight:left.weight+right.weight});
    }
    function visit(node,bits){
      if(node.left)return visit(node.left,bits+1)&&visit(node.right,bits+1);
      widths[node.id]=bits;
      return bits<=limit;
    }
    if(visit(branches.at(-1),0))return widths.slice(0,widths.findLastIndex(Boolean)+1);
    for(const n of leaves)n.weight=Math.ceil(n.weight/2);
  }
}

// Canonical codes read high bit first, extra bits low bit first.
function alphabet(widths,write){
  const next=new Uint16Array(17),values=new Uint16Array(widths.length);
  for(const w of widths)if(w)next[w+1]++;
  for(let i=1;i<16;i++)next[i]=(next[i]+next[i-1])<<1;
  widths.forEach((w,i)=>{
    if(!w)return;
    let v=next[w]++;
    for(let j=0;j<w;j++,v>>=1)values[i]=values[i]*2+(v&1);
  });
  return i=>write(values[i],widths[i]);
}

function header(lit,dist,write,last=true){
  const order=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
  const widths=[...lit,...dist],counts=new Uint16Array(19),codes=[];
  const push=(id,value=0,bits=0)=>{codes.push([id,value,bits]);counts[id]++};
  for(let i=0;i<widths.length;){
    const w=widths[i],start=i++;
    while(i<widths.length&&widths[i]===w)i++;
    let n=i-start;
    if(w){push(w);n--}
    while(!w&&n>=11){const run=Math.min(n,138);push(18,run-11,7);n-=run}
    while(n>=3){const run=Math.min(n,w?6:10);push(w?16:17,run-3,w?2:3);n-=run}
    for(;n>0;n--)push(w);
  }
  const sizes=tree(counts,7),send=alphabet(sizes,write);
  const used=Math.max(4,1+order.findLastIndex(i=>sizes[i]));
  write(last?5:4,3); // BFINAL, BTYPE=10
  write(lit.length-257,5);
  write(dist.length-1,5);
  write(used-4,4);
  for(const i of order.slice(0,used))write(sizes[i]||0,3);
  for(const [id,value,bits] of codes){send(id);write(value,bits)}
}

// Compare two alphabets with one. Boundaries are between complete
// matches. The distances, extra bits and 32 KiB dictionary do not change.
function block(a,b){
  const ll=tree(a,15),dd=tree(b,15);
  let bits=0;
  header(ll,dd,(_,width)=>bits+=width);
  for(let i=0;i<ll.length;i++)bits+=ll[i]*a[i];
  for(let i=0;i<dd.length;i++)bits+=dd[i]*b[i];
  return {ll,dd,bits};
}

function split(raw,len,distance,a,b){
  const left=new Uint32Array(286),back=new Uint32Array(30);
  // a and b are the remaining counts. Each block needs its own end marker.
  left[256]=1;
  let next=2048,best=block(a,b).bits,choice;
  for(let i=0;i<raw.length-2048;i+=len[i]){
    const x=len[i]===1?raw[i]:lengthCode[len[i]];
    left[x]++;a[x]--;
    if(len[i]>1){
      const y=distanceCode[distance[i]];
      back[y]++;b[y]--;
    }
    if(i<next)continue;
    next+=2048;
    const first=block(left,back),last=block(a,b);
    if(first.bits+last.bits<best){
      best=first.bits+last.bits;
      choice={at:i+len[i],first,last};
    }
  }
  return choice;
}

export function smallerText(raw,best){
  const n=raw.length;
  if(n<256||n>96*1024)return best;
  const head=new Int32Array(65536).fill(-1),prev=new Int32Array(n).fill(-1);
  for(let i=0;i<n-2;i++){
    const key=((raw[i]*251+raw[i+1])*251+raw[i+2])&65535;
    prev[i]=head[key];head[key]=i;
  }
  // Cache the lengths added by each earlier occurrence. Price them again
  // on each pass without walking the history of the same three bytes.
  const begin=new Uint32Array(n+1);
  // High bits hold length (3..258), low 16 hold distance (1..32768).
  let pairs=new Uint32Array(2*n),end=0;
  for(let i=0;i<n;i++){
    begin[i]=end;
    // Identical prefixes recur across the combined opening styles.
    // Look past short recent runs but bound work on repetitive text.
    let seen=2,budget=512;
    const limit=Math.min(n-i,258);
    for(let j=prev[i];j>=0&&i-j<=32768&&budget-- > 0&&seen<limit;j=prev[j]){
      if(raw[i+seen]!==raw[j+seen])continue;
      let k=0;
      while(k<limit&&raw[i+k]===raw[j+k])k++;
      if(k<=seen)continue;
      if(end===pairs.length){
        const longer=new Uint32Array(2*end);
        longer.set(pairs);pairs=longer;
      }
      pairs[end++]=(k<<16)|(i-j);
      seen=k;
    }
  }
  begin[n]=end;
  const cost=new Uint32Array(n+1),len=new Uint16Array(n),distance=new Uint16Array(n);
  const matchCost=new Uint16Array(259),backCost=new Uint16Array(30);
  // Whole-bit lengths can leave different parses tied. Keep the first
  // five candidates, then use a fraction of the empirical cost to break
  // ties. Only the length of the actual, decoded stream decides the winner.
  const scale=128;
  function prices(counts,widths,blend){
    const costs=new Uint16Array(counts.length);
    const total=counts.reduce((x,k)=>x+k,0);
    for(let i=0;i<widths.length;i++)if(widths[i]){
      const estimate=counts[i]&&blend?Math.log2(total/counts[i]):widths[i];
      costs[i]=Math.round(scale*(widths[i]+blend*(estimate-widths[i])));
    }
    return costs;
  }
  let literalPrices=new Uint16Array(286).fill(scale*8),backPrices=new Uint16Array(30).fill(scale*5);
  const scratch=Buffer.alloc(best.length);
  for(let pass=0;pass<9;pass++){
    for(let i=3;i<=258;i++)matchCost[i]=(literalPrices[lengthCode[i]]||scale*13)+scale*lengthBits(lengthCode[i]);
    for(let i=0;i<30;i++)backCost[i]=(backPrices[i]||scale*10)+scale*distanceBits(i);
    for(let i=n-1;i>=0;i--){
      let score=cost[i+1]+(literalPrices[raw[i]]||scale*14),length=1,used=0,seen=2;
      for(let j=begin[i];j<begin[i+1];j++){
        const k=pairs[j]>>>16,d=pairs[j]&65535,back=backCost[distanceCode[d]];
        for(let l=seen+1;l<=k;l++){
          const price=cost[i+l]+matchCost[l]+back;
          if(price<score){score=price;length=l;used=d}
        }
        seen=k;
      }
      cost[i]=score;len[i]=length;distance[i]=used;
    }
    const a=new Uint32Array(286),b=new Uint32Array(30);
    a[256]=1;
    for(let i=0;i<n;i+=len[i]){
      if(len[i]===1)a[raw[i]]++;
      else{a[lengthCode[len[i]]]++;b[distanceCode[distance[i]]]++}
    }
    const ll=tree(a,15),dd=tree(b,15);
    if(pass<8){
      const blend=pass<4?0:.35;
      literalPrices=prices(a,ll,blend);backPrices=prices(b,dd,blend);
    }
    let at=0,word=0,bits=0;
    function write(value,width){
      word|=value<<bits;bits+=width;
      while(bits>=8){
        if(at<best.length)scratch[at]=word&255;
        at++;word>>>=8;bits-=8;
      }
    }
    function emit(start,end,{ll,dd}){
      header(ll,dd,write,end===n);
      const literal=alphabet(ll,write),dist=alphabet(dd,write);
      for(let i=start;i<end;i+=len[i]){
        if(len[i]===1)literal(raw[i]);
        else{
          const l=lengthCode[len[i]],d=distanceCode[distance[i]];
          literal(l);write(len[i]-lengthBase[l-257],lengthBits(l));
          dist(d);write(distance[i]-distanceBase[d],distanceBits(d));
        }
      }
      literal(256);
    }
    // Try a split only on the last pass. Use the existing decoded-stream check.
    const pair=pass===8&&n>=8192&&split(raw,len,distance,a,b);
    if(pair){
      emit(0,pair.at,pair.first);
      emit(pair.at,n,pair.last);
    }else emit(0,n,{ll,dd});
    if(bits)write(0,8-bits);
    if(at<best.length){
      const candidate=Buffer.from(scratch.subarray(0,at));
      if(!inflateRawSync(candidate,{maxOutputLength:n}).equals(raw))throw Error('ZIP candidate mismatch');
      best=candidate;
    }
  }
  return best;
}
