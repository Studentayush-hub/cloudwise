const DEPLOYMENT_MODELS = {
  Public: {
    description:
      "Public Cloud provides shared infrastructure managed by a cloud provider. It offers scalability, flexibility and lower infrastructure management costs.",
  },

  Private: {
    description:
      "Private Cloud provides dedicated infrastructure for an organisation. It offers greater control, customisation and security management.",
  },

  Hybrid: {
    description:
      "Hybrid Cloud combines public and private cloud environments. It provides flexibility by allowing organisations to distribute workloads across both environments.",
  },

  Community: {
    description:
      "Community Cloud provides shared infrastructure for organisations with similar security, compliance or operational requirements.",
  },
};

export function recommendDeploymentModel(input = {}) {
  const {
    control = "medium",
    management = "medium",
    budget = "medium",
    scalability = "medium",
    applicationType = "web",
  } = input;

  const scores = {
    Public: 0,
    Private: 0,
    Hybrid: 0,
    Community: 0,
  };

  const reasons = {
    Public: [],
    Private: [],
    Hybrid: [],
    Community: [],
  };

  // Control preference
  if (control === "high") {
    scores.Private += 4;
    scores.Hybrid += 3;

    reasons.Private.push("Provides greater control over cloud infrastructure.");

    reasons.Hybrid.push(
      "Allows sensitive workloads to remain in a private environment.",
    );
  } else if (control === "low") {
    scores.Public += 4;

    reasons.Public.push(
      "Requires less infrastructure control and administration.",
    );
  } else {
    scores.Public += 2;
    scores.Hybrid += 2;
  }

  // Management preference
  if (management === "low") {
    scores.Public += 4;
    scores.Hybrid += 2;

    reasons.Public.push("Reduces infrastructure management responsibilities.");
  } else if (management === "high") {
    scores.Private += 3;
    scores.Community += 2;

    reasons.Private.push(
      "Supports greater infrastructure management flexibility.",
    );
  } else {
    scores.Public += 1;
    scores.Hybrid += 2;
  }

  // Budget preference
  if (budget === "low") {
    scores.Public += 4;

    reasons.Public.push(
      "Suitable for organisations seeking lower initial infrastructure costs.",
    );
  } else if (budget === "high") {
    scores.Private += 3;
    scores.Hybrid += 2;

    reasons.Private.push("Supports investment in dedicated infrastructure.");
  } else {
    scores.Public += 2;
    scores.Hybrid += 2;
  }

  // Scalability preference
  if (scalability === "high") {
    scores.Public += 3;
    scores.Hybrid += 4;

    reasons.Public.push("Supports workloads with changing traffic.");

    reasons.Hybrid.push(
      "Provides flexibility to distribute changing workloads.",
    );
  } else if (scalability === "low") {
    scores.Private += 2;
    scores.Community += 1;
  } else {
    scores.Hybrid += 2;
    scores.Private += 1;
  }

  // Application type
  if (applicationType === "enterprise" || applicationType === "finance") {
    scores.Private += 2;
    scores.Hybrid += 3;
    scores.Community += 1;

    reasons.Hybrid.push(
      "Can support applications with different infrastructure requirements.",
    );
  } else if (applicationType === "web" || applicationType === "startup") {
    scores.Public += 3;

    reasons.Public.push(
      "Suitable for web applications and growing businesses.",
    );
  }

  // Common requirements can favour community cloud.
  if (input.sharedRequirements === true) {
    scores.Community += 5;

    reasons.Community.push(
      "Suitable for organisations sharing common requirements.",
    );
  }

  if (input.compliance === true) {
    scores.Private += 2;
    scores.Hybrid += 2;
    scores.Community += 2;

    reasons.Private.push(
      "Can support organisation-specific compliance requirements.",
    );
  }

  const allRecommendations = Object.entries(scores)
    .map(([model, score]) => ({
      model,
      score,
      reasons: reasons[model],
    }))
    .sort((a, b) => b.score - a.score);

  const recommendedModel = allRecommendations[0].model;

  return {
    recommendedModel,

    description: DEPLOYMENT_MODELS[recommendedModel].description,

    scores,

    reasons: reasons[recommendedModel],

    allRecommendations,
  };
}
