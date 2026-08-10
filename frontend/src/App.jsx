import { useEffect, useState, useCallback } from "react";
import {
  fetchSubscriptions,
  fetchDashboard,
  createSubscription,
  updateSubscriptionStatus,
} from "./api";
import "./styles.css";

// Constants
const INITIAL_FORM = {
  service_name: "",
  currency: "INR",
  cost: "",
  billing_cycle: "monthly",
  next_renewal_date: "",
  is_active: true,
};

const CURRENCY_OPTIONS = [
  { code: "INR", label: "Indian Rupee", symbol: "₹" },
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "EUR", label: "Euro", symbol: "€" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "JPY", label: "Japanese Yen", symbol: "¥" },
  { code: "AUD", label: "Australian Dollar", symbol: "A$" },
  { code: "CAD", label: "Canadian Dollar", symbol: "C$" },
];

const BILLING_CYCLES = ["monthly", "yearly"];

// Component: Dashboard Summary
function DashboardSummary({ dashboard, isLoading }) {
  return (
    <section className="section">
      <div className="section-header">
        <h2>Dashboard</h2>
      </div>
      <div className="summary-grid">
        <SummaryCard
          label="Monthly Burn Rate"
          value={dashboard.total_monthly_burn_rate}
          isLoading={isLoading}
          icon="💰"
        />
        <SummaryCard
          label="Upcoming Renewals"
          value={dashboard.upcoming_renewals_alert_count}
          isLoading={isLoading}
          icon="🔔"
        />
      </div>
    </section>
  );
}

// Component: Summary Card
function SummaryCard({ label, value, isLoading, icon }) {
  return (
    <div className="summary-card">
      <div className="summary-card-icon">{icon}</div>
      <div className="summary-card-label">{label}</div>
      <div className="summary-card-value">
        {isLoading ? <span className="skeleton">--</span> : value}
      </div>
    </div>
  );
}

// Component: Form Section
function CreateSubscriptionForm({ form, setForm, onSubmit, isLoading, error }) {
  const handleChange = useCallback(
    (field, value) => {
      setForm((prev) => ({ ...prev, [field]: value }));
    },
    [setForm]
  );

  return (
    <section className="section">
      <div className="section-header">
        <h2>Add New Subscription</h2>
        <p className="section-subtitle">Track a new recurring service</p>
      </div>

      <form onSubmit={onSubmit} className="subscription-form">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="service_name">Service Name</label>
            <input
              id="service_name"
              type="text"
              value={form.service_name}
              onChange={(e) => handleChange("service_name", e.target.value)}
              placeholder="e.g., Netflix, Spotify"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="currency">Currency</label>
            <select
              id="currency"
              value={form.currency}
              onChange={(e) => handleChange("currency", e.target.value)}
            >
              {CURRENCY_OPTIONS.map((curr) => (
                <option key={curr.code} value={curr.code}>
                  {curr.code} — {curr.label} ({curr.symbol})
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
              placeholder="0.00"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="billing_cycle">Billing Cycle</label>
            <select
              id="billing_cycle"
              value={form.billing_cycle}
              onChange={(e) => handleChange("billing_cycle", e.target.value)}
            >
              {BILLING_CYCLES.map((cycle) => (
                <option key={cycle} value={cycle}>
                  {cycle.charAt(0).toUpperCase() + cycle.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group form-group-full">
            <label htmlFor="next_renewal_date">Next Renewal Date</label>
            <input
              id="next_renewal_date"
              type="date"
              value={form.next_renewal_date}
              onChange={(e) => handleChange("next_renewal_date", e.target.value)}
              required
            />
          </div>
        </div>

        {error && <div className="error-alert">{error}</div>}

        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? "Adding..." : "Add Subscription"}
        </button>
      </form>
    </section>
  );
}

// Component: Subscriptions Table
function SubscriptionsTable({ subscriptions, onToggle, isLoading }) {
  if (subscriptions.length === 0) {
    return (
      <section className="section">
        <div className="section-header">
          <h2>Subscriptions</h2>
        </div>
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No subscriptions yet</h3>
          <p>Add your first subscription to start tracking your expenses</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="section-header">
        <h2>Subscriptions</h2>
        <p className="section-subtitle">{subscriptions.length} active services</p>
      </div>

      <div className="table-wrapper">
        <table className="subscriptions-table">
          <thead>
            <tr>
              <th>Service</th>
              <th>Cost</th>
              <th>Cycle</th>
              <th>Renewal</th>
              <th>Status</th>
              <th className="table-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => (
              <SubscriptionRow
                key={sub.id}
                subscription={sub}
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

// Component: Subscription Table Row
function SubscriptionRow({ subscription, onToggle, isLoading }) {
  const isRenewingSoon = subscription.renewing_soon;
  const statusClass = subscription.is_active ? "active" : "paused";

  return (
    <tr className={`subscription-row subscription-row--${statusClass}`}>
      <td className="service-cell">
        <div className="service-name">{subscription.service_name}</div>
      </td>
      <td className="cost-cell">
        <span className="currency-amount">
          {subscription.currency} {subscription.monthly_cost}
        </span>
      </td>
      <td className="cycle-cell">
        <span className="cycle-badge">{subscription.billing_cycle}</span>
      </td>
      <td className="renewal-cell">
        <time className="renewal-date">{subscription.next_renewal_date}</time>
        {isRenewingSoon && <span className="renewal-alert">Renewing soon</span>}
      </td>
      <td className="status-cell">
        <span className={`status-badge status-badge--${statusClass}`}>
          {subscription.is_active ? "Active" : "Paused"}
        </span>
      </td>
      <td className="action-cell">
        <button
          className="btn btn-secondary"
          onClick={() => onToggle(subscription)}
          disabled={isLoading}
          aria-label={`${subscription.is_active ? "Pause" : "Resume"} ${subscription.service_name}`}
        >
          {subscription.is_active ? "Pause" : "Resume"}
        </button>
      </td>
    </tr>
  );
}

// Main App Component
export default function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [dashboard, setDashboard] = useState({
    total_monthly_burn_rate: "0.00",
    upcoming_renewals_alert_count: 0,
  });
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Initial data fetch
  useEffect(() => {
    refreshData();
  }, []);

  // Refresh data from API
  const refreshData = useCallback(async () => {
    try {
      const [subs, dash] = await Promise.all([
        fetchSubscriptions(),
        fetchDashboard(),
      ]);
      setSubscriptions(subs);
      setDashboard(dash);
      setError("");
    } catch (err) {
      setError("Failed to load data. Please try again.");
    }
  }, []);

  // Handle form submission
  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      setLoading(true);
      setError("");

      try {
        await createSubscription(form);
        setForm(INITIAL_FORM);
        await refreshData();
      } catch (err) {
        setError(err.message || "Failed to create subscription");
      } finally {
        setLoading(false);
      }
    },
    [form, refreshData]
  );

  // Handle subscription status toggle
  const handleToggle = useCallback(
    async (subscription) => {
      setLoading(true);
      setError("");

      try {
        await updateSubscriptionStatus(subscription.id, {
          is_active: !subscription.is_active,
        });
        await refreshData();
      } catch (err) {
        setError(err.message || "Failed to update subscription");
      } finally {
        setLoading(false);
      }
    },
    [refreshData]
  );

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-icon">💳</div>
          <div>
            <h1>Subscription Tracker</h1>
            <p>Manage and monitor your recurring subscriptions</p>
          </div>
        </div>
      </header>

      <main className="app-main">
        <DashboardSummary dashboard={dashboard} isLoading={loading} />

        <CreateSubscriptionForm
          form={form}
          setForm={setForm}
          onSubmit={handleSubmit}
          isLoading={loading}
          error={error}
        />

        <SubscriptionsTable
          subscriptions={subscriptions}
          onToggle={handleToggle}
          isLoading={loading}
        />
      </main>

      <footer className="app-footer">
        <p>Keep track of your subscriptions and never miss a renewal</p>
      </footer>
    </div>
  );
}