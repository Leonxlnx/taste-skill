// Public, additive counts for the same groups in two periods.
import './help.mjs';

export function checkRates(input){
  const valid=(on,why)=>{ if(!on)throw Error(why); };
  const names=['title','source','part','whole','rate','group'];
  valid(input&&['en','de'].includes(input.lang),'Use lang en or de.');
  const fields=names.concat('lang','periods','rows');
  valid(Object.keys(input).every(k=>fields.includes(k)), 'Unknown field. See --help.');
  const data={lang:input.lang};
  function label(value){
    valid(typeof value==='string' && !/[\p{Cc}\p{Cs}\p{Cf}\p{Zl}\p{Zp}]/u.test(value),'Use plain, single-line labels.');
    value=value.normalize('NFC').replace(/\s+/gu,' ').trim();
    valid(value.length<=80 && /[\p{L}\d]/u.test(value),'Use labels with letters or digits, up to 80 characters.');
    return value;
  }
  for(const name of names)data[name]=label(input[name]);
  const unique=list=>new Set(list.map(s=>s.toUpperCase())).size===list.length;
  valid(unique([data.part,data.whole,data.rate]),'Distinguish part, whole and rate.');
  valid(Array.isArray(input.periods)&&input.periods.length===2,'Supply both periods, earlier first.');
  data.periods=input.periods.map(label);
  valid(unique(data.periods),'Give each period its own label.');
  valid(Array.isArray(input.rows)&&input.rows.length>=2&&input.rows.length<=40,'Use 2 to 40 groups.');
  data.rows=input.rows.map((r,i)=>{
    const why='Check counts for group '+(i+1)+'. See --help.';
    valid(Array.isArray(r)&&r.length===5&&r.slice(1).every(n=>Number.isSafeInteger(n)&&n>=0&&n<=999999999)&&r[1]<=r[2]&&r[3]<=r[4],why);
    return [label(r[0]),...r.slice(1)];
  });
  valid(unique(data.rows.map(r=>r[0])),'Use distinct groups.');
  return data;
}

// Keep integer arithmetic until the final rounding step. A difference of
// two rounded percentages can give a different answer. Charts use raw ratios.
export function rates(data){
  const de=data.lang==='de',locale=de?'de-DE':'en-US';
  const whole=new Intl.NumberFormat(locale);
  const fraction=new Intl.NumberFormat(locale,{minimumFractionDigits:1,maximumFractionDigits:1});
  const words=de ? {
    point:'Punkt',points:'Punkte',unit:'Pkt.',noBase:'Keine Basis',none:'Kein Vergleich',
    scale:'Im Diagramm zeigen',peek:'Vergleichen',of:'von',change:'Änderung',up:'Plus ',down:'Minus ',
    restore:'Alle einbeziehen',excluded:'Ohne',name:s=>'„'+s+'“',except:'Auswahl ohne',all:'Alle Gruppen einbezogen',empty:'Keine Gruppe gewählt',
    include:'Auswahl gilt für beide Zeiträume',method:'Basis und Rundung',
    note:'Wir addieren die markierten Gruppen in beiden Zeiträumen. Für die Differenz in Prozentpunkten gelten die ungerundeten Werte. Ohne Basis gibt es keine Quote. Der Strich zeigt den früheren Wert. Die Vorschau lässt die Gruppe weg, die den Unterschied am stärksten verändert.'
  } : {
    point:'point',points:'points',unit:'pp',noBase:'No base',none:'No comparison',
    scale:'Show in chart',peek:'Compare',of:'of',change:'Change',up:'Up ',down:'Down ',
    restore:'Include all',excluded:'Without',name:s=>'“'+s+'”',except:'Both periods exclude',all:'All groups included',empty:'No groups selected',
    include:'Include in both periods',method:'How we count',
    note:'We add the checked groups in both periods. Changes in percentage points use unrounded shares. A zero total has no share. The line marks the earlier value. The preview drops the group with the biggest effect on the difference in rates.'
  };
  const sign=value=>value<0?'−':value>0?'+':'';
  const change=n=>sign(n)+whole.format(Math.abs(n));
  const tenths=(num,den)=>Number((2000n*num+den)/(2n*den));
  const tenth=d=>fraction.format(d/10);
  function percent(hits,total){
    if(!total)return words.noBase;
    const value=tenths(BigInt(hits),BigInt(total));
    if(!value&&hits)return '<'+tenth(1)+'%';
    if(value===1000&&hits!==total)return '>'+tenth(999)+'%';
    return tenth(value)+'%';
  }
  function period(hits,total){
    return {hits,total,percent:percent(hits,total),pair:whole.format(hits)+' '+words.of+' '+whole.format(total)};
  }
  function compare(totals){
    const [a,b,c,d]=totals.map(BigInt);
    const periods=[period(totals[0],totals[1]),period(totals[2],totals[3])];
    const count=change(Number(c-a));
    if(!b||!d)return {periods,count,points:words.none,short:words.none};
    const delta=c*b-a*d;
    const pt=tenths(delta<0n?-delta:delta,b*d);
    const value=delta&&!pt?(delta>0n?words.up:words.down)+'<'+tenth(1):sign(delta)+tenth(pt);
    return {periods,count,points:value+' '+(pt===10?words.point:words.points),short:value+' '+words.unit};
  }
  const add=rows=>rows.reduce((s,r)=>s.map((n,j)=>n+r[j+1]),[0,0,0,0]);
  const all=add(data.rows);
  const max=Math.max(1,all[0],all[2]);
  // Compare changes, not group sizes. Ignore exclusions that would remove
  // a denominator. Keep input order for ties. Never infer a cause.
  function preview(){
    function fraction(counts){
      const [a,b,c,d]=counts.map(BigInt);
      return [c*b-a*d,b*d];
    }
    const [n,d]=fraction(all);
    if(!d)return;
    let best,mag=0n,base=1n;
    for(const [i,r] of data.rows.entries()){
      const rest=all.map((v,j)=>v-r[j+1]);
      const [rn,rd]=fraction(rest);
      if(!rd)continue;
      let distance=rn*d-n*rd;
      if(distance<0n)distance=-distance;
      if(distance*1000n<rd*d||distance*base<=mag*rd)continue;
      mag=distance;
      base=rd;
      best={index:i,label:r[0],points:compare(rest).points};
    }
    return best;
  }
  const rows=data.rows.map(r=>compare(r.slice(1)));
  function select(included,share=false){
    const rows=data.rows.filter((_,i)=>included[i]);
    const excluded=data.rows.filter((_,i)=>!included[i]).map(row=>row[0]);
    const include=de?rows.length+' von '+data.rows.length+' Gruppen in beiden Zeiträumen':
      rows.length+' of '+data.rows.length+' groups in both periods';
    const scope=!excluded.length?words.all:!rows.length?words.empty:
      excluded.length===1 ? words.except+' '+words.name(excluded[0]) : include;
    const result=compare(add(rows));
    for (const p of result.periods) {
      const base=share?p.total:max;
      p.filled=base?p.hits/base*100:0;
    }
    const [old,now]=result.periods;
    const mark=(!share||old.total>0&&now.total>0)&&Math.abs(old.filled-now.filled)>.2;
    return {...result,scope,mark,empty:!rows.length,full:!excluded.length};
  }
  return {words,rows,select,tip:preview()};
}
