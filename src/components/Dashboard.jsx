import Sidebar from "./Sidebar";
import {
  Cloud,
  DollarSign,
  TrendingUp,
  Server,
  ArrowUpRight,
  Activity,
} from "lucide-react";

export default function Dashboard() {
  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Dashboard */}
      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome to CloudWise. Manage your cloud architecture
              intelligently.
            </p>
          </div>

          <div className="dashboard-date">Cloud Architecture Advisor</div>
        </header>

        {/* Overview Cards */}
        <section className="dashboard-cards">
          <div className="dashboard-card">
            <div className="card-top">
              <span>Total Cloud Models</span>
              <Cloud size={22} />
            </div>

            <h2>3</h2>

            <p>IaaS, PaaS and SaaS</p>
          </div>

          <div className="dashboard-card">
            <div className="card-top">
              <span>Cost Optimization</span>
              <DollarSign size={22} />
            </div>

            <h2>Smart</h2>

            <p>Compare cloud expenses</p>
          </div>

          <div className="dashboard-card">
            <div className="card-top">
              <span>Cloud Recommendations</span>
              <TrendingUp size={22} />
            </div>

            <h2>AI Ready</h2>

            <p>Intelligent model selection</p>
          </div>

          <div className="dashboard-card">
            <div className="card-top">
              <span>Autoscaling</span>
              <Server size={22} />
            </div>

            <h2>24 Hours</h2>

            <p>Workload simulation</p>
          </div>
        </section>

        {/* Main Content */}
        <section className="dashboard-content">
          <div className="dashboard-panel">
            <div className="panel-heading">
              <h2>CloudWise Features</h2>
              <Activity size={22} />
            </div>

            <div className="feature-list">
              <div className="feature-item">
                <div className="feature-icon">
                  <Cloud size={22} />
                </div>

                <div>
                  <h3>Cloud Model Recommendation</h3>
                  <p>
                    Find the most suitable cloud service model based on your
                    requirements.
                  </p>
                </div>

                <ArrowUpRight size={20} />
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <DollarSign size={22} />
                </div>

                <div>
                  <h3>Cost Comparison</h3>
                  <p>
                    Compare IaaS, PaaS, SaaS and On-Premise estimated costs.
                  </p>
                </div>

                <ArrowUpRight size={20} />
              </div>

              <div className="feature-item">
                <div className="feature-icon">
                  <TrendingUp size={22} />
                </div>

                <div>
                  <h3>Autoscaling Simulation</h3>
                  <p>Simulate changing workloads and compare scaling costs.</p>
                </div>

                <ArrowUpRight size={20} />
              </div>
            </div>
          </div>

          <div className="dashboard-panel">
            <h2>Getting Started</h2>

            <p className="getting-started-text">
              Start by entering your application requirements. CloudWise will
              analyse your workload and generate cloud recommendations.
            </p>

            <div className="dashboard-highlight">
              <Cloud size={30} />

              <h3>Make Smarter Cloud Decisions</h3>

              <p>
                Optimize your cloud architecture, understand costs and simulate
                scalability.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <p>© 2026 CloudWise | Smart Cloud Architecture Advisor</p>
        </footer>
      </main>
    </div>
  );
}
