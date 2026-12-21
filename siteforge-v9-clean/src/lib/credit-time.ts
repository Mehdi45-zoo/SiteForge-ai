const eastern="America/New_York";
const dateFormat=new Intl.DateTimeFormat("en-CA",{timeZone:eastern,year:"numeric",month:"2-digit",day:"2-digit"});
const fullFormat=new Intl.DateTimeFormat("en-US",{timeZone:eastern,month:"short",day:"numeric",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
export function easternDate(now:Date){const parts=Object.fromEntries(dateFormat.formatToParts(now).map(p=>[p.type,p.value]));return {year:Number(parts.year),month:Number(parts.month),day:Number(parts.day)};}
// Eastern midnight is either 04:00 UTC or 05:00 UTC; detect the one corresponding to midnight on the intended local date.
export function easternMonthStart(now:Date){const {year,month}=easternDate(now);const date=new Date(Date.UTC(year,month-1,1,4));const parts=easternDate(date);if(parts.day!==1||parts.month!==month)date.setUTCHours(5);return date;}
export function formatReset(value:string){const ms=Date.parse(value);return Number.isFinite(ms)?fullFormat.format(new Date(ms)):"Unavailable";}
export function resetCountdown(value:string,now:number){const ms=Date.parse(value)-now;if(!Number.isFinite(ms))return "";if(ms<=0)return "Refreshing balance…";const minutes=Math.ceil(ms/60000);return minutes>=60?Math.floor(minutes/60)+"h "+minutes%60+"m":minutes+"m";}
