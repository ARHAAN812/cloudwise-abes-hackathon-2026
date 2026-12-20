import { CONFIG, instancesNeeded, hourlyRps } from "../config/cloudwise";
export type Workload = { users:number; traffic:number[]; storageGb:number; transferGb:number; osControl:boolean; campusData:boolean };
export function estimate(w:Workload) {
 const traffic=hourlyRps(w.traffic), peak=Math.max(...traffic), storage=w.storageGb*CONFIG.rates.storagePerGb, transfer=w.transferGb*CONFIG.rates.transferPerGb;
 const iaas=CONFIG.rates.iaas.map(x=>{const n=Math.max(...traffic.map(v=>instancesNeeded(v,x.capacity)));return {name:x.name,compute:n*x.price*CONFIG.monthHours,storage,transfer,total:n*x.price*CONFIG.monthHours+storage+transfer,instances:n};});
 const reserved=CONFIG.rates.iaas.map(x=>{const n=Math.max(...traffic.map(v=>instancesNeeded(v,x.capacity)));const compute=n*x.price*(1-CONFIG.rates.reservedDiscount)*CONFIG.monthHours;return {name:`Reserved ${x.name}`,compute,storage,transfer,total:compute+storage+transfer,instances:n};}).sort((a,b)=>a.total-b.total)[0];
 const paasInstances=Math.max(...traffic.map(v=>instancesNeeded(v,CONFIG.rates.paas.capacity))), paasCompute=paasInstances*CONFIG.rates.paas.price*CONFIG.monthHours;
 const paas={name:"PaaS",compute:paasCompute,storage,transfer,total:paasCompute+storage+transfer,instances:paasInstances};
 const saasCompute=w.users*CONFIG.rates.saas.pricePerUser, saas={name:"SaaS",compute:saasCompute,storage,transfer,total:saasCompute+storage+transfer,instances:1};
 const onPremCompute=CONFIG.rates.onPrem.capital/CONFIG.rates.onPrem.months+CONFIG.rates.onPrem.upkeep,onPrem={name:"On-Premise",compute:onPremCompute,storage,transfer,total:onPremCompute+storage+transfer,instances:1};
 const fixed=instancesNeeded(peak,CONFIG.rates.iaas[2].capacity), planned=traffic.map(v=>instancesNeeded(v,CONFIG.rates.iaas[2].capacity));
 const actual=traffic.map((v,i)=>instancesNeeded(i?traffic[i-1]:v,CONFIG.rates.iaas[2].capacity));
 const breachHours=traffic.map((v,i)=>v>actual[i]*CONFIG.rates.iaas[2].capacity*CONFIG.targetUtilisation?i:null).filter((v):v is number=>v!==null);
 const fixedInstanceHours=fixed*24, scaledInstanceHours=actual.reduce((a,b)=>a+b,0), wastePercent=Math.max(0,(fixedInstanceHours-scaledInstanceHours)/fixedInstanceHours*100);
 const saved=(fixedInstanceHours-scaledInstanceHours)*CONFIG.rates.iaas[2].price;
 const optimizer=CONFIG.rates.iaas.map(x=>{const peakN=Math.max(...traffic.map(v=>instancesNeeded(v,x.capacity)));let best={base:0,total:Infinity};for(let base=0;base<=peakN;base++){const demand=traffic.reduce((sum,v)=>sum+Math.max(0,instancesNeeded(v,x.capacity)-base),0);const total=base*x.price*.6*720+demand*x.price*30; if(total<best.total)best={base,total};}return {size:x.name,...best};}).sort((a,b)=>a.total-b.total)[0];
 const serviceModel=w.osControl?"IaaS":w.users>=1000?"SaaS":"PaaS";
 const deploymentModel=w.campusData?"Private":w.osControl?"Hybrid":"Public";
 const costs=[...iaas,{...reserved,name:reserved.name},paas,saas,onPrem];
 const cheapestCloud=Math.min(...iaas.map(x=>x.total),paas.total,saas.total);
 const breakEven=Array.from({length:60},(_,i)=>{const month=i+1;return {month,onPrem:CONFIG.rates.onPrem.capital+month*(CONFIG.rates.onPrem.upkeep+storage+transfer),cloud:month*cheapestCloud};});
 const onPremBreakEvenMonth=breakEven.find(p=>p.onPrem<p.cloud)?.month??null;
 return {recommendation:{serviceModel,deploymentModel,reason:`${w.osControl?"OS-level control requires infrastructure access. ":"No OS-level control is needed. "}${w.campusData?"Campus-only data requires private deployment.":serviceModel==="SaaS"?"The user count makes per-user SaaS the recommended service model.":"Public cloud offers elastic capacity for this traffic profile."}`},costs,scaling:{hours:traffic.map((rps,h)=>({hour:h,rps,needed:planned[h],actual:actual[h],fixed})),wastePercent,moneySaved:saved,breachHours,peakInstances:Math.max(...planned)},optimizer,breakEven,onPremBreakEvenMonth};
}
