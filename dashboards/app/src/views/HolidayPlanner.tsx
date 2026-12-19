import {CartesianGrid,Bar,BarChart,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {num,pct} from '../metrics';
import {Metric,Panel,TinyTable,palette} from '../ui';
import {median,holidayChart} from '../viewHelpers';
import type {ViewCtx} from '../viewCtx';

export default function HolidayPlanner({c}:{c:ViewCtx}){
 const {s,familyRows,holidays}=c;
 return <>
 <div className="metrics"><Metric label="Review frequency" value={pct(s.reviewFrequency,1)} accent/><Metric label="Retrospective precision" value={pct(s.precision,1)} sub="Against actual above reference p75"/><Metric label="Retrospective recall" value={pct(s.recall,1)}/><Metric label="Median demand index" value={num(median(familyRows.map(r=>r.forecast_demand_index).filter((x):x is number=>x!==null)),1)} sub="100 = comparable-day median"/></div>
 <div className="grid">
  <Panel title="Holiday relative-day comparison" aside="Predicted demand index · one forecast per date" wide>{holidayChart(holidays)}</Panel>
  <Panel title="Historical planning examples" wide><TinyTable headers={['Holiday / target','Series','Issue date','Forecast','Actual','Index','Tier','Review','90% interval']} rows={holidays.filter(h=>h.relative_day===0).slice(0,18).map(h=>{const r=h.forecast;return [`${h.holiday.replace('_',' ')} / ${h.target_date}`,r.series_id,r.forecast_origin,num(r.prediction),num(r.actual),num(r.forecast_demand_index,1),r.demand_tier||'—',r.review_status==='review'?'Review':r.review_status,r.lower_90===null||r.upper_90===null?'Unavailable':num(r.lower_90)+'–'+num(r.upper_90)]})}/></Panel>
  <Panel title="Demand tier distribution" aside="Retrospective forecast classifications"><div className="chart short"><ResponsiveContainer width="100%" height="100%"><BarChart data={['below_typical','typical','elevated','unusually_high'].map(t=>({name:t.replaceAll('_',' '),Forecasts:familyRows.filter(r=>r.demand_tier===t).length}))}><CartesianGrid stroke="#e4e9ec" vertical={false}/><XAxis dataKey="name" tick={{fontSize:10}} interval={0}/><YAxis width={40}/><Tooltip/><Bar dataKey="Forecasts" fill={palette.teal} isAnimationActive={false}/></BarChart></ResponsiveContainer></div></Panel>
  <Panel title="Holiday window completeness"><TinyTable headers={['Holiday','2025 window status','Interpretation']} rows={[["Thanksgiving","Complete evaluated window","Full ±7-day test window"],["Christmas","Incomplete evaluated window","Available individual dates only"],["New Year","Incomplete evaluated window","Crosses into 2026; individual dates only"]]}/><p className="caption">Only complete windows are labeled complete.</p></Panel></div></>;
}
