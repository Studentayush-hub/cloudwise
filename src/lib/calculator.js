// ==========================================
// CLOUDWISE - COST CALCULATOR
// File: src/lib/calculator.js
// ==========================================

// ABES Cloud Rate Card
const RATE_CARD = {
  iaas: {
    smallVM: 4,
    mediumVM: 8,
    largeVM: 16,
    reservedDiscount: 0.4,
  },

  paas: {
    instance: 6,
  },

  saas: {
    perUser: 150,
  },

  storage: {
    perGB: 2,
  },

  dataTransfer: {
    perGB: 5,
  },

  onPremise: {
    hardwareCost: 240000,
    maintenancePerMonth: 3000,
    hardwareLifetimeMonths: 36,
  },

  hoursPerMonth: 720,
};

// ==========================================
// 1. Calculate IaaS Cost
// ==========================================

export function calculateIaaSCost({
  vmSize = "smallVM",
  hours = RATE_CARD.hoursPerMonth,
  storageGB = 0,
  transferGB = 0,
  reserved = false,
}) {
  const vmRate = RATE_CARD.iaas[vmSize];

  if (vmRate === undefined) {
    throw new Error("Invalid VM size");
  }

  let computeCost = vmRate * hours;

  // Apply reserved instance discount
  if (reserved) {
    computeCost *= 1 - RATE_CARD.iaas.reservedDiscount;
  }

  const storageCost = storageGB * RATE_CARD.storage.perGB;

  const transferCost = transferGB * RATE_CARD.dataTransfer.perGB;

  const totalCost = computeCost + storageCost + transferCost;

  return {
    model: "IaaS",
    computeCost,
    storageCost,
    transferCost,
    totalCost,
  };
}

// ==========================================
// 2. Calculate PaaS Cost
// ==========================================

export function calculatePaaSCost({
  instances = 1,
  hours = RATE_CARD.hoursPerMonth,
  storageGB = 0,
  transferGB = 0,
}) {
  const computeCost = instances * RATE_CARD.paas.instance * hours;

  const storageCost = storageGB * RATE_CARD.storage.perGB;

  const transferCost = transferGB * RATE_CARD.dataTransfer.perGB;

  const totalCost = computeCost + storageCost + transferCost;

  return {
    model: "PaaS",
    instances,
    computeCost,
    storageCost,
    transferCost,
    totalCost,
  };
}

// ==========================================
// 3. Calculate SaaS Cost
// ==========================================

export function calculateSaaSCost({ users = 1 }) {
  const subscriptionCost = users * RATE_CARD.saas.perUser;

  return {
    model: "SaaS",
    users,
    subscriptionCost,
    totalCost: subscriptionCost,
  };
}

// ==========================================
// 4. Calculate On-Premise Cost
// ==========================================

export function calculateOnPremiseCost() {
  const monthlyHardwareCost =
    RATE_CARD.onPremise.hardwareCost /
    RATE_CARD.onPremise.hardwareLifetimeMonths;

  const maintenanceCost = RATE_CARD.onPremise.maintenancePerMonth;

  const totalCost = monthlyHardwareCost + maintenanceCost;

  return {
    model: "On-Premise",
    monthlyHardwareCost,
    maintenanceCost,
    totalCost,
  };
}

// ==========================================
// 5. Compare All Cloud Models
// ==========================================

export function compareCloudCosts({
  users = 10,
  storageGB = 100,
  transferGB = 200,
  vmSize = "smallVM",
  instances = 1,
}) {
  const results = [
    calculateIaaSCost({
      vmSize,
      storageGB,
      transferGB,
    }),

    calculatePaaSCost({
      instances,
      storageGB,
      transferGB,
    }),

    calculateSaaSCost({
      users,
    }),

    calculateOnPremiseCost(),
  ];

  // Sort from lowest to highest cost
  results.sort((a, b) => a.totalCost - b.totalCost);

  return {
    comparison: results,
    cheapest: results[0],
  };
}

// ==========================================
// 6. Export Rate Card
// ==========================================

export { RATE_CARD };
