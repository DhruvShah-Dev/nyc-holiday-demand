import type {ReactNode} from 'react';
import type {Forecast,Holiday,Historical,Series} from './metrics';

export type Comparison={target_split:string;protocol:string;series_id:string;source_category:string;horizon:number;comparison_type:string;rows:number;absolute_error_sum:number;actual_sum:number};
export type Data={forecasts:Forecast[];holidays:Holiday[];historical:Historical[];series:Series[];comparison:Comparison[];metadata:{scope:string;interval_policy_version:string;interval_policy_sha256:string;champion_sha256:string;export_row_counts:Record<string,number>;artifacts:Record<string,{bytes:number;sha256:string;rows:number}>}};
export type Filters={protocol:string;horizon:number;period:string;family:string;airport:string;direction:string;station:string;holiday:string;start:string;end:string;intervals:boolean;audit:boolean};

/** Everything a retrospective-evaluation view needs from App. Fields are loosely typed on purpose: they mirror App's derived values. */
export type ViewCtx={
 data:Data;f:Filters;update:(v:Partial<Filters>)=>void;page:string;
 s:ReturnType<typeof import('./metrics').stats>;
 airport:Forecast[];subway:Forecast[];familyRows:Forecast[];
 chart:(rows:never[]|{date:string}[],showBounds?:boolean)=>ReactNode;
 lineData:{date:string}[];lineChart:{selectedSeries:number;availableIntervals:number;excludedDates:number};
 seriesMetrics:({label:string;id:string}&ReturnType<typeof import('./metrics').stats>)[];
 selectedSeries:Series[];
 holidays:(Holiday&{forecast:Forecast})[];holidayMap:Map<string,Holiday[]>;
 seriesPass:(r:Forecast)=>boolean;
 comparisonRows:{family:string;baseline:{rows:number;wape:number|null};champion:{rows:number;wape:number|null}}[];
 rockCase:Forecast|undefined;
};
