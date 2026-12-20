import { NextResponse } from "next/server";
export function GET(){return NextResponse.json({roll_no:process.env.ROLL_NO||"2500321530114",problem:2,commit:process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,7)||process.env.NEXT_PUBLIC_GIT_SHA?.slice(0,7)||"local"});}
