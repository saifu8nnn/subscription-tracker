import { useEffect, useState } from "react";
import {
  fetchSubscriptions,
  fetchDashboard,
  createSubscription,
  updateSubscriptionStatus,
} from "./api";
import "./styles.css";

const initialForm = {
  service_name: "",
  currency: "INR",
  cost: "",
  billing_cycle: "monthly",
  next_renewal_date: "",
  is_active: true,
};

export default function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [dashboard, setDashboard] = useState({
    total_monthly_burn_rate: "0.00",
    upcoming_renewals_alert_count: 0,
  });
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    refreshData();
  }, []);

  async function refreshData() {
    try {
      const [subs, dash] = await Promise.all([fetchSubscriptions(), fetchDashboard()]);
      setSubscriptions(subs);
      setDashboard(dash);
      setError("");
    } catch (err) {
      setError("Unable to load data.");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      await createSubscription(form);
      setForm(initialForm);
      await refreshData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(subscription) {
    setLoading(true);
    setError("");
    try {
      await updateSubscriptionStatus(subscription.id, {
        is_active: !subscription.is_active,
      });
      await refreshData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header>
        <h1>Subscription Tracker</h1>
      </header>

      <section className="section">
        <h2>Dashboard</h2>
        <div className="summary-grid">
          <div className="summary-card">
            <div>Monthly Burn Rate</div>
            <div style={{ fontSize: "1.75rem", marginTop: "8px" }}>
              {dashboard.total_monthly_burn_rate}
            </div>
          </div>
          <div className="summary-card">
            <div>Upcoming Renewals</div>
            <div style={{ fontSize: "1.75rem", marginTop: "8px" }}>
              {dashboard.upcoming_renewals_alert_count}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Create Subscription</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Service name
            <input
              value={form.service_name}
              onChange={(e) => setForm({ ...form, service_name: e.target.value })}
              required
            />
          </label>
          <label>
            Currency
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              required
            >
              <option value="INR">INR — Indian Rupee (₹)</option>
              <option value="USD">USD — US Dollar ($)</option>
              <option value="EUR">EUR — Euro (€)</option>
              <option value="GBP">GBP — British Pound (£)</option>
              <option value="JPY">JPY — Japanese Yen (¥)</option>
              <option value="AUD">AUD — Australian Dollar (A$)</option>
              <option value="CAD">CAD — Canadian Dollar (C$)</option>
            </select>
          </label>
          <label>
            Cost
            <input
              type="number"
              step="0.01"
              value={form.cost}
              onChange={(e) => setForm({ ...form, cost: e.target.value })}
              required
            />
          </label>
          <label>
            Billing cycle
            <select
              value={form.billing_cycle}
              onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </label>
          <label>
            Next renewal date
            <input
              type="date"
              value={form.next_renewal_date}
              onChange={(e) => setForm({ ...form, next_renewal_date: e.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={loading}>
            Create subscription
          </button>
          {error && <div className="error">{error}</div>}
        </form>
      </section>

      <section className="section">
        <h2>Subscriptions</h2>
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Cost</th>
              <th>Billing</th>
              <th>Renewal</th>
              <th>Status</th>
              <th>Renewing Soon</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((subscription) => (
              <tr key={subscription.id} className={subscription.is_active ? "" : "paused"}>
                <td>{subscription.service_name}</td>
                <td>
                  {subscription.currency} {subscription.monthly_cost}
                </td>
                <td>{subscription.billing_cycle}</td>
                <td>{subscription.next_renewal_date}</td>
                <td>
                  <span className="status-label">
                    {subscription.is_active ? "Active" : "Paused"}
                  </span>
                </td>
                <td>
                  {subscription.renewing_soon ? (
                    <span className="renewing-soon">Renewing Soon</span>
                  ) : (
                    ""
                  )}
                </td>
                <td>
                  <button type="button" onClick={() => handleToggle(subscription)} disabled={loading}>
                    {subscription.is_active ? "Pause" : "Resume"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
