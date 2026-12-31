import { recommendCloudModel } from "./src/lib/advisor.js";

console.log("========== CLOUDWISE ADVISOR TEST ==========");

const result = recommendCloudModel({
  control: "medium",
  management: "low",
  budget: "low",
  scalability: "high",
  applicationType: "web",
});

console.log("Recommended Model:", result.recommendedModel);

console.log("Description:", result.description);

console.log("Scores:", result.scores);

console.log("Reasons:", result.reasons);

console.log("All Recommendations:", result.allRecommendations);

console.log("========== TEST COMPLETED ==========");
