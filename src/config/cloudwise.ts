export const CONFIG = {
  targetUtilisation: 0.70, minimumInstances: 1, scaleUpDelayHours: 1,
  monthHours: 720, monthDays: 30,
  rates: {
    iaas: [{ name: "IaaS VM Small", price: 4, capacity: 100, vcpu: 2, memory: 4 }, { name: "IaaS VM Medium", price: 8, capacity: 200, vcpu: 4, memory: 8 }, { name: "IaaS VM Large", price: 16, capacity: 400, vcpu: 8, memory: 16 }],
    reservedDiscount: 0.40, paas: { name: "PaaS app instance", price: 6, capacity: 150 },
    saas: { pricePerUser: 150 }, onPrem: { capital: 240000, months: 36, upkeep: 3000, capacity: 400 },
    storagePerGb: 2, transferPerGb: 5,
  },
} as const;
export const instancesNeeded = (rps: number, capacity: number) => Math.max(CONFIG.minimumInstances, Math.ceil(rps / (capacity * CONFIG.targetUtilisation)));
export const hourlyRps = (values: number[]) => Array.from({length:24},(_,i)=>values[i] ?? 0);
