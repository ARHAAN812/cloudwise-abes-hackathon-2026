import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { ensureTable, logDatabaseError } from "@/lib/db";
import { estimate } from "@/lib/engine";
const schema=z.object({name:z.string().min(1).max(120),workload:z.object({users:z.number().int().positive(),traffic:z.array(z.number().min(0)).length(24),storageGb:z.number().min(0),transferGb:z.number().min(0),osControl:z.boolean(),campusData:z.boolean()})});
export async function GET(){try{const db=await ensureTable();const rows=await db`SELECT id,name,workload,result,created_at FROM scenarios ORDER BY created_at DESC`;return NextResponse.json(rows);}catch(e){logDatabaseError("GET /api/scenarios",e);return NextResponse.json({error:"Database unavailable. Set DATABASE_URL to a Neon Postgres connection string."},{status:503});}}
export async function POST(req:Request){try{const {name,workload}=schema.parse(await req.json());const result=estimate(workload);const id=randomUUID();const db=await ensureTable();await db`INSERT INTO scenarios (id,name,workload,result) VALUES (${id},${name},${JSON.stringify(workload)}::jsonb,${JSON.stringify(result)}::jsonb)`;return NextResponse.json({id,name,workload,result},{status:201});}catch(e){if(!(e instanceof z.ZodError))logDatabaseError("POST /api/scenarios",e);return NextResponse.json({error:e instanceof z.ZodError?e.issues:"Database unavailable or invalid scenario"},{status:e instanceof z.ZodError?400:503});}}
