"use client";

import { useState } from "react";
import Sidebar from "../../components/Sidebar";
import {
  Activity,
  Server,
  TrendingUp,
  DollarSign,
  RefreshCw,
  Zap,
} from "lucide-react";

import { compareScalingCosts } from "../../lib/autoscaling";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

export default function AutoscalingPage() {
  const [workload, setWorkload] = useState(
    Array.from({ length: 24 }, (_, index) => {
      if (index >= 9 && index <= 17) return 180;
      if (index >= 18 && index <= 21) return 100;
      return 40;
    }),
  );

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function updateWorkload(index, value) {
    const updated = [...workload];
    updated[index] = Math.max(0, Number(value) || 0);
    setWorkload(updated);
  }

  function runSimulation() {
    try {
      setError("");

      const simulation = compareScalingCosts(workload);

      setResult(simulation);
    } catch (err) {
      setError(err.message);
      setResult(null);
    }
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Autoscaling Simulator</h1>
            <p>Simulate cloud infrastructure scaling across 24 hours.</p>
          </div>
        </header>

        <section className="autoscaling-intro">
          <div>
            <Activity size={32} />
            <h2>24-Hour Workload Simulation</h2>
            <p>
              Adjust hourly application traffic and observe how cloud resources
              scale automatically.
            </p>
          </div>
        </section>

        <section className="autoscaling-panel">
          <div className="autoscaling-heading">
            <h2>Hourly Workload</h2>

            <button
              className="save-scenario-button"
              onClick={() => {
                setWorkload(
                  Array.from({ length: 24 }, (_, index) => {
                    if (index >= 9 && index <= 17) return 180;
                    if (index >= 18 && index <= 21) return 100;
                    return 40;
                  }),
                );
                setResult(null);
                setError("");
              }}
            >
              <RefreshCw size={17} />
              Reset
            </button>
          </div>

          <p className="autoscaling-description">
            Enter expected requests per second for each hour.
          </p>

          <div className="workload-grid">
            {workload.map((value, index) => (
              <div className="workload-hour" key={index}>
                <label>{String(index).padStart(2, "0")}:00</label>

                <input
                  type="number"
                  min="0"
                  value={value}
                  onChange={(event) =>
                    updateWorkload(index, event.target.value)
                  }
                />
              </div>
            ))}
          </div>

          <button className="estimate-button" onClick={runSimulation}>
            <Zap size={19} />
            Run Autoscaling Simulation
          </button>

          {error && <div className="form-error">{error}</div>}
        </section>

        {result && (
          <section className="autoscaling-results">
            <h2>Simulation Results</h2>

            <div className="autoscaling-cards">
              <div className="autoscaling-card">
                <Server size={25} />
                <p>Peak Instances</p>
                <h2>
                  {Math.max(
                    ...result.hourlyResults.map((item) => item.activeInstances),
                  )}
                </h2>
              </div>

              <div className="autoscaling-card">
                <DollarSign size={25} />
                <p>Autoscaling Cost</p>
                <h2>₹{result.autoscaling.totalCost.toLocaleString("en-IN")}</h2>
              </div>

              <div className="autoscaling-card">
                <TrendingUp size={25} />
                <p>Fixed Provisioning Cost</p>
                <h2>
                  ₹{result.fixedProvisioning.totalCost.toLocaleString("en-IN")}
                </h2>
              </div>

              <div className="autoscaling-card">
                <Activity size={25} />
                <p>Estimated Savings</p>
                <h2>₹{result.savings.toLocaleString("en-IN")}</h2>
                <span>{result.savingsPercentage}% savings</span>
              </div>
            </div>

            {/* Improved Autoscaling Chart */}

            <div className="autoscaling-panel">
              <h2>Cloud Infrastructure Performance</h2>

              <p className="autoscaling-description">
                Monitor application traffic and cloud resource allocation
                throughout the day.
              </p>

              <div className="autoscaling-chart">
                <ResponsiveContainer width="100%" height={390}>
                  <LineChart
                    data={result.hourlyResults}
                    margin={{
                      top: 20,
                      right: 25,
                      left: 10,
                      bottom: 15,
                    }}
                  >
                    <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />

                    <XAxis
                      dataKey="hour"
                      tick={{ fontSize: 11 }}
                      interval={2}
                    />

                    <YAxis
                      yAxisId="traffic"
                      orientation="left"
                      label={{
                        value: "Requests / Second",
                        angle: -90,
                        position: "insideLeft",
                        style: { fontSize: 12 },
                      }}
                    />

                    <YAxis
                      yAxisId="instances"
                      orientation="right"
                      allowDecimals={false}
                      label={{
                        value: "Cloud Instances",
                        angle: 90,
                        position: "insideRight",
                        style: { fontSize: 12 },
                      }}
                    />

                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        boxShadow: "0 5px 15px rgba(0,0,0,0.08)",
                      }}
                    />

                    <Legend verticalAlign="top" height={40} />

                    <Line
                      yAxisId="traffic"
                      type="monotone"
                      dataKey="requestsPerSecond"
                      name="Application Traffic (RPS)"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6 }}
                    />

                    <Line
                      yAxisId="instances"
                      type="stepAfter"
                      dataKey="activeInstances"
                      name="Active Instances"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={false}
                    />

                    <Line
                      yAxisId="instances"
                      type="stepAfter"
                      dataKey="desiredInstances"
                      name="Required Instances"
                      stroke="#16a34a"
                      strokeWidth={2}
                      strokeDasharray="6 4"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-explanation">
                <h3>Understanding the Chart</h3>

                <p>
                  <strong>Application Traffic:</strong> Incoming requests per
                  second.
                  <br />
                  <strong>Active Instances:</strong> Cloud servers currently
                  running.
                  <br />
                  <strong>Required Instances:</strong> Servers needed to handle
                  the incoming workload.
                </p>
              </div>
            </div>

            {/* Hourly Scaling Details */}

            <div className="autoscaling-panel">
              <h2>Hourly Scaling Details</h2>

              <div className="cost-table-wrapper">
                <table className="cost-table">
                  <thead>
                    <tr>
                      <th>Hour</th>
                      <th>Traffic (RPS)</th>
                      <th>Active Instances</th>
                      <th>Required Instances</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.hourlyResults.map((item, index) => (
                      <tr key={index}>
                        <td>{item.hour}</td>
                        <td>{item.requestsPerSecond}</td>
                        <td>{item.activeInstances}</td>
                        <td>{item.desiredInstances}</td>
                        <td>{item.scalingStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
