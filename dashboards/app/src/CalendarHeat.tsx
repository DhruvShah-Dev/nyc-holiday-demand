import {useMemo} from 'react';
import {heat,heatText} from './insightsData';

export type DayValue={date:string;value:number|null};
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dow=(d:string)=>new Date(d+'T00:00:00Z').getUTCDay();

/** One calendar-year grid (weeks as columns, weekdays as rows). `value` is scaled 0..max for colour. */
export default function CalendarHeat({year,days,max,format,label}:{year:number;days:DayValue[];max:number;format:(v:number)=>string;label:string}){
 const weeks=useMemo(()=>{
  const byDate=new Map(days.map(d=>[d.date,d.value]));const out:{month:string;cells:({date:string;value:number|null}|null)[]}[]=[];
  const start=Date.UTC(year,0,1),end=Date.UTC(year,11,31);
  for(let cur=start-dow(`${year}-01-01`)*86400000;cur<=end;cur+=7*86400000){const cells=[];let month='';
   for(let i=0;i<7;i++){const t=cur+i*86400000;if(t<start||t>end){cells.push(null);continue}const date=new Date(t).toISOString().slice(0,10);if(date.slice(8)==='01'||date===`${year}-01-01`)month=monthNames[Number(date.slice(5,7))-1];cells.push({date,value:byDate.get(date)??null})}
   out.push({month,cells})}
  return out},[year,days]);
 return <div className="cal-scroll" tabIndex={0} role="region" aria-label={`${label} calendar for ${year}, scroll horizontally`}>
  <div className="cal-year">{year}</div>
  <div className="cal" role="img" aria-label={`${label} calendar heatmap for ${year}. Darker squares are larger.`}>
   <div className="cal-wd">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=><span key={d}>{i%2?'':d}</span>)}</div>
   <div className="cal-weeks">{weeks.map((w,i)=><div className="cal-week" key={i}>{w.month?<em>{w.month}</em>:<em/>}{w.cells.map((c,j)=>c?<i key={j} style={{background:c.value==null?'transparent':heat(Math.min(1,c.value/max)),border:c.value==null?'1px dashed #b9c9cb':undefined,color:c.value==null?undefined:heatText(Math.min(1,c.value/max))}} title={`${c.date}: ${c.value==null?'not scored':format(c.value)}`}/>:<i key={j} className="blank"/>)}</div>)}</div>
  </div>
 </div>;
}
