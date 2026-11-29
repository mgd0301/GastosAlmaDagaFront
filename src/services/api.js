export const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TIMEOUT_MS = 12000;

function getToken() {
  return localStorage.getItem('gastos_token');
}

async function request(path, options = {}) {
  const token      = getToken();
  const controller = new AbortController();
  const timer      = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(BASE + path, {
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...options,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `Error ${res.status}`);
    }

    return res.json();
  } catch (err) {
    if (err.name === 'AbortError') throw new Error(`Tiempo de espera agotado (${TIMEOUT_MS / 1000}s). Verificá la conexión.`);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),

  getUsuarios:  () => request('/usuarios'),
  getConceptos: () => request('/conceptos'),

  getGastos: (desde, hasta) => request(`/gastos?desde=${desde}&hasta=${hasta}`),

  addGasto:    (data) => request('/gastos',   { method: 'POST',   body: JSON.stringify(data) }),
  deleteGasto:    (id)         => request(`/gastos/${id}`,          { method: 'DELETE' }),
  updateImporte:  (id, importe) => request(`/gastos/${id}/importe`, { method: 'PATCH', body: JSON.stringify({ importe }) }),

  addConcepto:    (data)              => request('/conceptos',                          { method: 'POST', body: JSON.stringify(data) }),
  addSubconcepto: (codconcepto, data) => request(`/conceptos/${codconcepto}/subconceptos`, { method: 'POST', body: JSON.stringify(data) }),
  addUsuario:     (data)              => request('/usuarios',                           { method: 'POST', body: JSON.stringify(data) }),
  updatePorcentajes: (porcentajes) => request('/usuarios/porcentajes', { method: 'PUT', body: JSON.stringify({ porcentajes }) }),
  updatePresupuesto: (codconcepto, presupuesto) => request(`/conceptos/${codconcepto}/presupuesto`, { method: 'PATCH', body: JSON.stringify({ presupuesto }) }),
};
