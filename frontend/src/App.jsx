import { useEffect, useState, useCallback } from "react";
import {
  fetchSubscriptions,
  fetchDashboard,
  createSubscription,
  updateSubscriptionStatus,
} from "./api";
import "./styles.css";

// ─── Constants ────────────────────────────────────────────────────────────────

const INITIAL_FORM = {
  service_name: "",
  currency: "INR",
  cost: "",
  billing_cycle: "monthly",
  next_renewal_date: "",
  is_active: true,
};

const CURRENCY_OPTIONS = [
  { code: "INR", label: "Indian Rupee (₹)", symbol: "₹" },
  { code: "USD", label: "US Dollar ($)", symbol: "$" },
  { code: "EUR", label: "Euro (€)", symbol: "€" },
  { code: "GBP", label: "British Pound (£)", symbol: "£" },
  { code: "JPY", label: "Japanese Yen (¥)", symbol: "¥" },
  { code: "AUD", label: "Australian Dollar (A$)", symbol: "A$" },
  { code: "CAD", label: "Canadian Dollar (C$)", symbol: "C$" },
];

const CURRENCY_MAP = Object.fromEntries(
  CURRENCY_OPTIONS.map((c) => [c.code, c.symbol])
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCost(currency, monthly_cost) {
  const symbol = CURRENCY_MAP[currency] || currency;
  const num = parseFloat(monthly_cost);
  if (isNaN(num)) return `${symbol}—`;
  return `${symbol}${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatBurnRate(value) {
  const num = parseFloat(value);
  if (isNaN(num)) return "—";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatRenewalDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// ─── StatusBadge ──────────────────────────────────────────────────────────────

function StatusBadge({ isActive }) {
  return (
    <span className={`badge badge-${isActive ? "active" : "paused"}`}>
      <span className="badge-dot" />
      {isActive ? "Active" : "Paused"}
    </span>
  );
}

// ─── DashboardHeader ──────────────────────────────────────────────────────────

function DashboardHeader() {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-text">
          <h1 className="header-title">Subscription Tracker</h1>
          <p className="header-subtitle">
            Manage your recurring subscriptions, monthly spending, and upcoming renewals in one place.
          </p>
        </div>
      </div>
    </header>
  );
}

// ─── MetricCard ───────────────────────────────────────────────────────────────

function MetricCard({ label, value, subtext, loading }) {
  return (
    <div className="metric-card">
      <p className="metric-label">{label}</p>
      <p className="metric-value">{loading ? "—" : value}</p>
      <p className="metric-subtext">{subtext}</p>
    </div>
  );
}

// ─── SubscriptionForm ─────────────────────────────────────────────────────────

function SubscriptionForm({ form, setForm, onSubmit, isLoading, error }) {
  const handleChange = useCallback(
    (field, value) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [setForm]
  );

  return (
    <section className="card form-card">
      <div className="card-header">
        <h2 className="card-title">Add subscription</h2>
        <p className="card-subtitle">Track a recurring expense and its next renewal.</p>
      </div>

      <form onSubmit={onSubmit} className="form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="service_name">Service name</label>
            <input
              id="service_name"
              type="text"
              value={form.service_name}
              onChange={(e) => handleChange("service_name", e.target.value)}
              placeholder="e.g. Netflix"
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              value={form.currency}
              onChange={(e) => handleChange("currency", e.target.value)}
              disabled={isLoading}
            >
              {CURRENCY_OPTIONS.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cost">Cost</label>
            <input
              id="cost"
              type="number"
              step="0.01"
              min="0"
              value={form.cost}
              onChange={(e) => handleChange("cost", e.target.value)}
              placeholder="499.00"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="form-row form-row-half">
          <div className="form-group">
            <label htmlFor="billing_cycle">Billing cycle</label>
            <select
              id="billing_cycle"
              value={form.billing_cycle}
              onChange={(e) => handleChange("billing_cycle", e.target.value)}
              disabled={isLoading}
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="next_renewal_date">Next renewal date</label>
            <input
              id="next_renewal_date"
              type="date"
              value={form.next_renewal_date}
              onChange={(e) => handleChange("next_renewal_date", e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
        </div>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? "Adding…" : "+ Add subscription"}
          </button>
        </div>
      </form>
    </section>
  );
}

// ─── SubscriptionRow ──────────────────────────────────────────────────────────

function SubscriptionRow({ sub, onToggle, isLoading }) {
  const daysLabel =
    sub.renewing_soon && sub.days_until_renewal >= 0
      ? sub.days_until_renewal === 0
        ? "Today"
        : `${sub.days_until_renewal}d left`
      : null;

  return (
    <tr className={sub.is_active ? "" : "row-paused"}>
      <td className="td-service">
        <span className="service-name">{sub.service_name}</span>
      </td>
      <td className="td-cost">
        <span className="cost-value">{formatCost(sub.currency, sub.monthly_cost)}</span>
        <span className="cost-period">/mo</span>
      </td>
      <td className="td-cycle">
        <span className="cycle-label">{sub.billing_cycle === "monthly" ? "Monthly" : "Yearly"}</span>
      </td>
      <td className="td-renewal">
        <span className="renewal-date">{formatRenewalDate(sub.next_renewal_date)}</span>
        {sub.renewing_soon && (
          <span className="badge badge-renewing">
            {daysLabel ? daysLabel : "Soon"}
          </span>
        )}
      </td>
      <td className="td-status">
        <StatusBadge isActive={sub.is_active} />
      </td>
      <td className="td-action">
        <button
          className={sub.is_active ? "btn-action btn-pause" : "btn-action btn-resume"}
          onClick={() => onToggle(sub)}
          disabled={isLoading}
          aria-label={sub.is_active ? `Pause ${sub.service_name}` : `Resume ${sub.service_name}`}
        >
          {sub.is_active ? "Pause" : "Resume"}
        </button>
      </td>
    </tr>
  );
}

// ─── SubscriptionTable ────────────────────────────────────────────────────────

function SubscriptionTable({ subscriptions, onToggle, isLoading, loadError }) {
  if (loadError) {
    return (
      <section className="card table-card">
        <div className="card-header">
          <h2 className="card-title">Your subscriptions</h2>
          <p className="card-subtitle">Manage your active and paused recurring expenses.</p>
        </div>
        <div className="error-banner" role="alert">{loadError}</div>
      </section>
    );
  }

  if (subscriptions === null) {
    return (
      <section className="card table-card">
        <div className="card-header">
          <h2 className="card-title">Your subscriptions</h2>
          <p className="card-subtitle">Manage your active and paused recurring expenses.</p>
        </div>
        <div className="loading-state">Loading subscriptions…</div>
      </section>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <section className="card table-card">
        <div className="card-header">
          <h2 className="card-title">Your subscriptions</h2>
          <p className="card-subtitle">Manage your active and paused recurring expenses.</p>
        </div>
        <div className="empty-state">
          <p className="empty-state-title">No subscriptions yet</p>
          <p className="empty-state-body">
            Add your first subscription above to start tracking recurring expenses.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card table-card">
      <div className="card-header">
        <h2 className="card-title">Your subscriptions</h2>
        <p className="card-subtitle">Manage your active and paused recurring expenses.</p>
      </div>
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Monthly cost</th>
              <th>Billing</th>
              <th>Next renewal</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => (
              <SubscriptionRow
                key={sub.id}
                sub={sub}
                onToggle={onToggle}
                isLoading={isLoading}
              />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [subscriptions, setSubscriptions] = useState(null); // null = loading
  const [dashboard, setDashboard] = useState({
    total_monthly_burn_rate: "0.00",
    upcoming_renewals_alert_count: 0,
  });
  const [form, setForm] = useState(INITIAL_FORM);
  const [actionLoading, setActionLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [dashLoading, setDashLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const [subs, dash] = await Promise.all([
        fetchSubscriptions(),
        fetchDashboard(),
      ]);
      setSubscriptions(subs);
      setDashboard(dash);
      setLoadError("");
    } catch {
      setLoadError("Unable to load subscriptions. Please try again.");
      setSubscriptions([]);
    }
  }, []);

  useEffect(() => {
    setDashLoading(true);
    refreshData().finally(() => setDashLoading(false));
  }, [refreshData]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setActionLoading(true);
      setFormError("");
      try {
        await createSubscription(form);
        setForm(INITIAL_FORM);
        await refreshData();
      } catch (err) {
        setFormError(err.message || "Failed to create subscription. Please try again.");
      } finally {
        setActionLoading(false);
      }
    },
    [form, refreshData]
  );

  const handleToggle = useCallback(
    async (sub) => {
      setActionLoading(true);
      setFormError("");
      try {
        await updateSubscriptionStatus(sub.id, { is_active: !sub.is_active });
        await refreshData();
      } catch (err) {
        setFormError(err.message || "Failed to update subscription. Please try again.");
      } finally {
        setActionLoading(false);
      }
    },
    [refreshData]
  );

  return (
    <div className="app">
      <DashboardHeader />

      <main className="main">
        {/* Metrics */}
        <section className="metrics-section">
          <MetricCard
            label="Monthly Burn Rate"
            value={formatBurnRate(dashboard.total_monthly_burn_rate)}
            subtext="Based on active subscriptions"
            loading={dashLoading}
          />
          <MetricCard
            label="Upcoming Renewals"
            value={dashboard.upcoming_renewals_alert_count}
            subtext="Within the next 7 days"
            loading={dashLoading}
          />
        </section>

        {/* Form */}
        <SubscriptionForm
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          isLoading={actionLoading}
          error={formError}
        />

        {/* Table */}
        <SubscriptionTable
          subscriptions={subscriptions}
          onToggle={handleToggle}
          isLoading={actionLoading}
          loadError={loadError}
        />
      </main>
    </div>
  );
}
