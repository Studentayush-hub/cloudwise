"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import jsPDF from "jspdf";

import Sidebar from "../../components/Sidebar";

import {
  Network,
  Cloud,
  Globe,
  ShieldCheck,
  Server,
  Database,
  HardDrive,
  Activity,
  RefreshCw,
  ArrowDown,
  CheckCircle,
  Layers,
  Lock,
  Building2,
  GitBranch,
  Users,
  Zap,
} from "lucide-react";

import { generateArchitectureBlueprint } from "../../lib/architectureBuilder";

// Component icons

const componentIcons = {
  user: Globe,
  dns: Network,
  cdn: Cloud,
  security: ShieldCheck,
  loadbalancer: Activity,
  compute: Server,
  database: Database,
  storage: HardDrive,
  monitoring: Activity,
  backup: RefreshCw,

  "public-cloud": Cloud,
  "managed-services": Layers,

  "private-network": Network,
  "private-cloud": Server,
  "private-access": Lock,

  "private-environment": Building2,
  "hybrid-connection": GitBranch,
  "public-environment": Cloud,

  "community-network": Network,
  "shared-infrastructure": Server,
  "community-governance": Users,
};

// Common infrastructure node positions.
// Coordinates are relative to the diagram canvas.

const commonPositions = {
  user: { x: 500, y: 65 },
  dns: { x: 500, y: 175 },
  cdn: { x: 500, y: 285 },
  security: { x: 500, y: 395 },
  loadbalancer: { x: 500, y: 505 },
  compute: { x: 500, y: 615 },

  database: { x: 220, y: 760 },
  storage: { x: 500, y: 760 },
  monitoring: { x: 780, y: 760 },

  backup: { x: 220, y: 895 },
};

// Deployment-specific node positions

const deploymentPositions = {
  Public: {
    "public-cloud": { x: 380, y: 1050 },
    "managed-services": { x: 680, y: 1050 },
  },

  Private: {
    "private-network": { x: 220, y: 1050 },
    "private-cloud": { x: 500, y: 1050 },
    "private-access": { x: 780, y: 1050 },
  },

  Hybrid: {
    "private-environment": { x: 220, y: 1050 },
    "hybrid-connection": { x: 500, y: 1050 },
    "public-environment": { x: 780, y: 1050 },
  },

  Community: {
    "community-network": { x: 220, y: 1050 },
    "shared-infrastructure": { x: 500, y: 1050 },
    "community-governance": { x: 780, y: 1050 },
  },
};

const connectionColors = {
  traffic: "#4778ee",
  data: "#10a477",
  monitoring: "#9064df",
  infrastructure: "#e59a35",
  security: "#e35b70",
  connectivity: "#0d9ca8",
};

// Export architecture diagram as PNG

async function exportPNG() {
    if (!diagramRef.current) {
        alert("Generate an architecture first.");
        return;
    }

    try {
        const image = await toPng(diagramRef.current, {
            quality: 1,
            pixelRatio: 2,
            backgroundColor: "#f8faff",
            cacheBust: true,
        });

        const link = document.createElement("a");

        link.download = `CloudWise-${formData.deploymentModel}-Architecture.png`;
        link.href = image;

        link.click();

    } catch (error) {
        console.error("PNG export error:", error);
        alert("Unable to export PNG. Please try again.");
    }
}


// Export architecture diagram as PDF

// Export complete architecture documentation as PDF

async function exportPDF() {
  if (!diagramRef.current || !blueprint) {
    alert("Generate an architecture first.");
    return;
  }

  try {
    // Capture architecture diagram
    const image = await toPng(diagramRef.current, {
      quality: 1,
      pixelRatio: 2,
      backgroundColor: "#f8faff",
      cacheBust: true,
    });

    // Create PDF
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 15;
    const contentWidth = pageWidth - margin * 2;

    // Reusable heading
    function addPageHeading(title, subtitle) {
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(19);
      pdf.setTextColor(35, 65, 120);
      pdf.text(title, margin, 20);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(100, 116, 139);
      pdf.text(subtitle, margin, 28);

      pdf.setDrawColor(210, 220, 235);
      pdf.line(margin, 33, pageWidth - margin, 33);
    }

    // =====================================
    // PAGE 1: ARCHITECTURE OVERVIEW
    // =====================================

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(21);
    pdf.setTextColor(35, 65, 120);

    pdf.text("CloudWise Architecture Blueprint", margin, 20);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139);

    pdf.text(
      "Cloud Infrastructure Design and Documentation",
      margin,
      28
    );

    // Architecture details
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(40, 50, 70);

    pdf.text("Architecture Configuration", margin, 43);

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);

    pdf.text(
      `Cloud Service Model: ${blueprint.architecture.cloudModel}`,
      margin,
      53
    );

    pdf.text(
      `Deployment Model: ${blueprint.architecture.deploymentModel} Cloud`,
      margin,
      61
    );

    pdf.text(
      `Application Type: ${blueprint.architecture.applicationType}`,
      margin,
      69
    );

    // Architecture diagram
    pdf.setFont("helvetica", "bold");
    pdf.text("Generated Architecture Diagram", margin, 83);

    const imageProperties = pdf.getImageProperties(image);

    const availableWidth = contentWidth;
    const availableHeight = pageHeight - 105;

    const scale = Math.min(
      availableWidth / imageProperties.width,
      availableHeight / imageProperties.height
    );

    const imageWidth = imageProperties.width * scale;
    const imageHeight = imageProperties.height * scale;

    const imageX = (pageWidth - imageWidth) / 2;

    pdf.addImage(
      image,
      "PNG",
      imageX,
      90,
      imageWidth,
      imageHeight
    );

    // =====================================
    // PAGE 2 ONWARDS: COMPONENT DOCUMENTATION
    // =====================================

    pdf.addPage();

    addPageHeading(
      "Architecture Components",
      "Infrastructure components and their responsibilities."
    );

    let y = 43;

    blueprint.components.forEach((component, index) => {
      const description = component.description || "No description available.";

      const descriptionLines = pdf.splitTextToSize(
        description,
        contentWidth - 8
      );

      const requiredHeight = 23 + descriptionLines.length * 5;

      // Add another page when necessary
      if (y + requiredHeight > pageHeight - 20) {
        pdf.addPage();

        addPageHeading(
          "Architecture Components (Continued)",
          "Additional infrastructure component descriptions."
        );

        y = 43;
      }

      // Component number and name
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(11);
      pdf.setTextColor(45, 85, 160);

      pdf.text(
        `${index + 1}. ${component.name}`,
        margin,
        y
      );

      y += 7;

      // Infrastructure layer
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(8);
      pdf.setTextColor(100, 116, 139);

      pdf.text(
        `Layer: ${component.layer || "Infrastructure"}`,
        margin + 3,
        y
      );

      y += 6;

      // Component description
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);
      pdf.setTextColor(55, 65, 81);

      pdf.text(
        descriptionLines,
        margin + 3,
        y
      );

      y += descriptionLines.length * 5 + 8;

      // Separator
      pdf.setDrawColor(225, 230, 240);
      pdf.line(margin, y - 3, pageWidth - margin, y - 3);
    });

    // =====================================
    // SECURITY RECOMMENDATIONS
    // =====================================

    pdf.addPage();

    addPageHeading(
      "Security Recommendations",
      "Recommended security practices for the generated architecture."
    );

    y = 45;

    blueprint.securityRecommendations.forEach(
      (recommendation, index) => {

        const recommendationText =
          typeof recommendation === "string"
            ? recommendation
            : recommendation.description ||
              recommendation.title ||
              "Security recommendation";

        const lines = pdf.splitTextToSize(
          recommendationText,
          contentWidth - 12
        );

        const requiredHeight = lines.length * 6 + 15;

        // Automatic pagination
        if (y + requiredHeight > pageHeight - 20) {
          pdf.addPage();

          addPageHeading(
            "Security Recommendations (Continued)",
            "Additional recommended security practices."
          );

          y = 45;
        }

        // Recommendation number
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(45, 85, 160);

        pdf.text(
          `Recommendation ${index + 1}`,
          margin,
          y
        );

        y += 7;

        // Recommendation details
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(55, 65, 81);

        pdf.text(
          lines,
          margin + 3,
          y
        );

        y += lines.length * 6 + 10;

        pdf.setDrawColor(225, 230, 240);

        pdf.line(
          margin,
          y - 4,
          pageWidth - margin,
          y - 4
        );
      }
    );

    // =====================================
    // FOOTER AND PAGE NUMBERS
    // =====================================

    const totalPages = pdf.internal.getNumberOfPages();

    for (let page = 1; page <= totalPages; page++) {
      pdf.setPage(page);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(130, 140, 155);

      pdf.text(
        "CloudWise | Architecture Documentation",
        margin,
        pageHeight - 8
      );

      pdf.text(
        `Page ${page} of ${totalPages}`,
        pageWidth - margin,
        pageHeight - 8,
        { align: "right" }
      );
    }

    // Download PDF
    pdf.save(
      `CloudWise-${formData.deploymentModel}-Architecture-Report.pdf`
    );

  } catch (error) {
    console.error("PDF export error:", error);

    alert("Unable to generate the architecture documentation PDF.");
  }
}

// Calculate SVG connection paths dynamically.

function createConnectionPath(source, destination) {
  const dx = destination.x - source.x;
  const dy = destination.y - source.y;

  const halfWidth = 135;
  const halfHeight = 45;

  let sx;
  let sy;
  let tx;
  let ty;

  if (Math.abs(dx) > Math.abs(dy)) {
    sx = source.x + Math.sign(dx) * halfWidth;
    sy = source.y;

    tx = destination.x - Math.sign(dx) * halfWidth;
    ty = destination.y;
  } else {
    sx = source.x;
    sy = source.y + Math.sign(dy) * halfHeight;

    tx = destination.x;
    ty = destination.y - Math.sign(dy) * halfHeight;
  }

  if (Math.abs(dx) > Math.abs(dy)) {
    const middleX = (sx + tx) / 2;

    return `M ${sx} ${sy} C ${middleX} ${sy}, ${middleX} ${ty}, ${tx} ${ty}`;
  }

  const middleY = (sy + ty) / 2;

  return `M ${sx} ${sy} C ${sx} ${middleY}, ${tx} ${middleY}, ${tx} ${ty}`;
}

export default function ArchitecturePage() {
  const [formData, setFormData] = useState({
    cloudModel: "PaaS",
    deploymentModel: "Public",
    applicationType: "web",
  });

  const [blueprint, setBlueprint] = useState(null);
  const diagramRef = useRef(null);

  // Export architecture diagram as PNG
  async function exportPNG() {
    if (!diagramRef.current || !blueprint) {
      alert("Generate an architecture first.");
      return;
    }

    try {
      const image = await toPng(diagramRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#f8faff",
        cacheBust: true,
      });

      const link = document.createElement("a");

      link.download = `CloudWise-${formData.deploymentModel}-Architecture.png`;
      link.href = image;
      link.click();
    } catch (error) {
      console.error("PNG export error:", error);
      alert("Unable to export PNG. Please try again.");
    }
  }

  // Export architecture diagram as PDF
  async function exportPDF() {
    if (!diagramRef.current || !blueprint) {
      alert("Generate an architecture first.");
      return;
    }

    try {
      const image = await toPng(diagramRef.current, {
        quality: 1,
        pixelRatio: 2,
        backgroundColor: "#f8faff",
        cacheBust: true,
      });

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.setFontSize(20);
      pdf.text("CloudWise Architecture Blueprint", 15, 18);

      pdf.setFontSize(10);
      pdf.text(`Cloud Model: ${blueprint.architecture.cloudModel}`, 15, 28);
      pdf.text(
        `Deployment: ${blueprint.architecture.deploymentModel} Cloud`,
        15,
        35,
      );
      pdf.text(
        `Application: ${blueprint.architecture.applicationType}`,
        15,
        42,
      );

      pdf.setDrawColor(210, 220, 235);
      pdf.line(15, 48, pageWidth - 15, 48);

      const imageProperties = pdf.getImageProperties(image);

      const availableWidth = pageWidth - 20;
      const availableHeight = pageHeight - 65;

      const scale = Math.min(
        availableWidth / imageProperties.width,
        availableHeight / imageProperties.height,
      );

      const imageWidth = imageProperties.width * scale;
      const imageHeight = imageProperties.height * scale;

      const x = (pageWidth - imageWidth) / 2;

      pdf.addImage(image, "PNG", x, 55, imageWidth, imageHeight);

      pdf.save(`CloudWise-${formData.deploymentModel}-Architecture.pdf`);
    } catch (error) {
      console.error("PDF export error:", error);
      alert("Unable to export PDF. Please try again.");
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Clear the old result when requirements change.
    setBlueprint(null);
  }

  function generateBlueprint() {
    try {
      const result = generateArchitectureBlueprint(formData);

      setBlueprint(result);
    } catch (error) {
      console.error("Architecture generation error:", error);

      alert(error.message || "Unable to generate architecture.");
    }
  }

  function resetBlueprint() {
    setFormData({
      cloudModel: "PaaS",
      deploymentModel: "Public",
      applicationType: "web",
    });

    setBlueprint(null);
  }

  // Combine common and deployment-specific positions.

  const positions = {
    ...commonPositions,
    ...(blueprint
      ? deploymentPositions[blueprint.architecture.deploymentModel]
      : {}),
  };

  // Find component by ID.

  const getComponent = (id) =>
    blueprint?.components.find((component) => component.id === id);

  // Render connection type labels.

  const getConnectionLabel = (type) => {
    const labels = {
      traffic: "Traffic",
      data: "Data",
      monitoring: "Monitoring",
      infrastructure: "Infrastructure",
      security: "Security",
      connectivity: "Connectivity",
    };

    return labels[type] || "Connection";
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        {/* PAGE HEADER */}

        <header className="page-header">
          <div>
            <h1>Architecture Blueprint</h1>

            <p>
              Generate deployment-aware cloud architecture diagrams for your
              applications.
            </p>
          </div>

          <div className="architecture-header-icon">
            <Network size={28} />
          </div>
        </header>

        {/* INTRODUCTION */}

        <section className="architecture-intro">
          <div className="architecture-intro-icon">
            <Cloud size={30} />
          </div>

          <div>
            <h2>Design Your Cloud Infrastructure</h2>

            <p>
              Choose your cloud service model, deployment environment and
              application type to generate a customised architecture blueprint.
            </p>
          </div>
        </section>

        {/* REQUIREMENTS FORM */}

        <section className="architecture-form">
          <h2>Architecture Requirements</h2>

          <div className="architecture-form-grid">
            <div className="form-group">
              <label>Cloud Service Model</label>

              <select
                name="cloudModel"
                value={formData.cloudModel}
                onChange={handleChange}
              >
                <option value="IaaS">IaaS</option>
                <option value="PaaS">PaaS</option>
                <option value="SaaS">SaaS</option>
              </select>
            </div>

            <div className="form-group">
              <label>Deployment Model</label>

              <select
                name="deploymentModel"
                value={formData.deploymentModel}
                onChange={handleChange}
              >
                <option value="Public">Public Cloud</option>
                <option value="Private">Private Cloud</option>
                <option value="Hybrid">Hybrid Cloud</option>
                <option value="Community">Community Cloud</option>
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
                <option value="startup">Startup Application</option>
                <option value="enterprise">Enterprise Application</option>
                <option value="finance">Financial Application</option>
              </select>
            </div>
          </div>

          <div className="architecture-actions">
            <button className="estimate-button" onClick={generateBlueprint}>
              <Network size={19} />
              Generate Architecture
            </button>

            <button
              className="architecture-reset-button"
              onClick={resetBlueprint}
            >
              Reset
            </button>
          </div>
        </section>

        {/* EMPTY STATE */}

        {!blueprint && (
          <section className="architecture-empty">
            <Network size={45} />

            <h2>Your Architecture Will Appear Here</h2>

            <p>
              Select your requirements and generate your cloud architecture.
            </p>
          </section>
        )}

        {/* GENERATED BLUEPRINT */}

        {blueprint && (
          <>
            {/* SUCCESS SUMMARY */}

            <section className="architecture-summary">
              <div className="architecture-summary-icon">
                <CheckCircle size={25} />
              </div>

              <div>
                <h2>Architecture Generated Successfully</h2>

                <p>{blueprint.summary}</p>

                <p className="deployment-description">
                  {blueprint.deploymentDescription}
                </p>
              </div>
            </section>

            {/* ARCHITECTURE DIAGRAM */}

            <section className="architecture-blueprint">
              <div className="architecture-section-heading">
                <div>
                  <h2>Cloud Architecture Diagram</h2>

                  <p>
                    Deployment-specific infrastructure and communication
                    relationships.
                  </p>
                </div>
                <div className="architecture-export-actions">
                  <button
                    className="export-button export-png-button"
                    onClick={exportPNG}
                    type="button"
                  >
                    <HardDrive size={18} />
                    Download PNG
                  </button>

                  <button
                    className="export-button export-pdf-button"
                    onClick={exportPDF}
                    type="button"
                  >
                    <Layers size={18} />
                    Download PDF
                  </button>
                </div>

                <span className="architecture-status">
                  <span></span>
                  Generated
                </span>
              </div>

              {/* DIAGRAM LEGEND */}

              <div className="diagram-legend">
                <span>
                  <i className="legend-blue"></i>
                  Traffic
                </span>

                <span>
                  <i className="legend-green"></i>
                  Data
                </span>

                <span>
                  <i className="legend-purple"></i>
                  Monitoring
                </span>

                <span>
                  <i className="legend-orange"></i>
                  Infrastructure
                </span>

                <span>
                  <i className="legend-red"></i>
                  Security
                </span>
              </div>

              <div className="architecture-diagram-wrap">
                <div className="dynamic-architecture-diagram" ref={diagramRef}>
                  {/* SVG CONNECTIONS */}

                  <svg
                    className="dynamic-architecture-connectors"
                    viewBox="0 0 1000 1160"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      {Object.entries(connectionColors).map(([type, color]) => (
                        <marker
                          key={type}
                          id={`arrow-${type}`}
                          markerWidth="8"
                          markerHeight="8"
                          refX="6"
                          refY="3"
                          orient="auto"
                        >
                          <path d="M0,0 L0,6 L7,3 z" fill={color} />
                        </marker>
                      ))}
                    </defs>

                    {blueprint.connections.map((connection) => {
                      const source = positions[connection.from];

                      const destination = positions[connection.to];

                      if (!source || !destination) {
                        return null;
                      }

                      const color =
                        connectionColors[connection.type] || "#4778ee";

                      return (
                        <path
                          key={`${connection.from}-${connection.to}`}
                          d={createConnectionPath(source, destination)}
                          stroke={color}
                          strokeWidth="3"
                          fill="none"
                          markerEnd={`url(#arrow-${connection.type})`}
                          opacity="0.9"
                        />
                      );
                    })}
                  </svg>

                  {/* ALL COMPONENTS ARE RENDERED DYNAMICALLY */}

                  {blueprint.components.map((component) => {
                    const position = positions[component.id];

                    if (!position) {
                      return null;
                    }

                    const Icon = componentIcons[component.id] || Layers;

                    return (
                      <div
                        key={component.id}
                        className={`dynamic-diagram-node ${
                          component.id === "compute"
                            ? "dynamic-node-compute"
                            : component.id.includes("private")
                              ? "dynamic-node-private"
                              : component.id.includes("community") ||
                                  component.id.includes("shared")
                                ? "dynamic-node-community"
                                : component.id.includes("hybrid") ||
                                    component.id.includes("public")
                                  ? "dynamic-node-cloud"
                                  : ""
                        }`}
                        style={{
                          left: `${position.x / 10}%`,
                          top: `${position.y}px`,
                        }}
                      >
                        <div className="dynamic-node-icon">
                          <Icon size={22} />
                        </div>

                        <div className="dynamic-node-info">
                          <small>{component.layer}</small>

                          <h3>{component.name}</h3>

                          <p>{component.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="architecture-note">
                <Network size={18} />

                <p>
                  The diagram is generated from the selected deployment model
                  and its component connections. It is a conceptual reference
                  architecture, not a deployed network.
                </p>
              </div>
            </section>

            {/* DEPLOYMENT DETAILS */}

            <section className="architecture-connections">
              <div className="architecture-section-heading">
                <div>
                  <h2>
                    {blueprint.architecture.deploymentModel} Cloud
                    Infrastructure
                  </h2>

                  <p>
                    Additional infrastructure components specific to this
                    deployment model.
                  </p>
                </div>

                <Cloud size={26} />
              </div>

              <div className="deployment-component-grid">
                {blueprint.components
                  .filter(
                    (component) =>
                      ![
                        "user",
                        "dns",
                        "cdn",
                        "security",
                        "loadbalancer",
                        "compute",
                        "database",
                        "storage",
                        "monitoring",
                        "backup",
                      ].includes(component.id),
                  )
                  .map((component) => {
                    const Icon = componentIcons[component.id] || Layers;

                    return (
                      <div
                        className="deployment-component-card"
                        key={component.id}
                      >
                        <Icon size={23} />

                        <div>
                          <h3>{component.name}</h3>

                          <small>{component.layer}</small>

                          <p>{component.description}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </section>

            {/* CONNECTION DETAILS */}

            <section className="architecture-connections">
              <h2>Component Connections</h2>

              <p>
                Communication relationships generated for this architecture.
              </p>

              <div className="connection-grid">
                {blueprint.connections.map((connection) => {
                  const source = getComponent(connection.from);

                  const destination = getComponent(connection.to);

                  return (
                    <div
                      className="connection-item"
                      key={`${connection.from}-${connection.to}`}
                    >
                      <div>
                        <span>{source?.name}</span>

                        <small>{getConnectionLabel(connection.type)}</small>
                      </div>

                      <ArrowDown size={18} />

                      <span>{destination?.name}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* SECURITY RECOMMENDATIONS */}

            <section className="architecture-security">
              <div className="architecture-section-heading">
                <div>
                  <h2>Security Recommendations</h2>

                  <p>
                    Recommended security practices for your proposed
                    architecture.
                  </p>
                </div>

                <ShieldCheck size={27} />
              </div>

              <div className="security-recommendation-list">
                {blueprint.securityRecommendations.map(
                  (recommendation, index) => (
                    <div className="security-recommendation" key={index}>
                      <CheckCircle size={19} />

                      <span>{recommendation}</span>
                    </div>
                  ),
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
