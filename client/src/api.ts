import type { Collection, ImageItem, User } from './types';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...options.headers }
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
export const api = {
  me: () => request<{ user: User }>('/auth/me'),
  login: (email: string, password: string) => request<{ user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) => request<{ user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  images: (query = '') => request<{ items: ImageItem[]; total: number }>(`/images${query}`),
  upload: (files: File[], collectionId?: string) => {
    const form = new FormData(); files.forEach(file => form.append('images', file));
    if (collectionId) form.append('collectionId', collectionId);
    return request<{ items: ImageItem[] }>('/images/upload', { method: 'POST', body: form });
  },
  updateImage: (id: string, data: Partial<ImageItem>) => request<ImageItem>(`/images/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteImage: (id: string) => request<void>(`/images/${id}`, { method: 'DELETE' }),
  collections: () => request<{ items: Collection[] }>('/collections'),
  createCollection: (name: string, description = '') => request<Collection>('/collections', { method: 'POST', body: JSON.stringify({ name, description }) }),
  deleteCollection: (id: string) => request<void>(`/collections/${id}`, { method: 'DELETE' })
};
