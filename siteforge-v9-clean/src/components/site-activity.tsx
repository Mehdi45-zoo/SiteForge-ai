"use client";
import { useState } from "react";
import Link from "next/link";
import { calendarSeries,summarizeLoads,type LoadRow } from "@/lib/site-analytics";
export function SiteActivity({rows,endingDay}:{rows:LoadRow[]|null;endingDay:string}){
 const [days,setDays]=useState(30);
 const series=calendarSeries(rows||[],endingDay,days),summary=summarizeLoads(series),max=Math.max(1,...series.map(r=>r.page_loads));
 return <section className="sf-usage-table sf-activity"><div className="sf-section-head"><h2>Website activity</h2><label className="sf-editor-field"><span className="sf-sr-only">Activity period</span><select className="sf-input" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option></select></label></div>
 {rows===null?<p className="sf-muted">Activity is unavailable.</p>:<>
 <div className="sf-workspace-metrics"><div className="sf-metric-card"><small>Page loads</small><strong>{summary.total.toLocaleString()}</strong></div><div className="sf-metric-card"><small>Active days</small><strong>{summary.active}</strong></div><div className="sf-metric-card"><small>Peak day</small><strong>{summary.peak?.page_loads.toLocaleString()||"0"}</strong></div></div>
 <div className="sf-activity-chart" aria-hidden="true">{series.map(r=><div key={r.day} title={r.day+": "+r.page_loads}><i style={{height:(r.page_loads/max*100)+"%"}}/></div>)}</div><div className="sf-activity-axis"><small>{series[0]?.day}</small><small>{endingDay}</small></div>
 <details><summary>Daily page-load data</summary><div className="sf-activity-table">{series.map(r=><div key={r.day}><span>{r.day}</span><strong>{r.page_loads.toLocaleString()}</strong></div>)}</div></details>
 <p className="sf-muted">Eastern Time calendar days. Recorded page loads include repeats, bots and previews; not unique visitors. Days without records are displayed as zero. No tracking cookies or IP addresses are stored by this counter.</p></>}
 <Link href="/inquiries" className="sf-button sf-secondary">Inquiry inbox</Link></section>;
}
