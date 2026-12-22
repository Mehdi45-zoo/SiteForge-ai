export type LoadRow={day:string;page_loads:number};
export function easternDay(now=new Date()){
 const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const get=(type:string)=>parts.find(p=>p.type===type)!.value;
 return get("year")+"-"+get("month")+"-"+get("day");
}
export function calendarSeries(rows:LoadRow[],end:string,days=30):LoadRow[]{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(end)||!Number.isFinite(Date.parse(end+"T00:00:00Z")))return [];
 const map=new Map(rows.filter(row=>Number.isSafeInteger(row.page_loads)&&row.page_loads>=0).map(row=>[row.day,row.page_loads]));
 const stop=Date.parse(end+"T00:00:00Z");
 return Array.from({length:Math.max(1,Math.min(30,days))},(_,index)=>{
  const day=new Date(stop-(Math.max(1,Math.min(30,days))-1-index)*86400000).toISOString().slice(0,10);
  return {day,page_loads:map.get(day)??0};
 });
}
export function summarizeLoads(rows:LoadRow[]){
 const total=rows.reduce((sum,row)=>sum+row.page_loads,0);
 const active=rows.filter(row=>row.page_loads>0).length;
 const peak=rows.reduce<LoadRow|null>((best,row)=>!best||row.page_loads>best.page_loads?row:best,null);
 return {total,active,peak:peak?.page_loads?peak:null};
}
