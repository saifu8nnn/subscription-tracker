const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function fetchSubscriptions() {
  const response = await fetch(`${API_BASE}/subscriptions`);
  return response.json();
}

export async function fetchDashboard() {
  const response = await fetch(`${API_BASE}/dashboard`);
  return response.json();
}

export async function createSubscription(payload) {
  const response = await fetch(`${API_BASE}/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error("Failed to create subscription");
  }
  return response.json();
}

export async function updateSubscriptionStatus(id, payload) {
  const response = await fetch(`${API_BASE}/subscriptions/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error("Failed to update subscription status");
  }
  return response.json();
}
