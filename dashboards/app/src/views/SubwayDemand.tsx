import {num,pct,missPer100} from '../metrics';
import {Metric,Panel,TinyTable} from '../ui';
import {holidayChart,errorChart} from '../viewHelpers';
import type {ViewCtx} from '../viewCtx';

export default function SubwayDemand({c}:{c:ViewCtx}){
 const {s,subway,chart,lineData,seriesMetrics,holidays,rockCase}=c;
 return <>
 <div className="metrics"><Metric label="Station WAPE" value={pct(s.wape,2)} meaning={missPer100(s.wape,"entries")} accent/><Metric label="Mean bias" value={num(s.bias)} sub="Forecast minus actual entries"/><Metric label="90% interval coverage" value={pct(s.intervalCoverage,2)}/><Metric label="Elevated or high tier" value={pct(subway.length?subway.filter(r=>['elevated','unusually_high'].includes(r.demand_tier||'')).length/subway.length:null)} sub="Issue-time comparable history"/></div>
 <div className="grid">
  <Panel title="Daily station entries" aside="Actual vs selected-horizon forecast" wide>{chart(lineData)}<p className="caption">Daily mean per selected station · estimated entries, not crowding.</p></Panel>
  <Panel title="Station-level reliability"><TinyTable headers={['Station','WAPE','Bias','90% cover','High tier']} rows={seriesMetrics.map(x=>{const rr=subway.filter(r=>r.series_id===x.id);return [x.label,pct(x.wape,2),num(x.bias),pct(x.intervalCoverage,1),pct(rr.length?rr.filter(r=>r.demand_tier==='unusually_high').length/rr.length:null)]})}/></Panel>
  <Panel title="Forecast error distribution" aside="Forecast minus observed entries">{errorChart(subway)}</Panel>
  <Panel title="Holiday relative-day entries">{holidayChart(holidays.filter(h=>h.forecast.source_category==='subway_station'))}</Panel>
  <Panel title="Rockefeller Center: documented miss" wide><div className="case"><strong>Dec 4, 2025</strong><span>Issued Nov 28 · horizon 7 · Protocol A</span><div><b>{num(rockCase?.prediction??null)}</b> forecast <b>{num(rockCase?.actual??null)}</b> observed</div><p>90% interval: {num(rockCase?.lower_90??null)}–{num(rockCase?.upper_90??null)} entries · observed peak fell outside it.</p></div></Panel></div></>;
}
