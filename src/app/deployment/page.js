"use client";

import { useState } from "react";
import Sidebar from "../../components/Sidebar";

import {
  Cloud,
  ShieldCheck,
  Layers,
  Users,
  Zap,
  CheckCircle,
  Award,
  TrendingUp,
  Info,
} from "lucide-react";

import { recommendDeploymentModel } from "../../lib/deploymentAdvisor";

const deploymentModels = [
  {
    name: "Public",
    title: "Public Cloud",
    icon: Cloud,
    description: "Shared infrastructure managed by a cloud provider.",
    advantage: "Cost efficiency and easy scalability.",
    suitable: "Startups, websites and applications with changing traffic.",
  },
  {
    name: "Private",
    title: "Private Cloud",
    icon: ShieldCheck,
    description: "Dedicated cloud infrastructure for an organisation.",
    advantage: "Greater infrastructure control and customisation.",
    suitable: "Organisations requiring dedicated infrastructure.",
  },
  {
    name: "Hybrid",
    title: "Hybrid Cloud",
    icon: Layers,
    description: "Combination of public and private cloud environments.",
    advantage: "Flexibility to distribute workloads.",
    suitable: "Businesses with mixed workload and infrastructure needs.",
  },
  {
    name: "Community",
    title: "Community Cloud",
    icon: Users,
    description:
      "Shared infrastructure for organisations with common requirements.",
    advantage: "Shared resources and common governance.",
    suitable: "Organisations with similar compliance or operational needs.",
  },
];

export default function DeploymentPage() {
  const [formData, setFormData] = useState({
    control: "medium",
    management: "medium",
    budget: "medium",
    scalability: "high",
    applicationType: "web",
    sharedRequirements: false,
    compliance: false,
  });

  const [result, setResult] = useState(null);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function generateRecommendation(event) {
    event.preventDefault();

    const recommendation = recommendDeploymentModel(formData);
    setResult(recommendation);
  }

  const rankedModels = result
    ? [...result.allRecommendations].sort((a, b) => b.score - a.score)
    : [];

  const winningModel = result
    ? deploymentModels.find((model) => model.name === result.recommendedModel)
    : null;

  const highestScore = rankedModels.length
    ? Math.max(...rankedModels.map((item) => item.score))
    : 0;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Deployment Model Advisor</h1>
            <p>
              Find the right cloud deployment architecture for your application.
            </p>
          </div>
        </header>

        <section className="autoscaling-intro">
          <div>
            <Cloud size={32} />
            <h2>Cloud Deployment Intelligence</h2>
            <p>
              Evaluate four cloud deployment models using your infrastructure
              requirements.
            </p>
          </div>
        </section>

        {/* Application Requirements */}

        <section className="autoscaling-panel">
          <h2>Application Requirements</h2>

          <p className="autoscaling-description">
            Provide your requirements to generate an architecture
            recommendation.
          </p>

          <form onSubmit={generateRecommendation}>
            <div className="form-grid">
              <div className="form-group">
                <label>Infrastructure Control</label>

                <select
                  name="control"
                  value={formData.control}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Management Preference</label>

                <select
                  name="management"
                  value={formData.management}
                  onChange={handleChange}
                >
                  <option value="low">Low Management</option>
                  <option value="medium">Medium Management</option>
                  <option value="high">High Management</option>
                </select>
              </div>

              <div className="form-group">
                <label>Available Budget</label>

                <select
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Scalability Requirement</label>

                <select
                  name="scalability"
                  value={formData.scalability}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="form-group">
                <label>Application Type</label>

                <select
                  name="applicationType"
                  value={formData.applicationType}
                  onChange={handleChange}
                >
                  <option value="web">Web Application</option>
                  <option value="startup">Startup</option>
                  <option value="enterprise">Enterprise</option>
                  <option value="finance">Financial Application</option>
                </select>
              </div>
            </div>

            <div className="deployment-checkboxes">
              <label>
                <input
                  type="checkbox"
                  name="sharedRequirements"
                  checked={formData.sharedRequirements}
                  onChange={handleChange}
                />
                Shared requirements with other organisations
              </label>

              <label>
                <input
                  type="checkbox"
                  name="compliance"
                  checked={formData.compliance}
                  onChange={handleChange}
                />
                Special compliance requirements
              </label>
            </div>

            <button type="submit" className="estimate-button">
              <Zap size={19} />
              Generate Deployment Recommendation
            </button>
          </form>
        </section>

        {/* Deployment Models */}

        <section className="autoscaling-panel">
          <h2>Available Deployment Models</h2>

          <div className="deployment-model-grid">
            {deploymentModels.map((model) => {
              const Icon = model.icon;

              return (
                <div className="deployment-model-card" key={model.name}>
                  <div className="deployment-model-icon">
                    <Icon size={25} />
                  </div>

                  <h3>{model.title}</h3>

                  <p>{model.description}</p>

                  <div className="deployment-model-info">
                    <strong>Key advantage</strong>
                    <span>{model.advantage}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recommendation Results */}

        {result && (
          <section className="autoscaling-results">
            <div className="deployment-result-heading">
              <div>
                <h2>Architecture Recommendation</h2>
                <p>Analysis based on your selected requirements.</p>
              </div>

              <span className="chart-live-badge">Analysis Complete</span>
            </div>

            {/* Winning Recommendation */}

            <div className="deployment-winner">
              <div className="deployment-winner-icon">
                <Award size={32} />
              </div>

              <div>
                <span className="deployment-winner-label">
                  RECOMMENDED DEPLOYMENT MODEL
                </span>

                <h2>{result.recommendedModel} Cloud</h2>

                <p>{result.description}</p>
              </div>

              <CheckCircle size={30} className="deployment-success-icon" />
            </div>

            {/* Score Comparison */}

            <div className="autoscaling-panel deployment-score-panel">
              <div className="deployment-section-heading">
                <div>
                  <h2>Deployment Score Analysis</h2>
                  <p>
                    Compare how well each model matches your selected
                    requirements.
                  </p>
                </div>

                <TrendingUp size={25} />
              </div>

              {rankedModels.map((item, index) => {
                const model = deploymentModels.find(
                  (entry) => entry.name === item.model,
                );

                const percentage =
                  highestScore > 0
                    ? Math.round((item.score / highestScore) * 100)
                    : 0;

                const Icon = model.icon;

                return (
                  <div
                    className={`deployment-score-item ${
                      index === 0 ? "deployment-score-winner" : ""
                    }`}
                    key={item.model}
                  >
                    <div className="deployment-score-top">
                      <div className="deployment-score-name">
                        <Icon size={21} />

                        <strong>{model.title}</strong>

                        {index === 0 && (
                          <span className="deployment-top-badge">
                            TOP MATCH
                          </span>
                        )}
                      </div>

                      <strong>{item.score} points</strong>
                    </div>

                    <div className="deployment-score-track">
                      <div
                        className="deployment-score-fill"
                        style={{
                          width: `${percentage}%`,
                        }}
                      />
                    </div>

                    <div className="deployment-score-bottom">
                      <span>Relative match</span>

                      <strong>{percentage}%</strong>
                    </div>
                  </div>
                );
              })}

              <p className="deployment-score-note">
                Relative match is calculated against the highest score in this
                comparison. These are rule-based scores, not measured
                probabilities.
              </p>
            </div>

            {/* Explanation */}

            <div className="autoscaling-panel">
              <div className="deployment-section-heading">
                <div>
                  <h2>Why This Model Was Selected</h2>
                  <p>Key factors contributing to the recommendation.</p>
                </div>

                <Info size={25} />
              </div>

              <div className="deployment-reasons">
                {result.reasons.length > 0 ? (
                  result.reasons.map((reason, index) => (
                    <div className="deployment-reason" key={index}>
                      <CheckCircle size={20} />
                      <p>{reason}</p>
                    </div>
                  ))
                ) : (
                  <p>
                    The recommendation is based on your combined requirements.
                  </p>
                )}
              </div>
            </div>

            {/* Alternative Models */}

            <div className="autoscaling-panel">
              <h2>Understanding Other Options</h2>

              <p className="autoscaling-description">
                Other deployment models may also be suitable under different
                circumstances.
              </p>

              <div className="deployment-alternatives">
                {deploymentModels
                  .filter((model) => model.name !== result.recommendedModel)
                  .map((model) => {
                    const Icon = model.icon;

                    return (
                      <div
                        className="deployment-alternative-card"
                        key={model.name}
                      >
                        <Icon size={24} />

                        <h3>{model.title}</h3>

                        <p>{model.description}</p>

                        <div>
                          <strong>Best suited for:</strong>

                          <p>{model.suitable}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
