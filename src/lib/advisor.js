// ==========================================
// CLOUDWISE - INTELLIGENT CLOUD ADVISOR
// File: src/lib/advisor.js
// ==========================================

// Main recommendation function

export function recommendCloudModel({
  control = "medium",
  management = "medium",
  budget = "medium",
  scalability = "high",
  applicationType = "web",
}) {
  // Initial scores
  const scores = {
    IaaS: 0,
    PaaS: 0,
    SaaS: 0,
  };

  const reasons = {
    IaaS: [],
    PaaS: [],
    SaaS: [],
  };

  // ======================================
  // 1. CONTROL REQUIREMENT
  // ======================================

  if (control === "high") {
    scores.IaaS += 3;
    reasons.IaaS.push("Provides maximum infrastructure control.");
  } else if (control === "medium") {
    scores.PaaS += 2;
    reasons.PaaS.push("Provides a balanced level of control.");
  } else {
    scores.SaaS += 3;
    reasons.SaaS.push("Requires minimal infrastructure management.");
  }

  // ======================================
  // 2. MANAGEMENT PREFERENCE
  // ======================================

  if (management === "low") {
    scores.SaaS += 3;
    scores.PaaS += 1;
    reasons.SaaS.push("Provider manages most technical operations.");
  } else if (management === "medium") {
    scores.PaaS += 2;
    reasons.PaaS.push("Provider manages the underlying platform.");
  } else {
    scores.IaaS += 2;
    reasons.IaaS.push("Allows greater responsibility over infrastructure.");
  }

  // ======================================
  // 3. BUDGET REQUIREMENT
  // ======================================

  if (budget === "low") {
    scores.SaaS += 2;
    reasons.SaaS.push("Can reduce infrastructure management expenses.");
  } else if (budget === "medium") {
    scores.PaaS += 2;
    reasons.PaaS.push("Offers a balance between cost and management.");
  } else {
    scores.IaaS += 1;
    scores.PaaS += 1;
    reasons.IaaS.push("A flexible infrastructure budget allows customization.");
  }

  // ======================================
  // 4. SCALABILITY REQUIREMENT
  // ======================================

  if (scalability === "high") {
    scores.PaaS += 3;
    scores.IaaS += 2;

    reasons.PaaS.push("Suitable for applications with changing workloads.");
    reasons.IaaS.push("Supports flexible infrastructure scaling.");
  } else if (scalability === "medium") {
    scores.PaaS += 2;
    reasons.PaaS.push("Supports moderate workload growth.");
  } else {
    scores.SaaS += 1;
    reasons.SaaS.push("Suitable for relatively predictable workloads.");
  }

  // ======================================
  // 5. APPLICATION TYPE
  // ======================================

  if (applicationType === "custom") {
    scores.IaaS += 2;
    scores.PaaS += 2;

    reasons.IaaS.push("Supports customized application environments.");
    reasons.PaaS.push("Supports custom application development.");
  } else if (applicationType === "web") {
    scores.PaaS += 3;
    reasons.PaaS.push("Suitable for web application development.");
  } else if (applicationType === "business") {
    scores.SaaS += 3;
    reasons.SaaS.push("Suitable for ready-to-use business applications.");
  }

  // ======================================
  // 6. FIND BEST CLOUD MODEL
  // ======================================

  const sortedModels = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  const recommendedModel = sortedModels[0][0];

  // ======================================
  // 7. RETURN RECOMMENDATION
  // ======================================

  const descriptions = {
    IaaS: "Infrastructure as a Service provides virtual machines, storage and networking with greater infrastructure control.",

    PaaS: "Platform as a Service provides a managed platform for developing, deploying and running applications.",

    SaaS: "Software as a Service provides ready-to-use software applications managed by the service provider.",
  };

  return {
    recommendedModel,

    description: descriptions[recommendedModel],

    scores,

    reasons: reasons[recommendedModel],

    allRecommendations: sortedModels.map(([model, score]) => ({
      model,
      score,
    })),
  };
}
