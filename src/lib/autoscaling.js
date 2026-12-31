// ==========================================
// CLOUDWISE - AUTOSCALING SIMULATOR
// ==========================================

// Default configuration
export const AUTOSCALING_CONFIG = {
  capacityPerInstance: 150,
  targetUtilization: 0.7,
  minInstances: 1,
  scalingDelayHours: 1,
  hourlyRate: 6,
};

// ==========================================
// 1. CALCULATE REQUIRED INSTANCES
// ==========================================

export function calculateRequiredInstances(
  requestsPerSecond,
  capacityPerInstance = AUTOSCALING_CONFIG.capacityPerInstance,
  targetUtilization = AUTOSCALING_CONFIG.targetUtilization,
  minInstances = AUTOSCALING_CONFIG.minInstances,
) {
  if (!Number.isFinite(requestsPerSecond) || requestsPerSecond < 0) {
    throw new Error("Requests per second must be a non-negative number.");
  }

  if (!Number.isFinite(capacityPerInstance) || capacityPerInstance <= 0) {
    throw new Error("Instance capacity must be greater than zero.");
  }

  if (
    !Number.isFinite(targetUtilization) ||
    targetUtilization <= 0 ||
    targetUtilization > 1
  ) {
    throw new Error("Target utilization must be between 0 and 1.");
  }

  if (!Number.isInteger(minInstances) || minInstances < 1) {
    throw new Error("Minimum instances must be at least 1.");
  }

  const usableCapacity = capacityPerInstance * targetUtilization;

  const required = Math.ceil(requestsPerSecond / usableCapacity);

  return Math.max(minInstances, required);
}

// ==========================================
// 2. SIMULATE AUTOSCALING
// ==========================================

export function simulateAutoscaling(workload, options = {}) {
  const {
    capacityPerInstance = AUTOSCALING_CONFIG.capacityPerInstance,
    targetUtilization = AUTOSCALING_CONFIG.targetUtilization,
    minInstances = AUTOSCALING_CONFIG.minInstances,
    scalingDelayHours = AUTOSCALING_CONFIG.scalingDelayHours,
  } = options;

  if (!Array.isArray(workload) || workload.length !== 24) {
    throw new Error("Workload must contain exactly 24 hourly values.");
  }

  if (!Number.isInteger(scalingDelayHours) || scalingDelayHours < 0) {
    throw new Error("Scaling delay must be a non-negative integer.");
  }

  // Validate workload values
  workload.forEach((value) => {
    if (!Number.isFinite(value) || value < 0) {
      throw new Error("Every workload value must be a non-negative number.");
    }
  });

  let activeInstances = minInstances;
  let pendingScaling = null;

  const hourlyResults = [];

  for (let hour = 0; hour < workload.length; hour++) {
    // Apply previously scheduled scaling operation
    if (pendingScaling !== null && pendingScaling.applyAtHour <= hour) {
      activeInstances = Math.max(minInstances, pendingScaling.targetInstances);

      pendingScaling = null;
    }

    const requestsPerSecond = workload[hour];

    // Calculate required instances for current traffic
    const desiredInstances = calculateRequiredInstances(
      requestsPerSecond,
      capacityPerInstance,
      targetUtilization,
      minInstances,
    );

    // Calculate actual utilization
    const totalCapacity = activeInstances * capacityPerInstance;

    const utilization =
      totalCapacity === 0 ? 0 : (requestsPerSecond / totalCapacity) * 100;

    let scalingStatus = "No scaling required";

    // Schedule scaling operation if necessary
    if (desiredInstances !== activeInstances) {
      if (
        pendingScaling === null ||
        pendingScaling.targetInstances !== desiredInstances
      ) {
        pendingScaling = {
          targetInstances: desiredInstances,
          applyAtHour: hour + scalingDelayHours,
        };
      }

      if (scalingDelayHours === 0) {
        activeInstances = desiredInstances;
        pendingScaling = null;
        scalingStatus = "Scaling applied";
      } else if (desiredInstances > activeInstances) {
        scalingStatus = "Scale-up scheduled";
      } else {
        scalingStatus = "Scale-down scheduled";
      }
    } else {
      // Cancel an outdated scaling operation
      pendingScaling = null;
    }

    // Store hourly information
    hourlyResults.push({
      hour: `${String(hour).padStart(2, "0")}:00`,
      requestsPerSecond,
      desiredInstances,
      activeInstances,
      utilization: Number(utilization.toFixed(2)),
      scalingStatus,
    });
  }

  return hourlyResults;
}

// ==========================================
// 3. CALCULATE AUTOSCALING COST
// ==========================================

export function calculateAutoscalingCost(
  hourlyResults,
  hourlyRate = AUTOSCALING_CONFIG.hourlyRate,
) {
  if (!Array.isArray(hourlyResults)) {
    throw new Error("Hourly results must be an array.");
  }

  if (!Number.isFinite(hourlyRate) || hourlyRate < 0) {
    throw new Error("Hourly rate must be a non-negative number.");
  }

  const totalInstanceHours = hourlyResults.reduce(
    (total, record) => total + record.activeInstances,
    0,
  );

  const totalCost = totalInstanceHours * hourlyRate;

  return {
    totalInstanceHours,
    hourlyRate,
    totalCost: Number(totalCost.toFixed(2)),
  };
}

// ==========================================
// 4. CALCULATE FIXED PROVISIONING COST
// ==========================================

export function calculateFixedProvisioningCost(workload, options = {}) {
  const {
    capacityPerInstance = AUTOSCALING_CONFIG.capacityPerInstance,
    targetUtilization = AUTOSCALING_CONFIG.targetUtilization,
    minInstances = AUTOSCALING_CONFIG.minInstances,
    hourlyRate = AUTOSCALING_CONFIG.hourlyRate,
  } = options;

  if (!Array.isArray(workload) || workload.length !== 24) {
    throw new Error("Workload must contain exactly 24 hourly values.");
  }

  const requiredInstances = workload.map((requests) =>
    calculateRequiredInstances(
      requests,
      capacityPerInstance,
      targetUtilization,
      minInstances,
    ),
  );

  // Fixed provisioning uses enough instances for peak traffic
  const fixedInstances = Math.max(...requiredInstances);

  const totalInstanceHours = fixedInstances * workload.length;

  const totalCost = totalInstanceHours * hourlyRate;

  return {
    fixedInstances,
    totalInstanceHours,
    hourlyRate,
    totalCost: Number(totalCost.toFixed(2)),
  };
}

// ==========================================
// 5. COMPARE AUTOSCALING AND FIXED COSTS
// ==========================================

export function compareScalingCosts(workload, options = {}) {
  const { hourlyRate = AUTOSCALING_CONFIG.hourlyRate } = options;

  const hourlyResults = simulateAutoscaling(workload, options);

  const autoscaling = calculateAutoscalingCost(hourlyResults, hourlyRate);

  const fixed = calculateFixedProvisioningCost(workload, {
    ...options,
    hourlyRate,
  });

  const savings = fixed.totalCost - autoscaling.totalCost;

  const savingsPercentage =
    fixed.totalCost === 0 ? 0 : (savings / fixed.totalCost) * 100;

  return {
    hourlyResults,

    autoscaling: {
      ...autoscaling,
    },

    fixedProvisioning: {
      ...fixed,
    },

    savings: Number(savings.toFixed(2)),

    savingsPercentage: Number(savingsPercentage.toFixed(2)),
  };
}
