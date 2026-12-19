import {useState} from 'react';
import {CartesianGrid,Bar,BarChart,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {num,pct,stats,rollingMean,missPer100,coverageMeaning} from '../metrics';
import CalendarHeat from '../CalendarHeat';
import {Metric,Panel,palette} from '../ui';
import type {ViewCtx} from '../viewCtx';

export default function ExecutiveOverview({c}:{c:ViewCtx}){
 const {f,s,airport,subway,chart,lineData,lineChart}=c;
 const [view,setView]=useState<'weekly'|'daily'>('weekly');
 const unitWord=f.family==='subway'?'entries':'trips';
 const errDays=(lineData as unknown as {date:string;Actual:number|null;Forecast:number|null}[]).map(p=>({date:p.date,value:p.Actual!==null&&p.Forecast!==null&&p.Actual>0?Math.abs(p.Forecast-p.Actual)/p.Actual*100:null}));
 const years=[...new Set(errDays.map(d=>Number(d.date.slice(0,4))))];
 const sortedErr=errDays.map(d=>d.value).filter((v):v is number=>v!==null).sort((x,y)=>x-y);
 const errMax=Math.max(20,sortedErr[Math.floor(sortedErr.length*.95)]??0);
 return <>
 <div className="metrics"><Metric label="Airport taxi WAPE" value={pct(stats(airport).wape,2)} sub="Recorded trips" meaning={missPer100(stats(airport).wape,"trips")} accent/><Metric label="Subway entry WAPE" value={pct(stats(subway).wape,2)} sub="Estimated entries" meaning={missPer100(stats(subway).wape,"entries")}/><Metric label="Forecast coverage" value={pct(s.forecastCoverage,1)} sub={`${num(s.n)} eligible point records`}/><Metric label="Empirical 90% coverage" value={pct(s.intervalCoverage,2)} sub={`${num(s.intervalN)} available intervals`} meaning={coverageMeaning(s.intervalCoverage)}/></div>
 <div className="grid">
  <Panel title={`${f.period==='all'?'2024–25':f.period} observed vs forecast`} aside={`Daily mean per ${f.family==='subway'?'subway':'airport'} series · selected horizon`} wide>
   <div className="view-toggle" role="group" aria-label="Chart smoothing"><button aria-pressed={view==='weekly'} className={view==='weekly'?'selected':''} onClick={()=>setView('weekly')}>7-day average</button><button aria-pressed={view==='daily'} className={view==='daily'?'selected':''} onClick={()=>setView('daily')}>Daily</button></div>
   {chart(view==='weekly'?rollingMean(lineData as never):lineData,view==='daily')}<p className="caption">{view==='weekly'?'Each point is the average of the last 7 days, which smooths out the weekday cycle so the two lines are easy to compare. ':''}{f.family==='subway'?'Estimated subway entries':'Recorded airport yellow-taxi trips'} per selected series · {lineChart.availableIntervals}/{lineData.length} dates with available bounds. Missing values remain gaps.</p></Panel>
  <Panel title="Where did the forecast miss?" aside="Each square is a day · darker = larger miss" wide>{errDays.some(d=>d.value!==null)?<>{years.map(y=><CalendarHeat key={y} year={y} days={errDays.filter(d=>d.date.startsWith(String(y)))} max={errMax} format={v=>v.toFixed(1)+'% off'} label="Forecast miss"/>)}<div className="cal-legend"><span>Small miss</span><b style={{background:'rgb(180,213,211)'}}/><b style={{background:'rgb(120,172,170)'}}/><b style={{background:'rgb(14,98,96)'}}/><span>Large miss (about {errMax.toFixed(0)}% of that day's {unitWord} or more)</span></div><p className="caption">Miss = |forecast − actual| ÷ actual. Look for clusters: they usually sit around holidays and unusual weather.</p></>:<p className="caption">No scored days for these filters.</p>}</Panel>
  <Panel title="WAPE by source" aside="Separate observed-demand denominators"><div className="chart short"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{name:'Airport taxi',WAPE:stats(airport).wape===null?null:stats(airport).wape!*100},{name:'Station entries',WAPE:stats(subway).wape===null?null:stats(subway).wape!*100}]}><CartesianGrid stroke="#e4e9ec" vertical={false}/><XAxis dataKey="name"/><YAxis unit="%" width={45}/><Tooltip formatter={v=>`${Number(v).toFixed(2)}%`}/><Bar dataKey="WAPE" fill={palette.teal} isAnimationActive={false}/></BarChart></ResponsiveContainer></div></Panel>
  <Panel title="Interval coverage by source" aside="Available historical 90% intervals"><div className="chart short"><ResponsiveContainer width="100%" height="100%"><BarChart data={[{name:'Airport taxi',Coverage:stats(airport).intervalCoverage===null?null:stats(airport).intervalCoverage!*100},{name:'Station entries',Coverage:stats(subway).intervalCoverage===null?null:stats(subway).intervalCoverage!*100}]}><CartesianGrid stroke="#e4e9ec" vertical={false}/><XAxis dataKey="name"/><YAxis unit="%" width={45} domain={[0,100]}/><Tooltip formatter={v=>`${Number(v).toFixed(2)}%`}/><Bar dataKey="Coverage" fill={palette.amber} isAnimationActive={false}/></BarChart></ResponsiveContainer></div></Panel></div></>;
}
