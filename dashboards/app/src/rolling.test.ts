import {describe,expect,it} from 'vitest';
import {rollingMean,missPer100,coverageMeaning} from './metrics';
const pts=(a:(number|null)[],f:(number|null)[])=>a.map((x,i)=>({date:`2025-01-${String(i+1).padStart(2,'0')}`,Actual:x,Forecast:f[i]}));
describe('rollingMean',()=>{
 it('averages a trailing window and gaps when too sparse',()=>{
  const r=rollingMean(pts([10,10,10,10,20,null,null],[12,12,12,12,12,null,null]),7,4);
  expect(r[2].Actual).toBeNull();expect(r[3].Actual).toBe(10);expect(r[4].Actual).toBe(12);expect(r[4].Forecast).toBe(12);expect(r[6].Actual).toBe(12);
 });
 it('uses only days where both series exist',()=>{
  const r=rollingMean(pts([10,10,10,10,100],[10,10,10,10,null]),7,4);expect(r[4].Actual).toBe(10);
 });
});
describe('plain-language helpers',()=>{
 it('states misses per 100',()=>{expect(missPer100(0.0867,'trips')).toContain('8.7 trips');expect(missPer100(null,'trips')).toBeUndefined();expect(coverageMeaning(0.8889)).toContain('89 of every 100')});
});
