import {
  calculateIaaSCost,
  calculatePaaSCost,
  calculateSaaSCost,
  calculateOnPremiseCost,
  compareCloudCosts,
} from "./src/lib/calculator.js";

console.log("========== CLOUDWISE TEST ==========");

console.log("IaaS:", calculateIaaSCost({}));

console.log("PaaS:", calculatePaaSCost({}));

console.log("SaaS:", calculateSaaSCost({ users: 10 }));

console.log("On-Premise:", calculateOnPremiseCost());

console.log("Comparison:", compareCloudCosts({}));

console.log("========== TEST COMPLETED ==========");
