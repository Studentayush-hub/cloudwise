"use client";

import { useState } from "react";
import { Calculator, Cloud, Loader2 } from "lucide-react";

export default function WorkloadForm({ onEstimate }) {
  const [formData, setFormData] = useState({
    applicationType: "web",
    control: "medium",
    management: "medium",
    budget: "medium",
    scalability: "high",
    users: 100,
    storage: 100,
    transfer: 200,
    vmSize: "smallVM",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: ["users", "storage", "transfer"].includes(name)
        ? Number(value)
        : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/estimate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to generate estimate.");
      }

      if (onEstimate) {
        onEstimate(data);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="workload-form-container">
      <div className="form-heading">
        <div className="form-heading-icon">
          <Cloud size={25} />
        </div>

        <div>
          <h2>Cloud Architecture Estimator</h2>
          <p>
            Enter your application requirements to get intelligent cloud
            recommendations.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Application Requirements */}

        <div className="form-section">
          <h3>Application Requirements</h3>

          <div className="form-group">
            <label htmlFor="applicationType">Application Type</label>

            <select
              id="applicationType"
              name="applicationType"
              value={formData.applicationType}
              onChange={handleChange}
            >
              <option value="web">Web Application</option>
              <option value="mobile">Mobile Application</option>
              <option value="enterprise">Enterprise Application</option>
              <option value="storage">Storage Application</option>
            </select>
          </div>
        </div>

        {/* Cloud Preferences */}

        <div className="form-section">
          <h3>Cloud Preferences</h3>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="control">Level of Control</label>

              <select
                id="control"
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
              <label htmlFor="management">Management Preference</label>

              <select
                id="management"
                name="management"
                value={formData.management}
                onChange={handleChange}
              >
                <option value="low">Less Management</option>
                <option value="medium">Moderate Management</option>
                <option value="high">More Management</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="budget">Available Budget</label>

              <select
                id="budget"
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
              <label htmlFor="scalability">Scalability Requirement</label>

              <select
                id="scalability"
                name="scalability"
                value={formData.scalability}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
        </div>

        {/* Workload Details */}

        <div className="form-section">
          <h3>Workload Details</h3>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="users">Number of Users</label>

              <input
                type="number"
                id="users"
                name="users"
                min="1"
                value={formData.users}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="storage">Storage Required (GB)</label>

              <input
                type="number"
                id="storage"
                name="storage"
                min="0"
                value={formData.storage}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="transfer">Data Transfer (GB/month)</label>

              <input
                type="number"
                id="transfer"
                name="transfer"
                min="0"
                value={formData.transfer}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="vmSize">Virtual Machine Size</label>

              <select
                id="vmSize"
                name="vmSize"
                value={formData.vmSize}
                onChange={handleChange}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}

        {error && <div className="form-error">{error}</div>}

        <button type="submit" className="estimate-button" disabled={loading}>
          {loading ? (
            <>
              <Loader2 size={19} />
              Generating Estimate...
            </>
          ) : (
            <>
              <Calculator size={19} />
              Generate Cloud Estimate
            </>
          )}
        </button>
      </form>
    </div>
  );
}
