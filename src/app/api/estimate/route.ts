import { NextResponse } from "next/server";
import { z } from "zod";
import { estimate } from "@/lib/engine";
const schema=z.object({users:z.number().int().min(1).max(10000000),traffic:z.array(z.number().min(0).max(1000000)).length(24),storageGb:z.number().min(0).max(100000000),transferGb:z.number().min(0).max(100000000),osControl:z.boolean(),campusData:z.boolean()});
export async function POST(req:Request){try{const data=schema.parse(await req.json());return NextResponse.json({workload:data,...estimate(data)});}catch(e){return NextResponse.json({error:e instanceof z.ZodError?e.issues:"Invalid JSON or workload"},{status:400});}}
