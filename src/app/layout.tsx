import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata:Metadata={title:"CloudWise | ABES Cloud Hackathon 2026",description:"A service-model and cost advisor for cloud workloads."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body><header className="border-b border-slate-800 px-6 py-4"><nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-5"><Link href="/" className="text-xl font-bold text-white">☁ CloudWise</Link><Link href="/scenarios">Scenarios</Link><Link href="/compare">Compare</Link><Link href="/how-we-decide">How we decide</Link><span className="ml-auto text-sm muted">ABES Cloud Hackathon · Problem 2</span></nav></header><main className="mx-auto max-w-7xl px-5 py-8">{children}</main></body></html>}
