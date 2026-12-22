/** Gross annual salary from a monthly figure quoted for a 100% workload. */
export function annualSalary(monthlyAtFullTime: number, workloadPercent: number, payments: 12 | 13): number {
  if (!(monthlyAtFullTime > 0) || !(workloadPercent > 0)) return 0;
  return Math.round(monthlyAtFullTime * (Math.min(workloadPercent, 100) / 100) * payments);
}
