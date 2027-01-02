import { z } from "zod";
import { audit, type Store } from "./store";

const roles = ["CTO","Chief Technology Officer","Head of Engineering","IT Director","Procurement Manager","Purchasing Manager","Technology Director","Founder"];
const portalDomains = ["ted.europa.eu","projects.worldbank.org","find-tender.service.gov.uk","contractsfinder.service.gov.uk","sam.gov","openstreetmap.org","google.com","example.com"];
const PERSON_SEARCH = "https://api.apollo.io/api/v1/mixed_people/api_search";
const HUNTER = "https://api.hunter.io/v2";
const peopleSchema = z.object({people:z.array(z.object({title:z.string().nullable().optional()})).max(100).optional()});
export function extractRoleHints(raw:unknown):string[]{
  const parsed=peopleSchema.safeParse(raw);if(!parsed.success)return [];
  return [...new Set((parsed.data.people??[]).flatMap(p=>p.title && /^(?:.{1,100})$/.test(p.title)?[p.title]:[]))].slice(0,5);
}
export function officialCompanyDomain(website:string){
  try {
    const u=new URL(website),domain=u.hostname.toLowerCase().replace(/^www\./,"");
    if(u.protocol!=="https:"||u.username||u.password||u.port||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(domain)||portalDomains.some(p=>domain===p||domain.endsWith("."+p)))return null;
    return domain;
  }catch{return null;}
}
async function reserve(db:Store,provider:string,id:string,monthly:number) {
  const date = new Date(), month=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),1)).toISOString();
  const limit=await db.rpc("bd_rate_limit",{p_key:"bd-provider:"+provider,p_max:1});
  if(limit.error||!limit.data)return false;
  const used=await db.from("bd_audit").select("id",{count:"exact",head:true}).eq("action",provider+"_request").gte("created_at",month);
  if(used.error||used.count===null||used.count>=monthly)return false;
  await audit(db,"worker",provider+"_request",id);
  return true;
}
export async function apolloRoleHints(db:Store,website:string,id:string):Promise<string[]> {
  const key=process.env.APOLLO_API_KEY,domain=officialCompanyDomain(website);
  if(process.env.BD_APOLLO_ENABLED!=="true"||!key||!domain)return [];
  try {
    if(!await reserve(db,"apollo",id,60))return [];
    const response=await fetch(PERSON_SEARCH,{method:"POST",headers:{"X-Api-Key":key,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({q_organization_domains_list:[domain],person_titles:roles,page:1,per_page:5}),signal:AbortSignal.timeout(10000),redirect:"error"});
    if(!response.ok)return [];
    // Role hints only. Do not persist names, email, or phone or infer consent.
    return extractRoleHints(await response.json());
  }catch{return [];}
}
export function hunterVerdict(raw:unknown):"valid"|"invalid"|"unavailable" {
  const parsed=z.object({data:z.object({status:z.string(),disposable:z.boolean().optional(),accept_all:z.boolean().optional()})}).safeParse(raw);
  if(!parsed.success)return "unavailable";
  const d=parsed.data.data;
  if(d.disposable||d.accept_all||["invalid","accept_all","disposable"].includes(d.status))return "invalid";
  return d.status==="valid"&&d.disposable===false&&d.accept_all===false?"valid":"unavailable";
}
export async function verifyEligibleEmail(db:Store,email:string,id:string,lawfulBasis:string):Promise<"valid"|"invalid"|"unavailable"> {
  const key=process.env.HUNTER_API_KEY;
  if(process.env.BD_HUNTER_ENABLED!=="true"||!key||lawfulBasis!=="consent"||!z.email().safeParse(email).success)return "unavailable";
  try {
    if(!await reserve(db,"hunter",id,40))return "unavailable";
    const options={headers:{"X-API-KEY":key,Accept:"application/json"},signal:AbortSignal.timeout(10000),redirect:"error" as const};
    const account=await fetch(HUNTER+"/account",options);
    if(!account.ok)return "unavailable";
    // Refuse to verify if available credits cannot be confirmed.
    const a=z.object({data:z.object({requests:z.object({credits:z.object({remaining:z.number().min(0)})})})}).safeParse(await account.json());
    if(!a.success||a.data.data.requests.credits.remaining<1)return "unavailable";
    const url=new URL(HUNTER+"/email-verifier");url.searchParams.set("email",email);
    const response=await fetch(url,options);
    if(!response.ok)return "unavailable";
    return hunterVerdict(await response.json());
  }catch{return "unavailable";}
}
