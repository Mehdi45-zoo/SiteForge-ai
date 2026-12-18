import { getPlan,getExtra,pricingQuery } from "./pricing";
import { getTemplateId,templateQuery } from "./templates";
export type AuthParams={plan?:string;extra?:string;template?:string};
export function authIntent(params:AuthParams) {
  const plan=getPlan(params.plan);
  if(plan){const query=pricingQuery(plan,getExtra(params.extra));return {query,destination:"/pricing"+query,pricing:true};}
  const template=getTemplateId(params.template);
  if(template){const query=templateQuery(template);return {query,destination:"/builder"+query,pricing:false};}
  return {query:"",destination:"/dashboard",pricing:false};
}
