import { z } from "zod";
import type { DiscoveredOpportunity } from "./discovery";

export const TED_ENDPOINT = "https://api.ted.europa.eu/v3/notices/search";
export const WB_ENDPOINT = "https://search.worldbank.org/api/v2/procnotices";
const ECB_ENDPOINT = "https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml";
const relevant = /\b(software|backend|web (?:app|portal|development)|mobile app|information system|digital platform|data platform|system integration|workflow|automation|artificial intelligence|cloud|api|devops|moderni[sz]ation|application development)\b/i;
const noFit = /\b(individual consultant selection|individual expert|hardware only|license only|licence only|contract award)\b/i;
const dict = z.record(z.string(), z.unknown());
const TED = z.object({notices: z.array(dict).max(100),timedOut:z.boolean().optional()});
const WB = z.object({procnotices:z.union([z.array(dict),z.record(z.string(),dict)])});
type Row = Record<string,unknown>;
type Fx = { date: string; rates: Record<string, number> };
const countries: Record<string,string> = {AUT:"AT",BEL:"BE",BGR:"BG",HRV:"HR",CYP:"CY",CZE:"CZ",DNK:"DK",EST:"EE",FIN:"FI",FRA:"FR",DEU:"DE",GRC:"GR",HUN:"HU",IRL:"IE",ITA:"IT",LVA:"LV",LTU:"LT",LUX:"LU",MLT:"MT",NLD:"NL",POL:"PL",PRT:"PT",ROU:"RO",SVK:"SK",SVN:"SI",ESP:"ES",SWE:"SE",NOR:"NO",ISL:"IS",CHE:"CH",GBR:"GB",UKR:"UA",SRB:"RS",TUR:"TR"};
function textValues(value:unknown):string[] {
  if(typeof value==="string" || typeof value==="number") return [String(value)];
  if(Array.isArray(value)) return value.flatMap(textValues);
  if(value && typeof value==="object") { const row=value as Row; return textValues(row.eng ?? row.en ?? Object.values(row)[0]); }
  return [];
}
const first=(value:unknown)=>textValues(value)[0]?.trim()??"";
function htmlText(v: unknown) { return first(v).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/&amp;/gi,"&").replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/\s+/g," ").trim(); }
function futureDay(v:unknown,now:Date) {
  const s=first(v).match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if(!s) return null;
  const d=new Date(s+"T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.getTime()>now.getTime() ? d.toISOString():null;
}
function site(raw:unknown,fallback:string) {
  const s=first(raw);
  if(!s) return fallback;
  try { const u=new URL(/^https?:\/\//i.test(s)?s:"https://"+s); if(u.protocol==="https:"&&!u.username&&!u.password&&!u.port&&u.hostname.includes("."))return u.toString(); }catch{}
  return fallback;
}
function officialContact(email:unknown,name:unknown,url:string,org:string) {
  const e=first(email).toLowerCase();
  if(!z.email().safeParse(e).success||e.length>250||/^(support|helpdesk|no-?reply|privacy|abuse|legal)@/i.test(e))return null;
  return {email:e,name:first(name).slice(0,200)||null,role:"Procurement contact",source_url:url,evidence:`Published procurement contact for ${org}: ${e}`.slice(0,4000),lawful_basis:"business_interest" as const};
}
export function parseEcbRates(xml:string,now=new Date()):Fx|null {
  const date=xml.match(/<Cube\s+time=['"](\d{4}-\d{2}-\d{2})['"]/)?.[1];
  if(!date||now.getTime()-Date.parse(date)>7*86400000||Date.parse(date)>now.getTime())return null;
  const rates:Record<string,number>={EUR:1};
  for(const m of xml.matchAll(/<Cube\s+currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g))if(Number.isFinite(Number(m[2]))&&Number(m[2])>0)rates[m[1]]=Number(m[2]);
  return rates.USD?{date,rates}:null;
}
function publishedBudget(amount:unknown,currency:unknown,fx:Fx|null){
  const a=Number(first(amount)),c=first(currency).toUpperCase();
  if(!Number.isFinite(a)||a<=0||!/^([A-Z]{3})$/.test(c))return {usd:null,quote:null,original:null,fxEvidence:null};
  const original=`Published estimated procurement value: ${c} ${a}`;
  if(c==="USD")return {usd:a,quote:original,original,fxEvidence:null};
  if(!fx?.rates[c]||!fx.rates.USD)return {usd:null,quote:null,original,fxEvidence:null};
  const usd=Math.round(a*fx.rates.USD/fx.rates[c]);
  const quote=`${original}; approximate converted value USD ${usd} (ECB reference rates ${fx.date})`;
  return {usd,quote,original,fxEvidence:{url:ECB_ENDPOINT,excerpt:`ECB reference rates ${fx.date}: EUR 1 = USD ${fx.rates.USD}; EUR 1 = ${c} ${fx.rates[c]}. Approximate conversion only.`}};
}
export function normalizeTed(raw:unknown,fx:Fx|null,now=new Date()):DiscoveredOpportunity[]{
  const res=TED.parse(raw);
  if(res.timedOut)throw new Error("TED query timed out");
  return res.notices.flatMap((n)=>{
    const id=first(n["publication-number"]),title=first(n["notice-title"]),buyerNames=textValues(n["buyer-name"]);
    if(!/^\d+-\d{4}$/.test(id)||!title||first(n["form-type"])!=="competition"||!first(n["notice-type"]).startsWith("cn-")||buyerNames.length!==1)return [];
    const expires=textValues(n["deadline-receipt-tender-date-lot"]).map(v=>futureDay(v,now)).filter((v):v is string=>Boolean(v)).sort()[0];
    if(!expires)return [];
    const description=[first(n["description-proc"]),...textValues(n["description-lot"]).slice(0,4)].filter(Boolean).join(" ").slice(0,5000);
    if(!relevant.test(title+" "+description)||noFit.test(title))return [];
    const url="https://ted.europa.eu/en/notice/-/detail/"+id, name=buyerNames[0].slice(0,200);
    const countryCode=first(n["buyer-country"]);const country=countries[countryCode]??null;
    const contactEmails=textValues(n["buyer-email"]);
    const budget=publishedBudget(n["estimated-value-proc"],n["estimated-value-cur-proc"],fx);
    const excerpt=[`Official TED competition tender: ${title}`,`Buyer: ${name}`,`Tender deadline: ${expires.slice(0,10)}`,budget.quote??budget.original,description.slice(0,1800)].filter(Boolean).join(". ").slice(0,4900);
    return [{
      title:title.slice(0,250),source_url:url,requirements:excerpt,
      company:{name,website:site(n["buyer-internet-address"],url),country,timezone:null,industry:"Public procurement",description:null},
      estimated_value_usd:budget.usd,budget_evidence:budget.quote,expires_at:expires,
      contact:contactEmails.length===1?officialContact(contactEmails[0],null,url,name):null,
      evidence:[{url,excerpt},...(budget.fxEvidence?[budget.fxEvidence]:[])],
    }];
  }).slice(0,15);
}
const months:Record<string,string>={january:"01",february:"02",march:"03",april:"04",may:"05",june:"06",july:"07",august:"08",september:"09",october:"10",november:"11",december:"12"};
export function noticeDeadline(text:string,now:Date):{date:string;quote:string}|null {
  const dateRx="(?:([0-3]?\\d)(?:st|nd|rd|th)?\\s+(January|February|March|April|May|June|July|August|September|October|November|December)\\s*,?\\s*(20\\d{2})|(January|February|March|April|May|June|July|August|September|October|November|December)\\s+([0-3]?\\d)(?:st|nd|rd|th)?\\s*,?\\s*(20\\d{2}))";
  const re=new RegExp("(?:on or before|no later than|deadline(?: for (?:submission|receipt) of (?:bids|proposals))?\\s*(?:is|:|on))\\s*"+dateRx,"gi");
  const matches=[...text.matchAll(re)].map(m=>({day:Number(m[1]??m[5]),month:months[(m[2]??m[4]).toLowerCase()],year:m[3]??m[6],quote:m[0]})).filter(m=>m.day>0&&m.day<=31);
  const dated=matches.map(m=>{const iso=`${m.year}-${m.month}-${String(m.day).padStart(2,"0")}`;return {date:iso,quote:m.quote};}).filter(m=>{const d=new Date(m.date+"T00:00:00Z");return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===m.date;});
  if(new Set(dated.map(m=>m.date)).size!==1)return null;
  const firstDate=dated[0],future=futureDay(firstDate?.date,now);
  return future?{date:future,quote:firstDate.quote}:null;
}
export function normalizeWorldBank(raw:unknown,now=new Date()):DiscoveredOpportunity[]{
  const {procnotices}=WB.parse(raw);
  return (Array.isArray(procnotices)?procnotices:Object.values(procnotices)).flatMap(n=>{
    const id=first(n.id),title=first(n.bid_description),type=first(n.notice_type),status=first(n.notice_status),method=first(n.procurement_method_name),name=first(n.contact_organization);
    if(!/^OP\d+$/.test(id)||!title||!name||!["Published","Revised"].includes(status)||!/Invitation for (?:Bids|Prequalification)|Request for (?:Expression of Interest|Bids|Proposals|Quotations)|Specific Procurement Notice/i.test(type)||noFit.test(type+" "+method+" "+title)||!relevant.test(title))return [];
    const body=htmlText(n.notice_text);
    const explicit=noticeDeadline(body,now);
    // In this feed submission_date can duplicate noticedate. Never treat it as a deadline absent explicit corroboration.
    if(!explicit)return [];
    const url="https://projects.worldbank.org/en/projects-operations/procurement-detail/"+id;
    const excerpt=`World Bank procurement notice: ${type}. ${title}. Implementing agency: ${name}. Project: ${first(n.project_name)}. Official notice deadline quotation: ${explicit.quote}. Country: ${first(n.project_ctry_name)}.`.slice(0,4900);
    return [{title:title.slice(0,250),source_url:url,requirements:excerpt,company:{name:name.slice(0,200),website:url,country:null,timezone:null,industry:"Development procurement",description:null},estimated_value_usd:null,budget_evidence:null,expires_at:explicit.date,contact:officialContact(n.contact_email,n.contact_name,url,name),evidence:[{url,excerpt}]}];
  }).slice(0,15);
}
async function boundedText(response:Response,max:number){
  if(!response.ok)throw new Error(`Public feed returned HTTP ${response.status}`);
  const reader=response.body?.getReader();if(!reader)throw new Error("Feed returned no body");
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw new Error("Public feed exceeded response limit");}chunks.push(value);}
  return Buffer.concat(chunks).toString("utf8");
}
export async function fetchTedOpportunities(now=new Date(),fetcher:typeof fetch=fetch) {
  const recent=new Date(now.getTime()-30*86400000).toISOString().slice(0,10).replaceAll("-","");
  const fields=["publication-number","notice-title","buyer-name","deadline-receipt-tender-date-lot","notice-type","form-type","buyer-country","classification-cpv","buyer-email","buyer-internet-address","estimated-value-proc","estimated-value-cur-proc","description-proc","description-lot","publication-date"];
  const req={query:`(classification-cpv = 72000000 OR classification-cpv = 48000000) AND publication-date >= ${recent} AND form-type = competition`,fields,page:1+(Math.floor(now.getTime()/86400000)%3),limit:20,scope:"ACTIVE",paginationMode:"PAGE_NUMBER"};
  const [raw,fx]=await Promise.all([fetcher(TED_ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(req),signal:AbortSignal.timeout(20000),redirect:"error"}).then(r=>boundedText(r,3_500_000)).then(JSON.parse),fetcher(ECB_ENDPOINT,{signal:AbortSignal.timeout(8000),redirect:"error"}).then(r=>boundedText(r,30000)).then(xml=>parseEcbRates(xml,now)).catch(()=>null)]);
  return normalizeTed(raw,fx,now);
}
export async function fetchWorldBankOpportunities(now=new Date(),fetcher:typeof fetch=fetch){
  const variants=["software","software development","digital platform","management information system","automation","web application"];
  const q=variants[Math.floor(now.getTime()/21600000)%variants.length];
  const url=new URL(WB_ENDPOINT);
  Object.entries({format:"json",qterm:q,rows:"18",os:"0",srt:"noticedate desc,id asc",fl:"id,notice_type,notice_status,noticedate,bid_description,project_name,project_ctry_name,contact_organization,contact_email,contact_name,submission_date,procurement_method_name,notice_text"}).forEach(([k,v])=>url.searchParams.set(k,v));
  const raw=JSON.parse(await boundedText(await fetcher(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(20000),redirect:"error"}),3_500_000));
  return normalizeWorldBank(raw,now);
}
