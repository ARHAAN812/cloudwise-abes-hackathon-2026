import { randomUUID } from "node:crypto";
import { ensureTable } from "../src/lib/db";
import { estimate } from "../src/lib/engine";
async function main(){const db=await ensureTable();const workload={users:800,traffic:[8,5,4,3,3,8,25,55,90,120,140,130,110,125,145,120,80,60,40,25,15,12,10,8],storageGb:500,transferGb:1200,osControl:false,campusData:false};const id="cloudwise-college-erp-sample";await db`INSERT INTO scenarios (id,name,workload,result) VALUES (${id},'Sample · College ERP',${JSON.stringify(workload)}::jsonb,${JSON.stringify(estimate(workload))}::jsonb) ON CONFLICT (id) DO NOTHING`;console.log(`Seeded ${id}`);}
main().catch(e=>{console.error(e);process.exitCode=1;});
