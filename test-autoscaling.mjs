import {
  calculateRequiredInstances,
  simulateAutoscaling,
  calculateAutoscalingCost,
  calculateFixedProvisioningCost,
  compareScalingCosts,
} from "./src/lib/autoscaling.js";

console.log("========== CLOUDWISE AUTOSCALING TEST ==========");

// Sample workload: requests per second for 24 hours
const workload = [
  20, 15, 12, 10, 8, 10, 20, 45, 80, 120, 160, 190, 220, 250, 230, 200, 170,
  140, 110, 80, 60, 45, 30, 20,
];

console.log("\n1. Required instances for 250 requests:");
console.log(calculateRequiredInstances(250));

console.log("\n2. Hourly autoscaling results:");
const hourlyResults = simulateAutoscaling(workload);
console.table(hourlyResults);

console.log("\n3. Autoscaling cost:");
console.log(calculateAutoscalingCost(hourlyResults));

console.log("\n4. Fixed provisioning cost:");
console.log(calculateFixedProvisioningCost(workload));

console.log("\n5. Cost comparison:");
console.log(compareScalingCosts(workload));

console.log("\n========== TEST COMPLETED ==========");
