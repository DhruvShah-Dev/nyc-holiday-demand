import {useEffect,useMemo,useState} from 'react';
import {Bar,BarChart,CartesianGrid,Line,LineChart,ReferenceLine,ResponsiveContainer,Tooltip,XAxis,YAxis,Legend} from 'recharts';
import {seriesNames,unpack} from './demandData';
import {buildInsights,heat,heatText,weekdays,months,type Obs,type HolidayRow} from './insightsData';

type Packed={columns:string[];rows:unknown[][]};
const fmt=(n:number|null|undefined)=>n==null?'—':new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
const holidayLabel:Record<string,string>={thanksgiving:'Thanksgiving',christmas:'Christmas',new_year:'New Year'};
const yearColors:Record<number,string>={2022:'#8796a8',2023:'#d68e32',2024:'#6575aa',2025:'#198f8a'};
const monthFull=['January','February','March','April','May','June','July','August','September','October','November','December'];
const ids=Object.keys(seriesNames);

export default function Insights(){
 const [obs,setObs]=useState<Obs[]>([]),[hol,setHol]=useState<HolidayRow[]>([]),[error,setError]=useState('');
 const [series,setSeries]=useState('jfk_pickup'),[year,setYear]=useState(2025),[holiday,setHoliday]=useState('thanksgiving');
 useEffect(()=>{const c=new AbortController();const get=(n:string)=>fetch(`${import.meta.env.BASE_URL}data/${n}.json`,{signal:c.signal}).then(r=>{if(!r.ok)throw Error(`${n} HTTP ${r.status}`);return r.json() as Promise<Packed>});
  Promise.all([get('historical'),get('phase16_holidays')]).then(([h,p])=>{setObs(unpack<Obs>(h as never));setHol(unpack<HolidayRow>(p as never))}).catch(e=>{if(e.name!=='AbortError')setError(String(e))});return()=>c.abort()},[]);
 const isAirport=!series.startsWith('mta');
 const unit=isAirport?'recorded yellow-taxi trips':'estimated station entries';
 const ins=useMemo(()=>buildInsights(obs,hol,series,year),[obs,hol,series,year]);
 const lines=useMemo(()=>Array.from({length:15},(_,i)=>{const d=i-7;const row:Record<string,number|null>={day:d};for(const y of [2022,2023,2024,2025]){const r=hol.find(x=>x.holiday===holiday&&x.year===y&&x.series_id===series&&x.relative_day===d);row[y]=r&&r.complete_window&&r.index!=null?Math.round(r.index):null}return row}),[hol,holiday,series]);
 const lift=useMemo(()=>['thanksgiving','christmas','new_year'].map(h=>{const r=hol.filter(x=>x.holiday===h&&x.series_id===series&&x.relative_day===0&&x.complete_window&&x.index!=null);return {name:holidayLabel[h],Index:r.length?Math.round(r.reduce((n,x)=>n+x.index!,0)/r.length):null,years:r.length}}),[hol,series]);
 if(error)return <p role="alert" className="notice">Insight data could not load: {error}</p>;
 if(!obs.length||!hol.length)return <p className="loading" role="status">Loading historical records…</p>;
 const maxHeat=Math.max(...ins.calendar.flatMap(w=>w.days.map(d=>d?.ratio??0)),1.2);
 return <div className="insights-page">
  <section className="story-intro"><div><h3>What does NYC demand actually look like?</h3><p>Four years of real daily records (2022–2025). Pick an airport flow or subway station and see its normal weekly rhythm, its seasons, and how far each holiday pulls demand away from a normal day. Everything below is <strong>observed</strong> data, not forecasts.</p></div><span>2022–2025<br/>observed days</span></section>
  <div className="story-controls insights-controls"><label className="field"><span>What to look at</span><select aria-label="Series" value={series} onChange={e=>setSeries(e.target.value)}><optgroup label="Airport taxi trips">{ids.filter(i=>!i.startsWith('mta')).map(i=><option key={i} value={i}>{seriesNames[i]}</option>)}</optgroup><optgroup label="Subway station entries">{ids.filter(i=>i.startsWith('mta')).map(i=><option key={i} value={i}>{seriesNames[i]}</option>)}</optgroup></select></label><label className="field"><span>Year for the calendar</span><select aria-label="Year" value={year} onChange={e=>setYear(Number(e.target.value))}>{[2022,2023,2024,2025].map(y=><option key={y}>{y}</option>)}</select></label></div>
  <div className="takeaways" aria-label="Key findings">{ins.takeaways.map(t=><div className="takeaway" key={t.label}><small>{t.label}</small><strong>{t.value}</strong><p>{t.text}</p></div>)}</div>
  <div className="grid">
   <section className="panel wide"><div className="panel-head"><div><h3>{seriesNames[series]} · every day of {year}</h3><p className="caption">Each square is a day. Darker = busier compared with this series' typical day in {year} (its median). Outlined squares are holidays; blank squares have no complete record.</p></div></div>
    <div className="cal-scroll" tabIndex={0} role="region" aria-label="Calendar heatmap, scroll horizontally"><div className="cal" role="img" aria-label={`Calendar heatmap of daily ${unit} in ${year}. Darker squares are busier than the yearly median. A table of values follows.`}>
     <div className="cal-wd">{weekdays.map((d,i)=><span key={d}>{i%2?'':d}</span>)}</div>
     <div className="cal-weeks">{ins.calendar.map((w,i)=><div className="cal-week" key={i}>{w.month&&<em>{w.month}</em>}{w.days.map((d,j)=>d?<i key={j} className={d.holiday?'hol':''} style={{background:d.ratio==null?'transparent':heat(d.ratio/maxHeat),border:d.ratio==null?'1px dashed #b9c9cb':undefined}} title={`${d.date}${d.holiday?' · '+holidayLabel[d.holiday]:''}: ${d.value==null?'no complete record':fmt(d.value)+' ('+Math.round(d.ratio!*100)+'% of typical)'}`}/>:<i key={j} className="blank"/>)}</div>)}</div>
    </div></div>
    <div className="cal-legend"><span>Quieter</span><b style={{background:heat(.3)}}/><b style={{background:heat(.55)}}/><b style={{background:heat(.8)}}/><b style={{background:heat(1)}}/><span>Busier</span><span className="hol-key">Holiday</span></div>
   </section>
   <section className="panel"><div className="panel-head"><div><h3>The weekly and seasonal rhythm</h3><p className="caption">Average demand as % of the series' overall average, 2022–2025. 100 = an average day.</p></div></div>
    <div className="hm" role="img" aria-label="Heatmap of average demand by weekday and month.">
     <div className="hm-row hm-head"><span/>{months.map(m=><span key={m}>{m}</span>)}</div>
     {ins.rhythm.map((row,i)=><div className="hm-row" key={i}><span className="hm-lab">{weekdays[i]}</span>{row.map((v,j)=><span key={j} className="hm-cell" style={{background:v==null?'transparent':heat(Math.min(1,v/160)),color:v==null?undefined:heatText(Math.min(1,v/160))}} title={v==null?'No data':`${weekdays[i]} in ${monthFull[j]}: ${Math.round(v)}% of average`}>{v==null?'':Math.round(v)}</span>)}</div>)}
    </div>
   </section>
   <section className="panel"><div className="panel-head"><div><h3>How much does a holiday move demand?</h3><p className="caption">Holiday-day demand vs a normal same weekday (100 = normal). Above 100 is busier, below 100 is quieter. Average of complete years.</p></div></div>
    <div className="chart short" role="img" aria-label={`Average holiday-day demand index for ${seriesNames[series]}.`}><ResponsiveContainer width="100%" height="100%"><BarChart data={lift}><CartesianGrid vertical={false} stroke="#dfe8e8"/><XAxis dataKey="name"/><YAxis width={42} domain={[0,'auto']}/><Tooltip formatter={(v,_n,p)=>[`${v} (${(p.payload as {years:number}).years} yrs)`,'Index']}/><ReferenceLine y={100} stroke="#13233a" strokeDasharray="4 3" label={{value:'normal day',fontSize:10,position:'insideTopRight'}}/><Bar dataKey="Index" fill="#198f8a" radius={[4,4,0,0]} isAnimationActive={false}/></BarChart></ResponsiveContainer></div>
    <p className="caption">{ins.liftText}</p>
   </section>
   <section className="panel wide"><div className="panel-head"><div><h3>The week around the holiday, year by year</h3><p className="caption">Day 0 is the holiday itself. Each line is one year; lines that sit together mean the pattern repeats.</p></div></div>
    <div className="story-controls"><label className="field"><span>Holiday</span><select aria-label="Holiday" value={holiday} onChange={e=>setHoliday(e.target.value)}>{Object.entries(holidayLabel).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
    <div className="chart" role="img" aria-label={`Demand index in the 7 days before and after ${holidayLabel[holiday]} for each year, ${seriesNames[series]}.`}><ResponsiveContainer width="100%" height="100%"><LineChart data={lines} margin={{top:10,right:14,left:0,bottom:14}}><CartesianGrid vertical={false} stroke="#dfe8e8"/><XAxis dataKey="day" label={{value:'Days from holiday',position:'insideBottom',offset:-8,fontSize:11}}/><YAxis width={46} domain={['auto','auto']}/><Tooltip/><Legend verticalAlign="top"/><ReferenceLine y={100} stroke="#8796a8" strokeDasharray="3 3"/><ReferenceLine x={0} stroke="#d68e32" strokeDasharray="3 3"/>{[2022,2023,2024,2025].map(y=><Line key={y} dataKey={y} name={String(y)} stroke={yearColors[y]} strokeWidth={2.2} dot={{r:2}} connectNulls={false} isAnimationActive={false}/>)}</LineChart></ResponsiveContainer></div>
    <p className="caption">Years with incomplete ±7-day windows are left out rather than guessed. Index 100 = median of 8 same-weekday observations 2–9 weeks earlier.</p>
   </section>
   <section className="panel wide guide"><div className="panel-head"><h3>How to read this dashboard</h3></div><ol><li><b>Start here.</b> Learn what normal demand and holiday demand look like.</li><li><b>Historical Demand</b> shows the full 2022–2025 time series.</li><li><b>Forecast tabs</b> test whether a model could have predicted those days. Accuracy is measured by <b>WAPE</b>: total miss divided by total demand (lower is better; 8% means forecasts were off by about 8 trips in every 100).</li><li><b>Taxi trips and subway entries are different units</b>, so they are never added together or compared as one number.</li></ol></section>
  </div>
 </div>;
}
