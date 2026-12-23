const API_BASE = '/api'

function getCsrfToken() {
  const cookie = document.cookie
    .split('; ')
    .find((value) => value.startsWith('student_mart_csrf='))

  return cookie ? decodeURIComponent(cookie.split('=').slice(1).join('=')) : ''
}

async function ensureCsrfToken() {
  let token = getCsrfToken()
  if (!token) {
    await fetch(`${API_BASE}/auth.php`, { credentials: 'include' })
    token = getCsrfToken()
  }
  return token
}

export async function apiRequest(endpoint, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers['X-CSRF-Token'] = await ensureCsrfToken()
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  })

  const contentType = response.headers.get('content-type') || ''

  if (!contentType.includes('application/json')) {
    const responseText = await response.text()
    throw new Error(
      `API returned non-JSON (${response.status}): ${responseText.slice(0, 150)}`
    )
  }

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Request failed')
  }

  return data
}

const jsonRequest = (endpoint, body, method = 'POST') =>
  apiRequest(endpoint, {
    method,
    body: JSON.stringify(body),
  })

async function uploadProductImage(file) {
  const formData = new FormData()
  formData.append('image', file)

  const response = await fetch(`${API_BASE}/upload.php`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'X-CSRF-Token': await ensureCsrfToken(),
    },
    body: formData,
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Image upload failed')
  }

  return data
}

export const api = {
  login: (email, password) => jsonRequest('/auth.php', { type: 'login', email, password }),
  register: (name, email, password) =>
    jsonRequest('/auth.php', { type: 'register', name, email, password }),
  forgotPassword: (email) => jsonRequest('/auth.php', { type: 'forgot-password', email }),
  resetPassword: (email, otp, password) =>
    jsonRequest('/auth.php', { type: 'reset-password', email, otp, password }),
  changePassword: (currentPassword, newPassword) =>
    jsonRequest('/auth.php', {
      type: 'change-password',
      current_password: currentPassword,
      new_password: newPassword,
    }),
  logout: () => jsonRequest('/auth.php', { logout: true }),
  getCurrentUser: () => apiRequest('/auth.php'),
  getAdminDashboard: () => apiRequest('/admin.php'),
  deleteAdminProduct: (productId) => jsonRequest('/admin.php', { product_id: productId }, 'DELETE'),
  getProducts: () => apiRequest('/browse.php'),
  getUserProducts: (userId) => apiRequest(`/products.php?user_id=${encodeURIComponent(userId)}`),
  getPurchasedProducts: () => apiRequest('/products.php?purchases=1'),
  getWishlist: () => apiRequest('/wishlist.php'),
  addToWishlist: (productId) => jsonRequest('/wishlist.php', { product_id: productId }),
  removeFromWishlist: (productId) => jsonRequest('/wishlist.php', { product_id: productId }, 'DELETE'),
  reportProduct: (productId, reason, details = '') => jsonRequest('/reports.php', { product_id: productId, reason, details }),
  getProduct: (productId) => apiRequest(`/products.php?id=${encodeURIComponent(productId)}`),
  getSellerContact: (productId) => apiRequest(`/products.php?contact_product_id=${encodeURIComponent(productId)}`),
  getConversations: () => apiRequest('/messages.php'),
  getConversation: (conversationId) =>
    apiRequest(`/messages.php?conversation_id=${encodeURIComponent(conversationId)}`),
  startConversation: (productId) =>
    jsonRequest('/messages.php', { action: 'start', product_id: productId }),
  sendMessage: (conversationId, message) =>
    jsonRequest('/messages.php', { conversation_id: conversationId, message }),
  createProduct: (product) => jsonRequest('/products.php', product),
  uploadProductImage,
  purchaseProduct: (productId) => jsonRequest('/products.php', { type: 'purchase', product_id: productId }),
  updateProduct: (product) => jsonRequest('/products.php', product, 'PUT'),
  deleteProduct: (productId) => jsonRequest('/products.php', { product_id: productId }, 'DELETE'),
}
