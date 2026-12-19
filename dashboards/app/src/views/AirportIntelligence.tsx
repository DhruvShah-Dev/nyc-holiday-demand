import {Bar,BarChart,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {num,pct,missPer100} from '../metrics';
import {Metric,Panel,Empty,TinyTable,palette} from '../ui';
import {holidayChart} from '../viewHelpers';
import type {ViewCtx} from '../viewCtx';

export default function AirportIntelligence({c}:{c:ViewCtx}){
 const {data,f,s,airport,chart,lineData,seriesMetrics,holidays}=c;
 return <>
 <div className="metrics"><Metric label="Airport WAPE" value={pct(s.wape,2)} meaning={missPer100(s.wape,"trips")} accent/><Metric label="Mean absolute error" value={num(s.mae)} sub="Recorded yellow-taxi trips"/><Metric label="90% interval coverage" value={pct(s.intervalCoverage,2)} sub={`${num(s.intervalN)} available`}/><Metric label="Peak observed date" value={airport.length?airport.reduce((a,b)=>b.actual!>a.actual!?b:a).target_date:'—'} sub="Selected series and filters"/></div>
 <div className="grid">
  <Panel title="Daily recorded yellow-taxi trips" aside="Actual vs selected horizon · 80% / 90% bounds" wide>{chart(lineData)}<p className="caption">Daily mean per selected flow · recorded trips. Missing intervals remain gaps.</p></Panel>
  <Panel title="By airport and direction" aside="No passenger interpretation"><TinyTable headers={['Trip flow','WAPE','MAE','Bias','90% cover']} rows={seriesMetrics.map(x=>[x.label,pct(x.wape,2),num(x.mae),num(x.bias),pct(x.intervalCoverage,1)])}/></Panel>
  <Panel title="Monthly and weekday patterns" aside="Full-period historical observations">{f.holiday!=='all'||f.start||f.end||f.audit?<Empty message="Full-period historical pattern is unavailable with holiday, date-range or audit filters. Reset those filters to view it."/>:(()=>{const ids=new Set(airport.map(r=>r.series_id));const hist=data.historical.filter(r=>ids.has(r.series_id)&&r.coverage_status==='complete'&&r.target_date.startsWith(f.period==='all'?'2025':f.period));const group=(kind:'month'|'weekday')=>Array.from({length:kind==='month'?12:7},(_,i)=>{const a=hist.filter(r=>kind==='month'?Number(r.target_date.slice(5,7))===i+1:new Date(`${r.target_date}T00:00:00`).getDay()===i);return {name:kind==='month'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i]:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][i],Demand:a.length?Math.round(a.reduce((n,r)=>n+r.actual_demand!,0)/a.length):null}});return <div className="mini-charts">{(['month','weekday'] as const).map(k=><div key={k}><h4>{k==='month'?'By month':'By weekday'}</h4><ResponsiveContainer width="100%" height={170}><BarChart data={group(k)}><XAxis dataKey="name" tick={{fontSize:10}}/><YAxis width={50} tick={{fontSize:10}}/><Tooltip formatter={v=>num(Number(v))}/><Bar isAnimationActive={false} dataKey="Demand" fill={palette.teal} radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></div>)}</div>})()}</Panel>
  <Panel title="Holiday relative-day demand" aside="One selected-horizon forecast per date">{holidayChart(holidays.filter(h=>h.forecast.source_category==='airport_yellow_taxi'))}</Panel>
  <Panel title="Model and issue information"><TinyTable headers={['Flow','Selected model','Issue → target','Rows']} rows={seriesMetrics.map(x=>{const r=airport.find(y=>y.series_id===x.id);return [x.label,r?.selected_model||'—',r?`${r.forecast_origin} → ${r.target_date}`:'—',x.n]})}/></Panel></div></>;
}
