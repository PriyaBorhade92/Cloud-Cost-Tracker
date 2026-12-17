import { useEffect, useState, useCallback } from "react";
import { Cloud, Plus, Trash2, RefreshCw } from "lucide-react";
import {
  fetchBudgetSummary,
  fetchResources,
  createResource,
  updateResource,
  deleteResource,
} from "./api/client";

const INITIAL_FORM = {
  name: "",
  provider: "AWS",
  serviceType: "Compute",
  environment: "dev",
  ownerTeam: "",
  monthlyCostUsd: "",
  status: "Active",
};

export default function App() {
  const [budgets, setBudgets] = useState([]);
  const [resources, setResources] = useState([]);
  const [filters, setFilters] = useState({
    environment: "",
    provider: "",
    status: "",
    search: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([, val]) => val !== "")
      );
      const [budgetRes, resourceRes] = await Promise.all([
        fetchBudgetSummary(),
        fetchResources(activeFilters),
      ]);
      setBudgets(budgetRes.data.data || []);
      setResources(resourceRes.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reach the backend API. Make sure the server is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);
useEffect(() => {
    let ignore = false;

    const run = async () => {
      try {
        const activeFilters = Object.fromEntries(
          Object.entries(filters).filter(([, val]) => val !== "")
        );
        const [budgetRes, resourceRes] = await Promise.all([
          fetchBudgetSummary(),
          fetchResources(activeFilters),
        ]);
        if (!ignore) {
          setBudgets(budgetRes.data.data || []);
          setResources(resourceRes.data.data || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to reach the backend API. Make sure the server is running on port 5000."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    run();
    return () => {
      ignore = true;
    };
  }, [filters]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.ownerTeam.trim()) {
      setError("Resource name and owner team are required.");
      return;
    }
    try {
      setSubmitting(true);
      setError("");
      await createResource({
        ...form,
        monthlyCostUsd: Number(form.monthlyCostUsd),
      });
      setForm(INITIAL_FORM);
      setShowModal(false);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create resource.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      setError("");
      await updateResource(id, { status: newStatus });
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      await deleteResource(id);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete resource.");
    }
  };

  const getProgressColor = (status) => {
    if (status === "Exceeded") return "var(--danger)";
    if (status === "Warning") return "var(--warning)";
    return "var(--success)";
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>
            <Cloud size={28} color="#3b82f6" />
            Cloud Cost & Budget Tracker
          </h1>
          <p>Monitor cloud spend, idle resources, and monthly budget caps across environments.</p>
        </div>
        <div style={{ display: "flex", gap: "0.65rem" }}>
          <button className="btn btn-ghost" onClick={loadDashboard}>
            <RefreshCw size={16} />
            Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} />
            Add Resource
          </button>
        </div>
      </header>

      {error && <div className="alert-banner">{error}</div>}

      <section className="budget-grid">
        {budgets.map((b) => (
          <div className="card" key={b.environment}>
            <div className="card-top">
              <span className="env-label">{b.environment}</span>
              <span className={`badge badge-${b.alertStatus.toLowerCase()}`}>
                {b.alertStatus}
              </span>
            </div>
            <div className="spend-amount">${b.totalSpendUsd.toLocaleString()}</div>
            <div className="spend-meta">
              of ${b.monthlyCapUsd.toLocaleString()} cap · {b.resourceCount} active/idle ·{" "}
              <span style={{ color: "#fbbf24" }}>${b.idleSpendUsd} idle</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(b.utilizationPercent, 100)}%`,
                  backgroundColor: getProgressColor(b.alertStatus),
                }}
              />
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              {b.utilizationPercent}% utilized (alert at {b.alertThresholdPercent}%)
            </div>
          </div>
        ))}
      </section>

      <section className="toolbar">
        <input
          className="input"
          placeholder="Search resource or team..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          style={{ flex: "1", minWidth: "200px" }}
        />
        <select
          className="select"
          value={filters.environment}
          onChange={(e) => setFilters({ ...filters, environment: e.target.value })}
        >
          <option value="">All Environments</option>
          <option value="dev">dev</option>
          <option value="staging">staging</option>
          <option value="prod">prod</option>
        </select>
        <select
          className="select"
          value={filters.provider}
          onChange={(e) => setFilters({ ...filters, provider: e.target.value })}
        >
          <option value="">All Providers</option>
          <option value="AWS">AWS</option>
          <option value="GCP">GCP</option>
          <option value="Azure">Azure</option>
        </select>
        <select
          className="select"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Idle">Idle</option>
          <option value="Terminated">Terminated</option>
        </select>
      </section>

      <section className="table-wrap">
        {loading ? (
          <div className="empty-state">Loading cloud resources...</div>
        ) : resources.length === 0 ? (
          <div className="empty-state">No resources match your current filters.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Resource Name</th>
                <th>Provider</th>
                <th>Type</th>
                <th>Env</th>
                <th>Owner Team</th>
                <th>Monthly Cost</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r._id}>
                  <td style={{ fontWeight: 500 }}>{r.name}</td>
                  <td>{r.provider}</td>
                  <td>{r.serviceType}</td>
                  <td style={{ textTransform: "uppercase", fontSize: "0.8rem" }}>
                    {r.environment}
                  </td>
                  <td>{r.ownerTeam}</td>
                  <td style={{ fontWeight: 600 }}>${r.monthlyCostUsd.toLocaleString()}</td>
                  <td>
                    <span className={`badge badge-${r.status.toLowerCase()}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <select
                        className="select"
                        style={{ padding: "0.3rem 0.5rem", fontSize: "0.8rem" }}
                        value={r.status}
                        onChange={(e) => handleStatusChange(r._id, e.target.value)}
                      >
                        <option value="Active">Active</option>
                        <option value="Idle">Idle</option>
                        <option value="Terminated">Terminated</option>
                      </select>
                      <button
                        className="btn btn-danger"
                        title="Delete resource"
                        onClick={() => handleDelete(r._id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Cloud Resource</h2>
            <form onSubmit={handleCreate} className="form-grid">
              <div className="form-group">
                <label>Resource Name</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., staging-redis-cache"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Provider</label>
                  <select
                    className="select"
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
                  >
                    <option value="AWS">AWS</option>
                    <option value="GCP">GCP</option>
                    <option value="Azure">Azure</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Service Type</label>
                  <select
                    className="select"
                    value={form.serviceType}
                    onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
                  >
                    <option value="Compute">Compute</option>
                    <option value="Database">Database</option>
                    <option value="Storage">Storage</option>
                    <option value="Networking">Networking</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Environment</label>
                  <select
                    className="select"
                    value={form.environment}
                    onChange={(e) => setForm({ ...form, environment: e.target.value })}
                  >
                    <option value="dev">dev</option>
                    <option value="staging">staging</option>
                    <option value="prod">prod</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Monthly Cost (USD)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    placeholder="250"
                    value={form.monthlyCostUsd}
                    onChange={(e) =>
                      setForm({ ...form, monthlyCostUsd: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Owner Team</label>
                <input
                  className="input"
                  required
                  placeholder="e.g., Platform"
                  value={form.ownerTeam}
                  onChange={(e) => setForm({ ...form, ownerTeam: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "Save Resource"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}