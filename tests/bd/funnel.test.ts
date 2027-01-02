import assert from "node:assert/strict";
import { test } from "node:test";
import { salesFunnelMetrics } from "../../lib/bd/funnel";
test("first-contact funnel separates followups, duplicates and bounces", ()=>{
 const lead={contact_id:"one",qualified_at:"2026-01-01",status:"contacted",source_url:"https://buyer.example/rfp"};
 const m={sender:"founder@our.example",recipient:"buyer@buyer.example",direction:"outbound",kind:"initial",status:"delivered",sent_at:"2026-01-01"};
 const result=salesFunnelMetrics([lead,{...lead},{...lead,contact_id:"map",source_url:"https://www.openstreetmap.org/node/123"}],[m,{...m,kind:"followup"},{...m,recipient:"bad@buyer.example",status:"bounced"},{...m,direction:"inbound",sender:m.recipient,recipient:m.sender}]);
 assert.equal(result.qualified_prospects,1);
 assert.equal(result.initial_sent,2);
 assert.equal(result.initial_delivered,1);
 assert.equal(result.initial_bounced,1);
 assert.equal(result.replying_prospects,1);
 assert.equal(result.initial_bounce_rate,.5);
});
