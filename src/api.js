const API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '');
const TOKEN_KEY = 'sakila-inventory:token';

export class ApiError extends Error {
  constructor(message, status, payload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

async function request(path, { method = 'GET', body, params } = {}) {
  if (!API_URL) {
    throw new Error('VITE_API_URL belum dikonfigurasi.');
  }

  const url = new URL(`${API_URL}${path}`);
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  const token = window.localStorage.getItem(TOKEN_KEY);
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) })
    });
  } catch (error) {
    throw new Error(`Tidak dapat terhubung ke backend: ${error.message}`);
  }

  let payload = null;
  if (response.status !== 204) {
    const responseText = await response.text();
    if (responseText) {
      try {
        payload = JSON.parse(responseText);
      } catch {
        if (response.ok) throw new Error('Backend mengirim respons yang bukan JSON valid.');
      }
    }
  }
  if (!response.ok || payload?.success === false) {
    const message = payload?.message || `Permintaan gagal (${response.status}).`;
    if (response.status === 401 && token && path !== '/auth/login') {
      window.localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent('sakila:unauthorized'));
    }
    throw new ApiError(message, response.status, payload);
  }

  return payload;
}

async function listAll(path, params = {}) {
  const pageSize = 100;
  const firstPage = await request(path, { params: { ...params, page: 1, page_size: pageSize } });
  if (!Array.isArray(firstPage?.data)) {
    throw new Error(`Format response daftar ${path} tidak valid.`);
  }
  const rows = [...firstPage.data];
  const totalPages = Number(firstPage?.meta?.total_pages) || 1;

  for (let page = 2; page <= totalPages; page += 1) {
    const result = await request(path, { params: { ...params, page, page_size: pageSize } });
    if (!Array.isArray(result?.data)) {
      throw new Error(`Format response daftar ${path} tidak valid pada halaman ${page}.`);
    }
    rows.push(...result.data);
  }

  return rows;
}

const resource = path => ({
  list: params => listAll(path, params),
  get: id => request(`${path}/${id}`),
  create: body => request(path, { method: 'POST', body }),
  update: (id, body) => request(`${path}/${id}`, { method: 'PATCH', body }),
  remove: id => request(`${path}/${id}`, { method: 'DELETE' })
});

export const api = {
  request,
  auth: {
    login: body => request('/auth/login', { method: 'POST', body }),
    me: () => request('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' })
  },
  dashboard: {
    summary: params => request('/dashboard/summary', { params })
  },
  categories: resource('/categories'),
  products: {
    ...resource('/products'),
    createVariant: (productId, body) => request(`/products/${productId}/variants`, { method: 'POST', body })
  },
  variants: resource('/variants'),
  suppliers: resource('/suppliers'),
  users: {
    ...resource('/users'),
    updateMe: body => request('/users/me', { method: 'PATCH', body })
  },
  stockTransactions: {
    ...resource('/stock-transactions'),
    confirm: id => request(`/stock-transactions/${id}/confirm`, { method: 'POST' }),
    cancel: (id, body) => request(`/stock-transactions/${id}/cancel`, { method: 'POST', body })
  },
  stockOpnames: {
    ...resource('/stock-opnames'),
    confirm: id => request(`/stock-opnames/${id}/confirm`, { method: 'POST' })
  },
  restockRequests: {
    ...resource('/restock-requests'),
    history: id => request(`/restock-requests/${id}/history`),
    approve: id => request(`/restock-requests/${id}/approve`, { method: 'POST' }),
    order: id => request(`/restock-requests/${id}/order`, { method: 'POST' }),
    receive: (id, body) => request(`/restock-requests/${id}/receive`, { method: 'POST', body }),
    cancel: (id, body) => request(`/restock-requests/${id}/cancel`, { method: 'POST', body }),
    restore: id => request(`/restock-requests/${id}/restore`, { method: 'POST' })
  },
  stockMovements: {
    list: params => listAll('/stock-movements', params)
  },
  notifications: {
    ...resource('/notifications'),
    markRead: id => request(`/notifications/${id}/read`, { method: 'PATCH' })
  },
  settings: {
    get: () => request('/settings'),
    update: body => request('/settings', { method: 'PATCH', body })
  },
  reports: {
    stock: params => request('/reports/stock', { params: { ...params, format: 'json' } }),
    movements: params => request('/reports/movements', { params: { ...params, format: 'json' } }),
    restock: params => request('/reports/restock', { params: { ...params, format: 'json' } })
  }
};

export { TOKEN_KEY };

export async function checkHealth() {
  return request('/health');
}
