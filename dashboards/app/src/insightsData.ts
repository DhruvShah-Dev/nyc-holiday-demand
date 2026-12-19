export type Obs={series_id:string;target_date:string;actual_demand:number|null;coverage_status:string};
export type HolidayRow={holiday:string;year:number;series_id:string;date:string;relative_day:number;actual:number|null;index:number|null;complete_window:boolean};
export const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
export const months=['J','F','M','A','M','J','J','A','S','O','N','D'];
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fullDays=['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
const holName:Record<string,string>={thanksgiving:'Thanksgiving',christmas:'Christmas',new_year:'New Year'};
const fmt=(n:number)=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
const dow=(d:string)=>new Date(d+'T00:00:00Z').getUTCDay();
const median=(a:number[])=>{const b=[...a].sort((x,y)=>x-y);return b.length?b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2:0};
/** Sequential teal ramp; t in 0..1 */
export const heat=(t:number)=>{const k=Math.max(0,Math.min(1,t));const a=[232,242,240],b=[14,98,96];return `rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')})`};

export function buildInsights(obs:Obs[],hol:HolidayRow[],series:string,year:number){
 const rows=obs.filter(r=>r.series_id===series&&r.coverage_status==='complete'&&r.actual_demand!=null&&r.target_date>='2022-01-01'&&r.target_date<='2025-12-31');
 const overall=rows.reduce((n,r)=>n+r.actual_demand!,0)/(rows.length||1);
 // weekday x month rhythm (as % of overall mean)
 const sums=Array.from({length:7},()=>Array.from({length:12},()=>[0,0]));
 for(const r of rows){const c=sums[dow(r.target_date)][Number(r.target_date.slice(5,7))-1];c[0]+=r.actual_demand!;c[1]++}
 const rhythm=sums.map(w=>w.map(([s,n])=>n>=3?100*s/n/overall:null));
 const byDow=sums.map(w=>w.reduce((n,c)=>n+c[0],0)/Math.max(1,w.reduce((n,c)=>n+c[1],0)));
 const byMonth=Array.from({length:12},(_,m)=>{let s=0,n=0;for(const w of sums){s+=w[m][0];n+=w[m][1]}return n?s/n:0});
 const hi=byDow.indexOf(Math.max(...byDow)),lo=byDow.indexOf(Math.min(...byDow));
 const mHi=byMonth.indexOf(Math.max(...byMonth)),mLo=byMonth.indexOf(Math.min(...byMonth.filter(x=>x>0)));
 const peak=rows.reduce((a,b)=>b.actual_demand!>a.actual_demand!?b:a,rows[0]);
 // calendar
 const holDates=new Map<string,string>();for(const h of hol)if(h.series_id===series&&h.relative_day===0&&h.date.startsWith(String(year)))holDates.set(h.date,h.holiday);
 const val=new Map(rows.filter(r=>r.target_date.startsWith(String(year))).map(r=>[r.target_date,r.actual_demand!]));
 const med=median([...val.values()])||1;
 const calendar:{month:string;days:({date:string;value:number|null;ratio:number|null;holiday?:string}|null)[]}[]=[];
 const start=Date.UTC(year,0,1),end=Date.UTC(year,11,31);let cur=start-dow(`${year}-01-01`)*86400000;
 for(;cur<=end;cur+=7*86400000){const days=[];let month='';for(let i=0;i<7;i++){const t=cur+i*86400000;if(t<start||t>end){days.push(null);continue}const date=new Date(t).toISOString().slice(0,10);const v=val.get(date)??null;if(date.slice(8)==='01'||(date==`${year}-01-01`))month=monthNames[Number(date.slice(5,7))-1];days.push({date,value:v,ratio:v==null?null:v/med,holiday:holDates.get(date)})}calendar.push({month,days})}
 // holiday lift
 const lifts=Object.keys(holName).map(h=>{const r=hol.filter(x=>x.holiday===h&&x.series_id===series&&x.relative_day===0&&x.complete_window&&x.index!=null);return {h,idx:r.length?r.reduce((n,x)=>n+x.index!,0)/r.length:null}}).filter(x=>x.idx!=null) as {h:string;idx:number}[];
 const phrase=(i:number)=>i>=105?`about ${Math.round(i-100)}% busier than a normal day`:i<=95?`about ${Math.round(100-i)}% quieter than a normal day`:'close to a normal day';
 const liftText=lifts.length?lifts.map(l=>`${holName[l.h]} Day: ${phrase(l.idx)}.`).join(' '):'No complete holiday windows for this series.';
 const quietest=lifts.length?lifts.reduce((a,b)=>b.idx<a.idx?b:a):null;
 const takeaways=[
  {label:'Typical day',value:fmt(overall),text:`average daily ${series.startsWith('mta')?'station entries':'taxi trips'} for ${seriesNames_(series)}, 2022–2025.`},
  {label:'Busiest weekday',value:fullDays[hi],text:`${Math.round(100*byDow[hi]/overall)}% of average; quietest is ${fullDays[lo]} at ${Math.round(100*byDow[lo]/overall)}%.`},
  {label:'Busiest month',value:monthNames[mHi],text:`vs ${monthNames[mLo]} the quietest: a ${Math.round(100*(byMonth[mHi]/byMonth[mLo]-1))}% seasonal swing.`},
  {label:'Biggest holiday effect',value:quietest?`${holName[quietest.h]}`:'—',text:quietest?`${holName[quietest.h]} Day is the most unusual: ${phrase(quietest.idx)}.`:'Not enough complete windows.'},
  {label:'Peak day on record',value:peak?fmt(peak.actual_demand!):'—',text:peak?`on ${peak.target_date} (${weekdays[dow(peak.target_date)]}).`:''}
 ];
 return {rhythm,calendar,liftText,takeaways};
}
const names:Record<string,string>={jfk_pickup:'JFK pickups',jfk_dropoff:'JFK drop-offs',lga_pickup:'LaGuardia pickups',lga_dropoff:'LaGuardia drop-offs',mta_225:'Rockefeller Center',mta_607:'Herald Square',mta_610:'Grand Central',mta_611:'Times Square'};
const seriesNames_=(s:string)=>names[s]||s;

/** Text colour with the better WCAG contrast against heat(t). */
export const heatText=(t:number)=>{const k=Math.max(0,Math.min(1,t));const a=[232,242,240],b=[14,98,96];const lin=(c:number)=>{c/=255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4)};const L=a.map((v,i)=>lin(v+(b[i]-v)*k));const lum=.2126*L[0]+.7152*L[1]+.0722*L[2];return (lum+.05)/.05>=1.05/(lum+.05)?'#000':'#fff'};
