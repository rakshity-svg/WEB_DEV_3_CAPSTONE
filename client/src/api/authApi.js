import { apiClient } from './client';

export const authApi = {
  register: (payload) =>
    apiClient('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload) =>
    apiClient('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getMe: () =>
    apiClient('/auth/me', {
      method: 'GET'
    }),

  getGitHubAuthUrl: () => {
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
    return `${apiBase}/auth/github`;
  }
};
