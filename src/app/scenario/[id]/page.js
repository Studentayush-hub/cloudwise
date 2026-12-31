"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Sidebar from "../../../components/Sidebar";

import {
  ArrowLeft,
  Cloud,
  Calendar,
  Users,
  Database,
  DollarSign,
  Server,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

export default function ScenarioDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id;

  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchScenario() {
      try {
        setLoading(true);

        const response = await fetch(`/api/scenarios/${id}`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to retrieve scenario.");
        }

        setScenario(data.scenario);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      fetchScenario();
    }
  }, [id]);

  function formatJSON(value) {
    if (value === undefined || value === null) {
      return "Not available";
    }

    return JSON.stringify(value, null, 2);
  }

  if (loading) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <div className="result-card">
            <RefreshCw size={22} />
            Loading scenario details...
          </div>
        </main>
      </div>
    );
  }

  if (error || !scenario) {
    return (
      <div className="dashboard-layout">
        <Sidebar />

        <main className="dashboard-main">
          <div className="result-card">
            <h2>Scenario Not Found</h2>
            <p>{error || "The requested scenario does not exist."}</p>

            <button
              className="save-scenario-button"
              onClick={() => router.push("/scenarios")}
            >
              <ArrowLeft size={17} />
              Back to Scenarios
            </button>
          </div>
        </main>
      </div>
    );
  }

  const workload = scenario.workload || {};
  const recommendation = scenario.recommendation || {};
  const costBreakdown = scenario.cost_breakdown || {};

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        {/* HEADER */}

        <header className="dashboard-header">
          <div>
            <h1>{scenario.name}</h1>

            <p>Complete cloud architecture recommendation and cost details.</p>
          </div>

          <button
            className="save-scenario-button"
            onClick={() => router.push("/scenarios")}
          >
            <ArrowLeft size={18} />
            Back
          </button>
        </header>

        {/* OVERVIEW */}

        <section className="estimate-results">
          <div className="results-header">
            <h2>
              <Cloud
                size={23}
                style={{ verticalAlign: "middle", marginRight: 8 }}
              />
              Scenario Overview
            </h2>
          </div>

          <div className="scenario-grid">
            <div className="result-card">
              <Calendar size={25} />
              <h3>Created On</h3>
              <p>
                {scenario.created_at
                  ? new Date(scenario.created_at).toLocaleDateString("en-IN")
                  : "Not available"}
              </p>
            </div>

            <div className="result-card">
              <Users size={25} />
              <h3>Expected Users</h3>
              <p>{workload.users ?? "Not available"}</p>
            </div>

            <div className="result-card">
              <Database size={25} />
              <h3>Storage</h3>
              <p>{workload.storageGB ?? "Not available"} GB</p>
            </div>

            <div className="result-card">
              <Server size={25} />
              <h3>Recommended Service Model</h3>
              <p>{recommendation.recommendedModel || "Not available"}</p>
            </div>
          </div>
        </section>

        {/* RECOMMENDATION */}

        <section className="estimate-results">
          <div className="results-header">
            <h2>
              <ShieldCheck
                size={23}
                style={{ verticalAlign: "middle", marginRight: 8 }}
              />
              Cloud Recommendation
            </h2>
          </div>

          <div className="result-card">
            <h3>Recommended Service Model</h3>

            <h2>{recommendation.recommendedModel || "Not available"}</h2>

            <p>
              {recommendation.description ||
                "No recommendation description available."}
            </p>

            {recommendation.recommendedDeploymentModel && (
              <p>
                Deployment Model:{" "}
                <strong>{recommendation.recommendedDeploymentModel}</strong>
              </p>
            )}
          </div>
        </section>

        {/* WORKLOAD */}

        <section className="estimate-results">
          <div className="results-header">
            <h2>Workload Configuration</h2>
          </div>

          <div className="result-card">
            <pre className="scenario-json">{formatJSON(workload)}</pre>
          </div>
        </section>

        {/* COST BREAKDOWN */}

        <section className="estimate-results">
          <div className="results-header">
            <h2>
              <DollarSign
                size={23}
                style={{ verticalAlign: "middle", marginRight: 8 }}
              />
              Cost Breakdown
            </h2>
          </div>

          <div className="result-card">
            <pre className="scenario-json">{formatJSON(costBreakdown)}</pre>
          </div>
        </section>

        {/* COMPLETE RECOMMENDATION DATA */}

        <section className="estimate-results">
          <div className="results-header">
            <h2>Complete Recommendation Data</h2>
          </div>

          <div className="result-card">
            <pre className="scenario-json">{formatJSON(recommendation)}</pre>
          </div>
        </section>
      </main>
    </div>
  );
}
