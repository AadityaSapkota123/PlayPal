// Add these to your existing api.js

export async function initEsewaPayment(type, id) {
  const token = getToken();
  const res = await fetch(`${API_BASE}/payments/esewa/init/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ type, id })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Payment initialization failed');
  return data;
}

export async function verifyEsewaPayment(encodedData) {
  const res = await fetch(`${API_BASE}/payments/esewa/verify/?data=${encodedData}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data?.detail || 'Payment verification failed');
  return data;
}
