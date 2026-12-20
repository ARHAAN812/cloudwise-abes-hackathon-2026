import type { NextConfig } from "next";
import { execSync } from "node:child_process";
let gitSha = "local";
try { gitSha = execSync("git rev-parse --short=7 HEAD", { encoding: "utf8" }).trim(); } catch { /* Vercel supplies its commit SHA when built from Git. */ }
const nextConfig: NextConfig = { env: { NEXT_PUBLIC_GIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || gitSha } };
export default nextConfig;
