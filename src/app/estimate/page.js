"use client";

import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import WorkloadForm from "../../components/WorkloadForm";
import {
  CheckCircle,
  DollarSign,
  TrendingUp,
  Cloud,
  Server,
  Save,
} from "lucide-react";

export default function EstimatePage() {
  const [result, setResult] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSaveScenario() {
    if (!result) return;

    setSaving(true);
    setSaveMessage("");

    try {
      const response = await fetch("/api/scenarios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: `Cloud Scenario ${new Date().toLocaleDateString()}`,
          workload: result.workload || {},
          recommendation: result.recommendation,
          costBreakdown: result.costComparison,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save scenario.");
      }

      setSaveMessage("Scenario saved successfully!");
    } catch (error) {
      setSaveMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  const comparison = result?.costComparison?.comparison || [];

  const cheapest = result?.costComparison?.cheapest;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Cloud Estimator</h1>
            <p>
              Analyse your workload and find the most suitable cloud
              architecture.
            </p>
          </div>
        </header>

        <WorkloadForm
          onEstimate={(data) => {
            setResult(data);
            setSaveMessage("");
          }}
        />

        {result && (
          <section className="estimate-results">
            <div className="results-header">
              <div>
                <h2>Estimation Results</h2>
                <p>Your cloud architecture analysis is complete.</p>
              </div>

              <button
                className="save-scenario-button"
                onClick={handleSaveScenario}
                disabled={saving}
              >
                <Save size={18} />
                {saving ? "Saving..." : "Save Scenario"}
              </button>
            </div>

            {saveMessage && <div className="save-message">{saveMessage}</div>}

            {/* Recommended Model */}

            <div className="result-card recommendation-card">
              <CheckCircle size={28} />

              <div>
                <h3>Recommended Cloud Model</h3>

                <h2>{result.recommendation.recommendedModel}</h2>

                <p>{result.recommendation.description}</p>
              </div>
            </div>

            {/* Recommendation Reasons */}

            <div className="result-card">
              <TrendingUp size={25} />

              <div>
                <h3>Why This Model?</h3>

                {result.recommendation.reasons?.map((reason, index) => (
                  <p key={index}>• {reason}</p>
                ))}
              </div>
            </div>

            {/* Cost Comparison */}

            <div className="cost-results-panel">
              <div className="cost-heading">
                <DollarSign size={24} />

                <div>
                  <h3>Monthly Cost Comparison</h3>
                  <p>Estimated monthly expenses across cloud models.</p>
                </div>
              </div>

              <div className="cost-table-wrapper">
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>Cloud Model</th>
                      <th>Estimated Monthly Cost</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {comparison.map((item, index) => {
                      const cost = Number(item.totalCost ?? 0);

                      const isCheapest = cheapest?.model === item.model;

                      return (
                        <tr key={item.model || index}>
                          <td>
                            <strong>{item.model}</strong>
                          </td>

                          <td>
                            ₹
                            {cost.toLocaleString("en-IN", {
                              maximumFractionDigits: 2,
                            })}
                          </td>

                          <td>
                            {isCheapest ? (
                              <span className="cheapest-badge">Cheapest</span>
                            ) : (
                              <span className="normal-badge">Available</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Autoscaling */}

            {result.autoscaling && (
              <div className="result-card">
                <Server size={25} />

                <div>
                  <h3>Autoscaling Simulation</h3>

                  <p>Autoscaling analysis completed.</p>

                  <p>
                    Autoscaling cost: ₹
                    {result.autoscaling.autoscalingCost ?? "N/A"}
                  </p>

                  <p>
                    Fixed provisioning cost: ₹
                    {result.autoscaling.fixedCost ?? "N/A"}
                  </p>
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
