import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeTed, normalizeWorldBank, noticeDeadline, parseEcbRates } from "../../lib/bd/public-procurement";
import { OpportunityInput, hasActiveBuyingIntent, hasBuyerContactEvidence } from "../../lib/bd/discovery";
import { extractRoleHints, hunterVerdict, officialCompanyDomain } from "../../lib/bd/contact-providers";

const now=new Date("2027-01-02T12:00:00Z");
const ted={"publication-number":"1234-2027","notice-title":{"eng":"Software development tender"},"buyer-name":{"eng":["Sample Authority"]},"form-type":"competition","notice-type":"cn-standard","deadline-receipt-tender-date-lot":["2027-01-18+02:00"],"buyer-country":"FRA","buyer-email":["procurement@example.org"],"buyer-internet-address":["https://example.org"],"estimated-value-proc":12000,"estimated-value-cur-proc":"EUR"};
test("TED normalizes future official tender and quotes conversion without granting email consent",()=>{
 const fx=parseEcbRates('<Cube time="2026-12-31"><Cube currency="USD" rate="1.1"/></Cube>',now);
 const [lead]=normalizeTed({notices:[ted]},fx,now);
 assert.equal(lead.estimated_value_usd,13200);assert.equal(lead.contact?.lawful_basis,"business_interest");assert.ok(OpportunityInput.safeParse(lead).success);assert.ok(hasActiveBuyingIntent(lead));assert.ok(hasBuyerContactEvidence(lead.company.website,lead.contact!));
 assert.equal(normalizeTed({notices:[{...ted,"notice-type":"can-standard"},{...ted,"deadline-receipt-tender-date-lot":["2026-12-01"]}]},fx,now).length,0);
});
test("World Bank requires explicit future deadline, rejects ambiguous dates and awards",()=>{
 const row={id:"OP12345",bid_description:"Software development",notice_type:"Request for Proposals",notice_status:"Published",contact_organization:"Sample Authority",contact_email:"procurement@example.org",notice_text:"Bids must arrive on or before 26th January 2027."};
 assert.ok(noticeDeadline(row.notice_text,now));assert.equal(noticeDeadline("on or before January 26, 2027 and on or before February 12, 2027",now),null);
 const [lead]=normalizeWorldBank({procnotices:{OP12345:row}},now);assert.ok(OpportunityInput.safeParse(lead).success);assert.equal(lead.estimated_value_usd,null);assert.equal(lead.contact?.lawful_basis,"business_interest");
 assert.equal(normalizeWorldBank({procnotices:[{...row,notice_text:"Published 2027-01-02",submission_date:"2027-01-30"},{...row,notice_type:"Contract Award"}]},now).length,0);
});
test("Apollo provides role hints only, Hunter holds ambiguous addresses",()=>{
 assert.deepEqual(extractRoleHints({people:[{title:"CTO",email:"not-retained@example.org"},{title:"CTO"}]}),["CTO"]);
 assert.equal(officialCompanyDomain("https://projects.worldbank.org/en/example"),null);
 assert.equal(officialCompanyDomain("https://www.example.org"),"example.org");
 assert.equal(hunterVerdict({data:{status:"valid",disposable:false,accept_all:false}}),"valid");
 assert.equal(hunterVerdict({data:{status:"accept_all",disposable:false,accept_all:true}}),"invalid");
 assert.equal(hunterVerdict({data:{status:"unknown"}}),"unavailable");
});
