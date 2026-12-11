/**
 * api.js
 * Centralized API service for communicating with the Node.js Express backend.
 * Automatically attaches JWT authentication tokens for admin operations.
 */

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Retrieves stored JWT token from browser localStorage
 */
export function getStoredToken() {
  return localStorage.getItem('adminToken');
}

/**
 * Stores JWT token in localStorage
 */
export function setStoredToken(token) {
  localStorage.setItem('adminToken', token);
}

/**
 * Removes JWT token from localStorage (Logout)
 */
export function removeStoredToken() {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
}

/**
 * Checks if admin is currently authenticated
 */
export function isAuthenticated() {
  return Boolean(getStoredToken());
}

/**
 * Generic fetch wrapper with JSON parsing and authentication headers
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  const token = getStoredToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

// ==================== AUTHENTICATION API ====================

export async function loginAdmin(email, password) {
  const result = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });

  if (result.token) {
    setStoredToken(result.token);
    if (result.user) {
      localStorage.setItem('adminUser', JSON.stringify(result.user));
    }
  }

  return result;
}

export async function verifyToken() {
  return await request('/auth/verify', { method: 'GET' });
}

// ==================== EVENTS API ====================

export async function fetchEvents(params = {}) {
  const searchParams = new URLSearchParams();
  if (params.category && params.category !== 'all') {
    searchParams.append('category', params.category);
  }
  if (params.search && params.search.trim()) {
    searchParams.append('search', params.search.trim());
  }

  const queryString = searchParams.toString();
  const endpoint = `/events${queryString ? `?${queryString}` : ''}`;
  return await request(endpoint, { method: 'GET' });
}

export async function fetchEventById(id) {
  return await request(`/events/${id}`, { method: 'GET' });
}

export async function createEvent(eventData) {
  return await request('/events', {
    method: 'POST',
    body: JSON.stringify(eventData)
  });
}

export async function updateEvent(id, eventData) {
  return await request(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(eventData)
  });
}

export async function deleteEvent(id) {
  return await request(`/events/${id}`, {
    method: 'DELETE'
  });
}

// ==================== ENQUIRIES API ====================

export async function submitEnquiry(enquiryData) {
  return await request('/enquiries', {
    method: 'POST',
    body: JSON.stringify(enquiryData)
  });
}

export async function fetchEnquiries(status = 'all') {
  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  return await request(`/enquiries${query}`, { method: 'GET' });
}

export async function updateEnquiryStatus(id, status) {
  return await request(`/enquiries/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
}

export async function deleteEnquiry(id) {
  return await request(`/enquiries/${id}`, {
    method: 'DELETE'
  });
}
