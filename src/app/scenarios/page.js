"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "../../components/Sidebar";

import jsPDF from "jspdf";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import {
  History,
  Trash2,
  RefreshCw,
  Cloud,
  Calendar,
  Eye,
  Share2,
  Check,
  GitCompareArrows,
  X,
  Trophy,
  FileDown,
  BarChart3,
} from "lucide-react";

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);

  async function fetchScenarios() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/scenarios");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load scenarios.");
      }

      setScenarios(data.scenarios || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchScenarios();
  }, []);

  function toggleSelection(id) {
    setSelectedIds((previous) => {
      const exists = previous.some(
        (selectedId) => String(selectedId) === String(id),
      );

      if (exists) {
        return previous.filter(
          (selectedId) => String(selectedId) !== String(id),
        );
      }

      if (previous.length >= 2) {
        setError("You can compare only two scenarios at a time.");
        return previous;
      }

      setError("");
      return [...previous, id];
    });
  }

  async function deleteScenario(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this scenario?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/scenarios/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete scenario.");
      }

      setScenarios((previous) =>
        previous.filter((scenario) => String(scenario.id) !== String(id)),
      );

      setSelectedIds((previous) =>
        previous.filter((selectedId) => String(selectedId) !== String(id)),
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function shareScenario(id) {
    const scenarioUrl = `${window.location.origin}/scenario/${id}`;

    try {
      await navigator.clipboard.writeText(scenarioUrl);

      setCopiedId(id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch {
      setError("Unable to copy the scenario link.");
    }
  }

  function getRecommendedModel(scenario) {
    return scenario.recommendation?.recommendedModel || "Not available";
  }

  function getDeploymentModel(scenario) {
    const recommendation = scenario.recommendation || {};

    return (
      recommendation.recommendedDeploymentModel ||
      recommendation.deploymentModel ||
      scenario.workload?.deploymentModel ||
      "Not specified"
    );
  }

  function getCheapestCost(scenario) {
    const cost = scenario.cost_breakdown?.cheapest?.totalCost;

    if (cost === undefined || cost === null) {
      return null;
    }

    return Number(cost);
  }

  function formatCurrency(value) {
    if (
      value === null ||
      value === undefined ||
      !Number.isFinite(Number(value))
    ) {
      return "Not available";
    }

    return `₹${Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }

  function getValue(value) {
    if (value === undefined || value === null || value === "") {
      return "Not available";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  }

  const selectedScenarios = scenarios.filter((scenario) =>
    selectedIds.some((id) => String(id) === String(scenario.id)),
  );

  const comparisonReady = selectedScenarios.length === 2;

  const firstCost = comparisonReady
    ? getCheapestCost(selectedScenarios[0])
    : null;

  const secondCost = comparisonReady
    ? getCheapestCost(selectedScenarios[1])
    : null;
  const comparisonChartData =
    comparisonReady && firstCost !== null && secondCost !== null
      ? [
          {
            name: selectedScenarios[0].name,
            monthlyCost: firstCost,
          },
          {
            name: selectedScenarios[1].name,
            monthlyCost: secondCost,
          },
        ]
      : [];

  const costDifference =
    firstCost !== null && secondCost !== null
      ? Math.abs(firstCost - secondCost)
      : null;

  const cheaperScenario =
    firstCost !== null && secondCost !== null
      ? firstCost <= secondCost
        ? selectedScenarios[0].name
        : selectedScenarios[1].name
      : null;

  const percentageDifference =
    firstCost !== null &&
    secondCost !== null &&
    Math.max(firstCost, secondCost) > 0
      ? (costDifference / Math.max(firstCost, secondCost)) * 100
      : null;
  function exportComparisonPDF() {
    if (!comparisonReady) return;

    const doc = new jsPDF();

    const first = selectedScenarios[0];
    const second = selectedScenarios[1];

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;

    let y = 20;

    function addSectionTitle(title) {
      y += 8;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(title, margin, y);

      y += 8;
    }

    function addRow(label, value1, value2) {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(label, margin, y);

      doc.setFont("helvetica", "normal");

      const firstText = doc.splitTextToSize(
        String(value1 ?? "Not available"),
        55,
      );

      const secondText = doc.splitTextToSize(
        String(value2 ?? "Not available"),
        55,
      );

      doc.text(firstText, 85, y);
      doc.text(secondText, 145, y);

      y += Math.max(9, Math.max(firstText.length, secondText.length) * 5);
    }

    // REPORT HEADER

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CloudWise", margin, y);

    y += 10;

    doc.setFontSize(16);
    doc.text("Scenario Comparison Report", margin, y);

    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, margin, y);

    y += 12;

    doc.setDrawColor(200, 210, 225);
    doc.line(margin, y, pageWidth - margin, y);

    // SCENARIO NAMES

    addSectionTitle("Compared Scenarios");

    addRow("Scenario Name", first.name, second.name);

    addRow("Scenario ID", first.id, second.id);

    // WORKLOAD COMPARISON

    addSectionTitle("Workload Comparison");

    addRow(
      "Application Type",
      first.workload?.applicationType,
      second.workload?.applicationType,
    );

    addRow("Expected Users", first.workload?.users, second.workload?.users);

    addRow(
      "Storage (GB)",
      first.workload?.storageGB,
      second.workload?.storageGB,
    );

    addRow(
      "Data Transfer (GB)",
      first.workload?.dataOutGB,
      second.workload?.dataOutGB,
    );

    // RECOMMENDATION COMPARISON

    addSectionTitle("Cloud Recommendations");

    addRow(
      "Service Model",
      getRecommendedModel(first),
      getRecommendedModel(second),
    );

    addRow(
      "Deployment Model",
      getDeploymentModel(first),
      getDeploymentModel(second),
    );

    // COST COMPARISON

    addSectionTitle("Monthly Cost Comparison");

    addRow(
      "Cheapest Monthly Cost",
      formatCurrency(firstCost),
      formatCurrency(secondCost),
    );

    addRow("Estimated Cost Difference", formatCurrency(costDifference), "-");

    addRow("Lower-Cost Scenario", cheaperScenario || "Not available", "-");

    addRow(
      "Cost Difference (%)",
      percentageDifference !== null
        ? `${percentageDifference.toFixed(2)}%`
        : "Not available",
      "-",
    );

    // DISCLAIMER

    y += 12;

    if (y > 260) {
      doc.addPage();
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);

    doc.text("Important Note", margin, y);

    y += 7;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    const disclaimer = doc.splitTextToSize(
      "This report contains educational cloud cost estimates generated by CloudWise. Actual cloud provider pricing may vary depending on region, usage, service configuration and applicable taxes.",
      pageWidth - margin * 2,
    );

    doc.text(disclaimer, margin, y);

    // FOOTERS

    const totalPages = doc.internal.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      doc.setPage(page);

      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);

      doc.text(`CloudWise | Page ${page} of ${totalPages}`, margin, 287);
    }

    doc.save(`CloudWise-Comparison-${first.id}-vs-${second.id}.pdf`);
  }

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        {/* HEADER */}

        <header className="dashboard-header">
          <div>
            <h1>Saved Scenarios</h1>

            <p>
              Manage, share and compare your cloud architecture recommendations.
            </p>
          </div>

          <button
            className="save-scenario-button"
            onClick={fetchScenarios}
            disabled={loading}
          >
            <RefreshCw size={18} />
            Refresh
          </button>
        </header>

        {/* SCENARIO LIST */}

        <section className="estimate-results">
          <div className="results-header">
            <div>
              <h2>
                <History
                  size={23}
                  style={{
                    verticalAlign: "middle",
                    marginRight: "8px",
                  }}
                />
                Your Saved Scenarios
              </h2>

              <p>Total saved scenarios: {scenarios.length}</p>

              <p>
                Select two scenarios to compare them. Selected:{" "}
                {selectedIds.length}/2
              </p>
            </div>

            <button
              className="save-scenario-button"
              disabled={!comparisonReady}
              onClick={() =>
                document
                  .getElementById("scenario-comparison")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            >
              <GitCompareArrows size={18} />
              Compare Scenarios
            </button>
          </div>

          {loading && (
            <div className="result-card">Loading saved scenarios...</div>
          )}

          {error && <div className="form-error">{error}</div>}

          {!loading && !error && scenarios.length === 0 && (
            <div className="result-card">
              <Cloud size={35} />

              <div>
                <h3>No Saved Scenarios</h3>

                <p>
                  Generate a cloud estimate and click Save Scenario to see it
                  here.
                </p>
              </div>
            </div>
          )}

          {!loading && scenarios.length > 0 && (
            <div className="scenario-grid">
              {scenarios.map((scenario) => {
                const isSelected = selectedIds.some(
                  (id) => String(id) === String(scenario.id),
                );

                return (
                  <div
                    className={`result-card scenario-card ${
                      isSelected ? "scenario-selected" : ""
                    }`}
                    key={scenario.id}
                  >
                    <div className="scenario-card-header">
                      <div className="scenario-icon">
                        <Cloud size={23} />
                      </div>

                      <button
                        className="scenario-delete-button"
                        onClick={() => deleteScenario(scenario.id)}
                        title="Delete scenario"
                        aria-label="Delete scenario"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>

                    <h3>{scenario.name}</h3>

                    <p className="scenario-date">
                      <Calendar size={15} />

                      {new Date(scenario.created_at).toLocaleDateString(
                        "en-IN",
                      )}
                    </p>

                    <div className="scenario-detail">
                      <span>Recommended Model</span>

                      <strong>{getRecommendedModel(scenario)}</strong>
                    </div>

                    <div className="scenario-detail">
                      <span>Cheapest Monthly Cost</span>

                      <strong>
                        {formatCurrency(getCheapestCost(scenario))}
                      </strong>
                    </div>

                    <div className="scenario-workload">
                      <span>Workload Details</span>

                      <p>
                        Application:{" "}
                        {scenario.workload?.applicationType || "Not available"}
                      </p>

                      <p>
                        Expected Users:{" "}
                        {scenario.workload?.users ?? "Not available"}
                      </p>
                    </div>

                    {/* ACTIONS */}

                    <div className="scenario-actions">
                      <Link
                        href={`/scenario/${scenario.id}`}
                        className="save-scenario-button"
                      >
                        <Eye size={17} />
                        View Details
                      </Link>

                      <button
                        className="save-scenario-button"
                        onClick={() => shareScenario(scenario.id)}
                      >
                        {copiedId === scenario.id ? (
                          <>
                            <Check size={17} />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Share2 size={17} />
                            Share
                          </>
                        )}
                      </button>
                    </div>

                    {/* COMPARE SELECTION */}

                    <button
                      className={`scenario-compare-select ${
                        isSelected ? "selected" : ""
                      }`}
                      onClick={() => toggleSelection(scenario.id)}
                    >
                      {isSelected ? (
                        <>
                          <Check size={17} />
                          Selected for Comparison
                        </>
                      ) : (
                        <>
                          <GitCompareArrows size={17} />
                          Select to Compare
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* COMPARISON SECTION */}

        {comparisonReady && (
          <section
            className="estimate-results comparison-section"
            id="scenario-comparison"
          >
            <div className="results-header">
              <div>
                <h2>
                  <GitCompareArrows
                    size={24}
                    style={{
                      verticalAlign: "middle",
                      marginRight: "8px",
                    }}
                  />
                  Side-by-Side Scenario Comparison
                </h2>

                <p>
                  Compare workload, cloud recommendations and estimated monthly
                  costs.
                </p>
              </div>

              <div className="comparison-header-actions">
                <button
                  className="comparison-export-button"
                  onClick={exportComparisonPDF}
                  type="button"
                >
                  <FileDown size={18} />
                  Export PDF Report
                </button>

                <button
                  className="scenario-delete-button"
                  onClick={() => setSelectedIds([])}
                  title="Clear comparison"
                  type="button"
                >
                  <X size={19} />
                </button>
              </div>
            </div>

            {/* COMPARISON TABLE */}

            <div className="comparison-table-wrapper">
              <table className="scenario-comparison-table">
                <thead>
                  <tr>
                    <th>Parameters</th>

                    <th>{selectedScenarios[0].name}</th>

                    <th>{selectedScenarios[1].name}</th>
                  </tr>
                </thead>

                <tbody>
                  <tr>
                    <td>Scenario ID</td>
                    <td>{selectedScenarios[0].id}</td>
                    <td>{selectedScenarios[1].id}</td>
                  </tr>

                  <tr>
                    <td>Application Type</td>

                    <td>
                      {getValue(selectedScenarios[0].workload?.applicationType)}
                    </td>

                    <td>
                      {getValue(selectedScenarios[1].workload?.applicationType)}
                    </td>
                  </tr>

                  <tr>
                    <td>Expected Users</td>

                    <td>{getValue(selectedScenarios[0].workload?.users)}</td>

                    <td>{getValue(selectedScenarios[1].workload?.users)}</td>
                  </tr>

                  <tr>
                    <td>Storage (GB)</td>

                    <td>
                      {getValue(selectedScenarios[0].workload?.storageGB)}
                    </td>

                    <td>
                      {getValue(selectedScenarios[1].workload?.storageGB)}
                    </td>
                  </tr>

                  <tr>
                    <td>Data Transfer Out (GB)</td>

                    <td>
                      {getValue(selectedScenarios[0].workload?.dataOutGB)}
                    </td>

                    <td>
                      {getValue(selectedScenarios[1].workload?.dataOutGB)}
                    </td>
                  </tr>

                  <tr>
                    <td>Service Model</td>

                    <td>
                      <strong>
                        {getRecommendedModel(selectedScenarios[0])}
                      </strong>
                    </td>

                    <td>
                      <strong>
                        {getRecommendedModel(selectedScenarios[1])}
                      </strong>
                    </td>
                  </tr>

                  <tr>
                    <td>Deployment Model</td>

                    <td>{getDeploymentModel(selectedScenarios[0])}</td>

                    <td>{getDeploymentModel(selectedScenarios[1])}</td>
                  </tr>

                  <tr className="comparison-cost-row">
                    <td>Cheapest Monthly Cost</td>

                    <td>{formatCurrency(firstCost)}</td>

                    <td>{formatCurrency(secondCost)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* VISUAL COST COMPARISON */}

            <div className="comparison-chart-card">
              <div className="comparison-chart-header">
                <div>
                  <h3>
                    <BarChart3 size={22} />
                    Monthly Cost Analysis
                  </h3>
                  <p>Compare the estimated monthly cost of both scenarios.</p>
                </div>
              </div>

              {comparisonChartData.length === 2 ? (
                <div className="comparison-chart">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart
                      data={comparisonChartData}
                      margin={{
                        top: 20,
                        right: 25,
                        left: 20,
                        bottom: 20,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12 }}
                        interval={0}
                      />
                      <YAxis
                        tickFormatter={(value) => `₹${value}`}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Monthly Cost",
                        ]}
                      />
                      <Legend />
                      <Bar
                        dataKey="monthlyCost"
                        name="Estimated Monthly Cost"
                        fill="#4361ee"
                        radius={[8, 8, 0, 0]}
                        maxBarSize={85}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="result-card">
                  Cost chart unavailable. Check that both scenarios contain
                  valid cost estimates.
                </div>
              )}

              <div className="comparison-cost-summary">
                <div>
                  <span>Cost Difference</span>
                  <h3>{formatCurrency(costDifference)}</h3>
                </div>

                <div>
                  <span>Lower-Cost Scenario</span>
                  <h3>{cheaperScenario || "Not available"}</h3>
                </div>

                <div>
                  <span>Percentage Difference</span>
                  <h3>
                    {percentageDifference !== null
                      ? `${percentageDifference.toFixed(2)}%`
                      : "Not available"}
                  </h3>
                </div>
              </div>
            </div>

            {/* COST WINNER */}

            <div className="comparison-winner">
              <Trophy size={27} />

              <div>
                <h3>Cost Comparison Result</h3>

                {firstCost !== null && secondCost !== null ? (
                  firstCost === secondCost ? (
                    <p>
                      Both scenarios have the same cheapest estimated monthly
                      cost.
                    </p>
                  ) : (
                    <p>
                      <strong>
                        {firstCost < secondCost
                          ? selectedScenarios[0].name
                          : selectedScenarios[1].name}
                      </strong>{" "}
                      has the lower estimated monthly cost of{" "}
                      <strong>
                        {formatCurrency(Math.min(firstCost, secondCost))}
                      </strong>
                      .
                    </p>
                  )
                ) : (
                  <p>
                    Cost comparison is unavailable because one or both scenarios
                    do not contain a valid cheapest cost.
                  </p>
                )}

                <small>
                  This comparison uses the saved estimates. It does not
                  represent actual cloud billing.
                </small>
              </div>
            </div>

            {/* DETAILED COST BREAKDOWN */}

            <h3 className="comparison-subheading">Detailed Cost Breakdown</h3>

            <div className="comparison-table-wrapper">
              <table className="scenario-comparison-table">
                <thead>
                  <tr>
                    <th>Cost Information</th>

                    <th>{selectedScenarios[0].name}</th>

                    <th>{selectedScenarios[1].name}</th>
                  </tr>
                </thead>

                <tbody>
                  {["IaaS", "Reserved IaaS", "PaaS", "SaaS", "On-premise"].map(
                    (model) => {
                      const firstValue =
                        selectedScenarios[0].cost_breakdown?.comparison?.find(
                          (item) =>
                            String(item.model || item.name || "")
                              .toLowerCase()
                              .includes(model.toLowerCase()),
                        );

                      const secondValue =
                        selectedScenarios[1].cost_breakdown?.comparison?.find(
                          (item) =>
                            String(item.model || item.name || "")
                              .toLowerCase()
                              .includes(model.toLowerCase()),
                        );

                      const getTotal = (item) =>
                        item?.totalCost ??
                        item?.total ??
                        item?.monthlyCost ??
                        null;

                      return (
                        <tr key={model}>
                          <td>{model}</td>

                          <td>
                            {firstValue
                              ? formatCurrency(getTotal(firstValue))
                              : "Not available"}
                          </td>

                          <td>
                            {secondValue
                              ? formatCurrency(getTotal(secondValue))
                              : "Not available"}
                          </td>
                        </tr>
                      );
                    },
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
